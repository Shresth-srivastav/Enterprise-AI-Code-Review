
from django.test import SimpleTestCase

from core.analyzers.javascript_analyzer import JavaScriptAnalyzer


class JavaScriptAnalyzerTests(SimpleTestCase):

    def setUp(self):
        self.analyzer = JavaScriptAnalyzer()

    def test_detects_syntax_error(self):
        code = "function hello( {"

        findings = self.analyzer.analyze(code)

        self.assertEqual(len(findings), 1)
        self.assertEqual(findings[0]["rule_id"], "JS001")
        self.assertEqual(findings[0]["severity"], "critical")

    def test_detects_eval_usage(self):
        code = "const result = eval(userInput);"

        findings = self.analyzer.analyze(code)

        self.assertTrue(
            any(item["rule_id"] == "JS002" for item in findings)
        )

    def test_detects_function_constructor(self):
        code = "const fn = new Function('return 1');"

        findings = self.analyzer.analyze(code)

        self.assertTrue(
            any(item["rule_id"] == "JS003" for item in findings)
        )

    def test_detects_document_write(self):
        code = "document.write(userInput);"

        findings = self.analyzer.analyze(code)

        self.assertTrue(
            any(item["rule_id"] == "JS004" for item in findings)
        )

    def test_detects_inner_html_assignment(self):
        code = "element.innerHTML = userInput;"

        findings = self.analyzer.analyze(code)

        self.assertTrue(
            any(item["rule_id"] == "JS005" for item in findings)
        )

    def test_valid_code_returns_no_findings(self):
        code = """
function add(a, b) {
    return a + b;
}

const result = add(10, 20);
"""

        findings = self.analyzer.analyze(code)

        self.assertEqual(findings, [])

    def test_empty_source_returns_no_findings(self):
        findings = self.analyzer.analyze("")

        self.assertEqual(findings, [])

    def test_finding_contains_file_path_and_line(self):
        code = "const result = eval(userInput);"

        findings = self.analyzer.analyze(
            code,
            file_path="example.js",
        )

        self.assertEqual(findings[0]["file_path"], "example.js")
        self.assertEqual(findings[0]["line"], 1)

    def test_comments_are_ignored(self):
        code = "// eval(userInput)\nconst result = 10;"

        findings = self.analyzer.analyze(code)

        self.assertEqual(findings, [])
