
from unittest.mock import patch

from django.test import SimpleTestCase

from core.engines.analyzer_engine import AnalyzerEngine


class AnalyzerEngineTests(SimpleTestCase):

    def setUp(self):
        self.engine = AnalyzerEngine()

    @patch("core.engines.analyzer_engine.PythonAnalyzer.analyze")
    def test_python_code_uses_python_analyzer(self, mock_analyze):
        mock_analyze.return_value = []

        result = self.engine.analyze(
            source_code="print('Hello World')",
            language="python",
            file_path="example.py",
        )

        mock_analyze.assert_called_once_with(
            "print('Hello World')",
            file_path="example.py",
        )
        self.assertEqual(result, [])

    @patch("core.engines.analyzer_engine.JavaScriptAnalyzer.analyze")
    def test_javascript_code_uses_javascript_analyzer(self, mock_analyze):
        mock_analyze.return_value = []

        result = self.engine.analyze(
            source_code="console.log('Hello World');",
            language="javascript",
            file_path="example.js",
        )

        mock_analyze.assert_called_once_with(
            "console.log('Hello World');",
            file_path="example.js",
        )
        self.assertEqual(result, [])

    def test_language_is_case_insensitive(self):
        with patch(
            "core.engines.analyzer_engine.PythonAnalyzer.analyze",
            return_value=[],
        ) as mock_analyze:

            self.engine.analyze(
                source_code="print('Hello')",
                language="PYTHON",
            )

        mock_analyze.assert_called_once()

    def test_empty_source_returns_empty_findings(self):
        result = self.engine.analyze(
            source_code="",
            language="python",
        )

        self.assertEqual(result, [])

    def test_whitespace_source_returns_empty_findings(self):
        result = self.engine.analyze(
            source_code="   \n  ",
            language="python",
        )

        self.assertEqual(result, [])

    def test_unsupported_language_raises_value_error(self):
        with self.assertRaises(ValueError):
            self.engine.analyze(
                source_code="some code",
                language="java",
            )

    def test_invalid_source_type_raises_type_error(self):
        with self.assertRaises(TypeError):
            self.engine.analyze(
                source_code=None,
                language="python",
            )

    def test_invalid_language_type_raises_attribute_error(self):
        with self.assertRaises(AttributeError):
            self.engine.analyze(
                source_code="print('Hello')",
                language=None,
            )
