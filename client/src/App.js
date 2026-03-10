import React, { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import Canvas from './components/Canvas';
import Chat from './components/Chat';
import PlayerList from './components/PlayerList';
import GameInfo from './components/GameInfo';
import './App.css';

const socket = io('http://localhost:3001', {
  transports: ['websocket', 'polling']
});

function App() {
  const [username, setUsername] = useState('');
  const [roomId, setRoomId] = useState('');
  const [currentRoom, setCurrentRoom] = useState(null);
  const [players, setPlayers] = useState([]);
  const [gameStarted, setGameStarted] = useState(false);
  const [isDrawer, setIsDrawer] = useState(false);
  const [currentWord, setCurrentWord] = useState('');
  const [timeLeft, setTimeLeft] = useState(60);
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState('');
  const [notification, setNotification] = useState('');

  const canvasRef = useRef(null);

  useEffect(() => {
    socket.on('roomCreated', ({ roomId, players }) => {
      setCurrentRoom(roomId);
      setPlayers(players);
      setError('');
    });

    socket.on('playerJoined', ({ players, newPlayer }) => {
      setPlayers(players);
      setNotification(`${newPlayer.username} 加入了房间`);
      setTimeout(() => setNotification(''), 3000);
    });

    socket.on('playerLeft', ({ players, leftPlayer }) => {
      setPlayers(players);
      setNotification(`${leftPlayer.username} 离开了房间`);
      setTimeout(() => setNotification(''), 3000);
    });

    socket.on('gameState', ({ currentDrawer, timeLeft, canvasData }) => {
      setTimeLeft(timeLeft);
      setIsDrawer(socket.id === currentDrawer);
      if (canvasData && canvasRef.current) {
        canvasRef.current.loadCanvasData(canvasData);
      }
    });

    socket.on('newRound', ({ currentDrawer, drawerUsername, word, timeLeft }) => {
      setCurrentWord(word);
      setTimeLeft(timeLeft);
      setIsDrawer(socket.id === currentDrawer);
      setMessages([]);
      setNotification(`新回合开始！${drawerUsername} 正在绘画`);
      setTimeout(() => setNotification(''), 3000);
    });

    socket.on('timerUpdate', (time) => {
      setTimeLeft(time);
    });

    socket.on('correctGuess', ({ playerId, username, score, word }) => {
      setMessages(prev => [...prev, { 
        type: 'correct', 
        username, 
        content: `猜对了！答案是"${word}"` 
      }]);
      setPlayers(prev => prev.map(p => 
        p.id === playerId ? { ...p, score } : p
      ));
      setNotification(`${username} 猜对了！`);
      setTimeout(() => setNotification(''), 3000);
    });

    socket.on('wrongGuess', ({ playerId, username, guess }) => {
      setMessages(prev => [...prev, { 
        type: 'wrong', 
        username, 
        content: guess 
      }]);
    });

    socket.on('roundEnded', ({ word, players }) => {
      setNotification(`回合结束！答案是"${word}"`);
      setPlayers(players);
      setTimeout(() => setNotification(''), 3000);
    });

    socket.on('gameEnded', ({ reason }) => {
      setGameStarted(false);
      setNotification(`游戏结束：${reason}`);
      setTimeout(() => setNotification(''), 3000);
    });

    socket.on('error', ({ message }) => {
      setError(message);
      setTimeout(() => setError(''), 3000);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const handleCreateRoom = () => {
    if (!username.trim()) {
      setError('请输入用户名');
      return;
    }
    socket.emit('createRoom', { username, roomName: roomId || null });
  };

  const handleJoinRoom = () => {
    if (!username.trim()) {
      setError('请输入用户名');
      return;
    }
    if (!roomId.trim()) {
      setError('请输入房间号');
      return;
    }
    socket.emit('joinRoom', { username, roomId });
  };

  const handleStartGame = () => {
    if (players.length < 2) {
      setError('至少需要2名玩家才能开始游戏');
      return;
    }
    socket.emit('startGame', { roomId: currentRoom });
    setGameStarted(true);
  };

  const handleDraw = (data) => {
    socket.emit('draw', { roomId: currentRoom, data });
  };

  const handleClearCanvas = () => {
    socket.emit('clearCanvas', { roomId: currentRoom });
  };

  const handleGuess = (guess) => {
    socket.emit('guess', { roomId: currentRoom, guess });
  };

  const handleLeaveRoom = () => {
    socket.disconnect();
    window.location.reload();
  };

  if (!currentRoom) {
    return (
      <div className="container">
        <div className="header">
          <h1>🎨 你画我猜</h1>
          <p>在线多人绘画猜词游戏</p>
        </div>
        <div className="card">
          <div className="input-group">
            <label>用户名</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="输入你的用户名"
              maxLength={20}
            />
          </div>
          <div className="input-group">
            <label>房间号（可选）</label>
            <input
              type="text"
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
              placeholder="输入房间号加入，留空创建新房间"
              maxLength={20}
            />
          </div>
          {error && <div className="alert alert-error">{error}</div>}
          <button className="btn btn-primary" onClick={handleCreateRoom}>
            创建房间
          </button>
          <button className="btn btn-secondary" onClick={handleJoinRoom}>
            加入房间
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="header">
        <h1>🎨 你画我猜</h1>
        <p>房间号: <span className="room-id">{currentRoom}</span></p>
      </div>

      {notification && (
        <div className="alert alert-info">{notification}</div>
      )}

      {!gameStarted ? (
        <div className="card">
          <h2>等待游戏开始</h2>
          <p>当前玩家: {players.length} 人</p>
          <PlayerList players={players} currentUserId={socket.id} />
          {players.length >= 2 && (
            <button className="btn btn-success" onClick={handleStartGame}>
              开始游戏
            </button>
          )}
          <button className="btn btn-danger" onClick={handleLeaveRoom}>
            离开房间
          </button>
        </div>
      ) : (
        <div className="game-container">
          <div className="canvas-container">
            <GameInfo 
              isDrawer={isDrawer}
              currentWord={currentWord}
              timeLeft={timeLeft}
            />
            <Canvas
              ref={canvasRef}
              isDrawer={isDrawer}
              onDraw={handleDraw}
              onClear={handleClearCanvas}
            />
            <Chat
              messages={messages}
              isDrawer={isDrawer}
              onGuess={handleGuess}
            />
          </div>
          <div className="sidebar">
            <PlayerList players={players} currentUserId={socket.id} />
            <button className="btn btn-danger" onClick={handleLeaveRoom}>
              离开房间
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
