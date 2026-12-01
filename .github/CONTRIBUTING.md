# Contributing to AgentMon Live

Bug reports, ideas and pull requests are welcome. For a larger change, open an issue first so we can agree on the shape.

## Set up

```sh
git clone https://github.com/codenotary/agentmon-live.git
cd agentmon-live
claude --plugin-dir .
```

Loading the mod once writes the types `tsc` needs. [docs/develop.md](../docs/develop.md) has the layout and the web view's build.

## Check before you open a pull request

```sh
claude plugin validate .
claude plugin test .
npx -p typescript tsc --noEmit -p .
node --test 'tests/web/*.test.mjs'
```

After a change in `web/`, run `cd web && npm ci && npm run build` and commit the built page.

## A good first change: teach the done gate your build tool

The done gate knows a command is a test, a build or a type check from the patterns in `hooks/format.ts` (search for `'test'`, `'build'` and `'typecheck'`). If your tool is missing, add it there and add a case to the tests that cover those patterns.

## Rules

- Every user-visible string goes in all six languages (`hooks/i18n.ts`, `hooks/lang/`).
- Hooks fail open: the mod watches, it never holds up a session.
- Leave the version alone; it is bumped at merge.
