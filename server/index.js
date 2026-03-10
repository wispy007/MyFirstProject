const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 3001;

app.use(express.static(path.join(__dirname, '../client/build')));

const words = [
  '苹果', '香蕉', '猫', '狗', '房子', '汽车', '太阳', '月亮', '树', '花',
  '鸟', '鱼', '电脑', '手机', '电视', '冰箱', '椅子', '桌子', '床', '书',
  '笔', '杯子', '眼镜', '帽子', '鞋子', '手表', '钥匙', '门', '窗户', '墙',
  '山', '河', '海', '云', '雨', '雪', '风', '火', '水', '土',
  '星星', '彩虹', '蝴蝶', '蜜蜂', '蚂蚁', '蜘蛛', '蛇', '兔子', '老虎', '狮子',
  '大象', '猴子', '熊猫', '长颈鹿', '企鹅', '海豚', '鲸鱼', '鲨鱼', '螃蟹', '乌龟',
  '飞机', '火车', '自行车', '船', '火箭', '卫星', '机器人', '外星人', '超人', '蜘蛛侠',
  '足球', '篮球', '网球', '乒乓球', '羽毛球', '游泳', '跑步', '跳高', '跳远', '举重',
  '钢琴', '吉他', '小提琴', '鼓', '笛子', '二胡', '古筝', '琵琶', '萨克斯', '小号',
  '蛋糕', '面包', '牛奶', '鸡蛋', '米饭', '面条', '饺子', '包子', '披萨', '汉堡'
];

const rooms = {};

io.on('connection', (socket) => {
  console.log('用户连接:', socket.id);

  socket.on('createRoom', ({ username, roomName }) => {
    const roomId = roomName || `room-${socket.id.slice(0, 6)}`;
    
    if (rooms[roomId]) {
      socket.emit('error', { message: '房间已存在' });
      return;
    }

    rooms[roomId] = {
      id: roomId,
      players: [{
        id: socket.id,
        username: username,
        score: 0,
        isDrawer: true
      }],
      currentDrawer: socket.id,
      currentWord: '',
      gameStarted: false,
      roundTime: 60,
      timeLeft: 60,
      guesses: [],
      canvasData: null
    };

    socket.join(roomId);
    io.to(roomId).emit('roomCreated', { roomId, players: rooms[roomId].players });
    console.log(`房间 ${roomId} 创建成功`);
  });

  socket.on('joinRoom', ({ username, roomId }) => {
    if (!rooms[roomId]) {
      socket.emit('error', { message: '房间不存在' });
      return;
    }

    if (rooms[roomId].players.length >= 8) {
      socket.emit('error', { message: '房间已满' });
      return;
    }

    const newPlayer = {
      id: socket.id,
      username: username,
      score: 0,
      isDrawer: false
    };

    rooms[roomId].players.push(newPlayer);
    socket.join(roomId);

    io.to(roomId).emit('playerJoined', { 
      players: rooms[roomId].players,
      newPlayer: newPlayer
    });

    if (rooms[roomId].gameStarted) {
      socket.emit('gameState', {
        currentDrawer: rooms[roomId].currentDrawer,
        timeLeft: rooms[roomId].timeLeft,
        canvasData: rooms[roomId].canvasData
      });
    }

    console.log(`用户 ${username} 加入房间 ${roomId}`);
  });

  socket.on('startGame', ({ roomId }) => {
    if (!rooms[roomId]) return;

    rooms[roomId].gameStarted = true;
    startNewRound(roomId);
  });

  socket.on('draw', ({ roomId, data }) => {
    if (!rooms[roomId]) return;

    rooms[roomId].canvasData = data;
    socket.to(roomId).emit('draw', data);
  });

  socket.on('clearCanvas', ({ roomId }) => {
    if (!rooms[roomId]) return;

    rooms[roomId].canvasData = null;
    io.to(roomId).emit('clearCanvas');
  });

  socket.on('guess', ({ roomId, guess }) => {
    if (!rooms[roomId] || !rooms[roomId].gameStarted) return;

    const room = rooms[roomId];
    const player = room.players.find(p => p.id === socket.id);

    if (!player || player.id === room.currentDrawer) return;

    if (guess === room.currentWord) {
      const timeBonus = Math.floor(room.timeLeft * 10);
      player.score += 100 + timeBonus;

      io.to(roomId).emit('correctGuess', {
        playerId: socket.id,
        username: player.username,
        score: player.score,
        word: room.currentWord
      });

      setTimeout(() => {
        startNewRound(roomId);
      }, 2000);
    } else {
      io.to(roomId).emit('wrongGuess', {
        playerId: socket.id,
        username: player.username,
        guess: guess
      });
    }
  });

  socket.on('disconnect', () => {
    for (const roomId in rooms) {
      const room = rooms[roomId];
      const playerIndex = room.players.findIndex(p => p.id === socket.id);

      if (playerIndex !== -1) {
        const player = room.players[playerIndex];
        room.players.splice(playerIndex, 1);

        if (room.players.length === 0) {
          delete rooms[roomId];
          console.log(`房间 ${roomId} 已删除`);
        } else {
          if (room.currentDrawer === socket.id) {
            room.currentDrawer = room.players[0].id;
            room.players[0].isDrawer = true;
          }

          io.to(roomId).emit('playerLeft', {
            players: room.players,
            leftPlayer: player
          });

          if (room.gameStarted && room.players.length < 2) {
            room.gameStarted = false;
            io.to(roomId).emit('gameEnded', { reason: '玩家不足' });
          }
        }

        console.log(`用户 ${player.username} 离开房间 ${roomId}`);
        break;
      }
    }
  });

  function startNewRound(roomId) {
    const room = rooms[roomId];
    if (!room || room.players.length < 2) return;

    const currentDrawerIndex = room.players.findIndex(p => p.id === room.currentDrawer);
    const nextDrawerIndex = (currentDrawerIndex + 1) % room.players.length;

    room.players.forEach(p => p.isDrawer = false);
    room.currentDrawer = room.players[nextDrawerIndex].id;
    room.players[nextDrawerIndex].isDrawer = true;

    room.currentWord = words[Math.floor(Math.random() * words.length)];
    room.timeLeft = room.roundTime;
    room.canvasData = null;
    room.guesses = [];

    io.to(roomId).emit('newRound', {
      currentDrawer: room.currentDrawer,
      drawerUsername: room.players[nextDrawerIndex].username,
      word: room.currentWord,
      timeLeft: room.timeLeft
    });

    const timer = setInterval(() => {
      room.timeLeft--;
      io.to(roomId).emit('timerUpdate', room.timeLeft);

      if (room.timeLeft <= 0) {
        clearInterval(timer);
        io.to(roomId).emit('roundEnded', {
          word: room.currentWord,
          players: room.players
        });

        setTimeout(() => {
          if (rooms[roomId] && rooms[roomId].players.length >= 2) {
            startNewRound(roomId);
          }
        }, 3000);
      }
    }, 1000);
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/build/index.html'));
});

server.listen(PORT, () => {
  console.log(`服务器运行在端口 ${PORT}`);
});
