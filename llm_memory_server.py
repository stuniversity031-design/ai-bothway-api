from flask import Flask, request, jsonify
import sqlite3

app = Flask(__name__)
DB_FILE = 'memory.db'

def init_db():
    conn = sqlite3.connect(DB_FILE)
    c = conn.cursor()
    c.execute('CREATE TABLE IF NOT EXISTS memory (id INTEGER PRIMARY KEY 
AUTOINCREMENT, role TEXT, content TEXT, timestamp DATETIME DEFAULT 
CURRENT_TIMESTAMP)')
    conn.commit()
    conn.close()

init_db()

@app.route('/memory', methods=['GET'])
def get_memory():
    limit = request.args.get('limit', 10, type=int)
    conn = sqlite3.connect(DB_FILE)
    cur = conn.cursor()
    cur.execute("SELECT role, content FROM memory ORDER BY timestamp DESC 
LIMIT ?", (limit,))
    rows = cur.fetchall()
    conn.close()
    return jsonify([{'role': r[0], 'content': r[1]} for r in rows])

@app.route('/memory', methods=['POST'])
def add_memory():
    data = request.json
    role = data.get('role')
    content = data.get('content')
    if not role or not content:
        return jsonify({'error': 'role and content required'}), 400
    conn = sqlite3.connect(DB_FILE)
    cur = conn.cursor()
    cur.execute("INSERT INTO memory (role, content) VALUES (?, ?)", 
(role, content))
    conn.commit()
    conn.close()
    return jsonify({'status': 'ok'}), 201

if __name__ == '__main__':
    app.run(debug=True, host='127.0.0.1', port=5000)
