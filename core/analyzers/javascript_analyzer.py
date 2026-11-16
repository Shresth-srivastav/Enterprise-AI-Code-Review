
import re
import subprocess


class JavaScriptAnalyzer:
    """
    Static analyzer for JavaScript source code.

    Uses Node.js for syntax validation and pattern-based
    checks for common JavaScript security issues.
    """

    RULES = [
        {
            "rule_id": "JS002",
            "pattern": r"\beval\s*\(",
            "severity": "critical",
            "category": "security",
            "message": "Use of eval() can execute dynamically supplied code.",
            "recommendation": (
                "Avoid eval(). Use JSON.parse() or explicit "
                "predefined operations where appropriate."
            ),
        },
        {
            "rule_id": "JS003",
            "pattern": r"\bnew\s+Function\s*\(",
            "severity": "high",
            "category": "security",
            "message": "Function constructor allows dynamic code execution.",
            "recommendation": (
                "Avoid the Function constructor and use "
                "predefined functions instead."
            ),
        },
        {
            "rule_id": "JS004",
            "pattern": r"\bdocument\s*\.\s*write\s*\(",
            "severity": "medium",
            "category": "security",
            "message": "document.write() can introduce unsafe HTML content.",
            "recommendation": (
                "Use safer DOM manipulation methods such as "
                "textContent when inserting user-controlled content."
            ),
        },
        {
            "rule_id": "JS005",
            "pattern": r"\.\s*innerHTML\s*=",
            "severity": "high",
            "category": "security",
            "message": (
                "Direct innerHTML assignment may introduce XSS vulnerabilities."
            ),
            "recommendation": (
                "Use textContent for plain text or sanitize "
                "untrusted HTML before inserting it."
            ),
        },
    ]

    def analyze(self, source_code: str, file_path: str = "") -> list:
        findings = []

        if not isinstance(source_code, str) or not source_code.strip():
            return findings

        syntax_finding = self._check_syntax(source_code, file_path)

        if syntax_finding:
            findings.append(syntax_finding)
            return findings

        findings.extend(
            self._check_patterns(source_code, file_path)
        )

        return findings

    def _check_syntax(self, source_code: str, file_path: str):
        try:
            result = subprocess.run(
                ["node", "--check", "-"],
                input=source_code,
                capture_output=True,
                text=True,
                timeout=10,
                check=False,
            )

        except FileNotFoundError:
            return self._build_finding(
                rule_id="JS000",
                severity="critical",
                category="configuration",
                message="Node.js executable was not found.",
                file_path=file_path,
                line=1,
                column=0,
                recommendation=(
                    "Install Node.js and ensure it is available "
                    "in the system PATH."
                ),
                code_snippet="",
            )

        except subprocess.TimeoutExpired:
            return self._build_finding(
                rule_id="JS000",
                severity="high",
                category="configuration",
                message="JavaScript syntax validation timed out.",
                file_path=file_path,
                line=1,
                column=0,
                recommendation=(
                    "Check the source file size and retry syntax validation."
                ),
                code_snippet="",
            )

        if result.returncode == 0:
            return None

        line_match = re.search(
            r"\[stdin\]:(\d+)",
            result.stderr,
        )

        line = int(line_match.group(1)) if line_match else 1

        source_lines = source_code.splitlines()
        column = 0
        error_lines = result.stderr.splitlines()

        for index, error_line in enumerate(error_lines):
            if "[stdin]" in error_line and index + 2 < len(error_lines):
                pointer_line = error_lines[index + 2].strip()

                if "^" in pointer_line:
                    column = pointer_line.index("^")

                break

        code_snippet = ""

        if 1 <= line <= len(source_lines):
            code_snippet = source_lines[line - 1].strip()

        message = "Invalid JavaScript syntax."

        for error_line in error_lines:
            if "SyntaxError:" in error_line:
                message = error_line.split(
                    "SyntaxError:", 1
                )[1].strip()
                break

        return self._build_finding(
            rule_id="JS001",
            severity="critical",
            category="syntax",
            message=message,
            file_path=file_path,
            line=line,
            column=column,
            recommendation=(
                "Fix the JavaScript syntax error before running the code."
            ),
            code_snippet=code_snippet,
        )

    def _check_patterns(self, source_code: str, file_path: str):
        findings = []
        source_lines = source_code.splitlines()

        for line_number, line in enumerate(source_lines, start=1):
            stripped_line = line.strip()

            if stripped_line.startswith("//"):
                continue

            for rule in self.RULES:
                if re.search(rule["pattern"], line):
                    findings.append(
                        self._build_finding(
                            rule_id=rule["rule_id"],
                            severity=rule["severity"],
                            category=rule["category"],
                            message=rule["message"],
                            file_path=file_path,
                            line=line_number,
                            column=0,
                            recommendation=rule["recommendation"],
                            code_snippet=stripped_line,
                        )
                    )

        return findings

    @staticmethod
    def _build_finding(
        rule_id,
        severity,
        category,
        message,
        file_path,
        line,
        column,
        recommendation,
        code_snippet,
    ):
        return {
            "rule_id": rule_id,
            "severity": severity,
            "category": category,
            "message": message,
            "file_path": file_path,
            "line": line,
            "column": column,
            "recommendation": recommendation,
            "code_snippet": code_snippet,
        }
