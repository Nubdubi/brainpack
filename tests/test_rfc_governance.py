import unittest
from pathlib import Path

from tools import spec_validate


ROOT = Path(__file__).resolve().parents[1]


class RfcGovernanceTests(unittest.TestCase):
    def test_rfc_documents_validate(self) -> None:
        self.assertEqual(spec_validate.validate(), [])

    def test_rfc_process_defines_lifecycle_and_categories(self) -> None:
        content = (ROOT / "spec/rfc/RFC-000-process.md").read_text(encoding="utf-8")
        for status in spec_validate.RFC_LIFECYCLE:
            self.assertIn(status, content)
        for category in spec_validate.RFC_CATEGORIES:
            self.assertIn(category, content)

    def test_breaking_change_policy_has_required_conditions(self) -> None:
        content = (ROOT / "spec/rfc/RFC-003-breaking-changes.md").read_text(encoding="utf-8")
        for requirement in ["RFC", "Migration Guide", "Acceptance", "Major version"]:
            self.assertIn(requirement, content)


if __name__ == "__main__":
    unittest.main()
