from flask import Flask, send_from_directory
import subprocess
import os
import threading
import time

# Obter o diretório do projeto
project_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
public_dir = os.path.join(project_dir, 'public')

app = Flask(__name__)

# Variável global para o processo do servidor Node.js
node_process = None

# Iniciar servidor Node.js em background
def start_node_server():
    global node_process
    # Aguardar um pouco para garantir que o Flask está pronto
    time.sleep(2)
    
    node_process = subprocess.Popen(
        ['node', 'server.js'],
        cwd=project_dir,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE
    )
    print(f"Servidor Node.js iniciado com PID: {node_process.pid}")

# Iniciar servidor Node.js ao iniciar Flask
threading.Thread(target=start_node_server, daemon=True).start()

@app.route('/')
def index():
    return send_from_directory(public_dir, 'index.html')

@app.route('/<path:path>')
def static_files(path):
    return send_from_directory(public_dir, path)

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)

