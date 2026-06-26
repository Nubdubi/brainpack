# Public Project Testing

Public project testing is opt-in and local-only.

## Add A Project

1. Clone or copy the project outside normal BrainPack validation.
2. Add an entry to `real-world-validation/projects.json`.
3. Set `localPath` to the local checkout.
4. Define expected summary metadata:
   - `expectedDetections`
   - `expectedPlugins`
   - `expectedMinimumKnowledgeUnits`
   - `expectedMinimumScore`
5. Run:

```sh
brainpack validate-projects --project <id> --summary
```

## Network Policy

BrainPack never clones repositories during validation. `repositoryUrl` is documentation for maintainers only.

## CI Policy

CI should run:

```sh
brainpack validate-projects --local-only --summary
```

Missing local public-project checkouts are skipped, so CI remains deterministic and does not depend on external repositories.
