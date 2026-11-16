
import ast


class PythonAnalyzer:
    """
    Static analyzer for Python source code.

    Uses Python's AST module to detect common code issues
    without executing the source code.
    """

    def analyze(self, source_code: str, file_path: str = "") -> list:
        findings = []

        if not isinstance(source_code, str) or not source_code.strip():
            return findings

        try:
            tree = ast.parse(source_code)
        except SyntaxError as exc:
            findings.append({
                "rule_id": "PY001",
                "severity": "critical",
                "category": "syntax",
                "message": exc.msg,
                "file_path": file_path,
                "line": exc.lineno or 1,
                "column": exc.offset or 0,
                "recommendation": "Fix the syntax error before running the code.",
                "code_snippet": "",
            })
            return findings

        visitor = PythonIssueVisitor(source_code, file_path)
        visitor.visit(tree)

        return visitor.findings


class PythonIssueVisitor(ast.NodeVisitor):
    """Detect common Python code issues using AST traversal."""

    def __init__(self, source_code: str, file_path: str = ""):
        self.source_lines = source_code.splitlines()
        self.file_path = file_path
        self.findings = []

    def add_finding(
        self,
        rule_id,
        severity,
        category,
        message,
        node,
        recommendation,
    ):
        line = getattr(node, "lineno", 1)
        column = getattr(node, "col_offset", 0)

        code_snippet = ""

        if 1 <= line <= len(self.source_lines):
            code_snippet = self.source_lines[line - 1].strip()

        self.findings.append({
            "rule_id": rule_id,
            "severity": severity,
            "category": category,
            "message": message,
            "file_path": self.file_path,
            "line": line,
            "column": column,
            "recommendation": recommendation,
            "code_snippet": code_snippet,
        })

    def visit_Call(self, node):
        # Detect eval() and exec()
        if isinstance(node.func, ast.Name):
            if node.func.id == "eval":
                self.add_finding(
                    "PY002",
                    "high",
                    "security",
                    "Use of eval() can execute dynamically supplied code.",
                    node,
                    "Avoid eval(). Use safer alternatives such as ast.literal_eval() when appropriate.",
                )

            elif node.func.id == "exec":
                self.add_finding(
                    "PY003",
                    "high",
                    "security",
                    "Use of exec() allows dynamic code execution.",
                    node,
                    "Avoid exec() and use explicit, predefined operations.",
                )

        self.generic_visit(node)

    def visit_ExceptHandler(self, node):
        # Detect bare except blocks
        if node.type is None:
            self.add_finding(
                "PY004",
                "medium",
                "reliability",
                "Bare except block catches all exceptions.",
                node,
                "Catch specific exception types instead of using bare except.",
            )

        self.generic_visit(node)

    def visit_ImportFrom(self, node):
        # Detect wildcard imports
        for alias in node.names:
            if alias.name == "*":
                self.add_finding(
                    "PY005",
                    "low",
                    "maintainability",
                    "Wildcard import reduces code clarity.",
                    node,
                    "Import only the required names explicitly.",
                )

        self.generic_visit(node)

    def visit_FunctionDef(self, node):
        self._check_mutable_defaults(node)
        self.generic_visit(node)

    def visit_AsyncFunctionDef(self, node):
        self._check_mutable_defaults(node)
        self.generic_visit(node)

    def _check_mutable_defaults(self, node):
        defaults = node.args.defaults + [
            value
            for value in node.args.kw_defaults
            if value is not None
        ]

        for default in defaults:
            if isinstance(default, (ast.List, ast.Dict, ast.Set)):
                self.add_finding(
                    "PY006",
                    "medium",
                    "reliability",
                    "Mutable default argument detected in function.",
                    default,
                    "Use None as the default and create the mutable object inside the function.",
                )
