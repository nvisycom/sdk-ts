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
`src/schema/api.d.ts`. After regenerating it, confirm the SDK still matches the
spec and that every breaking change is written down:

```bash
npm run generate:local   # regenerate from the local server (or `generate` for prod)
npm run schema:diff      # list breaking changes since the last release tag
npm run audit:coverage   # verify 1:1 operation coverage and no unexported types
```

`npm run schema:diff` compares the generated schema at the latest stable
`vX.Y.Z` tag against the working tree and prints the removed/renamed types,
changed enum members, and fields that were removed or made required (whether
newly added as required or flipped from optional). It exits non-zero when any
potentially breaking change is found. Every such entry must be documented in
the `CHANGELOG.md` before release — the generated types re-export
transparently, so a dropped enum value or field is otherwise invisible in the
hand-written layer. Pass two refs to diff a specific range, e.g.
`npm run schema:diff v0.63.0 v0.64.0`.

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
