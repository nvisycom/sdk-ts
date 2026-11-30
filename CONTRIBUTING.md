# Contributing

Thank you for your interest in contributing to the Nvisy SDK.

## Requirements

- Node.js 24.0.0 or higher
- TypeScript 5.9.0 or higher
- npm

## Development Setup

```bash
git clone https://github.com/your-username/sdk.git
cd sdk
npm install
```

## Development

### Scripts

- `npm run build` - Build the package for production
- `npm run dev` - Build in watch mode for development
- `npm test` - Run test suite
- `npm run test:coverage` - Run tests with coverage report
- `npm run test:watch` - Run tests in watch mode
- `npm run lint` - Check code style and quality
- `npm run format` - Format code with Biome
- `npm run check` - Run all linting and formatting checks
- `npm run typecheck` - Verify TypeScript types
- `npm run clean` - Remove build artifacts

### Quality Checks

Before submitting changes:

```bash
npm run check    # Lint, format, and type check
npm test         # Run test suite
npm run build    # Verify build works
```

### Regenerating the schema

The datatype and service layers are hand-written over a generated
`src/schema/api.d.ts`. The OpenAPI spec that generates it is committed alongside
it as `src/schema/openapi.json`, so the types and their source stay in lockstep.
After regenerating, confirm the SDK still matches the spec:

```bash
npm run generate:local   # fetch openapi.json + regenerate types (or `generate` for prod)
npm run audit:coverage   # verify 1:1 operation coverage and no unexported types
```

`npm run generate` / `generate:local` fetch `openapi.json` into `src/schema/`
and regenerate `api.d.ts` from that saved file, so the committed spec is exactly
what produced the committed types.

### Breaking-change review

Because the spec is committed, every pull request is checked for API breaking
changes automatically. The pull-request CI diffs `src/schema/openapi.json`
between the PR's base branch and its head with
[`oasdiff/oasdiff-action`](https://github.com/oasdiff/oasdiff-action) and posts
any breaking changes as a review. We diff the spec, not the generated `.d.ts`:
the spec is structured, so oasdiff classifies removed enum values, dropped
fields, and newly-required request parameters correctly — including
request-vs-response semantics a text diff cannot tell apart. Every breaking
change it reports must be documented in `CHANGELOG.md`.

The check runs only for pull requests from branches in this repository; a PR
from a **fork** does not get it (forks cannot post reviews). If you are working
from a fork, run the same diff locally before opening the PR. oasdiff is a Go
tool with no npm package — install it (`brew install oasdiff`, or
`go install github.com/oasdiff/oasdiff@latest`) or use its Docker image, then
compare your working tree against the branch you are targeting (usually `main`):

```bash
# from the repo root; diffs the spec on origin/main against your working tree
oasdiff breaking \
  "origin/main:src/schema/openapi.json" src/schema/openapi.json --fail-on ERR

# or without installing anything, via Docker:
docker run --rm -t -v "$PWD:/specs:ro" -w /specs tufin/oasdiff breaking \
  "origin/main:src/schema/openapi.json" src/schema/openapi.json --fail-on ERR
```

## Pull Request Process

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Run quality checks: `npm run check`
6. Submit a pull request

### Pull Request Checklist

- [ ] Tests pass
- [ ] Code follows project style
- [ ] TypeScript types are correct
- [ ] Documentation updated if needed
- [ ] No breaking changes (or documented)

## Code Standards

- Follow existing TypeScript patterns
- Use native JavaScript private fields (`#`)
- Write tests for new features
- Include JSDoc for public APIs
- Follow semantic versioning for changes

## License

By contributing, you agree your contributions will be licensed under the MIT
License.
