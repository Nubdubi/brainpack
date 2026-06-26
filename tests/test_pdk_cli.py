import subprocess
import tempfile
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


class PdkCliTests(unittest.TestCase):
    def test_plugin_create_and_pdk_commands(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            create = subprocess.run(
                [str(ROOT / "brainpack"), "plugin", "create", "sample-plugin", "--template", "framework"],
                cwd=tmp,
                text=True,
                capture_output=True,
                check=False,
            )
            self.assertEqual(create.returncode, 0, create.stderr)
            plugin_root = Path(tmp) / "sample-plugin"
            self.assertTrue((plugin_root / "plugin.json").is_file())
            self.assertTrue((plugin_root / ".github" / "workflows" / "plugin-ci.yml").is_file())

            for command, expected in [
                ("lint", "Plugin lint passed."),
                ("test", "Plugin test passed."),
                ("doctor", "Plugin doctor passed."),
                ("package", "Plugin package created."),
            ]:
                with self.subTest(command=command):
                    result = subprocess.run(
                        [str(ROOT / "brainpack"), "plugin", command],
                        cwd=plugin_root,
                        text=True,
                        capture_output=True,
                        check=False,
                    )
                    self.assertEqual(result.returncode, 0, result.stderr)
                    self.assertIn(expected, result.stdout)

            self.assertTrue((plugin_root / "dist" / "brainpack-plugin" / "package-summary.json").is_file())


if __name__ == "__main__":
    unittest.main()
