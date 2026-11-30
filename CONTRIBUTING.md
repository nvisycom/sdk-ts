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
After regenerating, confirm the SDK still matches the spec and that every
breaking change is written down:

```bash
npm run generate:local   # fetch openapi.json + regenerate types (or `generate` for prod)
npm run schema:diff      # fail on any breaking change since the last release tag
npm run audit:coverage   # verify 1:1 operation coverage and no unexported types
```

`npm run generate` / `generate:local` fetch `openapi.json` into `src/schema/`
and regenerate `api.d.ts` from that saved file, so the committed spec is exactly
what produced the committed types.

`npm run schema:diff` runs [`oasdiff breaking`](https://github.com/oasdiff/oasdiff)
over the committed spec at the latest stable `vX.Y.Z` tag versus the working
tree, and exits non-zero on a definite breaking change. We diff the spec, not
the generated `.d.ts`: the spec is structured, so oasdiff classifies removed
enum values, dropped fields, and newly-required request parameters correctly —
including request-vs-response semantics a text diff cannot tell apart. Every
breaking entry it reports must be documented in `CHANGELOG.md` before release.

oasdiff is a Go tool with no npm package, so install it first —
`brew install oasdiff` or `go install github.com/oasdiff/oasdiff@latest`. It
also runs straight from the official Docker image without installing anything:

```bash
# equivalent to `npm run schema:diff`, run from the repo root
docker run --rm -t -v "$PWD:/specs:ro" -w /specs tufin/oasdiff breaking \
  "$(git tag --list 'v[0-9]*.[0-9]*.[0-9]*' --sort=-v:refname | head -1):src/schema/openapi.json" \
  src/schema/openapi.json --fail-on ERR
```

The pull-request CI runs the same check through
[`oasdiff/oasdiff-action`](https://github.com/oasdiff/oasdiff-action) and posts
any breaking changes as a review, so none ships undocumented.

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
