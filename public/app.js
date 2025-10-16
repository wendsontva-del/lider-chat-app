// Elementos do DOM
const loginDiv = document.getElementById('login');
const chatDiv = document.getElementById('chat');
const nickInput = document.getElementById('nick');
const enterBtn = document.getElementById('enter');

const usersList = document.getElementById('usersList');
const count = document.getElementById('count');
const messagesEl = document.getElementById('messages');
const input = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendBtn');
const profileArea = document.getElementById('profileArea');

let socket;
let nick = '';

// Conectar ao Socket.IO
function connectSocket() {
  const serverUrl = window.location.origin;
  socket = io(serverUrl);

  socket.on('connect', () => {
    console.log('Conectado ao servidor');
  });

  socket.on('users_online', (arr) => {
    usersList.innerHTML = '';
    arr.forEach(u => {
      const li = document.createElement('li');
      li.className = 'user-item';
      li.innerHTML = `<div class="avatar">${u[0]}</div><div class="uname">${u}</div>`;
      usersList.appendChild(li);
    });
    count.textContent = arr.length;
  });

  socket.on('new_message', m => {
    const empty = messagesEl.querySelector('.empty');
    if (empty) {
      empty.remove();
    }
    
    const el = document.createElement('div');
    el.className = 'message';
    el.innerHTML = `<div class='msg-head'><strong>${m.from}</strong></div><div class='msg-body'>${m.text}</div>`;
    messagesEl.appendChild(el);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  });

  socket.on('user_joined', (data) => {
    const el = document.createElement('div');
    el.className = 'system';
    el.textContent = `${data.nick} entrou no chat`;
    messagesEl.appendChild(el);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  });

  socket.on('user_left', (data) => {
    const el = document.createElement('div');
    el.className = 'system';
    el.textContent = `${data.nick} saiu do chat`;
    messagesEl.appendChild(el);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  });

  socket.on('disconnect', () => {
    console.log('Desconectado do servidor');
  });
}

// Login
enterBtn.addEventListener('click', () => {
  nick = nickInput.value.trim();
  if (!nick) return alert('Digite seu apelido');
  
  loginDiv.style.display = 'none';
  chatDiv.style.display = 'flex';
  
  profileArea.innerHTML = `<div class="profile">${nick} <button id="leave">Sair</button></div>`;
  document.getElementById('leave').addEventListener('click', () => location.reload());
  
  connectSocket();
  socket.emit('login', { nick });
  
  input.focus();
});

// Enviar mensagem
sendBtn.addEventListener('click', () => {
  const text = input.value.trim();
  if (!text) return;
  socket.emit('send_message', { text });
  input.value = '';
});

// Enter para enviar
input.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    sendBtn.click();
  }
});

// Enter para login
nickInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    enterBtn.click();
  }
});

// Focar no input
nickInput.focus();

