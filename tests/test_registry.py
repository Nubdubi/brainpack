import json
import subprocess
import tempfile
import unittest
from pathlib import Path

from tools.spec_validate import validate_registry_file


ROOT = Path(__file__).resolve().parents[1]


class RegistryTests(unittest.TestCase):
    def test_registry_validates(self) -> None:
        self.assertEqual(validate_registry_file(ROOT), [])

    def test_duplicate_registry_ids_are_detected(self) -> None:
        registry_path = ROOT / "brainpacks" / "official" / "registry.json"
        registry = json.loads(registry_path.read_text(encoding="utf-8"))
        registry["brains"].append(dict(registry["brains"][0]))

        with tempfile.TemporaryDirectory() as tmp:
            duplicate_path = Path(tmp) / "registry.json"
            duplicate_path.write_text(json.dumps(registry), encoding="utf-8")
            errors = validate_registry_file(ROOT, duplicate_path)

        self.assertTrue(any("duplicate id" in error for error in errors))

    def test_registry_cli_lists_official_brains(self) -> None:
        result = subprocess.run(
            [str(ROOT / "brainpack"), "registry"],
            cwd=ROOT,
            text=True,
            capture_output=True,
            check=False,
        )

        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("Official Starter Brains: 42", result.stdout)
        self.assertIn("react | React | Frontend", result.stdout)

    def test_search_cli_finds_local_registry_entries(self) -> None:
        result = subprocess.run(
            [str(ROOT / "brainpack"), "search", "python"],
            cwd=ROOT,
            text=True,
            capture_output=True,
            check=False,
        )

        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("python | Python | Programming Languages", result.stdout)
        self.assertIn("fastapi | FastAPI | Backend", result.stdout)

    def test_list_cli_reports_installed_starter_brain(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            init_result = subprocess.run(
                [str(ROOT / "brainpack"), "init", "react"],
                cwd=tmp,
                text=True,
                capture_output=True,
                check=False,
            )
            self.assertEqual(init_result.returncode, 0, init_result.stderr)

            list_result = subprocess.run(
                [str(ROOT / "brainpack"), "list"],
                cwd=tmp,
                text=True,
                capture_output=True,
                check=False,
            )

        self.assertEqual(list_result.returncode, 0, list_result.stderr)
        self.assertIn("Installed Starter Brain", list_result.stdout)
        self.assertIn("- brain.json", list_result.stdout)


if __name__ == "__main__":
    unittest.main()
