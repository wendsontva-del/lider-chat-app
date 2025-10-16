const express = require('express');
const http = require('http');
const socketIO = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIO(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Servir arquivos estáticos
app.use(express.static('public'));

// Armazenar usuários online
const users = new Map();

io.on('connection', (socket) => {
  console.log('Novo usuário conectado:', socket.id);

  // Login de usuário
  socket.on('login', (data) => {
    const { nick } = data;
    users.set(socket.id, nick);
    
    // Notificar todos sobre novo usuário
    io.emit('user_joined', { nick });
    
    // Enviar lista de usuários online
    const usersList = Array.from(users.values());
    io.emit('users_online', usersList);
    
    console.log(`${nick} entrou no chat`);
  });

  // Enviar mensagem
  socket.on('send_message', (data) => {
    const { text } = data;
    const from = users.get(socket.id) || 'Anônimo';
    
    const message = {
      from,
      text,
      timestamp: new Date().toISOString()
    };
    
    // Enviar mensagem para todos
    io.emit('new_message', message);
    console.log(`Mensagem de ${from}: ${text}`);
  });

  // Usuário digitando
  socket.on('typing', () => {
    const from = users.get(socket.id);
    if (from) {
      socket.broadcast.emit('user_typing', { nick: from });
    }
  });

  // Desconexão
  socket.on('disconnect', () => {
    const nick = users.get(socket.id);
    if (nick) {
      users.delete(socket.id);
      
      // Notificar todos sobre saída
      io.emit('user_left', { nick });
      
      // Atualizar lista de usuários
      const usersList = Array.from(users.values());
      io.emit('users_online', usersList);
      
      console.log(`${nick} saiu do chat`);
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});

