
from core.analyzers.python_analyzer import PythonAnalyzer
from core.analyzers.javascript_analyzer import JavaScriptAnalyzer


class AnalyzerEngine:
    """
    Central engine for executing language-specific static analyzers.

    Supports:
    - Python
    - JavaScript
    """

    def __init__(self):
        self.analyzers = {
            "python": PythonAnalyzer(),
            "javascript": JavaScriptAnalyzer(),
        }

    def analyze(
        self,
        source_code: str,
        language: str,
        file_path: str = "",
    ) -> list:
        """
        Analyze source code using the selected language analyzer.

        Args:
            source_code: Source code to analyze.
            language: Programming language.
            file_path: Path of the source file.

        Returns:
            List of static analysis findings.
        """

        if not isinstance(source_code, str):
            raise TypeError("source_code must be a string.")

        if not source_code.strip():
            return []

        normalized_language = language.strip().lower()

        analyzer = self.analyzers.get(normalized_language)

        if analyzer is None:
            raise ValueError(
                f"Unsupported programming language: {language}"
            )

        return analyzer.analyze(
            source_code,
            file_path=file_path,
        )
