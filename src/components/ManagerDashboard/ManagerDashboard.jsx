import { useGame } from '../../context/GameContext';
import { socket } from '../../services/socket';
import '../../styles/components/ManagerDashboard.css';

function ManagerDashboard() {
  const { gameState, clientRole } = useGame();
  const isAdmin = clientRole === 'admin';
  const myId = socket.id;

  return (
    <div>
      <h3 className="manager-dashboards__title">Manager Dashboards & Selected Squad Rosters</h3>
      <div className="manager-dashboards__grid">
        {Object.entries(gameState.managers).map(([id, mgr]) => {
          const isMe = id === myId;
          const canSell = isMe
            && gameState.config.superPowerEnabled
            && mgr.hasSuperPower
            && !gameState.currentPlayer;

          return (
            <div key={id} className={`manager-card ${isMe ? 'manager-card--self' : ''}`}>
              <div className="manager-card__header">
                <div>
              <h4 className="manager-card__name" style={{ color: mgr.color }}>
                                    <span>{mgr.name}</span>
                                    {isMe && <span className="manager-card__badge">YOU</span>}
                                    {mgr.role === 'admin' && <span className="manager-card__badge manager-card__badge--admin">👑</span>}
                                  </h4>
                <p className="manager-card__squad-size">
                                  SQUAD SIZE: <span style={{ color: 'white' }}>{mgr.squad.length} / {gameState.config.maxPlayers}</span>
                                </p>
                                {isAdmin && !isMe && mgr.role !== 'admin' && (
                                  <button
                                    type="button"
                                    className="manager-card__grant-btn"
                                    onClick={() => {
                                      if (window.confirm(`Grant admin access to ${mgr.name}?`)) {
                                        socket.emit('grant-admin', mgr.id);
                                      }
                                    }}
                                  >
                                    👑 Grant Admin
                                  </button>
                                )}
                </div>
                <div>
                  <p className="manager-card__budget-label">REMAINING</p>
                  <p className="manager-card__budget">{mgr.budget}c</p>
                </div>
              </div>

              <div className="manager-card__squad custom-scroll">
                {mgr.squad.length === 0 ? (
                  <p className="manager-card__empty">No players signed yet</p>
                ) : (
                  mgr.squad.map((player) => (
                    <div key={`${player.Name}-${player.finalPrice}`} className="manager-card__player">
                      <span className="manager-card__player-name">
                        <span className="manager-card__rating">{player.Rating}</span>
                        {player.Name}
                        <span style={{ fontSize: '0.5625rem', color: '#6b7280' }}> ({player.Position})</span>
                      </span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                        <span className="manager-card__price">{player.finalPrice}c</span>
                        {canSell && (
                          <button
                            type="button"
                            className="manager-card__sell-btn"
                            onClick={() => socket.emit('use-super-power', player.Name)}
                          >
                            ⚡ Sell
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default ManagerDashboard;
