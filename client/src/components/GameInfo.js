import React from 'react';
import './GameInfo.css';

const GameInfo = ({ isDrawer, currentWord, timeLeft }) => {
  const formatWord = (word) => {
    return word.split('').map((char, index) => (
      <span key={index} className="word-char">{char}</span>
    ));
  };

  const displayWord = isDrawer ? currentWord : '???';

  return (
    <div className="game-info">
      <div className="info-row">
        <div className="role-badge">
          {isDrawer ? '🎨 你是绘画者' : '🔍 你是猜测者'}
        </div>
        <div className={`timer ${timeLeft <= 10 ? 'warning' : ''}`}>
          ⏱️ {timeLeft}s
        </div>
      </div>
      
      {currentWord && (
        <div className="word-display">
          <div className="word-label">
            {isDrawer ? '请画出:' : '猜猜是什么:'}
          </div>
          <div className="word-content">
            {formatWord(displayWord)}
          </div>
        </div>
      )}
    </div>
  );
};

export default GameInfo;
