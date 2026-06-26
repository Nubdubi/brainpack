# BrainPack Detection

The Detection layer identifies project technologies deterministically.

Flow:

```text
Project -> Detector -> Generic Extractor -> Knowledge Units -> Brain Engine
```

## Technology Detection

The detector reads local project files only. It does not use AI, network access, remote registries, Marketplace data, or Cloud services.

Recognized signals include:

- `package.json`
- `pnpm-lock.yaml`
- `yarn.lock`
- `package-lock.json`
- `pubspec.yaml`
- `go.mod`
- `Cargo.toml`
- `pom.xml`
- `build.gradle`
- `requirements.txt`
- `pyproject.toml`
- `platformio.ini`
- `composer.json`
- `*.sln`
- `*.csproj`
- `*.xcodeproj`
- `CMakeLists.txt`
- `Makefile`
- `Dockerfile`
- `docker-compose.yml`
- `.github/workflows`
- `README.md`

## Confidence System

Every detected item includes:

- `status`: `Detected`, `Estimated`, or `NeedsReview`
- `confidence`: integer from 0 through 100
- `source`: local file or path
- `reason`: deterministic reason for the detection

Example:

```text
Framework: React
Status: Detected
Confidence: 100
Source: package.json
Reason: react dependency found
```

## Relationship With Brain Engine

Detection does not generate Provider Context. It only feeds Extraction. The Brain Engine remains unchanged.

