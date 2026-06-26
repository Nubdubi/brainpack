# Plugin Packaging

The PDK supports local packaging preparation for:

- Local package.
- npm package.
- GitHub repository.

## Command

```text
brainpack plugin package
```

The command writes `dist/brainpack-plugin/` with plugin files and `package-summary.json`.

No remote registry, Marketplace, signing service, or publishing automation is implemented.

## Future Extension Points

Documented only:

- Plugin Registry
- Plugin Marketplace
- Plugin Signing
- Plugin Discovery
- Plugin Updates
