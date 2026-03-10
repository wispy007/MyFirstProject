import React, { useState, useEffect, useRef } from 'react';
import './Chat.css';

const Chat = ({ messages, isDrawer, onGuess }) => {
  const [guess, setGuess] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (guess.trim()) {
      onGuess(guess.trim());
      setGuess('');
    }
  };

  return (
    <div className="chat-container">
      <h3>💬 聊天</h3>
      <div className="chat-messages">
        {messages.length === 0 ? (
          <div className="chat-placeholder">暂无消息</div>
        ) : (
          messages.map((msg, index) => (
            <div key={index} className={`chat-message ${msg.type}`}>
              <span className="username">{msg.username}:</span>
              <span className="content">{msg.content}</span>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>
      
      {!isDrawer && (
        <form className="chat-input" onSubmit={handleSubmit}>
          <input
            type="text"
            value={guess}
            onChange={(e) => setGuess(e.target.value)}
            placeholder="输入你的猜测..."
            maxLength={50}
          />
          <button type="submit" className="btn btn-primary">
            发送
          </button>
        </form>
      )}
      
      {isDrawer && (
        <div className="drawer-hint">
          你是绘画者，请根据词语进行绘画
        </div>
      )}
    </div>
  );
};

export default Chat;
