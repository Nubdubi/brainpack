#!/usr/bin/env python3
"""Deterministic validation for BrainPack specification contracts."""

from __future__ import annotations

import json
import subprocess
import sys
from fnmatch import fnmatch
from pathlib import Path


REQUIRED_BPP = [
    "spec/bpp/BPP-000-index.md",
    "spec/bpp/BPP-001A-knowledge-model.md",
]

REQUIRED_BPS = [
    "spec/bps/knowledge-unit.schema.json",
    "spec/bps/context.schema.json",
    "spec/bps/efficiency-metrics.schema.json",
    "spec/bps/provider-context.schema.json",
    "spec/bps/brainpack-project.schema.json",
]

REQUIRED_BPI = [
    "spec/bpi/knowledge-unit.ts",
    "spec/bpi/context.ts",
    "spec/bpi/efficiency.ts",
    "spec/bpi/provider.ts",
    "spec/bpi/project.ts",
]

REQUIRED_BPT = [
    "spec/bpt/README.md",
    "spec/bpt/BPT-001-knowledge-unit-validation.md",
    "spec/bpt/BPT-002-context-validation.md",
    "spec/bpt/BPT-003-efficiency-metrics-validation.md",
]

REQUIRED_ARCHITECTURE = [
    "spec/architecture/BPA-001-architecture-overview.md",
    "docs/architecture.md",
    "README.md",
]

REQUIRED_REFERENCE = [
    "spec/reference/reference-engine.md",
    "docs/reference-engine.md",
]

REQUIRED_PLUGIN_SPEC = [
    "spec/plugins/plugin-standard.md",
    "spec/plugins/plugin-manifest.md",
    "spec/plugins/plugin-capabilities.md",
    "spec/plugins/plugin-certification.md",
    "spec/plugins/plugin-lifecycle.md",
    "spec/plugins/plugin-compatibility.md",
]

REQUIRED_PLUGIN_DOCS = [
    "docs/plugins/overview.md",
    "docs/plugins/certification.md",
    "docs/plugins/capabilities.md",
    "docs/plugins/manifest.md",
    "docs/plugins/lifecycle.md",
    "docs/plugins/compatibility.md",
    "docs/plugins/react.md",
    "docs/plugins/nextjs.md",
    "docs/plugins/nodejs.md",
    "docs/plugins/python.md",
    "docs/plugins/go.md",
]

REQUIRED_RFC = [
    "spec/rfc/RFC-000-process.md",
    "spec/rfc/RFC-001-template.md",
    "spec/rfc/RFC-002-deprecation.md",
    "spec/rfc/RFC-003-breaking-changes.md",
    "spec/rfc/RFC-004-plugin-proposals.md",
    "spec/rfc/RFC-005-provider-support.md",
]

REQUIRED_REGISTRY_SPEC = [
    "spec/registry/registry-overview.md",
    "spec/registry/registry-manifest.md",
    "spec/registry/registry-package.md",
    "spec/registry/registry-metadata.md",
    "spec/registry/registry-versioning.md",
    "spec/registry/registry-security.md",
    "spec/registry/registry-signing.md",
    "spec/registry/registry-compatibility.md",
    "spec/registry/registry-search.md",
    "spec/registry/registry-lifecycle.md",
]

REQUIRED_REGISTRY_DOCS = [
    "docs/registry.md",
    "docs/publishing-registry.md",
]

REQUIRED_COMPATIBILITY_SPEC = [
    "spec/compatibility/compatibility-overview.md",
    "spec/compatibility/compatibility-matrix.md",
    "spec/compatibility/compatibility-policy.md",
    "spec/compatibility/compatibility-testing.md",
    "spec/compatibility/compatibility-versioning.md",
    "spec/compatibility/compatibility-migration.md",
]

REQUIRED_COMPATIBILITY_DOCS = [
    "docs/compatibility.md",
    "docs/migration-guide.md",
]

REQUIRED_RELEASE_FILES = [
    "VERSION",
    "LICENSE",
    "CHANGELOG.md",
    "SECURITY.md",
    "CODE_OF_CONDUCT.md",
    "CONTRIBUTING.md",
    ".gitignore",
    ".npmignore",
    "docs/quick-start.md",
    "docs/benchmarks.md",
    "docs/lab.md",
    "docs/regression.md",
    "docs/release-v0.1.md",
    "docs/v0.1-testing.md",
    "docs/registry.md",
    "docs/publishing-registry.md",
    "docs/compatibility.md",
    "docs/migration-guide.md",
    "docs/detection.md",
    "docs/extraction.md",
    "docs/explain.md",
    "docs/project-summary.md",
    "docs/ask.md",
    "docs/question-context.md",
    "docs/intent-matching.md",
    "docs/analyze.md",
    "docs/project-score.md",
    "docs/cli-output.md",
    "docs/certification.md",
    "docs/certification-scoring.md",
    "docs/certification-badges.md",
    "docs/cli-design-system.md",
    "docs/cli-components.md",
    "docs/output-guidelines.md",
    "docs/real-world-validation.md",
    "docs/public-project-testing.md",
    "docs/dashboard.md",
    "docs/dashboard-watch.md",
    "docs/dashboard-layout.md",
    "docs/compare.md",
    "docs/before-after.md",
    "docs/provider-comparison.md",
    "docs/token-reduction.md",
    "docs/optimizer.md",
    "docs/token-optimization.md",
    "docs/provider-optimization.md",
    "docs/profiles.md",
    "docs/profile-development.md",
    "docs/profile-comparison.md",
    "docs/plugins.md",
    *REQUIRED_PLUGIN_DOCS,
    "docs/pdk/quick-start.md",
    "docs/pdk/plugin-generator.md",
    "docs/pdk/plugin-testing.md",
    "docs/pdk/plugin-publishing.md",
    "docs/pdk/best-practices.md",
    "docs/acceptance.md",
    "docs/sdk/quick-start.md",
    "docs/sdk/api.md",
    "docs/sdk/events.md",
    "docs/sdk/progress.md",
    "docs/sdk/examples.md",
    "docs/governance.md",
    "docs/rfc.md",
    "docs/contributing-rfc.md",
    "brainpacks/official/README.md",
    "brainpacks/official/registry.json",
    "real-world-validation/projects.json",
    "real-world-validation/README.md",
    "real-world-validation/expected/catalog-expectations.json",
    "real-world-validation/reports/README.md",
    "real-world-validation/scripts/README.md",
]

REGISTRY_CATEGORIES = {
    "Programming Languages",
    "Frontend",
    "Backend",
    "Database",
    "Automation",
    "Embedded",
    "Game",
}

REGISTRY_REQUIRED_FIELDS = [
    "id",
    "name",
    "category",
    "version",
    "official",
    "description",
    "minimumBrainPackVersion",
    "supportedProviders",
    "supportedPlatforms",
    "supportedLanguages",
    "documentation",
]

TEMPLATES = [
    "nextjs",
    "react",
    "vue",
    "flutter",
    "node",
    "fastapi",
    "go",
    "playwright",
    "supabase",
]

TEMPLATE_FILES = [
    "README.md",
    "brain.json",
    "architecture.md",
    "rules.md",
    "workflow.md",
    "knowledge.md",
    "examples.md",
]

EXAMPLES = [
    "nextjs-basic",
    "react-basic",
    "vue-basic",
    "flutter-basic",
    "node-basic",
    "fastapi-basic",
    "go-basic",
    "playwright-basic",
    "supabase-basic",
]

LAB_PROJECTS = [
    "flutter",
    "nextjs",
    "react",
    "nodejs",
    "fastapi",
    "python",
    "go",
    "csharp",
    "arduino",
    "unity",
    "godot",
    "rust",
]

LAB_GOLDEN_FILES = [
    "detect.json",
    "knowledge.json",
    "provider-context.json",
    "metrics.json",
]

PLUGIN_MANIFEST_FIELDS = [
    "id",
    "name",
    "version",
    "brainpackVersion",
    "description",
    "author",
    "license",
    "homepage",
    "repository",
    "keywords",
    "languages",
    "frameworks",
    "platforms",
    "capabilities",
    "dependencies",
    "optionalDependencies",
    "supportedProviders",
    "supportedOperatingSystems",
    "minimumEngineVersion",
    "status",
]

PLUGIN_STATUSES = [
    "Official",
    "Certified",
    "Community",
    "Experimental",
    "Deprecated",
]

PLUGIN_CAPABILITIES = [
    "detect",
    "extract",
    "enrich",
    "validate",
    "benchmark",
    "migrate",
    "document",
    "analyze",
]

PLUGIN_CAPABILITY_SECTIONS = [
    "Purpose",
    "Input",
    "Output",
    "Requirements",
    "Limitations",
]

RFC_LIFECYCLE = [
    "Draft",
    "Discussion",
    "Accepted",
    "Implemented",
    "Released",
    "Deprecated",
    "Archived",
]

RFC_CATEGORIES = [
    "Specification",
    "Reference Engine",
    "SDK",
    "Plugin API",
    "Plugin Standard",
    "Documentation",
    "Acceptance Suite",
    "PDK",
    "Governance",
]


def _repo_root() -> Path:
    return Path(__file__).resolve().parents[1]


def _validate_files(root: Path, files: list[str], label: str) -> list[str]:
    errors: list[str] = []
    for file_name in files:
        path = root / file_name
        if not path.is_file():
            errors.append(f"{label}: missing {file_name}")
            continue
        if path.stat().st_size == 0:
            errors.append(f"{label}: empty {file_name}")
    return errors


def _validate_json_schemas(root: Path) -> list[str]:
    errors: list[str] = []
    for file_name in REQUIRED_BPS:
        path = root / file_name
        if not path.is_file():
            continue
        try:
            schema = json.loads(path.read_text(encoding="utf-8"))
        except json.JSONDecodeError as exc:
            errors.append(f"BPS: invalid JSON {file_name}: {exc}")
            continue
        for key in ("$schema", "title", "type", "properties"):
            if key not in schema:
                errors.append(f"BPS: {file_name} missing {key}")
        if schema.get("type") != "object":
            errors.append(f"BPS: {file_name} type must be object")
        if not isinstance(schema.get("required", []), list):
            errors.append(f"BPS: {file_name} required must be an array")
    return errors


def _validate_plugin_standard(root: Path) -> list[str]:
    errors: list[str] = []
    errors.extend(_validate_files(root, REQUIRED_PLUGIN_SPEC, "PLUGIN"))
    errors.extend(_validate_files(root, REQUIRED_PLUGIN_DOCS, "PLUGIN_DOCS"))

    manifest_path = root / "spec/plugins/plugin-manifest.md"
    if manifest_path.is_file():
        manifest = manifest_path.read_text(encoding="utf-8")
        for field in PLUGIN_MANIFEST_FIELDS:
            if f"`{field}`" not in manifest:
                errors.append(f"PLUGIN: manifest standard missing field {field}")
        for status in PLUGIN_STATUSES:
            if f"`{status}`" not in manifest:
                errors.append(f"PLUGIN: manifest standard missing status {status}")
        if "semantic versioning" not in manifest:
            errors.append("PLUGIN: manifest standard must require semantic versioning")

    capabilities_path = root / "spec/plugins/plugin-capabilities.md"
    if capabilities_path.is_file():
        capabilities = capabilities_path.read_text(encoding="utf-8")
        for capability in PLUGIN_CAPABILITIES:
            if f"`{capability}`" not in capabilities:
                errors.append(f"PLUGIN: capability standard missing {capability}")
        for section in PLUGIN_CAPABILITY_SECTIONS:
            if section not in capabilities:
                errors.append(f"PLUGIN: capability standard missing {section}")

    certification_path = root / "spec/plugins/plugin-certification.md"
    if certification_path.is_file():
        certification = certification_path.read_text(encoding="utf-8")
        for phrase in [
            "Follow Plugin API",
            "Generate deterministic output",
            "Pass self-test",
            "Pass compatibility tests",
            "Provide documentation",
            "Declare supported BrainPack version",
            "Use semantic versioning",
        ]:
            if phrase not in certification:
                errors.append(f"PLUGIN: certification standard missing {phrase}")

    compatibility_path = root / "spec/plugins/plugin-compatibility.md"
    if compatibility_path.is_file():
        compatibility = compatibility_path.read_text(encoding="utf-8")
        for phrase in [
            "brainpack plugin self-test",
            "Detection",
            "Extraction",
            "Knowledge Units",
            "Hash Stability",
            "Compatibility",
            "No internet",
            "No AI",
        ]:
            if phrase not in compatibility:
                errors.append(f"PLUGIN: compatibility standard missing {phrase}")

    return errors


def _validate_rfc_standard(root: Path) -> list[str]:
    errors: list[str] = []
    errors.extend(_validate_files(root, REQUIRED_RFC, "RFC"))
    process_path = root / "spec/rfc/RFC-000-process.md"
    if process_path.is_file():
        process = process_path.read_text(encoding="utf-8")
        for status in RFC_LIFECYCLE:
            if status not in process:
                errors.append(f"RFC: process missing lifecycle status {status}")
        for category in RFC_CATEGORIES:
            if category not in process:
                errors.append(f"RFC: process missing category {category}")
    breaking_path = root / "spec/rfc/RFC-003-breaking-changes.md"
    if breaking_path.is_file():
        breaking = breaking_path.read_text(encoding="utf-8")
        for requirement in ["RFC", "Migration Guide", "Acceptance", "Major version"]:
            if requirement not in breaking:
                errors.append(f"RFC: breaking-change policy missing {requirement}")
    return errors


def _validate_registry_standard(root: Path) -> list[str]:
    errors: list[str] = []
    errors.extend(_validate_files(root, REQUIRED_REGISTRY_SPEC, "REGISTRY"))
    errors.extend(_validate_files(root, REQUIRED_REGISTRY_DOCS, "REGISTRY_DOCS"))

    package_path = root / "spec/registry/registry-package.md"
    if package_path.is_file():
        package = package_path.read_text(encoding="utf-8")
        for field in [
            "Package ID",
            "Name",
            "Version",
            "Author",
            "License",
            "Homepage",
            "Repository",
            "Compatibility",
            "Capabilities",
            "Dependencies",
            "Checksum",
            "Signature",
            "Acceptance Score",
            "Certification Level",
        ]:
            if field not in package:
                errors.append(f"REGISTRY: package spec missing {field}")

    compatibility_path = root / "spec/registry/registry-compatibility.md"
    if compatibility_path.is_file():
        compatibility = compatibility_path.read_text(encoding="utf-8")
        for field in [
            "BrainPack Version",
            "Plugin API Version",
            "SDK Version",
            "Reference Engine Version",
            "Minimum Version",
            "Maximum Version",
        ]:
            if field not in compatibility:
                errors.append(f"REGISTRY: compatibility spec missing {field}")

    search_path = root / "spec/registry/registry-search.md"
    if search_path.is_file():
        search = search_path.read_text(encoding="utf-8")
        for field in [
            "Language",
            "Framework",
            "Technology",
            "Capability",
            "Author",
            "Tags",
            "Certification",
            "Status",
        ]:
            if field not in search:
                errors.append(f"REGISTRY: search spec missing {field}")
        for forbidden in ["implementation", "Vector search"]:
            if forbidden not in search:
                errors.append(f"REGISTRY: search spec must document no {forbidden}")

    security_path = root / "spec/registry/registry-security.md"
    if security_path.is_file():
        security = security_path.read_text(encoding="utf-8")
        for field in ["Checksums", "Hashes", "Future signatures", "Trusted publishers", "Verification Workflow"]:
            if field not in security:
                errors.append(f"REGISTRY: security spec missing {field}")

    lifecycle_path = root / "spec/registry/registry-lifecycle.md"
    if lifecycle_path.is_file():
        lifecycle = lifecycle_path.read_text(encoding="utf-8")
        for field in ["acceptanceScore", "badge", "certification", "validationDate", "compatibility"]:
            if field not in lifecycle:
                errors.append(f"REGISTRY: lifecycle spec missing {field}")

    combined_docs = "\n".join((root / doc).read_text(encoding="utf-8") for doc in REQUIRED_REGISTRY_DOCS if (root / doc).is_file())
    for forbidden in ["Network access", "Cloud sync", "Marketplace publishing", "Remote APIs"]:
        if forbidden not in combined_docs:
            errors.append(f"REGISTRY_DOCS: docs must state no {forbidden}")
    return errors


def _validate_compatibility_standard(root: Path) -> list[str]:
    errors: list[str] = []
    errors.extend(_validate_files(root, REQUIRED_COMPATIBILITY_SPEC, "COMPATIBILITY"))
    errors.extend(_validate_files(root, REQUIRED_COMPATIBILITY_DOCS, "COMPATIBILITY_DOCS"))

    required_components = [
        "BrainPack Version",
        "Reference Engine Version",
        "SDK Version",
        "Plugin API Version",
        "Plugin Runtime Version",
        "Registry Specification Version",
        "Official Plugin Version",
        "Community Plugin Version",
    ]
    matrix_path = root / "spec/compatibility/compatibility-matrix.md"
    if matrix_path.is_file():
        matrix = matrix_path.read_text(encoding="utf-8")
        for component in required_components:
            if component not in matrix:
                errors.append(f"COMPATIBILITY: matrix missing {component}")
        for field in [
            "Component",
            "Current Version",
            "Minimum Supported Version",
            "Maximum Tested Version",
            "Compatibility Status",
            "Migration Required",
            "Certification",
        ]:
            if field not in matrix:
                errors.append(f"COMPATIBILITY: matrix missing report field {field}")

    policy_path = root / "spec/compatibility/compatibility-policy.md"
    if policy_path.is_file():
        policy = policy_path.read_text(encoding="utf-8")
        for section in [
            "Backward Compatibility",
            "Forward Compatibility",
            "Breaking Changes",
            "Deprecated Features",
            "Migration Policy",
            "Semantic Versioning",
        ]:
            if section not in policy:
                errors.append(f"COMPATIBILITY: policy missing {section}")

    testing_path = root / "spec/compatibility/compatibility-testing.md"
    if testing_path.is_file():
        testing = testing_path.read_text(encoding="utf-8")
        for relationship in [
            "Plugin ↔ BrainPack",
            "SDK ↔ BrainPack",
            "Runtime ↔ Plugins",
            "Registry ↔ Plugins",
            "Reference Engine ↔ Context",
        ]:
            if relationship not in testing:
                errors.append(f"COMPATIBILITY: testing missing {relationship}")

    version = _read_version(root) if (root / "VERSION").is_file() else ""
    versioning_path = root / "spec/compatibility/compatibility-versioning.md"
    if version and versioning_path.is_file():
        versioning = versioning_path.read_text(encoding="utf-8")
        if version not in versioning:
            errors.append(f"COMPATIBILITY: versioning missing release version {version}")
        for component in required_components:
            if component not in versioning:
                errors.append(f"COMPATIBILITY: versioning missing {component}")

    migration_path = root / "spec/compatibility/compatibility-migration.md"
    if migration_path.is_file():
        migration = migration_path.read_text(encoding="utf-8")
        for section in ["Migration Required", "Migration Guide", "Deprecated Features", "Breaking Changes"]:
            if section not in migration:
                errors.append(f"COMPATIBILITY: migration missing {section}")

    combined_docs = "\n".join((root / doc).read_text(encoding="utf-8") for doc in REQUIRED_COMPATIBILITY_DOCS if (root / doc).is_file())
    for phrase in ["maintainers verify compatibility", "plugin authors", "No Runtime Changes", "No Automatic Migration"]:
        if phrase not in combined_docs:
            errors.append(f"COMPATIBILITY_DOCS: docs missing {phrase}")

    return errors


def validate(root: Path | None = None) -> list[str]:
    check_root = root or _repo_root()
    errors: list[str] = []
    errors.extend(_validate_files(check_root, REQUIRED_BPP, "BPP"))
    errors.extend(_validate_files(check_root, REQUIRED_BPS, "BPS"))
    errors.extend(_validate_files(check_root, REQUIRED_BPI, "BPI"))
    errors.extend(_validate_files(check_root, REQUIRED_BPT, "BPT"))
    errors.extend(_validate_files(check_root, REQUIRED_ARCHITECTURE, "BPA"))
    errors.extend(_validate_files(check_root, REQUIRED_REFERENCE, "REFERENCE"))
    errors.extend(_validate_plugin_standard(check_root))
    errors.extend(_validate_rfc_standard(check_root))
    errors.extend(_validate_registry_standard(check_root))
    errors.extend(_validate_compatibility_standard(check_root))
    errors.extend(_validate_json_schemas(check_root))
    return errors


def _read_version(root: Path) -> str:
    return (root / "VERSION").read_text(encoding="utf-8").strip()


def _validate_package_metadata(root: Path, version: str) -> list[str]:
    errors: list[str] = []
    required = ["description", "repository", "keywords", "author", "license", "homepage", "bugs", "publishConfig", "files", "exports"]
    package_files = [
        "package.json",
        "packages/reference-engine/package.json",
        "packages/detector/package.json",
        "packages/extractor/package.json",
        "packages/classifier/package.json",
        "packages/optimizer/package.json",
        "packages/profiles/package.json",
        "packages/plugin-api/package.json",
        "packages/plugin-runtime/package.json",
        "packages/pdk/package.json",
        "packages/acceptance/package.json",
        "packages/sdk/package.json",
        "packages/cli-ui/package.json",
        "packages/cli/package.json",
        "packages/plugin-flutter/package.json",
        "packages/plugin-supabase/package.json",
        "packages/plugin-firebase/package.json",
        "packages/plugin-git/package.json",
        "packages/plugin-docker/package.json",
        "packages/plugin-github-actions/package.json",
        "packages/plugin-openapi/package.json",
        "packages/plugin-react/package.json",
        "packages/plugin-nextjs/package.json",
        "packages/plugin-nodejs/package.json",
        "packages/plugin-python/package.json",
        "packages/plugin-go/package.json",
    ]
    for file_name in package_files:
        path = root / file_name
        try:
            package = json.loads(path.read_text(encoding="utf-8"))
        except Exception as exc:
            errors.append(f"PACKAGE: cannot read {file_name}: {exc}")
            continue
        if package.get("version") != version:
            errors.append(f"VERSION: {file_name} version {package.get('version')} != {version}")
        for key in required:
            if key not in package:
                errors.append(f"PACKAGE: {file_name} missing {key}")
        if file_name not in {"package.json", "packages/cli/package.json"} and "types" not in package:
            errors.append(f"PACKAGE: {file_name} missing types")
        scripts = package.get("scripts")
        if not isinstance(scripts, dict) or scripts.get("prepublishOnly") != "pnpm build":
            errors.append(f"PACKAGE: {file_name} missing prepublishOnly build hook")
        if file_name.startswith("packages/"):
            package_dir = path.parent
            for required_file in ["README.md", "LICENSE", "CHANGELOG.md"]:
                if not (package_dir / required_file).is_file():
                    errors.append(f"PACKAGE: {package_dir.relative_to(root)} missing {required_file}")
            for required_dir in ["src", "tests"]:
                if not (package_dir / required_dir).is_dir():
                    errors.append(f"PACKAGE: {package_dir.relative_to(root)} missing {required_dir}/")
    workspace = (root / "pnpm-workspace.yaml").read_text(encoding="utf-8")
    if 'packages/*' not in workspace:
        errors.append("WORKSPACE: pnpm-workspace.yaml must include packages/*")
    return errors


def _validate_ignored_files(root: Path) -> list[str]:
    errors: list[str] = []
    gitignore_patterns = [
        "node_modules/",
        "dist/",
        "coverage/",
        ".cache/",
        ".turbo/",
        ".next/",
        ".vscode/",
        ".idea/",
        ".DS_Store",
        "*.tsbuildinfo",
        ".env",
        ".env.*",
        ".brain/cache/",
        ".brain/context/",
        ".brain/tmp/",
        "reports/",
        "benchmarks/*.json",
        "*.log",
        "pnpm-debug.log*",
        "npm-debug.log*",
        "yarn-error.log*",
        "packages/*/dist/",
    ]
    npmignore_patterns = [
        "node_modules/",
        ".brain/",
        "**/.brain/cache/",
        "**/.brain/context/",
        "**/.brain/history/",
        "**/.brain/tmp/",
        "brainpack-lab/projects/**/.brain/",
        "brainpack-lab/reports/*.json",
        "brainpack-lab/reports/*.md",
        "brainpack-lab/reports/*.svg",
        "brainpack-lab/benchmarks/*.json",
        "brainpack-lab/benchmarks/*.md",
        "real-world-validation/reports/*.json",
        "real-world-validation/reports/*.md",
        "**pycache**/",
        "**/**pycache**/",
        "*.pyc",
        "*.pyo",
        "tests/",
        "packages/*/src/**/*.test.ts",
        "packages/*/dist/**/*.test.js",
        "packages/*/dist/**/*.test.d.ts",
        "packages/*/tests/",
        ".DS_Store",
        ".idea/",
        ".vscode/",
        "*.log",
        "npm-debug.log*",
        "pnpm-debug.log*",
        "yarn-error.log*",
        "*.tgz",
        "coverage/",
        ".cache/",
        ".turbo/",
        ".next/",
        ".vercel/",
    ]
    ignore_requirements = {
        ".gitignore": gitignore_patterns,
        ".npmignore": npmignore_patterns,
    }
    for file_name, patterns in ignore_requirements.items():
        content = (root / file_name).read_text(encoding="utf-8")
        for pattern in patterns:
            if pattern not in content:
                errors.append(f"IGNORE: {file_name} missing {pattern}")
    return errors


def _npm_pack_files(root: Path) -> tuple[list[str], str | None]:
    try:
        result = subprocess.run(
            ["npm", "pack", "--dry-run", "--json"],
            cwd=root,
            text=True,
            capture_output=True,
            check=False,
        )
    except Exception as exc:
        return [], str(exc)
    if result.returncode != 0:
        return [], result.stderr.strip() or result.stdout.strip() or "npm pack dry run failed"
    try:
        parsed = json.loads(result.stdout)
    except Exception as exc:
        return [], f"cannot parse npm pack dry-run output: {exc}"
    if not isinstance(parsed, list) or not parsed:
        return [], "npm pack dry-run returned no package data"
    files = parsed[0].get("files", [])
    if not isinstance(files, list):
        return [], "npm pack dry-run returned invalid files data"
    paths = [str(item.get("path", "")).replace("\\", "/") for item in files if isinstance(item, dict) and item.get("path")]
    return sorted(paths), None


def _validate_npm_pack_hygiene(root: Path) -> list[str]:
    errors: list[str] = []
    files, pack_error = _npm_pack_files(root)
    if pack_error:
        return [f"NPM PACK: {pack_error}"]
    forbidden_patterns = [
        ".brain/cache/*",
        ".brain/context/*",
        ".brain/history/*",
        ".brain/tmp/*",
        "**/.brain/cache/*",
        "**/.brain/context/*",
        "**/.brain/history/*",
        "**/.brain/tmp/*",
        "**/__pycache__/*",
        "**/*pycache*/*",
        "*.pyc",
        "**/*.pyc",
        "*.pyo",
        "**/*.pyo",
        "*.tgz",
        "**/*.tgz",
        "brainpack-lab/projects/**/.brain/*",
        "brainpack-lab/reports/*.json",
        "brainpack-lab/reports/*.md",
        "brainpack-lab/reports/*.svg",
        "brainpack-lab/benchmarks/*.json",
        "brainpack-lab/benchmarks/*.md",
        "real-world-validation/reports/*.json",
        "real-world-validation/reports/*.md",
        "packages/*/dist/**/*.test.js",
        "packages/*/dist/**/*.test.d.ts",
    ]
    for file_name in files:
        if file_name.endswith("/reports/README.md"):
            continue
        if any(fnmatch(file_name, pattern) for pattern in forbidden_patterns):
            errors.append(f"NPM PACK: generated or nonpublishable file included: {file_name}")

    required_files = [
        "README.md",
        "LICENSE",
        "CHANGELOG.md",
        "SECURITY.md",
        "VERSION",
        "brainpack",
        "package.json",
        "real-world-validation/projects.json",
    ]
    if (root / "README_FULL.md").is_file():
        required_files.append("README_FULL.md")
    for file_name in required_files:
        if file_name not in files:
            errors.append(f"NPM PACK: required file missing from package: {file_name}")

    package_dirs = sorted(path.parent for path in root.glob("packages/*/package.json"))
    for package_dir in package_dirs:
        relative = package_dir.relative_to(root).as_posix()
        for file_name in ["package.json", "README.md", "LICENSE", "CHANGELOG.md"]:
            expected = f"{relative}/{file_name}"
            if (package_dir / file_name).is_file() and expected not in files:
                errors.append(f"NPM PACK: required package file missing: {expected}")
        if (package_dir / "dist").is_dir() and not any(path.startswith(f"{relative}/dist/") for path in files):
            errors.append(f"NPM PACK: package dist missing: {relative}/dist/")
        if (package_dir / "plugin.json").is_file() and f"{relative}/plugin.json" not in files:
            errors.append(f"NPM PACK: plugin manifest missing: {relative}/plugin.json")
    return errors


def _tracked_files(root: Path) -> list[str]:
    if not (root / ".git").exists():
        return []
    try:
        result = subprocess.run(["git", "ls-files"], cwd=root, text=True, capture_output=True, check=False)
    except Exception:
        return []
    if result.returncode != 0:
        return []
    return [line.strip() for line in result.stdout.splitlines() if line.strip()]


def _validate_tracked_hygiene(root: Path) -> list[str]:
    errors: list[str] = []
    tracked = _tracked_files(root)
    forbidden_fragments = [
        "/dist/",
        "node_modules/",
        ".brain/cache/",
        ".brain/context/",
        ".brain/tmp/",
        ".brainpack/",
        "__pycache__/",
    ]
    forbidden_suffixes = [".tmp", ".temp", ".log", ".tsbuildinfo"]
    for file_name in tracked:
        normalized = file_name.replace("\\", "/")
        if normalized.startswith("dist/") or any(fragment in normalized for fragment in forbidden_fragments):
            errors.append(f"TRACKED: generated or dependency file is tracked: {file_name}")
        if any(normalized.endswith(suffix) for suffix in forbidden_suffixes):
            errors.append(f"TRACKED: temporary file is tracked: {file_name}")
    return errors


def _validate_versions(root: Path, version: str) -> list[str]:
    errors: list[str] = []
    for template in TEMPLATES:
        brain_path = root / "brainpacks" / template / "brain.json"
        try:
            brain = json.loads(brain_path.read_text(encoding="utf-8"))
        except Exception as exc:
            errors.append(f"STARTER: cannot read {brain_path}: {exc}")
            continue
        if brain.get("version") != version:
            errors.append(f"VERSION: {brain_path} version {brain.get('version')} != {version}")
    cache_source = (root / "packages/reference-engine/src/cache.ts").read_text(encoding="utf-8")
    if "../../../VERSION" not in cache_source:
        errors.append("VERSION: cache.ts must read VERSION")
    return errors


def _validate_starter_brains(root: Path) -> list[str]:
    errors: list[str] = []
    for template in TEMPLATES:
        template_dir = root / "brainpacks" / template
        if not template_dir.is_dir():
            errors.append(f"STARTER: missing brainpacks/{template}")
            continue
        for file_name in TEMPLATE_FILES:
            path = template_dir / file_name
            if not path.is_file() or path.stat().st_size == 0:
                errors.append(f"STARTER: missing or empty {path.relative_to(root)}")
    return errors


def _validate_examples(root: Path) -> list[str]:
    errors: list[str] = []
    for example in EXAMPLES:
        example_dir = root / "examples" / example
        for file_name in [
            "README.md",
            "expected/provider-context.example.json",
            "expected/metrics.json",
            "expected/validation.txt",
        ]:
            path = example_dir / file_name
            if not path.is_file() or path.stat().st_size == 0:
                errors.append(f"EXAMPLE: missing or empty {path.relative_to(root)}")
    return errors


def _validate_lab(root: Path) -> list[str]:
    errors: list[str] = []
    lab_root = root / "brainpack-lab"
    for directory in ["projects", "expected", "benchmarks", "reports"]:
        if not (lab_root / directory).is_dir():
            errors.append(f"LAB: missing brainpack-lab/{directory}")
    for project in LAB_PROJECTS:
        if not (lab_root / "projects" / project).is_dir():
            errors.append(f"LAB: missing project {project}")
        expected_dir = lab_root / "expected" / project
        for file_name in LAB_GOLDEN_FILES:
            path = expected_dir / file_name
            if not path.is_file() or path.stat().st_size == 0:
                errors.append(f"LAB: missing or empty expected/{project}/{file_name}")
                continue
            try:
                json.loads(path.read_text(encoding="utf-8"))
            except Exception as exc:
                errors.append(f"LAB: invalid JSON expected/{project}/{file_name}: {exc}")
    return errors


def _validate_real_world_validation(root: Path) -> list[str]:
    errors: list[str] = []
    validation_root = root / "real-world-validation"
    for directory in ["expected", "reports", "scripts"]:
        if not (validation_root / directory).is_dir():
            errors.append(f"REAL_WORLD: missing real-world-validation/{directory}")
    catalog_path = validation_root / "projects.json"
    try:
        catalog = json.loads(catalog_path.read_text(encoding="utf-8"))
    except Exception as exc:
        return [f"REAL_WORLD: cannot read projects.json: {exc}"]
    projects = catalog.get("projects")
    if not isinstance(projects, list):
        return ["REAL_WORLD: projects must be an array"]
    required_fields = [
        "id",
        "name",
        "category",
        "framework",
        "language",
        "repositoryUrl",
        "localPath",
        "validationCommands",
        "expectedDetections",
        "expectedPlugins",
        "expectedMinimumKnowledgeUnits",
        "expectedMinimumScore",
        "notes",
    ]
    required_categories = {
        "Flutter",
        "React",
        "Next.js",
        "Vue",
        "Angular",
        "Node.js",
        "FastAPI",
        "Django",
        "Flask",
        "Go",
        "Rust",
        "Java",
        "Spring",
        "C#",
        "Unity",
        "Godot",
        "Arduino",
        "Docker",
        "Supabase",
        "Firebase",
    }
    ids: set[str] = set()
    categories: set[str] = set()
    for index, project in enumerate(projects):
        if not isinstance(project, dict):
            errors.append(f"REAL_WORLD: project[{index}] must be an object")
            continue
        for field in required_fields:
            if field not in project:
                errors.append(f"REAL_WORLD: project[{index}] missing {field}")
        project_id = project.get("id")
        if isinstance(project_id, str):
            if project_id in ids:
                errors.append(f"REAL_WORLD: duplicate id {project_id}")
            ids.add(project_id)
        else:
            errors.append(f"REAL_WORLD: project[{index}] id must be a string")
        category = project.get("category")
        if isinstance(category, str):
            categories.add(category)
        commands = project.get("validationCommands")
        if not isinstance(commands, list) or commands != ["detect", "extract", "classify", "analyze", "optimize", "certify"]:
            errors.append(f"REAL_WORLD: {project_id} validationCommands must use the official command order")
        if not isinstance(project.get("expectedDetections"), list):
            errors.append(f"REAL_WORLD: {project_id} expectedDetections must be an array")
        if not isinstance(project.get("expectedPlugins"), list):
            errors.append(f"REAL_WORLD: {project_id} expectedPlugins must be an array")
        if not isinstance(project.get("expectedMinimumKnowledgeUnits"), int):
            errors.append(f"REAL_WORLD: {project_id} expectedMinimumKnowledgeUnits must be an integer")
        if not isinstance(project.get("expectedMinimumScore"), int):
            errors.append(f"REAL_WORLD: {project_id} expectedMinimumScore must be an integer")
    missing = sorted(required_categories - categories)
    if missing:
        errors.append(f"REAL_WORLD: missing categories {', '.join(missing)}")
    expected_path = validation_root / "expected" / "catalog-expectations.json"
    try:
        expected = json.loads(expected_path.read_text(encoding="utf-8"))
        if expected.get("networkAccess") != "disabled":
            errors.append("REAL_WORLD: expected metadata must state networkAccess disabled")
    except Exception as exc:
        errors.append(f"REAL_WORLD: invalid expected/catalog-expectations.json: {exc}")
    return errors


def validate_registry_file(root: Path, registry_path: Path | None = None) -> list[str]:
    errors: list[str] = []
    path = registry_path or root / "brainpacks" / "official" / "registry.json"
    try:
        registry = json.loads(path.read_text(encoding="utf-8"))
    except Exception as exc:
        return [f"REGISTRY: cannot read {path}: {exc}"]

    brains = registry.get("brains")
    if not isinstance(brains, list):
        return ["REGISTRY: brains must be an array"]

    if registry_path is None and registry.get("version") != _read_version(root):
        errors.append(f"REGISTRY: version {registry.get('version')} != {_read_version(root)}")

    ids: set[str] = set()
    for index, brain in enumerate(brains):
        if not isinstance(brain, dict):
            errors.append(f"REGISTRY: brain[{index}] must be an object")
            continue
        for field in REGISTRY_REQUIRED_FIELDS:
            if field not in brain:
                errors.append(f"REGISTRY: brain[{index}] missing {field}")
        brain_id = brain.get("id")
        if isinstance(brain_id, str):
            if brain_id in ids:
                errors.append(f"REGISTRY: duplicate id {brain_id}")
            ids.add(brain_id)
        else:
            errors.append(f"REGISTRY: brain[{index}] id must be a string")
        if brain.get("category") not in REGISTRY_CATEGORIES:
            errors.append(f"REGISTRY: {brain_id} has invalid category {brain.get('category')}")
        version = brain.get("version")
        if not isinstance(version, str) or not version.count(".") == 2:
            errors.append(f"REGISTRY: {brain_id} has invalid version {version}")
        if brain.get("official") is not True:
            errors.append(f"REGISTRY: {brain_id} official must be true")
        documentation = brain.get("documentation")
        if not isinstance(documentation, str) or not (root / documentation).is_file():
            errors.append(f"REGISTRY: {brain_id} documentation missing: {documentation}")
        for array_field in ["supportedProviders", "supportedPlatforms", "supportedLanguages"]:
            if not isinstance(brain.get(array_field), list) or not brain.get(array_field):
                errors.append(f"REGISTRY: {brain_id} {array_field} must be a non-empty array")

    return errors


def _validate_contract_consistency(root: Path) -> list[str]:
    errors: list[str] = []
    provider_bpi = (root / "spec/bpi/provider.ts").read_text(encoding="utf-8")
    types = (root / "packages/reference-engine/src/types.ts").read_text(encoding="utf-8")
    for field in ["id", "contextId", "provider", "content", "unitIds", "createdAt"]:
        if f"{field}:" not in provider_bpi or f"{field}:" not in types:
            errors.append(f"CONTRACT: ProviderContext missing canonical field {field}")
    forbidden_aliases = [
        "compiledContextHash",
        "estimatedTokensBefore",
        "estimatedTokensAfter",
        "duplicateUnitsRemoved",
        "optimizedUnits",
        "collectedUnits",
    ]
    for alias in forbidden_aliases:
        if alias in types:
            errors.append(f"CONTRACT: implementation still exposes alias {alias}")
    return errors


def _validate_documentation(root: Path, version: str) -> list[str]:
    errors: list[str] = []
    docs = [
        root / "README.md",
        root / "docs/quick-start.md",
        root / "docs/architecture.md",
        root / "docs/reference-engine.md",
        root / "docs/release-v0.1.md",
    ]
    combined = "\n".join(path.read_text(encoding="utf-8") for path in docs)
    if "does not require an init command" in combined:
        errors.append("DOCS: quick start contradicts brainpack init")
    if "Foundation is in architecture freeze" in combined:
        errors.append("DOCS: architecture status must say Foundation is complete")
    if version not in combined:
        errors.append(f"DOCS: version {version} is not documented")
    return errors


def validate_release(root: Path | None = None) -> list[str]:
    check_root = root or _repo_root()
    errors = validate(check_root)
    errors.extend(_validate_files(check_root, REQUIRED_RELEASE_FILES, "RELEASE"))
    if not (check_root / "VERSION").is_file():
        return errors
    version = _read_version(check_root)
    errors.extend(_validate_package_metadata(check_root, version))
    errors.extend(_validate_ignored_files(check_root))
    errors.extend(_validate_tracked_hygiene(check_root))
    errors.extend(_validate_npm_pack_hygiene(check_root))
    errors.extend(_validate_versions(check_root, version))
    errors.extend(_validate_starter_brains(check_root))
    errors.extend(_validate_examples(check_root))
    errors.extend(_validate_lab(check_root))
    errors.extend(_validate_real_world_validation(check_root))
    errors.extend(validate_registry_file(check_root))
    errors.extend(_validate_contract_consistency(check_root))
    errors.extend(_validate_documentation(check_root, version))
    return errors


def main(argv: list[str] | None = None) -> int:
    args = argv if argv is not None else sys.argv[1:]
    if args not in (["spec", "validate"], ["release", "validate"]):
        print("Usage: brainpack spec validate | brainpack release validate", file=sys.stderr)
        return 2

    is_release = args == ["release", "validate"]
    errors = validate_release() if is_release else validate()
    if errors:
        print("BrainPack release validation failed:" if is_release else "BrainPack spec validation failed:")
        for error in errors:
            print(f"- {error}")
        return 1

    print("BrainPack release validation passed." if is_release else "BrainPack spec validation passed.")
    print(f"BPP documents: {len(REQUIRED_BPP)}")
    print(f"BPS JSON schemas: {len(REQUIRED_BPS)}")
    print(f"BPI files: {len(REQUIRED_BPI)}")
    print(f"BPT documents: {len(REQUIRED_BPT)}")
    print(f"BPA architecture documents: {len(REQUIRED_ARCHITECTURE)}")
    print(f"Reference contract documents: {len(REQUIRED_REFERENCE)}")
    print(f"Plugin standard documents: {len(REQUIRED_PLUGIN_SPEC)}")
    print(f"RFC documents: {len(REQUIRED_RFC)}")
    print(f"Registry specification documents: {len(REQUIRED_REGISTRY_SPEC)}")
    print(f"Compatibility specification documents: {len(REQUIRED_COMPATIBILITY_SPEC)}")
    if is_release:
        print(f"Release version: {_read_version(_repo_root())}")
        print(f"Starter Brains: {len(TEMPLATES)}")
        print(f"Examples: {len(EXAMPLES)}")
        registry = json.loads((_repo_root() / "brainpacks" / "official" / "registry.json").read_text(encoding="utf-8"))
        print(f"Official Registry Brains: {len(registry['brains'])}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
