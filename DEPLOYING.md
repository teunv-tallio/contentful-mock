# Deploying

This monorepo publishes three packages to npm:

| Package                              | Path                                                           |
| ------------------------------------ | -------------------------------------------------------------- |
| `@tallio/contentful-mock`            | `packages/contentful-mock`                                     |
| `@tallio/contentful-management-mock` | `packages/contentful-management-mock`                          |
| `@tallio/contentful-mock-core`       | `packages/core` (internal runtime dependency of the other two) |

Each package publishes only its `dist/` folder (see `files` in its `package.json`). The root package, `packages/test-utils` and `examples/*` are private. They are never published or versioned.

Versions and changelogs are managed with [Changesets](https://github.com/changesets/changesets).

## 1. Add a changeset to your pull request

Every PR that changes the behaviour, API or dependencies of a published package needs a changeset:

```bash
pnpm changeset
```

Pick the affected packages, choose the bump type and write a one-line summary for the changelog:

- `patch`: bug fixes
- `minor`: new, backwards-compatible features
- `major`: breaking changes

This creates a markdown file in `.changeset/`; commit it with your change. PRs that only touch tests, docs, CI or examples don't need one.

Check what is pending with `pnpm changeset status`.

Merging a PR to `master` **never** releases anything.

## 2. Release

Releases are started by hand, from the Actions tab: **Release → Run workflow**, on branch `master`. The workflow only runs on `master`, and it runs lint, typecheck and tests before anything else.

1. **Run the Release workflow.** With pending changesets, it opens or updates the PR **"chore(release): version packages"**. That PR bumps the versions, updates the dependency ranges between the packages, removes the consumed changesets and writes each package's `CHANGELOG.md`.
2. **Review and merge the version PR.** CI runs on it like on any other PR. Merging it doesn't publish anything.
3. **Run the Release workflow again.** With no pending changesets, it builds the packages and runs `changeset publish`. That publishes every package whose version is not on npm yet (with provenance) and pushes git tags such as `@tallio/contentful-mock@1.2.3`.

## Notes

- Don't bump versions in `package.json` by hand. Changesets does that.
- If `core` changes, the packages that depend on it get a patch bump automatically.
- Internal dependencies use `workspace:^`, which pnpm replaces with a real version range on publish.
- `contentful` and `contentful-management` are optional peer dependencies; they are not bundled.
- Never add a `push` trigger to `.github/workflows/release.yml`. Releases must stay manual.
