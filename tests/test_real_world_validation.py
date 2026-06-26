import json
import subprocess
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


class RealWorldValidationTests(unittest.TestCase):
    def run_cli(self, args: list[str]) -> subprocess.CompletedProcess[str]:
        return subprocess.run(
            [str(ROOT / "brainpack"), *args],
            cwd=ROOT,
            text=True,
            capture_output=True,
            check=False,
        )

    def test_catalog_contains_required_categories(self) -> None:
        catalog = json.loads((ROOT / "real-world-validation" / "projects.json").read_text(encoding="utf-8"))
        categories = {project["category"] for project in catalog["projects"]}

        for category in [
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
        ]:
            self.assertIn(category, categories)

    def test_validate_projects_skips_missing_local_project(self) -> None:
        result = self.run_cli(["validate-projects", "--project", "angular-realworld-example", "--json"])

        self.assertEqual(result.returncode, 0, result.stderr)
        payload = json.loads(result.stdout)
        self.assertEqual(payload["qualityMetrics"]["skippedCount"], 1)
        self.assertEqual(payload["projects"][0]["status"], "SKIPPED")
        self.assertEqual(payload["projects"][0]["reason"], "Local project not found.")

    def test_validate_projects_summary_writes_reports(self) -> None:
        result = self.run_cli(["validate-projects", "--project", "angular-realworld-example", "--summary"])

        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("BrainPack Real-World Validation", result.stdout)
        self.assertTrue((ROOT / "real-world-validation" / "reports" / "validation-report.json").is_file())
        self.assertTrue((ROOT / "real-world-validation" / "reports" / "validation-report.md").is_file())


if __name__ == "__main__":
    unittest.main()
