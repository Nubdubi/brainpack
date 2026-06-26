import json
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


class CliPackagingTests(unittest.TestCase):
    def test_cli_package_owns_brainpack_bin(self) -> None:
        package = json.loads((ROOT / "packages" / "cli" / "package.json").read_text(encoding="utf-8"))

        self.assertEqual(package["bin"]["brainpack"], "./brainpack")
        for dependency in [
            "@brainpack/sdk",
            "@brainpack/detector",
            "@brainpack/extractor",
            "@brainpack/acceptance",
            "@brainpack/reference-engine",
            "@brainpack/plugin-api",
            "@brainpack/pdk",
        ]:
            self.assertIn(dependency, package["dependencies"])

    def test_acceptance_package_has_no_cli_entry(self) -> None:
        package = json.loads((ROOT / "packages" / "acceptance" / "package.json").read_text(encoding="utf-8"))

        self.assertNotIn("bin", package)
        self.assertFalse((ROOT / "packages" / "acceptance" / "src" / "cli.ts").exists())
        self.assertFalse((ROOT / "packages" / "acceptance" / "dist" / "cli.js").exists())


if __name__ == "__main__":
    unittest.main()
