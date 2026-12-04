
import os
import django

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django.setup()

from django.conf import settings
from google import genai

MODEL = os.getenv("GEMINI_MODEL", "gemini-3.8-flash")


def main():
    api_key = (
        getattr(settings, "GEMINI_API_KEY", None)
        or os.getenv("GEMINI_API_KEY")
    )

    print("API KEY CONFIGURED:", bool(api_key))
    print("MODEL:", MODEL)
    print("STORAGE:", "DISABLED")

    if not api_key:
        print("ERROR: API key not found.")
        return

    try:
        client = genai.Client(api_key=api_key)

        interaction = client.interactions.create(
            model=MODEL,
            input="Reply with exactly GEMINI_OK",
            store=False,
            generation_config={
                "thinking_level": "medium",
                "max_output_tokens": 256,
            },
        )

        print("\nGEMINI STATUS: SUCCESS")
        print("RESPONSE:", interaction.output_text)

    except Exception as exc:
        print("\nGEMINI STATUS: FAILED")
        print("ERROR TYPE:", type(exc).__name__)
        print("STATUS CODE:", getattr(exc, "code", None))
        print("ERROR:", str(exc))


if __name__ == "__main__":
    main()
