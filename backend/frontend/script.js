let currentQuiz = null;


// =========================
// 🧠 ASK AI
// =========================
async function askAI() {

    const question =
        document.getElementById("question").value;

    document.getElementById("answer").innerText = "Loading...";

    const response = await fetch(
        "http://127.0.0.1:5000/ask",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ question })
        }
    );

    const data = await response.json();

    document.getElementById("answer").innerText =
        data.answer;
}


// =========================
// 👶 SIMPLE MODE
// =========================
async function simpleMode() {

    const question =
        document.getElementById("question").value;

    document.getElementById("answer").innerText = "Loading...";

    const response = await fetch(
        "http://127.0.0.1:5000/simple",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ question })
        }
    );

    const data = await response.json();

    document.getElementById("answer").innerText =
        data.answer;
}


// =========================
// ♿ ACCESSIBILITY MODE
// =========================
async function accessibilityMode() {

    const question =
        document.getElementById("question").value;

    document.getElementById("answer").innerText = "Loading...";

    const response = await fetch(
        "http://127.0.0.1:5000/accessibility",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ question })
        }
    );

    const data = await response.json();

    document.getElementById("answer").innerText =
        data.answer;
}


// =========================
// 📝 GENERATE QUIZ
// =========================
async function generateQuiz() {

    const topic =
        document.getElementById("question").value;

    document.getElementById("answer").innerText = "Loading quiz...";

    const response = await fetch(
        "http://127.0.0.1:5000/quiz",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ question: topic })
        }
    );

    const data = await response.json();

    currentQuiz = JSON.parse(data.quiz);

    renderQuiz(currentQuiz);
}


// =========================
// 🎯 RENDER QUIZ
// =========================
function renderQuiz(quiz) {

    let html = "";

    quiz.questions.forEach((q, index) => {

        html += `
        <div>
            <p><b>Q${index + 1}:</b> ${q.question}</p>

            <label><input type="radio" name="q${index}" value="A"> ${q.options.A}</label><br>
            <label><input type="radio" name="q${index}" value="B"> ${q.options.B}</label><br>
            <label><input type="radio" name="q${index}" value="C"> ${q.options.C}</label><br>
            <label><input type="radio" name="q${index}" value="D"> ${q.options.D}</label><br>
        </div>
        <hr>
        `;
    });

    html += `
        <button onclick="submitQuiz()">Submit Quiz</button>
        <button onclick="speakText()">🔊 Read Aloud</button>
    `;

    document.getElementById("answer").innerHTML = html;
}


// =========================
// 🏆 SCORING SYSTEM
// =========================
function submitQuiz() {

    let score = 0;

    currentQuiz.questions.forEach((q, index) => {

        const selected =
            document.querySelector(`input[name="q${index}"]:checked`);

        if (selected && selected.value === q.answer) {
            score++;
        }
    });

    document.getElementById("answer").innerHTML =
        `<h2>You scored ${score} / ${currentQuiz.questions.length}</h2>`;
}


// =========================
// 🔊 TEXT TO SPEECH (ACCESSIBILITY)
// =========================
let currentSpeech = null;

function speakText() {

    const text =
        document.getElementById("answer").innerText;

    if (!text) return;

    // stop previous speech first
    window.speechSynthesis.cancel();

    currentSpeech = new SpeechSynthesisUtterance(text);

    currentSpeech.lang = "en-US";
    currentSpeech.rate = 1;
    currentSpeech.pitch = 1;

    window.speechSynthesis.speak(currentSpeech);
}

// ⏹ STOP SPEECH (PUT THIS HERE)
function stopSpeech() {
    window.speechSynthesis.cancel();

    // extra safety reset
    window.speechSynthesis.getVoices();
}