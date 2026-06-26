import subprocess
import unittest
from pathlib import Path

from tools import spec_validate


ROOT = Path(__file__).resolve().parents[1]


class PluginStandardTests(unittest.TestCase):
    def test_plugin_standard_validates(self) -> None:
        self.assertEqual(spec_validate.validate(), [])

    def test_plugin_manifest_standard_defines_required_fields(self) -> None:
        content = (ROOT / "spec/plugins/plugin-manifest.md").read_text(encoding="utf-8")
        for field in spec_validate.PLUGIN_MANIFEST_FIELDS:
            self.assertIn(f"`{field}`", content)

    def test_plugin_capability_standard_defines_supported_capabilities(self) -> None:
        content = (ROOT / "spec/plugins/plugin-capabilities.md").read_text(encoding="utf-8")
        for capability in spec_validate.PLUGIN_CAPABILITIES:
            self.assertIn(f"`{capability}`", content)
        for section in spec_validate.PLUGIN_CAPABILITY_SECTIONS:
            self.assertIn(section, content)

    def test_plugin_cli_reports_no_plugins_for_all_commands(self) -> None:
        for command in ["list", "info", "validate", "self-test"]:
            with self.subTest(command=command):
                result = subprocess.run(
                    [str(ROOT / "brainpack"), "plugin", command],
                    cwd=ROOT,
                    text=True,
                    capture_output=True,
                    check=False,
                )

                self.assertEqual(result.returncode, 0, result.stderr)
                self.assertIn("No plugins installed.", result.stdout)

    def test_plugin_help_documents_commands(self) -> None:
        result = subprocess.run(
            [str(ROOT / "brainpack"), "plugin", "--help"],
            cwd=ROOT,
            text=True,
            capture_output=True,
            check=False,
        )

        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("brainpack plugin", result.stdout)
        self.assertIn("self-test", result.stdout)


if __name__ == "__main__":
    unittest.main()
