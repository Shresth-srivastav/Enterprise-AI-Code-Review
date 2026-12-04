
import os
import django
import time

os.environ.setdefault(
    "DJANGO_SETTINGS_MODULE",
    "config.settings"
)
django.setup()

from django.conf import settings
from google import genai
from google.genai import types

api_key = (
    os.getenv("GEMINI_API_KEY")
    or getattr(settings, "GEMINI_API_KEY", None)
)

model = "gemini-3.8-flash"

print("API KEY:", bool(api_key))
print("MODEL:", model)
print("Starting Gemini generation test...")

try:
    client = genai.Client(
        api_key=api_key,
        http_options=types.HttpOptions(
            timeout=60000
        )
    )

    start = time.time()

    response = client.models.generate_content(
        model=model,
        contents="Reply with exactly GEMINI_OK"
    )

    elapsed = round(time.time() - start, 2)

    print("\nGEMINI STATUS: SUCCESS")
    print("RESPONSE:", response.text)
    print("TIME TAKEN:", elapsed, "seconds")

except Exception as e:
    print("\nGEMINI STATUS: FAILED")
    print("ERROR TYPE:", type(e).__name__)
    print("STATUS CODE:", getattr(e, "code", None))
    print("ERROR:", str(e))
