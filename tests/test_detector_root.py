import subprocess
import tempfile
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
FIXTURES = ROOT / "tests" / "detection-fixtures"


class DetectorRootResolutionTests(unittest.TestCase):
    def test_brainpack_detect_uses_current_working_directory(self) -> None:
        project_root = FIXTURES / "flutter"
        result = subprocess.run(
            [str(ROOT / "brainpack"), "detect", "--debug"],
            cwd=project_root,
            text=True,
            capture_output=True,
            check=False,
        )

        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn(f"Current Working Directory: {project_root}", result.stdout)
        self.assertIn(f"Resolved Project Root: {project_root}", result.stdout)
        self.assertIn("Framework: Flutter", result.stdout)
        self.assertIn("Files Scanned:", result.stdout)
        self.assertIn("Detection Rules Triggered:", result.stdout)
        self.assertIn("Detector Version:", result.stdout)
        self.assertNotIn("TypeScript", result.stdout)
        self.assertNotIn("pnpm-lock.yaml", result.stdout)

    def test_brainpack_detect_project_root_argument_has_priority(self) -> None:
        project_root = FIXTURES / "go"
        result = subprocess.run(
            [str(ROOT / "brainpack"), "detect", "--project-root", str(project_root), "--debug"],
            cwd=FIXTURES / "flutter",
            text=True,
            capture_output=True,
            check=False,
        )

        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn(f"Resolved Project Root: {project_root}", result.stdout)
        self.assertIn("Programming language: Go", result.stdout)
        self.assertNotIn("Framework: Flutter", result.stdout)

    def test_brainpack_detect_unsupported_project_fails_fast(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            result = subprocess.run(
                [str(ROOT / "brainpack"), "detect", "--debug"],
                cwd=tmp,
                text=True,
                capture_output=True,
                check=False,
            )

        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("No supported project detected.", result.stdout)
        self.assertIn("Files Scanned: none", result.stdout)
        self.assertIn("Detection Rules Triggered: none", result.stdout)


if __name__ == "__main__":
    unittest.main()
