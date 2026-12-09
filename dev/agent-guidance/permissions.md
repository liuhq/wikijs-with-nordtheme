# Permissions

There are **two kinds of permission**, granted separately and checked in different places. Which
kind a name belongs to decides how it may be enforced, so it is the first thing to establish about
any permission you touch.

**Global permissions** are held site-wide, bound to no path: `access:admin`, `list:users`,
`read:users`, `write:users`, `manage:users`, `list:groups`, `read:groups`, `write:groups`,
`manage:groups`, `read:audit`,
`read:metrics`, `manage:theme`, `manage:storage`, `manage:sites`,
`read:webhooks`, `manage:webhooks`, `use:mcp`, `manage:system`. That is the
list as it stands — the one offered by the group editor
(`GroupEditOverlay.vue`). They live on a group's `permissions` column, are flattened onto
`req.session.permissions` at login (`models/users.ts` → `updateSession`), and are what the per-route
`config.permissions` hook checks. `manage:system` bypasses every check everywhere.

**Five of them are ELEVATED ADMIN PERMISSIONS**: `write:users`, `manage:users`, `write:groups`,
`manage:groups` and `manage:system`. `ELEVATED_PERMISSIONS` in `models/groups.ts` is the list that
decides, `isElevated()` is the test, and `groups.elevatedGroupIds()` answers which groups carry one.

What makes them a category is that each is a route to every OTHER permission on the wiki: whoever
can rewrite who holds what can grant themselves anything, in one step or two. So **membership of a
group carrying one is itself a privilege**, and the guards are written against the whole list rather
than against `manage:system` alone — stopping at the root permission would leave `manage:users`
handing out `manage:groups`, and `manage:groups` handing back `manage:users`, with neither step
looking like an escalation on its own.

Three rules follow, and they are enforced in `api/users.ts` and `api/groups.ts` rather than in the
models, since they are questions about the CALLER:

- **Nobody but `manage:system` moves a user in or out of an elevated group** — on create as well as
  on edit, and in both directions. Creating an account already inside one is the same act as
  promoting an existing one.
- **`manage:users` may not touch an account that belongs to a `manage:system` group at all**
  (`systemUserGuard`). That guard is `manage:system` only, not the whole list: a `manage:groups`
  account is protected from being re-grouped, not from being renamed.
- **The two group-editing rungs stop at different places** (`elevatedGroupGuard`): `manage:groups` is
  stopped only by `manage:system`, `write:groups` by any of the five.

The list is exposed to clients as a single `isElevated` boolean on `GroupCore`, never as the
permissions themselves — a caller who may not read a group still has to know which ones its controls
must not offer.

**A site's settings are split across three permissions that do not overlap**, so that the look of a
site, where its content is kept, and everything else about it are three separate grants:

| Permission | Admin screens |
| ---------- | ------------- |
| `manage:sites` | General, Analytics, Approvals, Comments, Content Blocks, Editors, Locale, Login, Navigation — plus creating, deleting and listing sites |
| `manage:theme` | Theme, and nothing else. `PUT /sites/:siteId/theme` takes this alone |
| `manage:storage` | Storage, and nothing else. Every route in `api/storage.ts` takes this alone |

An administrator who is to change all of a site's settings therefore holds all three.

**Webhooks are their own pair**, `read:webhooks` and `manage:webhooks` (`api/hooks.ts`), rather than
part of `manage:system` as they were. A webhook's `authHeader` is sent verbatim as the
`Authorization` header of every delivery, so it is a credential for somebody else's service: it
reads back as `SENSITIVE_MASK` for a caller who may not change webhooks, and the mask posted back
means "unchanged", the same contract module props use. Whoever may edit still sees the value — the
field is theirs to correct. Don't "helpfully"
accept `manage:sites` on a theme or storage route — the disjointness is the point, and the general
site update (`PUT /sites/:siteId`) refuses a `theme` key for the same reason.

**The two `list:*` rungs sit below reading**, and buy nothing but a picker's lookup:
`GET /users/lookup` (id, name, handle, avatar — never the email, and never matched on it) and
`GET /groups/lookup` (id and name). Disabled accounts, the guest account and the guests group are
never listed. Every rung above answers the lookup too (`LIST_USERS_PERMISSIONS` /
`LIST_GROUPS_PERMISSIONS` in `models/groups.ts`). They exist so that an ordinary author can name a
page's owners — `pageOwners` rows, set by `PUT …/pages/:pageId/ownership` with `write:pages` on the
page, no row meaning the page creator, and never part of a page version.

**The two `write:*` rungs sit between reading and managing:**

| Permission | May | May not |
| ---------- | --- | ------- |
| `write:users` | create an account | change any existing one; see the list (that is `read:users`); create into an elevated group |
| `write:groups` | create a group, rename it, write its page rules, staff an ordinary one | change what a group is ALLOWED to do (the Permissions tab); delete a group; staff an elevated one |

**Adding a global permission is the maintainer's call, not yours.** The list is not frozen, but a new
name reshapes who can do what across the whole instance and every existing group silently lacks it —
so propose it and wait for a yes before writing any code that names it. Until then, express what a
route needs with the permissions that already exist. This is about *adding* to the list; using one
that is already on it needs no permission from anybody.

**Page rule permissions** are bound to paths, and to locales and sites: `read:pages`, `write:pages`,
`review:pages`, `manage:pages`, `delete:pages`, `write:styles`, `write:scripts`, `read:source`,
`read:history`, `read:assets`, `write:assets`, `manage:assets`, `read:comments`, `write:comments`,
`manage:comments`, `manage:navigation`, `read:glossary`, `manage:glossary`, `read:notes`, `write:notes`,
`write:feedback` (`PAGE_PERMISSIONS` in `models/groups.ts`). A group grants them through **rules**:
each rule names some of them (`roles`) plus how it addresses pages (`match` + `path`, or tags) and
what it does with them (`mode`: ALLOW / DENY / FORCEALLOW). Nothing is granted by default, and when
several rules match, the most specific one wins — `helpers/pageRules.ts` documents the ordering.
Ask `WIKI.models.groups.checkAccess(actor, permission, page)`, or `mayOnPage(req, permission, page)`
in `api/pages.ts`.

Consequences worth knowing:

- **A page permission cannot be enforced by `config.permissions`.** That hook reads the group-wide
  list only, so `permissions: ['write:pages']` refuses everybody. A route that turns on a page
  permission declares no route permission and checks in the handler instead — say so with a
  `No route-level permissions:` comment, as `api/pages.ts`, `api/assets.ts` and `api/blocks.ts` do.
- **The two names are not interchangeable.** `manage:pages` does not imply `write:pages`: a rule
  grants the exact strings in its `roles`.
- **On the frontend**, `userStore.permissions` is the global list (from `users/whoami`) and
  `userStore.pagePermissions` is what the session holds AT THE CURRENT PATH (from
  `pages/userPermissions`, refreshed per route in `App.vue`). `userStore.can()` ORs the two and
  treats `manage:system` as a wildcard, so it answers "may do this somewhere". Gate a control over
  the page in front of the reader on `pagePermissions` — that is what the endpoint behind the
  button will check.
- **`manage:navigation` asks about TWO paths.** It is the one page permission where holding it at the
  page in front of you is not the whole answer. At the page it buys the navigation MODE — whether
  this page inherits, overrides or hides its sidebar — which affects nothing above it. Editing the
  menu's ITEMS additionally needs it on the entry the menu BELONGS to, since those items are shown to
  every page under that entry: a page that inherits is editing its ancestor's menu, and a page with
  no overriding ancestor is editing the site-wide one, which `navigation.menuOwnerRef` reports as the
  home page's path. So a rule over `/guides` lets that section re-point its own pages without letting
  it rewrite the menu handed down to it. The navigation model has the pair of checks
  (`mayManageAt`, `mayEditItemsAt`), each handed the caller's own `manage:navigation` question so
  that `api/navigation.ts` and the MCP navigation tools ask the same thing, and the `inherited` route
  answers `canEditItems` so the editor knows which of its two halves to offer.
- **`read:glossary` and `manage:glossary` ignore the path.** They are the page permissions about a
  site and a locale rather than a page (`LOCALE_PERMISSIONS` in `models/groups.ts`): every rule naming
  one that is scoped to the site and locale applies, regardless of what it matches, and mode alone decides —
  ALLOW < DENY < FORCE ALLOW. So a DENY written for one folder closes the whole glossary. Ask
  `groups.checkLocaleAccess(actor, permission, siteId, locale)`; `checkAccess` routes them there too.
  `manage:glossary` in a locale implies `read:glossary` there. Neither is in the Guests group's seeded
  DENY rule, where it would outrank any ALLOW an administrator wrote for guests later.
- **`read:notes` and `write:notes` ignore the path too**, and are asked in the site's PRIMARY locale,
  since a live note belongs to a site and to no locale (`liveNotes.permissionsFor`). `write:notes`
  implies `read:notes`. The Users group is seeded with `read:notes` only, so out of the box any account
  can open a shared note and only administrators can start one. The guests group may be granted
  `read:notes` (it is in `GUEST_ROLES`, not in the seeded DENY rule) and never `write:notes`, which
  `permissionsFor` refuses to a requester with no account regardless of what the rules say.
- **Everything on a feedback board is ruled as the board**, all or nothing: every page permission on
  anything at or under a board's path — its ideas, and whatever older data left there before a
  board's folder was held to ideas alone (see [Feedback boards](rules/feedback-boards.md)) — is
  resolved against the board's own path and tags (`feedback.ruleRefFor`, which `checkAccess` asks
  before resolving any rule). A rule written for a path below a board, or a tag rule matching an
  idea's own tags, is never consulted; the group editor warns about the first. `write:feedback` is
  submitting an idea and editing or withdrawing one's own while it is open, through
  `api/feedback.ts` only. The Users group (and a new group) starts with it, so a board's own "accepts
  ideas" switch is what opens it; guests never hold it. See [Feedback boards](rules/feedback-boards.md).
- **A page that is not live is its editors' alone.** Live is `published`, or `scheduled` inside its
  window (`publishStartDate` inclusive, `publishEndDate` exclusive); the dates gate nothing on a
  `published` page, where `publishStartDate` is what a blog post is dated by. Any other page is seen —
  render, source, history, comments, a listing or search result — only by a signed-in session (or a
  personal access token, which acts as its owner) holding `write:pages` or `manage:pages` on it;
  `read:pages` and `read:source` are not enough, and a request acting as no user (a system API key
  included) never sees one. `helpers/publishing.ts` is the rule:
  `liveCondition` for SQL, `maySeeUnpublished` per page, and `unpublishedFor(req)` in `api/pages.ts`
  is what a reader-facing `getPage` passes as `unpublished`. That option defaults to open because most
  callers are the wiki acting on its own pages, so a new route answering a reader has to pass it.
- **A page can be locked against edits** (`pages.isEditLocked`), set and cleared only with
  `manage:pages` on it (`PUT …/edit-lock`). Not the password lock, which is `isLocked` on the API's
  page. While it stands, `pages.assertEditable` refuses with 423 in `updatePage`, `convertPage`,
  `movePage` and `deletePage`, so every caller meets it; a route changing what is kept BESIDE a page
  (owners, lifecycle rules, a suggestion) calls it too. A new page write path does the same. Renaming,
  moving or deleting a FOLDER is refused whole while any page under it is locked
  (`tree.assertNoLockedPages`). A storage import is the one exception and goes through — see
  [Storage targets](rules/storage.md).
- **An anonymous request is the guests group**, not an absence of groups: that is how a wiki opens
  reading, and suggesting edits, to the public. Deny guests explicitly where an account is genuinely
  required (`reviewerScope` in `models/approvals.ts` is the worked example).
- **Never invent a permission name.** Nothing validates one, so a name that is not on the lists above
  simply never matches: `can('browse:fileman')` and friends silently hid the controls they guarded.
  Adding a genuinely new global permission is allowed but is the maintainer's decision — ask first,
  as above; never introduce one on your own.
