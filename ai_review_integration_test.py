
import os
import json
import django

os.environ.setdefault(
    "DJANGO_SETTINGS_MODULE",
    "config.settings"
)

django.setup()

from core.engines.ai_review_engine import AIReviewEngine

print("Starting actual AI Code Review...")
print("Model:", os.getenv("GEMINI_MODEL"))

source_code = """
password = "admin123"

def login(username):
    query = "SELECT * FROM users WHERE username = '" + username + "'"
    return query
"""

try:
    engine = AIReviewEngine()

    result = engine.review(
        source_code=source_code,
        language="python",
        file_path="test_sample.py",
    )

    print("\nAI REVIEW SUCCESS")
    print(json.dumps(result, indent=4))

except Exception as exc:
    print("\nAI REVIEW FAILED")
    print("ERROR TYPE:", type(exc).__name__)
    print("ERROR:", str(exc))
