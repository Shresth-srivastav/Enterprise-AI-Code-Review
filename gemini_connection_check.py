
import os
import django

# Initialize Django settings
os.environ.setdefault(
    "DJANGO_SETTINGS_MODULE",
    "config.settings"
)

django.setup()

from django.conf import settings
from google import genai

# Read API key from Django settings or environment
api_key = (
    getattr(settings, "GEMINI_API_KEY", None)
    or os.getenv("GEMINI_API_KEY")
)
model = "gemini-3.5-flash"

print("API KEY CONFIGURED:", bool(api_key))
print("MODEL:", model)

if not api_key:
    raise RuntimeError(
        "GEMINI_API_KEY not found in Django settings or environment."
    )

try:
    client = genai.Client(api_key=api_key)

    print("\nSending Gemini request...")

    response = client.interactions.create(
        model=model,
        input="Reply with exactly GEMINI_OK",
        store=False,
        timeout=120,
    )

    print("\nGEMINI STATUS: SUCCESS")
    print("RESPONSE:", response.output_text)

except Exception as exc:
    print("\nGEMINI STATUS: FAILED")
    print("ERROR TYPE:", type(exc).__name__)
    print("ERROR:", str(exc))
