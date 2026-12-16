import os
from dotenv import load_dotenv
from google import genai

# Load API key from .env
load_dotenv()

API_KEY = os.getenv("GEMINI_API_KEY")
print("Gemini API key loaded:", bool(API_KEY))
print("Gemini API key length:", len(API_KEY))

if not API_KEY:
    raise ValueError("Gemini API key is missing. Check your .env file.")

# Initialize Gemini client
client = genai.Client(api_key=API_KEY)


def generate_ai_response(prompt: str):
    try:
        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=prompt
        )

        return response.text

    except Exception as error:
        print("Gemini API Error:", error)
        raise