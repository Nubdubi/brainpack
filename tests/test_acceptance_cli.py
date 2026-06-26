import subprocess
import tempfile
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


class AcceptanceCliTests(unittest.TestCase):
    def test_acceptance_cli_runs_against_generated_plugin_path(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            create = subprocess.run(
                [str(ROOT / "brainpack"), "plugin", "create", "accepted-plugin"],
                cwd=tmp,
                text=True,
                capture_output=True,
                check=False,
            )
            self.assertEqual(create.returncode, 0, create.stderr)
            plugin_root = Path(tmp) / "accepted-plugin"

            result = subprocess.run(
                [str(ROOT / "brainpack"), "acceptance", str(plugin_root)],
                cwd=tmp,
                text=True,
                capture_output=True,
                check=False,
            )

            self.assertEqual(result.returncode, 0, result.stderr)
            self.assertIn("Acceptance Report", result.stdout)
            self.assertIn("Badge:", result.stdout)
            self.assertIn("Certification:", result.stdout)
            self.assertTrue((plugin_root / ".brainpack" / "acceptance" / "acceptance-report.md").is_file())
            self.assertTrue((plugin_root / ".brainpack" / "acceptance" / "acceptance-badge.md").is_file())

    def test_acceptance_help_documents_supported_targets(self) -> None:
        result = subprocess.run(
            [str(ROOT / "brainpack"), "acceptance", "--help"],
            cwd=ROOT,
            text=True,
            capture_output=True,
            check=False,
        )

        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("brainpack acceptance react", result.stdout)
        self.assertIn("brainpack acceptance path/to/plugin", result.stdout)


if __name__ == "__main__":
    unittest.main()
