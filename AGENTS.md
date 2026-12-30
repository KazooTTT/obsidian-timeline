# Agent notes

Obsidian plugin: **KazooTTT Vault Timeline** (`kazoottt-obsidian-timeline`). Repo: https://github.com/KazooTTT/obsidian-timeline

## BRAT / GitHub Release

BRAT and the official Obsidian plugin market do **not** install from the repo root. They look at GitHub **Release assets**.

When adding `KazooTTT/obsidian-timeline` (or the full GitHub URL), BRAT:

1. Fetches the latest GitHub Release
2. Downloads assets named exactly `manifest.json`, `main.js`, and `styles.css`
3. Does **not** unzip a `.zip` asset, even if that zip contains those files

If `manifest.json` is missing as a **standalone release asset**, BRAT reports:

> This does not seem to be an obsidian plugin, as there is no manifest.json file.

A `manifest.json` in the repo root is not enough.

### Every release must include these assets

`.github/workflows/release.yml` publishes these standalone assets (zip is optional, for manual install only):

- `manifest.json`
- `main.js`
- `styles.css`
- `obsidian-timeline-<version>.zip` (optional)

Release with bumpp; do not hand-upload assets unless repairing a failed workflow:

```bash
npm run release:patch   # or release:minor / release:major
```

That bumps `package.json`, `package-lock.json`, and `manifest.json`, runs the `version` script to keep `versions.json` in sync, then commits, tags, and pushes. Pushing a SemVer tag without a `v` prefix (for example `0.3.8`) triggers the GitHub Actions Release workflow.

### Version / tag

Keep these the same:

- `manifest.json` → `version`
- `package.json` → `version`
- `versions.json` key for that version → `manifest.json` `minAppVersion`
- GitHub release tag without a `v` prefix (e.g. `0.3.8`)
- Release name

Official Obsidian releases require matching versions. This repo tags without a `v` prefix.

### BRAT install path

Users should add:

```text
KazooTTT/obsidian-timeline
```

The full URL also works; BRAT strips `https://github.com/`.
