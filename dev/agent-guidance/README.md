# Subsystem rules

Each rule starts with a `paths` list of repo-relative paths and glob patterns. Read the rule before
editing files it covers. For a new subsystem, add a rule with its own path list and link it here.

- [Analytics](rules/analytics.md) covers analytics providers and their configuration.
- [App shell and SEO](rules/app-shell-seo.md) covers server-rendered page metadata.
- [Audit log](rules/audit-log.md) covers audit events and their display.
- [Block defaults and locks](rules/block-config.md) covers per-site block settings.
- [Management CLI](rules/cli.md) covers commands in `backend/cli.ts`.
- [Comments](rules/comments.md) covers comment providers, permissions and visibility.
- [Confluence import](rules/confluence-import.md) covers both backup formats and how paths and content are decided.
- [Check and Fix Content](rules/content-fixes.md) covers fixes, the browser-driven run and its commit.
- [Content-Security-Policy](rules/csp.md) covers framing, the nonce and feature requirements.
- [Distributing blocks](rules/distributing-blocks.md) covers the `.wkblock` package.
- [DokuWiki import](rules/dokuwiki-import.md) covers the source directory and namespace mapping.
- [Emails](rules/emails.md) covers mail and templates.
- [Excalidraw](rules/excalidraw.md) covers embedded drawings.
- [Feedback boards](rules/feedback-boards.md) covers ideas and board-level access.
- [Glossary](rules/glossary.md) covers site and locale glossary terms.
- [Icons](rules/icons.md) covers icon names and serving.
- [Image editor](rules/image-editor.md) covers editing and resizing files.
- [Live notes](rules/live-notes.md) covers shared notes and their permissions.
- [Maintenance](rules/maintenance.md) covers read-only and restricted access.
- [MCP server](rules/mcp.md) covers the Wiki.js MCP endpoint and tool conventions.
- [MediaWiki import](rules/mediawiki-import.md) covers XML dumps and the title mapping.
- [Metrics](rules/metrics.md) covers instance metrics.
- [Notifications](rules/notifications.md) covers events, categories and delivery.
- [Page lifecycle](rules/page-lifecycle.md) covers page lifecycle rules.
- [Page paths](rules/page-paths.md) covers path segments and the ltree encoding.
- [Page templates](rules/page-templates.md) covers template definitions and use.
- [Personal access tokens](rules/personal-access-tokens.md) covers `config.scope` and `requestUser(req)`.
- [Storage targets](rules/storage.md) covers delivery and Git synchronization.
- [Tools overlay](rules/tools.md) covers the catalogue, lazy loading and the broken link finder.
- [XWiki import](rules/xwiki-import.md) covers XAR archives, spaces and references.
