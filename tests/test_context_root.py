import json
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
FIXTURES = ROOT / "tests" / "detection-fixtures"


class ContextRootResolutionTests(unittest.TestCase):
    def copy_fixture(self, name: str) -> tuple[tempfile.TemporaryDirectory[str], Path]:
        tmp = tempfile.TemporaryDirectory()
        project = Path(tmp.name) / name
        shutil.copytree(FIXTURES / name, project)
        return tmp, project

    def test_context_uses_current_working_directory(self) -> None:
        tmp, project = self.copy_fixture("flutter")
        with tmp:
            shutil.rmtree(ROOT / ".brain" / "context", ignore_errors=True)
            result = subprocess.run(
                [str(ROOT / "brainpack"), "context", "--provider", "generic", "--debug"],
                cwd=project,
                text=True,
                capture_output=True,
                check=False,
            )

            self.assertEqual(result.returncode, 0, result.stderr)
            output_path = project.resolve() / ".brain" / "context" / "provider-context.json"
            self.assertTrue(output_path.is_file())
            self.assertIn(f"Resolved Project Root: {project.resolve()}", result.stdout)
            self.assertIn(f"Compiled Context Path: {output_path}", result.stdout)
            self.assertFalse((ROOT / ".brain" / "context" / "provider-context.json").is_file())
            context = json.loads(output_path.read_text(encoding="utf-8"))
            self.assertIn("# Flutter Fixture", context["content"])
            self.assertNotIn("BPP-001A", context["content"])

    def test_context_project_root_argument_has_priority(self) -> None:
        tmp, project = self.copy_fixture("go")
        with tmp:
            cwd_project = Path(tmp.name) / "python"
            shutil.copytree(FIXTURES / "python", cwd_project)
            result = subprocess.run(
                [str(ROOT / "brainpack"), "context", "--project-root", str(project), "--provider", "generic", "--debug"],
                cwd=cwd_project,
                text=True,
                capture_output=True,
                check=False,
            )

            self.assertEqual(result.returncode, 0, result.stderr)
            output_path = project.resolve() / ".brain" / "context" / "provider-context.json"
            self.assertTrue(output_path.is_file())
            self.assertFalse((cwd_project / ".brain" / "context" / "provider-context.json").exists())
            self.assertIn(f"Resolved Project Root: {project.resolve()}", result.stdout)

    def test_context_output_belongs_to_target_project_for_common_fixtures(self) -> None:
        expected_terms = {
            "flutter": "Flutter",
            "nextjs": "Next.js",
            "react": "React",
            "go": "Go",
            "python": "Python",
        }
        for fixture, term in expected_terms.items():
            with self.subTest(fixture=fixture):
                tmp, project = self.copy_fixture(fixture)
                with tmp:
                    result = subprocess.run(
                        [str(ROOT / "brainpack"), "context", "--project-root", str(project), "--provider", "generic", "--json"],
                        cwd=ROOT,
                        text=True,
                        capture_output=True,
                        check=False,
                    )
                    self.assertEqual(result.returncode, 0, result.stderr)
                    summary = json.loads(result.stdout)
                    output_path = Path(summary["outputPath"])
                    self.assertEqual(output_path, project.resolve() / ".brain" / "context" / "provider-context.json")
                    self.assertTrue(output_path.is_file())
                    context = json.loads(output_path.read_text(encoding="utf-8"))
                    self.assertIn(term, context["content"])
                    self.assertNotIn("/Users/mac/Desktop/brainpack/spec", context["content"])


if __name__ == "__main__":
    unittest.main()
