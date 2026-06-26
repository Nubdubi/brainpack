import json
import subprocess
import tempfile
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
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
REQUIRED_FILES = [
    "README.md",
    "brain.json",
    "architecture.md",
    "rules.md",
    "workflow.md",
    "knowledge.md",
    "examples.md",
]


class StarterBrainTests(unittest.TestCase):
    def test_starter_brains_are_complete(self) -> None:
        for template in TEMPLATES:
            with self.subTest(template=template):
                template_dir = ROOT / "brainpacks" / template
                self.assertTrue(template_dir.is_dir())
                for file_name in REQUIRED_FILES:
                    path = template_dir / file_name
                    self.assertTrue(path.is_file(), f"missing {path}")
                    self.assertGreater(path.stat().st_size, 0)

                brain = json.loads((template_dir / "brain.json").read_text(encoding="utf-8"))
                self.assertEqual(brain["name"], template)
                self.assertEqual(brain["version"], "0.1.1")

    def test_init_copies_starter_brain_locally(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            result = subprocess.run(
                [str(ROOT / "brainpack"), "init", "react"],
                cwd=tmp,
                text=True,
                capture_output=True,
                check=False,
            )

            self.assertEqual(result.returncode, 0, result.stderr)
            self.assertIn("Starter Brain initialized: react", result.stdout)
            target = Path(tmp) / ".brain" / "starter-brain"
            for file_name in REQUIRED_FILES:
                self.assertTrue((target / file_name).is_file())

            brain = json.loads((target / "brain.json").read_text(encoding="utf-8"))
            self.assertEqual(brain["name"], "react")

    def test_unknown_template_fails_cleanly(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            result = subprocess.run(
                [str(ROOT / "brainpack"), "init", "unknown"],
                cwd=tmp,
                text=True,
                capture_output=True,
                check=False,
            )

            self.assertEqual(result.returncode, 1)
            self.assertIn("Unknown Starter Brain: unknown", result.stderr)


if __name__ == "__main__":
    unittest.main()
