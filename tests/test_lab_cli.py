import subprocess
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


class LabCliTests(unittest.TestCase):
    def test_regression_passes_against_golden_outputs(self) -> None:
        result = subprocess.run(
            [str(ROOT / "brainpack"), "regression"],
            cwd=ROOT,
            text=True,
            capture_output=True,
            check=False,
        )

        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("BrainPack Lab Regression", result.stdout)
        self.assertIn("Projects: 12", result.stdout)
        self.assertIn("Status: PASS", result.stdout)
        self.assertTrue((ROOT / "brainpack-lab" / "reports" / "regression.json").is_file())
        self.assertTrue((ROOT / "brainpack-lab" / "reports" / "regression.md").is_file())

    def test_benchmark_generates_reports_and_badge_data(self) -> None:
        result = subprocess.run(
            [str(ROOT / "brainpack"), "benchmark"],
            cwd=ROOT,
            text=True,
            capture_output=True,
            check=False,
        )

        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("BrainPack Lab Benchmark", result.stdout)
        self.assertIn("Projects: 12", result.stdout)
        self.assertTrue((ROOT / "brainpack-lab" / "benchmarks" / "benchmark.json").is_file())
        self.assertTrue((ROOT / "brainpack-lab" / "benchmarks" / "benchmark.md").is_file())
        self.assertTrue((ROOT / "brainpack-lab" / "reports" / "badge.json").is_file())


if __name__ == "__main__":
    unittest.main()
