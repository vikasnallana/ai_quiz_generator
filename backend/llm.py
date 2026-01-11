import os
import json
import re
from dotenv import load_dotenv
from google import genai

load_dotenv()

client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY")
)

def _clean_json(text: str):
    """
    Removes markdown/code blocks and parses JSON safely
    """
    # Remove ```json ``` or ```
    cleaned = re.sub(r"```json|```", "", text).strip()

    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        return None


def generate_quiz_from_text(text: str) -> dict:
    """
    Generates quiz questions from article text.
    ALWAYS returns:
    {
      "quiz": {
        "questions": [...]
      }
    }
    """

    prompt = f"""
Generate exactly 10 high-quality multiple-choice questions based on the article below.

STRICT QUESTION RULES:
- Questions must be direct and exam-style
- DO NOT use phrases like:
  "According to the article"
  "As mentioned above"
  "The article states"
- Each question must stand alone

FORMAT RULES:
- Each question must include:
  - question
  - options (A, B, C, D)
  - correct_answer (A/B/C/D)
  - difficulty (easy/medium/hard)
  - explanation
- Return ONLY valid JSON
- Do NOT include markdown or commentary

JSON FORMAT:
{{
  "questions": [
    {{
      "question": "Question text",
      "options": {{
        "A": "Option A",
        "B": "Option B",
        "C": "Option C",
        "D": "Option D"
      }},
      "correct_answer": "A",
      "difficulty": "easy",
      "explanation": "Short explanation"
    }}
  ]
}}

ARTICLE:
{text[:2500]}
"""

    try:
        response = client.models.generate_content(
            model="models/gemini-2.5-flash-lite",
            contents=prompt
        )

        parsed = _clean_json(response.text)

        if not parsed or "questions" not in parsed:
            return {"quiz": {"questions": []}}

        return {"quiz": {"questions": parsed["questions"]}}

    except Exception as e:
        print("LLM ERROR:", e)
        return {"quiz": {"questions": []}}
