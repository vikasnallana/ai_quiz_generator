const API_BASE = "http://127.0.0.1:8000";

let quizData = [];
let currentIndex = 0;
let score = 0;

const el = {
    generateBtn: document.getElementById("generate-btn"),
    wikiInput: document.getElementById("wiki-url"),
    loading: document.getElementById("loading"),
    error: document.getElementById("error-message"),
    quizContainer: document.getElementById("quiz-container"),
    questionText: document.getElementById("question-text"),
    options: document.getElementById("options-container"),
    feedbackBox: document.getElementById("feedback-container"),
    feedbackMsg: document.getElementById("feedback-message"),
    explanation: document.getElementById("explanation"),
    nextBtn: document.getElementById("next-btn"),
    counter: document.getElementById("question-counter"),
    scoreDisplay: document.getElementById("score-display"),
    completion: document.getElementById("completion-screen"),
    finalScore: document.getElementById("final-score-text"),
    percentage: document.getElementById("score-percentage"),
    historyContainer: document.getElementById("history-container")
};
// TAB SWITCHING
document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
        document.querySelectorAll(".tab-content").forEach(c => c.classList.remove("active"));

        btn.classList.add("active");
        document.getElementById(`${btn.dataset.tab}-tab`).classList.add("active");

        if (btn.dataset.tab === "history") {
            loadQuizHistory();
        }
    });
});


el.generateBtn.onclick = generateQuiz;
el.nextBtn.onclick = nextQuestion;

async function generateQuiz() {
    const url = el.wikiInput.value.trim();
    if (!url) return showError("Enter a Wikipedia URL");

    resetUI();
    el.loading.classList.remove("hidden");

    try {
        const res = await fetch(`${API_BASE}/generate-quiz?wiki_url=${encodeURIComponent(url)}`);
        const data = await res.json();

        quizData = data.quiz.questions;
        currentIndex = 0;
        score = 0;

        el.quizContainer.classList.remove("hidden");
        renderQuestion();
    } catch (err) {
        showError("Failed to generate quiz");
    } finally {
        el.loading.classList.add("hidden");
    }
}

function renderQuestion() {
    const q = quizData[currentIndex];

    el.counter.textContent = `Question ${currentIndex + 1} of ${quizData.length}`;
    el.scoreDisplay.textContent = `Score: ${score}/${currentIndex}`;
    el.questionText.textContent = q.question;

    el.options.innerHTML = "";
    el.feedbackBox.classList.add("hidden");

    Object.entries(q.options).forEach(([key, val]) => {
        const div = document.createElement("div");
        div.className = "option";
        div.innerHTML = `<input type="radio" name="opt"> <label>${key}. ${val}</label>`;
        div.onclick = () => checkAnswer(key, div);
        el.options.appendChild(div);
    });
}

function checkAnswer(selected, optionDiv) {
    const correct = quizData[currentIndex].correct_answer;

    document.querySelectorAll(".option").forEach(o => o.classList.add("disabled"));

    if (selected === correct) {
        optionDiv.classList.add("correct");
        score++;
        el.feedbackMsg.className = "feedback-message correct";
        el.feedbackMsg.textContent = "Correct!";
    } else {
        optionDiv.classList.add("incorrect");
        el.feedbackMsg.className = "feedback-message incorrect";
        el.feedbackMsg.textContent = `Wrong! Correct answer: ${correct}`;
    }

    el.explanation.textContent = quizData[currentIndex].explanation;
    el.feedbackBox.classList.remove("hidden");
}

function nextQuestion() {
    currentIndex++;
    if (currentIndex < quizData.length) {
        renderQuestion();
    } else {
        showResult();
    }
}

function showResult() {
    el.quizContainer.classList.add("hidden");
    el.completion.classList.remove("hidden");
    el.finalScore.textContent = `${score}/${quizData.length}`;
    el.percentage.textContent = `${Math.round(score / quizData.length * 100)}%`;
}

function resetUI() {
    el.error.classList.add("hidden");
    el.completion.classList.add("hidden");
}

function showError(msg) {
    el.error.textContent = msg;
    el.error.classList.remove("hidden");
}
async function loadQuizHistory() {
    el.historyContainer.innerHTML = "Loading...";

    try {
        const res = await fetch("http://127.0.0.1:8000/quiz-history");
        const data = await res.json();

        if (!data || data.length === 0) {
            el.historyContainer.innerHTML = "<p>No quiz history found.</p>";
            return;
        }

        el.historyContainer.innerHTML = "";

        data.forEach(item => {
            const div = document.createElement("div");
            div.className = "history-item";

            div.innerHTML = `
                <strong>${item.wiki_url}</strong><br>
                <small>${new Date(item.created_at).toLocaleString()}</small>
            `;

            el.historyContainer.appendChild(div);
        });

    } catch (err) {
        el.historyContainer.innerHTML = "<p>Error loading quiz history</p>";
        console.error(err);
    }
}
