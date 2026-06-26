import subprocess
import tempfile
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


class CliDiagnosticsTests(unittest.TestCase):
    def run_cli(self, args: list[str], cwd: Path | None = None) -> subprocess.CompletedProcess[str]:
        return subprocess.run(
            [str(ROOT / "brainpack"), *args],
            cwd=cwd or ROOT,
            text=True,
            capture_output=True,
            check=False,
        )

    def test_version_command_outputs_component_versions(self) -> None:
        result = self.run_cli(["version"])

        self.assertEqual(result.returncode, 0, result.stderr)
        for label in [
            "BrainPack Version:",
            "Reference Engine Version:",
            "SDK Version:",
            "Detector Version:",
            "Extractor Version:",
            "Classifier Version:",
            "Optimizer Version:",
            "Profiles Version:",
            "Plugin API Version:",
            "Acceptance Version:",
            "Build Date:",
            "Version Source:",
        ]:
            self.assertIn(label, result.stdout)

    def test_dash_version_matches_version_command(self) -> None:
        version = self.run_cli(["version"])
        dash_version = self.run_cli(["--version"])

        self.assertEqual(version.returncode, 0, version.stderr)
        self.assertEqual(dash_version.returncode, 0, dash_version.stderr)
        self.assertEqual(dash_version.stdout, version.stdout)

    def test_doctor_outputs_diagnostics_for_current_project(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            project = Path(tmp)
            (project / "README.md").write_text("# Diagnostic Project\n", encoding="utf-8")
            result = self.run_cli(["doctor"], cwd=project)

        self.assertEqual(result.returncode, 0, result.stderr)
        for label in [
            "Executable Path:",
            "CLI Version:",
            "Operating System:",
            "Node Version:",
            "Python Version:",
            "Configuration Status:",
            "Warnings:",
            "Overall Health:",
        ]:
            self.assertIn(label, result.stdout)
        self.assertNotIn("Project Health", result.stdout)
        self.assertNotIn("Knowledge Units", result.stdout)

    def test_inspect_outputs_project_summary(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            project = Path(tmp)
            (project / "package.json").write_text('{"dependencies":{"react":"latest"}}\n', encoding="utf-8")
            result = self.run_cli(["inspect"], cwd=project)

        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("Project Summary", result.stdout)
        self.assertIn("Detected Technologies:", result.stdout)
        self.assertIn("Framework: React", result.stdout)
        self.assertIn("Knowledge Unit Count:", result.stdout)
        self.assertIn("Confidence Summary:", result.stdout)
        self.assertIn("Estimated Context Tokens:", result.stdout)
        self.assertIn("BrainPack Version:", result.stdout)
        self.assertIn("Last Extraction Time:", result.stdout)

    def test_diagnose_outputs_pass_fail_lines(self) -> None:
        result = self.run_cli(["diagnose"])

        self.assertEqual(result.returncode, 0, result.stderr)
        for label in [
            "SDK: PASS",
            "Engine: PASS",
            "Detector: PASS",
            "Extractor: PASS",
            "Plugin Runtime: PASS",
            "Profiles: PASS",
            "Acceptance: PASS",
            "Certification: PASS",
            "CLI UI: PASS",
            "Overall: PASS",
        ]:
            self.assertIn(label, result.stdout)
        self.assertNotIn("Project Health", result.stdout)

    def test_explain_outputs_existing_knowledge_summary(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            project = Path(tmp)
            (project / "package.json").write_text('{"dependencies":{"react":"latest"}}\n', encoding="utf-8")
            (project / "README.md").write_text("# Explain Project\n", encoding="utf-8")
            extract = self.run_cli(["extract", "--json"], cwd=project)
            self.assertEqual(extract.returncode, 0, extract.stderr)
            classify = self.run_cli(["classify", "--summary"], cwd=project)
            self.assertEqual(classify.returncode, 0, classify.stderr)

            result = self.run_cli(["explain", "--json"], cwd=project)

        self.assertEqual(result.returncode, 0, result.stderr)
        payload = __import__("json").loads(result.stdout)
        self.assertEqual(payload["projectType"], "React")
        self.assertIn("JavaScript", payload["languages"])
        self.assertIn("React", payload["frameworks"])
        self.assertIn("No CI detected", payload["recommendations"])
        self.assertIn("No Docker configuration", payload["recommendations"])

    def test_ask_generates_question_context_from_existing_knowledge(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            project = Path(tmp)
            (project / "README.md").write_text(
                "# Auth Project\n\nSupabase Auth login uses memberships, roles, JWT sessions, and RLS policies.\n",
                encoding="utf-8",
            )
            extract = self.run_cli(["extract", "--json"], cwd=project)
            self.assertEqual(extract.returncode, 0, extract.stderr)

            result = self.run_cli(["ask", "Explain Supabase authentication", "--provider", "codex"], cwd=project)
            output_path = project / ".brain" / "context" / "ask-context.json"
            artifact_exists = output_path.is_file()
            payload = __import__("json").loads(output_path.read_text(encoding="utf-8"))
            json_result = self.run_cli(["ask", "Explain routing", "--json"], cwd=project)
            markdown = self.run_cli(["ask", "Explain state management", "--markdown"], cwd=project)
            summary = self.run_cli(["ask", "Explain testing", "--summary"], cwd=project)
            debug = self.run_cli(["ask", "Explain security", "--debug"], cwd=project)

        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("BrainPack Ask", result.stdout)
        self.assertIn("Provider: codex", result.stdout)
        self.assertIn("Matched Topics:", result.stdout)
        self.assertIn("Output Path:", result.stdout)
        self.assertTrue(artifact_exists)
        self.assertEqual(payload["question"], "Explain Supabase authentication")
        self.assertEqual(payload["provider"], "codex")
        self.assertIn("Authentication", payload["matchedCategories"])
        self.assertGreaterEqual(len(payload["selectedKnowledgeUnits"]), 1)
        self.assertIn("Use this BrainPack context", payload["instructions"])

        self.assertEqual(json_result.returncode, 0, json_result.stderr)
        json_payload = __import__("json").loads(json_result.stdout)
        for field in [
            "question",
            "provider",
            "matchedKeywords",
            "matchedCategories",
            "selectedKnowledgeUnits",
            "estimatedTokens",
            "reductionPercent",
            "context",
            "instructions",
        ]:
            self.assertIn(field, json_payload)
        self.assertEqual(json_payload["question"], "Explain routing")

        self.assertEqual(markdown.returncode, 0, markdown.stderr)
        self.assertIn("# BrainPack Ask", markdown.stdout)
        self.assertIn("## Generated Context", markdown.stdout)

        self.assertEqual(summary.returncode, 0, summary.stderr)
        self.assertIn("BrainPack Ask", summary.stdout)
        self.assertIn("Next Step:", summary.stdout)

        self.assertEqual(debug.returncode, 0, debug.stderr)
        self.assertIn("Debug:", debug.stdout)
        self.assertIn("Expanded Keywords:", debug.stdout)

    def test_ask_empty_data_ux(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            project = Path(tmp)
            result = self.run_cli(["ask", "Explain routing"], cwd=project)

        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("No BrainPack project data found.", result.stdout)
        self.assertIn("brainpack analyze", result.stdout)
        self.assertIn('brainpack ask "Explain routing"', result.stdout)

    def test_classify_outputs_artifact_and_explain_uses_classified_categories(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            project = Path(tmp)
            (project / "pubspec.yaml").write_text(
                "name: classified_app\n"
                "dependencies:\n"
                "  flutter:\n"
                "    sdk: flutter\n"
                "  flutter_riverpod: ^2.0.0\n",
                encoding="utf-8",
            )
            (project / "lib").mkdir()
            (project / "lib" / "main.dart").write_text(
                "import 'package:flutter_riverpod/flutter_riverpod.dart';\n"
                "void main() { runApp(const ProviderScope(child: App())); }\n",
                encoding="utf-8",
            )
            extract = self.run_cli(["extract", "--json"], cwd=project)
            self.assertEqual(extract.returncode, 0, extract.stderr)

            classify = self.run_cli(["classify", "--json"], cwd=project)
            explain = self.run_cli(["explain", "--json"], cwd=project)

            classified_path = project / ".brain" / "knowledge" / "classified-knowledge.json"
            artifact_exists = classified_path.is_file()

        self.assertEqual(classify.returncode, 0, classify.stderr)
        payload = __import__("json").loads(classify.stdout)
        self.assertTrue(artifact_exists)
        self.assertIn("State Management", payload["summary"]["categories"])
        self.assertEqual(explain.returncode, 0, explain.stderr)
        explanation = __import__("json").loads(explain.stdout)
        self.assertIn("Riverpod", explanation["stateManagement"])
        self.assertEqual(explanation["ciCd"], [])
        self.assertIn("No CI detected", explanation["recommendations"])

    def test_explain_markdown_and_summary_formats(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            project = Path(tmp)
            (project / "go.mod").write_text("module example.com/app\n", encoding="utf-8")
            extract = self.run_cli(["extract", "--json"], cwd=project)
            self.assertEqual(extract.returncode, 0, extract.stderr)

            markdown = self.run_cli(["explain", "--markdown"], cwd=project)
            summary = self.run_cli(["explain", "--summary"], cwd=project)

        self.assertEqual(markdown.returncode, 0, markdown.stderr)
        self.assertIn("# BrainPack Project Summary", markdown.stdout)
        self.assertIn("## Recommendations", markdown.stdout)
        self.assertEqual(summary.returncode, 0, summary.stderr)
        self.assertIn("Project Type", summary.stdout)
        self.assertNotIn("## Recommendations", summary.stdout)

    def test_optimize_outputs_report_and_json(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            project = Path(tmp)
            (project / "package.json").write_text('{"dependencies":{"react":"latest"}}\n', encoding="utf-8")
            (project / "README.md").write_text("# Optimizer Project\n", encoding="utf-8")
            extract = self.run_cli(["extract", "--json"], cwd=project)
            self.assertEqual(extract.returncode, 0, extract.stderr)

            report = self.run_cli(["optimize", "--intent", "architecture", "--profile", "codex", "--report"], cwd=project)
            json_result = self.run_cli(["optimize", "--intent", "architecture", "--profile", "codex", "--json"], cwd=project)

        self.assertEqual(report.returncode, 0, report.stderr)
        self.assertIn("Profile: codex", report.stdout)
        self.assertIn("BrainPack Optimization Report", report.stdout)
        self.assertIn("Intent: architecture", report.stdout)
        self.assertEqual(json_result.returncode, 0, json_result.stderr)
        payload = __import__("json").loads(json_result.stdout)
        self.assertEqual(payload["intent"], "architecture")
        self.assertEqual(payload["profile"], "codex")
        self.assertIn("estimatedTokensBefore", payload)
        self.assertIn("estimatedTokensAfter", payload)

    def test_profiles_commands_and_context_profile_json(self) -> None:
        profiles = self.run_cli(["profiles"])
        show = self.run_cli(["profile", "show", "claude"])

        self.assertEqual(profiles.returncode, 0, profiles.stderr)
        self.assertIn("BrainPack Profiles:", profiles.stdout)
        self.assertIn("- codex | Codex", profiles.stdout)
        self.assertEqual(show.returncode, 0, show.stderr)
        self.assertIn("BrainPack Profile: claude", show.stdout)
        self.assertIn("Maximum Context Budget:", show.stdout)

        with tempfile.TemporaryDirectory() as tmp:
            project = Path(tmp)
            (project / "package.json").write_text('{"dependencies":{"react":"latest"}}\n', encoding="utf-8")
            (project / "README.md").write_text("# Profile Context Project\n", encoding="utf-8")
            context = self.run_cli(["context", "--profile", "codex", "--json"], cwd=project)

        self.assertEqual(context.returncode, 0, context.stderr)
        payload = __import__("json").loads(context.stdout)
        self.assertEqual(payload["profile"], "codex")
        self.assertIn("profileMaximumContextBudget", payload)

    def test_analyze_outputs_pretty_json_markdown_and_summary(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            project = Path(tmp)
            (project / "package.json").write_text(
                '{"dependencies":{"react":"latest"},"devDependencies":{"vitest":"latest"}}\n',
                encoding="utf-8",
            )
            (project / "README.md").write_text("# Analyze Project\n", encoding="utf-8")

            pretty = self.run_cli(["analyze", "--profile", "codex", "--intent", "bug_fix"], cwd=project)
            json_result = self.run_cli(["analyze", "--json", "--profile", "codex", "--intent", "bug_fix"], cwd=project)
            markdown = self.run_cli(["analyze", "--markdown", "--profile", "codex", "--intent", "bug_fix"], cwd=project)
            summary = self.run_cli(["analyze", "--summary", "--profile", "codex", "--intent", "bug_fix"], cwd=project)

        self.assertEqual(pretty.returncode, 0, pretty.stderr)
        self.assertIn("🧠 BrainPack", pretty.stdout)
        self.assertIn("Project Health Score:", pretty.stdout)
        self.assertIn("Priority Recommendations", pretty.stdout)
        self.assertIn("Ready for AI", pretty.stdout)
        self.assertNotIn("Before Tokens:", pretty.stdout)

        self.assertEqual(json_result.returncode, 0, json_result.stderr)
        payload = __import__("json").loads(json_result.stdout)
        self.assertEqual(payload["profile"], "codex")
        self.assertEqual(payload["intent"], "bug_fix")
        self.assertIn("score", payload)
        self.assertIn("pipeline", payload)

        self.assertEqual(markdown.returncode, 0, markdown.stderr)
        self.assertIn("# BrainPack Project Health Report", markdown.stdout)
        self.assertIn("## Health Score", markdown.stdout)

        self.assertEqual(summary.returncode, 0, summary.stderr)
        self.assertLessEqual(len(summary.stdout.strip().splitlines()), 10)
        self.assertIn("Project Health Score:", summary.stdout)

    def test_certify_outputs_console_json_markdown_and_summary(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            project = Path(tmp)
            (project / "package.json").write_text(
                '{"dependencies":{"react":"latest"},"devDependencies":{"vitest":"latest"}}\n',
                encoding="utf-8",
            )
            (project / "README.md").write_text("# Certify Project\n", encoding="utf-8")
            extract = self.run_cli(["extract", "--json"], cwd=project)
            self.assertEqual(extract.returncode, 0, extract.stderr)

            console = self.run_cli(["certify"], cwd=project)
            json_result = self.run_cli(["certify", "--json"], cwd=project)
            markdown = self.run_cli(["certify", "--markdown"], cwd=project)
            summary = self.run_cli(["certify", "--summary"], cwd=project)

        self.assertEqual(console.returncode, 0, console.stderr)
        self.assertIn("Certification:", console.stdout)
        self.assertIn("Validation", console.stdout)
        self.assertIn("Project passes readiness gates.", console.stdout)

        self.assertEqual(json_result.returncode, 0, json_result.stderr)
        payload = __import__("json").loads(json_result.stdout)
        self.assertIn("overallScore", payload)
        self.assertIn("overallCertification", payload)
        self.assertIn("badge", payload)
        self.assertIn(payload["acceptanceStatus"], {"PASS", "FAIL", "NOT_APPLICABLE"})

        self.assertEqual(markdown.returncode, 0, markdown.stderr)
        self.assertIn("# BrainPack Certification Report", markdown.stdout)
        self.assertIn("## Badge", markdown.stdout)

        self.assertEqual(summary.returncode, 0, summary.stderr)
        self.assertIn("BrainPack Certification:", summary.stdout)
        self.assertIn("Release:", summary.stdout)

    def test_dashboard_outputs_console_json_summary_and_history(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            project = Path(tmp)
            (project / "package.json").write_text(
                '{"dependencies":{"react":"latest"},"devDependencies":{"vitest":"latest"}}\n',
                encoding="utf-8",
            )
            (project / "README.md").write_text("# Dashboard Project\n", encoding="utf-8")
            extract = self.run_cli(["extract", "--json"], cwd=project)
            self.assertEqual(extract.returncode, 0, extract.stderr)

            console = self.run_cli(["dashboard"], cwd=project)
            json_result = self.run_cli(["dashboard", "--json"], cwd=project)
            summary = self.run_cli(["dashboard", "--summary"], cwd=project)

            history_path = project / ".brain" / "history" / "dashboard.json"
            history_exists = history_path.is_file()
            history = __import__("json").loads(history_path.read_text(encoding="utf-8")) if history_exists else []

        self.assertEqual(console.returncode, 0, console.stderr)
        self.assertIn("Command: dashboard", console.stdout)
        self.assertIn("Knowledge Units:", console.stdout)
        self.assertIn("Recent Runs", console.stdout)
        self.assertIn("1 Analyze", console.stdout)

        self.assertEqual(json_result.returncode, 0, json_result.stderr)
        payload = __import__("json").loads(json_result.stdout)
        self.assertIn("project", payload)
        self.assertIn("certification", payload)
        self.assertIn("recentRuns", payload)

        self.assertEqual(summary.returncode, 0, summary.stderr)
        self.assertIn("BrainPack Dashboard", summary.stdout)
        self.assertIn("Certification:", summary.stdout)

        self.assertTrue(history_exists)
        self.assertTrue(history)
        for field in ["timestamp", "score", "knowledgeUnits", "tokenReduction", "certification"]:
            self.assertIn(field, history[-1])

    def test_compare_reads_existing_artifacts_and_outputs_formats(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            project = Path(tmp)
            (project / "package.json").write_text(
                '{"dependencies":{"react":"latest"},"devDependencies":{"vitest":"latest"}}\n',
                encoding="utf-8",
            )
            (project / "README.md").write_text("# Compare Project\n", encoding="utf-8")
            extract = self.run_cli(["extract", "--json"], cwd=project)
            classify = self.run_cli(["classify", "--json"], cwd=project)
            context = self.run_cli(["context", "--json"], cwd=project)
            dashboard = self.run_cli(["dashboard", "--summary"], cwd=project)

            default = self.run_cli(["compare"], cwd=project)
            before_after = self.run_cli(["compare", "--before-after"], cwd=project)
            provider = self.run_cli(["compare", "--provider", "codex"], cwd=project)
            summary = self.run_cli(["compare", "--summary"], cwd=project)
            json_result = self.run_cli(["compare", "--json"], cwd=project)
            markdown = self.run_cli(["compare", "--markdown"], cwd=project)
            debug = self.run_cli(["compare", "--debug"], cwd=project)

        self.assertEqual(extract.returncode, 0, extract.stderr)
        self.assertEqual(classify.returncode, 0, classify.stderr)
        self.assertEqual(context.returncode, 0, context.stderr)
        self.assertEqual(dashboard.returncode, 0, dashboard.stderr)

        self.assertEqual(default.returncode, 0, default.stderr)
        self.assertIn("🧠 BrainPack Compare", default.stdout)
        self.assertIn("Before", default.stdout)
        self.assertIn("After", default.stdout)
        self.assertIn("Use Optimized Context", default.stdout)

        self.assertEqual(before_after.returncode, 0, before_after.stderr)
        self.assertIn("Before BrainPack", before_after.stdout)
        self.assertIn("After BrainPack", before_after.stdout)
        self.assertIn("Improvement", before_after.stdout)

        self.assertEqual(provider.returncode, 0, provider.stderr)
        self.assertIn("Provider: codex", provider.stdout)
        self.assertIn("Optimization Strategy:", provider.stdout)
        self.assertIn("Supported Features", provider.stdout)

        self.assertEqual(summary.returncode, 0, summary.stderr)
        self.assertIn("BrainPack Compare:", summary.stdout)
        self.assertIn("Recommendation:", summary.stdout)

        self.assertEqual(json_result.returncode, 0, json_result.stderr)
        payload = __import__("json").loads(json_result.stdout)
        for field in [
            "project",
            "framework",
            "language",
            "knowledgeUnits",
            "selectedUnits",
            "originalTokens",
            "optimizedTokens",
            "reductionPercent",
            "compressionRatio",
            "coverage",
            "estimatedCostRatio",
            "provider",
            "compatibility",
            "recommendation",
        ]:
            self.assertIn(field, payload)

        self.assertEqual(markdown.returncode, 0, markdown.stderr)
        self.assertIn("# BrainPack Compare Report", markdown.stdout)
        self.assertIn("| Metric | Original | Optimized |", markdown.stdout)

        self.assertEqual(debug.returncode, 0, debug.stderr)
        self.assertIn("Knowledge source:", debug.stdout)
        self.assertIn("Calculation output reductionPercent:", debug.stdout)

    def test_empty_project_human_reports_show_initialization_message(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            project = Path(tmp)
            results = {
                command: self.run_cli([command], cwd=project)
                for command in ["compare", "dashboard", "certify", "explain"]
            }

        for command, result in results.items():
            self.assertEqual(result.returncode, 0, f"{command}: {result.stderr}")
            self.assertIn("No BrainPack project data found.", result.stdout)
            self.assertIn("brainpack analyze", result.stdout)
            self.assertIn("Then run this command again.", result.stdout)
            self.assertNotIn("brainpack detect", result.stdout)
            self.assertNotIn("brainpack extract", result.stdout)


if __name__ == "__main__":
    unittest.main()
