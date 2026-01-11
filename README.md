# AI Wiki Quiz Generator

An AI-powered web application that converts Wikipedia articles into interactive multiple-choice quizzes.

## 🚀 Features
- Generate quizzes from any Wikipedia article
- One-question-at-a-time exam-style interface
- Instant answer evaluation with explanations
- Difficulty levels (Easy / Medium / Hard)
- Quiz history stored in MySQL
- Clean and responsive UI

## 🛠 Tech Stack
**Frontend**
- HTML
- CSS
- JavaScript

**Backend**
- Python
- FastAPI
- Gemini API

**Database**
- MySQL

## 📂 Project Structure
ai-quiz-generator/
├── backend/
├── frontend/
├── README.md

r
Copy code

## ▶️ How to Run

### Backend:-
venv\Scripts\activate
uvicorn backend.main:app --reload
-----------------------
Frontend:-
cd frontend
python -m http.server 5500
Open:
http://localhost:5500

🧠 How It Works
User enters Wikipedia URL

Backend scrapes article content

Gemini AI generates quiz questions

Questions are stored in MySQL

Frontend displays interactive quiz
