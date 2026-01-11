from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import json

from backend.scraper import scrape_wikipedia
from backend.llm import generate_quiz_from_text
from backend.database import get_db_connection


import json
app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {"message": "API running"}

@app.get("/test-scrape")
def test_scrape():
    url = "https://en.wikipedia.org/wiki/Robot"
    text = scrape_wikipedia(url)

    return {
        "length": len(text),
        "preview": text[:500]
    }

@app.get("/generate-quiz")
def generate_quiz(wiki_url: str):
    text = scrape_wikipedia(wiki_url)
    quiz = generate_quiz_from_text(text)

    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute(
        "INSERT INTO quizzes (wiki_url, quiz_json) VALUES (%s, %s)",
        (wiki_url, json.dumps(quiz))
    )

    conn.commit()
    cursor.close()
    conn.close()

    return quiz

@app.get("/quiz-history")
def quiz_history():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("SELECT id, wiki_url, created_at FROM quizzes ORDER BY created_at DESC")
    rows = cursor.fetchall()

    cursor.close()
    conn.close()

    return rows
