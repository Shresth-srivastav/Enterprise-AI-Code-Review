
from django.test import SimpleTestCase

from core.analyzers.python_analyzer import PythonAnalyzer


class PythonAnalyzerTests(SimpleTestCase):

    def setUp(self):
        self.analyzer = PythonAnalyzer()

    def test_detects_syntax_error(self):
        code = "def hello(\n    print('Hello')"

        findings = self.analyzer.analyze(code)

        self.assertEqual(len(findings), 1)
        self.assertEqual(findings[0]["rule_id"], "PY001")
        self.assertEqual(findings[0]["severity"], "critical")

    def test_detects_eval_usage(self):
        code = "result = eval(user_input)"

        findings = self.analyzer.analyze(code)

        self.assertTrue(
            any(item["rule_id"] == "PY002" for item in findings)
        )

    def test_detects_exec_usage(self):
        code = "exec(user_input)"

        findings = self.analyzer.analyze(code)

        self.assertTrue(
            any(item["rule_id"] == "PY003" for item in findings)
        )

    def test_detects_bare_except(self):
        code = """
try:
    risky_operation()
except:
    pass
"""

        findings = self.analyzer.analyze(code)

        self.assertTrue(
            any(item["rule_id"] == "PY004" for item in findings)
        )

    def test_detects_wildcard_import(self):
        code = "from math import *"

        findings = self.analyzer.analyze(code)

        self.assertTrue(
            any(item["rule_id"] == "PY005" for item in findings)
        )

    def test_detects_mutable_default_argument(self):
        code = """
def add_item(item, items=[]):
    items.append(item)
    return items
"""

        findings = self.analyzer.analyze(code)

        self.assertTrue(
            any(item["rule_id"] == "PY006" for item in findings)
        )

    def test_valid_code_returns_no_findings(self):
        code = """
def add(a, b):
    return a + b

result = add(10, 20)
"""

        findings = self.analyzer.analyze(code)

        self.assertEqual(findings, [])

    def test_empty_source_returns_no_findings(self):
        findings = self.analyzer.analyze("")

        self.assertEqual(findings, [])

    def test_finding_contains_file_path_and_line(self):
        code = "result = eval(user_input)"

        findings = self.analyzer.analyze(
            code,
            file_path="example.py",
        )

        self.assertEqual(findings[0]["file_path"], "example.py")
        self.assertEqual(findings[0]["line"], 1)
