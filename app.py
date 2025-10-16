from flask import Flask, send_from_directory
import subprocess
import os
import threading

app = Flask(__name__, static_folder='public', static_url_path='')

# Iniciar servidor Node.js em background
def start_node_server():
    subprocess.Popen(['node', 'server.js'], cwd=os.path.dirname(__file__))

# Iniciar servidor Node.js ao iniciar Flask
threading.Thread(target=start_node_server, daemon=True).start()

@app.route('/')
def index():
    return send_from_directory('public', 'index.html')

@app.route('/<path:path>')
def static_files(path):
    return send_from_directory('public', path)

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)

