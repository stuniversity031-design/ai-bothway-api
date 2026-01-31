import os
import subprocess
from flask import Flask, request, jsonify, send_from_directory

app = Flask(__name__, static_folder="public", static_url_path="")

DATASET_PATH = os.path.expanduser("~/ai-bothway-api/data/notes.txt")

def load_dataset():
    try:
        with open(DATASET_PATH, "r") as f:
            return f.read()
    except Exception as e:
        return f"[Dataset error: {e}]"

DATASET_TEXT = load_dataset()

chat_history = []

def ask_ollama(prompt):
    try:
        result = subprocess.run(
            ["ollama", "run", "phi3:mini"],
            input=prompt,
            text=True,
            capture_output=True
        )
        return result.stdout.strip()
    except Exception as e:
        return f"Ollama error: {e}"

# 🔹 SERVE HTML UI
@app.route("/")
def index():
    return send_from_directory("public", "index.html")

# 🔹 CHAT API
@app.route("/chat", methods=["POST"])
def chat():
    data = request.get_json(force=True)
    user_input = data.get("message", "").strip()

    if not user_input:
        return jsonify({"error": "Empty message"}), 400

    prompt = (
        "You are a helpful business AI.\n\n"
        "DATASET:\n"
        + DATASET_TEXT
        + "\n\nUSER QUESTION:\n"
        + user_input
    )

    ai_response = ask_ollama(prompt)

    chat_history.append({
        "user": user_input,
        "assistant": ai_response
    })

    return jsonify({
        "response": ai_response,
        "history_len": len(chat_history)
    })

if __name__ == "__main__":
    app.run(port=3000)

