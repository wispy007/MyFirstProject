import React from 'react';
import './PlayerList.css';

const PlayerList = ({ players, currentUserId }) => {
  const sortedPlayers = [...players].sort((a, b) => b.score - a.score);

  return (
    <div className="player-list-container">
      <h3>👥 玩家列表 ({players.length})</h3>
      {players.length === 0 ? (
        <div className="no-players">暂无玩家</div>
      ) : (
        <ul className="player-list">
          {sortedPlayers.map((player) => (
            <li
              key={player.id}
              className={`player-item ${player.id === currentUserId ? 'is-current-user' : ''} ${player.isDrawer ? 'is-drawer' : ''}`}
            >
              <div className="player-info">
                <span className="player-name">
                  {player.username}
                  {player.id === currentUserId && <span className="you-badge"> (你)</span>}
                </span>
                {player.isDrawer && (
                  <span className="status-badge drawer">绘画者</span>
                )}
              </div>
              <div className="player-score">
                ⭐ {player.score}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default PlayerList;
