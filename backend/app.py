import os
from pathlib import Path
from dotenv import load_dotenv
from flask import Flask, request, jsonify
from flask_cors import CORS
import google.generativeai as genai
import json

# Load environment variables from backend/.env specifically
base_dir = Path(__file__).resolve().parent
dotenv_path = base_dir / ".env"
load_dotenv(dotenv_path)

# Flask setup
app = Flask(__name__)
CORS(app)

# Gemini setup
api_key = os.getenv("GEMINI_API_KEY")
if not api_key:
    raise RuntimeError("GEMINI_API_KEY is not set. Check backend/.env and restart the app.")
genai.configure(api_key=api_key)

MODEL_NAME = "gemini-2.5-flash"

# =========================
# 🧠 AI TUTOR
# =========================
def ai_tutor(question):
    try:
        model = genai.GenerativeModel(MODEL_NAME)

        response = model.generate_content(
            f"You are a helpful tutor. Explain simply:\n\n{question}"
        )

        return response.text

    except Exception as e:
        return f"Error: {str(e)}"


# =========================
# 👶 SIMPLE MODE
# =========================
def simple_explanation(question):
    try:
        model = genai.GenerativeModel(MODEL_NAME)

        response = model.generate_content(
            f"""
            Explain this for a 10-year-old.
            Use simple words and short sentences.

            Topic:
            {question}
            """
        )

        return response.text

    except Exception as e:
        return f"Error: {str(e)}"


# =========================
# 📝 QUIZ GENERATOR (JSON)
# =========================
def generate_quiz(topic):
    try:
        model = genai.GenerativeModel(MODEL_NAME)

        response = model.generate_content(
            f"""
            Create a quiz on: {topic}

            Return ONLY valid JSON.
            Do NOT include:
            - ```json
            - ```
            - any text

            Format exactly like this:

            {{
              "questions": [
                {{
                  "question": "string",
                  "options": {{
                    "A": "string",
                    "B": "string",
                    "C": "string",
                    "D": "string"
                  }},
                  "answer": "A"
                }}
              ]
            }}

            Rules:
            - 5 questions
            - JSON only
            """
        )

        # 🧠 REMOVE BACKTICKS SAFELY
        clean_text = response.text.replace("```json", "").replace("```", "")

        return clean_text

    except Exception as e:
        return f"Error: {str(e)}"


# =========================
# 🌐 ROUTES
# =========================

@app.route("/")
def home():
    return "EduAccess AI V2 is running!"


@app.route("/ask", methods=["POST"])
def ask():
    data = request.get_json()
    question = data.get("question")

    return jsonify({
        "answer": ai_tutor(question)
    })


@app.route("/simple", methods=["POST"])
def simple():
    data = request.get_json()
    question = data.get("question")

    return jsonify({
        "answer": simple_explanation(question)
    })

@app.route("/accessibility", methods=["POST"])
def accessibility():
    data = request.get_json()
    question = data.get("question")

    return jsonify({
        "answer": accessibility_mode(question)
    })

def accessibility_mode(question):
    try:
        model = genai.GenerativeModel(MODEL_NAME)

        response = model.generate_content(
            f"""
            You are an accessibility-focused teacher.

            Rules:
            - Use VERY simple language
            - Avoid complex words
            - Use short sentences
            - Use bullet points
            - Make it easy for students with learning difficulties

            Topic:
            {question}
            """
        )

        return response.text

    except Exception as e:
        return f"Error: {str(e)}"


@app.route("/quiz", methods=["POST"])
def quiz():
    data = request.get_json()
    topic = data.get("question")

    raw_quiz = generate_quiz(topic)

    return jsonify({
        "quiz": raw_quiz
    })


# =========================
# RUN SERVER
# =========================
if __name__ == "__main__":
    app.run(debug=True)
