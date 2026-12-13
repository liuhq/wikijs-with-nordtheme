# Wiki.js 3.x

The `nordtheme` branch starts at Wiki.js `3.9.0` and is the default for Nord theme development.
Update `scarlett` by fast-forwarding from Wiki.js upstream. AGPL-3.0.

**A database created by committed code has to be brought forward by a migration.** Anything that
has been committed may be running somewhere, so when a change alters what is stored — a column, the
format of a value, the meaning of a setting — an installation on an earlier commit must reach the new
shape through a migration under `backend/db/migrations/`. That includes rewriting data, not only
schema: a format change gets a migration that converts the existing rows. Converting the data is the
point — the code is not to carry fallbacks for the old format alongside the new one; once the
migration has run there is one shape, and the code reads only that.

**Nothing has to stay compatible with code that was never committed.** A shape introduced in
uncommitted work, which only a developer's own dev database can hold, can be changed freely: change
the shape, change the callers, and delete the old path, with no migration shim, legacy-value
fallback, deprecated alias or "old data may still contain X" handling — a fallback for a case that
cannot occur is dead code that still has to be read, tested and reasoned about. This applies to db
columns, API payloads, stored settings and config keys alike.

The one sanctioned exception is a value an existing installation **cannot** have and no static
default can stand in for — a secret generated per installation, say. That goes in a **startup check**
(`core/startupChecks.ts`), which every boot runs once to fill in what is missing; it is the only place
such a value is made, and nothing that reads it falls back on its own. A new setting with a fixed
default needs no check: put the default in `base.yml`, which is merged under the stored settings on
every boot.

Three independently-installed workspaces (each has its own `package.json` / `node_modules`, there is
no root package or monorepo tooling):

| Path        | What it is                                                    |
| ----------- | ------------------------------------------------------------- |
| `backend/`  | Fastify REST API server + job scheduler, Drizzle on PostgreSQL |
| `frontend/` | Vue 3 / Vite SPA, Tailwind CSS + an in-repo component library  |
| `blocks/`   | Lit web components users embed into wiki pages                 |

Requires Node.js **26+** and PostgreSQL **17+**. All three workspaces are ESM (`"type": "module"`).

The backend is **TypeScript 7**; `frontend/` and `blocks/` are JavaScript. See
[TypeScript (backend)](./backend/AGENTS.md#typescript-backend).

## Fork scope

Keep fork-specific application changes limited to presentation. Use Nord for dark appearance and
Nord Light for light appearance across the interface, editors, and rendered code blocks. Apply the
fork's visual defaults in place of upstream defaults and honor saved custom appearance choices and
color vision accessibility settings. Allow purely visual runtime switching, such as palette
selection and Monaco highlighting, using the existing appearance settings.

Keep route behavior, API contracts, permissions, database schemas and migrations, stored data formats,
and content editing, saving, and rendering semantics aligned with the upstream release. Report
functional bugs to upstream Wiki.js using the form linked in the [README](./README.md).

Limit icon replacement to fixed, application-defined UI positions. Use standard `ri:` references for
Remix Icon and bundle the SVGs at build time. Preserve fixed MDI icons on admin page buttons.
Treat icon set management in **Admin → Icons**, including the MDI collection, as upstream application
behavior. User-selected icons and icons in content, content blocks, and user-configured navigation
follow the existing Iconify flow. See the [frontend icon generator](./frontend/scripts/generate-icons.mjs)
and [icon guidance](./dev/agent-guidance/rules/icons.md).

Repository guidance and local development tooling may change to support the theme.

## Publishing Nord images

Push the release commit on `nordtheme`, then push an annotated tag in the form
`nordtheme-<major>.<minor>.<patch>`. The `nordtheme-` prefix distinguishes fork release tags from
upstream tags.

These commands illustrate the `3.9.0` release. For a new release, substitute an unused version and
use the fork's configured remote if it differs from `origin`.

```sh
git push origin nordtheme
git tag -a nordtheme-3.9.0 -m 'Nord theme 3.9.0' nordtheme
git push origin refs/tags/nordtheme-3.9.0
```

The workflow publishes Linux `amd64` and `arm64` images using the numeric version from the Git tag.
The example produces `ghcr.io/liuhq/wikijs-with-nordtheme:3.9.0`. See the
[Publish Nord Image workflow](.github/workflows/build.yml).

New packages are private by default. To allow anonymous pulls, set the package visibility to
**Public** in **Package settings** after the first publish.

## Layout

### Root

- `config.yml` — instance config read by the backend at boot and by `frontend/vite.config.js` in
  dev mode to learn the proxy target port. The `just` workflow mounts `config.sample.yml` at this
  path inside the development container.
- `assets/` — **build output** of the frontend (`vite build` writes here), plus static assets under
  `assets/_assets/`. Served by the backend. Don't hand-edit.
- `dev/` — deployment/packaging artifacts: `dev/build/Dockerfile` (production image), `dev/chart/`
  (the 3.x Helm chart, published as an OCI artifact — its `README.md` is the reference), `dev/packer/`.
  `dev/helm/` is the 2.x chart and nothing for 3.x should be built on it.
- `.devcontainer/` — project Dev Container with app and PostgreSQL services. The VS Code
  configuration also starts pgAdmin and Mailpit. Mailpit accepts everything and delivers nothing, so a
  confirmation link or a password reset lands in a web inbox at `http://localhost:8025` rather than a
  real mailbox. Point the wiki at it under **Admin → Mail** — host `localhost`, port 1025, TLS off,
  no credentials.
- Locale strings live in `backend/locales/`.

### Where the rest is documented

- Before changing a workspace, read its guidance for [backend](./backend/AGENTS.md),
  [frontend](./frontend/AGENTS.md) or [blocks](./blocks/AGENTS.md).
- Before touching a subsystem, use the [subsystem rule index](./dev/agent-guidance/README.md) to
  find the relevant rules. Each rule starts with a list of the repo-relative paths it covers.

## Commands

**Run development, builds, and checks in the project's `app` development container.** Start the
container and its PostgreSQL service with `just up`. Use `just shell` for commands beyond the recipes
listed in [Development](./README.md#development). Inside the container, run workspace commands from
`backend/`, `frontend/`, or `blocks/` as appropriate.

```sh
# backend
npm run dev              # nodemon, restarts on any backend file change
npm run start            # plain node
npm run typecheck        # tsc — type check only, never emits
npm run typecheck:watch
npm run db-generate -- --name=foo-column   # drizzle-kit generate — after editing db/schema.ts
npm run db-up            # drizzle-kit up
npm run cli -- <command> # management CLI (reset-password, set-hostname, info, …); also backend/cli.ts

# frontend
npm run dev            # vite dev server on :3001 (needs backend running on :3000)
npm run build          # builds into ../assets — required before the backend can serve the UI

# blocks
npm run build              # rollup → blocks/compiled/
npm run package -- block-x # compile one block → blocks/packages/block-x.wkblock
```

`npx ncu -i` (`npm run ncu`) for interactive dependency updates.

The API is browsable via Swagger UI at `http://localhost:3000/_api` in a running instance. Default
admin login is `admin@example.com` / `12345678`.

Use the connected GitHub tools or authenticated `gh` for GitHub issues, pull requests and comments.
The public GitHub REST API is also available for reading public repositories.

### How far to go verifying a change

Match the check to the size of the change. `npm run build`, `npx oxlint` and `npm run typecheck` are
seconds each and are the right check for nearly everything.

**Do not stand up a throwaway instance and drive a headless browser to look at a small change.** That
means booting a backend against a scratch database, seeding it, and screenshotting through a
headless browser — a good ten minutes of setup that a moved border, a colour, a spacing tweak or a
renamed label does not earn. Read the rule you wrote, trust the build, and say what you changed.

It is worth the setup for a **new** piece of UI whose markup has to meet a stylesheet written
elsewhere, where being wrong means shipping something visibly broken — a component reusing existing
content classes is the case that has actually gone wrong. Also for a flow with real state to exercise
(a login, an upload, a save), where a screenshot answers a question reading cannot.

When it is worth it, follow the [throwaway instance procedure](./dev/agent-guidance/throwaway-instance.md).

## Conventions

### Style, linting, formatting

**oxlint** for linting, **oxfmt** for formatting — not ESLint or Prettier (ESLint is explicitly
disabled in `.vscode/settings.json`). Both are devDependencies of `backend/` and `frontend/`.

```sh
npx oxlint            # from backend/ or frontend/ — uses that dir's .oxlintrc.json
npx oxfmt <paths>     # config is the repo-root .oxfmtrc.json
```

Format settings (root `.oxfmtrc.json`): no semicolons, single quotes, no trailing commas,
`bracketSameLine`, LF, final newline. 2-space indent, per `.editorconfig`.

Otherwise follow **standard JS** rules. Note that much of `frontend/` predates oxfmt and still uses
the standard-style space before parens (`function initializeRouter ()`); new and touched code should
be oxfmt-formatted, but don't reformat untouched files as drive-by changes.

Each workspace has its own `.oxlintrc.json` — the backend declares the `WIKI` global and node env;
the frontend adds the `vue` plugin and the `API_CLIENT` / `EVENT_BUS` / `Temporal` globals. Only the
`correctness` category is an error.

Both tools handle `.ts` with no extra configuration, and the backend's oxlint config already enables
the `typescript` plugin. oxlint does not type-check — run `npm run typecheck` for that.

**Never put two statements in a Vue template attribute.** `@click="doOne(); doTwo()"` builds today
and is a build error the moment the file is formatted, because `semi: false` and Vue disagree about
the same character. Vue's `transformOn` decides whether an inline handler is a statement block or an
expression from `exp.content.includes(';')` — with the semicolon it emits `$event => { … }`,
without it `$event => ( … )`. oxfmt breaks the handler across lines and drops the semicolon, so Vue
parenthesises two statements and the template fails to compile (`Error parsing JavaScript
expression: Unexpected token`). Write a named handler instead — `@click="closeAndRefresh"` — as
`EditorMarkdown.vue` and `PageRelationDialog.vue` do.

Neither side of that is worth reconfiguring, so don't try: the `includes(';')` check has no compiler
option behind it, and the parse error is raised by the built-in `transformExpression`, which
`baseCompile` runs *before* any `nodeTransforms` you could add — and Volar runs the same compiler,
so a build-time workaround would still leave the editor showing errors. On the formatter side,
`embeddedLanguageFormatting: "off"` does leave attribute expressions alone but also stops formatting
every `<script>` and `<style>` block in every SFC. This is not an oxfmt quirk either: Prettier with
`--no-semi` produces identical output. For a one-off where the inline form genuinely reads better,
`<!-- prettier-ignore -->` on the preceding line works (oxfmt honors Prettier's marker; there is no
`oxfmt-ignore`).

### Utilities and dates

These apply to **every workspace**, `frontend/` included — not just the backend.

- **Use `es-toolkit` for utilities.** Installed in both `backend/` and `frontend/`.
- **Use the native `Temporal` API for dates.** See [Backend patterns](./backend/AGENTS.md#backend-patterns) for
  the Temporal gotchas worth knowing; they apply on the frontend too.
- Use the real es-toolkit subpath exports (`es-toolkit/object`, `es-toolkit/array`,
  `es-toolkit/predicate`), never `es-toolkit/compat`. Two helpers that exist only in compat have direct
  equivalents: `defaultsDeep(source, defaults)` → `toMerged(defaults, source)` (note the argument
  order flips) and `toSafeInteger(x)` → `Number.parseInt(x, 10)`.
- On the frontend `Temporal` is a global, declared in `.oxlintrc.json`. `src/boot/temporal.js`
  dynamically imports `temporal-polyfill` for browsers without native support (Safari, as of
  mid-2026) and is awaited first in `main.js`. The polyfill is a lazy chunk (~21 kB gzipped) that
  browsers with native `Temporal` never download.

### Wording

**Write "regardless of what …", not "whatever …"**, for the "no matter what" sense: "sees every
page, regardless of what the page rules say", not "whatever the page rules say". The shorter form
reads as ambiguous or offhand, and "regardless of" says the condition plainly. This holds for
locale strings, code comments and documentation alike. Fix the wording in what you are already
editing, but don't sweep untouched strings or comments for it as a drive-by.

### Permissions

Read the [permission guidance](./dev/agent-guidance/permissions.md) before editing route permissions,
page rules or the access checks behind UI controls. Consult the maintainer before adding a global
permission.
