import tempfile
import unittest
from pathlib import Path

from tools import spec_validate


class SpecValidateTests(unittest.TestCase):
    def test_current_spec_contracts_validate(self) -> None:
        self.assertEqual(spec_validate.validate(), [])

    def test_missing_required_file_reports_error(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            errors = spec_validate.validate(Path(tmp))

        self.assertTrue(any("missing spec/bpp/BPP-000-index.md" in error for error in errors))


if __name__ == "__main__":
    unittest.main()
