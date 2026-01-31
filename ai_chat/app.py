from flask import Flask, render_template, request, jsonify
from ai_memory import save_memory, fetch_memory

app = Flask(__name__)

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/chat', methods=['POST'])
def chat():
    user_input = request.json.get('message')
    reply = f"AI: You said '{user_input}'"
    save_memory('user', user_input)
    save_memory('system', reply)
    return jsonify({"reply": reply})

@app.route('/history', methods=['GET'])
def history():
    memories = fetch_memory(50)
    return jsonify(memories)

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True
