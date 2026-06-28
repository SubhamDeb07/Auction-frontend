import { useState } from 'react';
import { useGame } from '../../context/GameContext';
import { getOrCreateToken } from '../../utils/token';
import '../../styles/components/Lobby.css';

function Lobby() {
  const { gameState, clientRole, socket } = useGame();
  const [name, setName] = useState('');
  const [joining, setJoining] = useState(false);

  // Managers waiting while admin is setting up
  if (clientRole === 'manager' && gameState?.phase === 'setup') {
    return (
      <div className="lobby">
        <h1 className="lobby__title">FC 26 MULTIPLAYER AUCTION</h1>
        <div className="lobby__waiting">
          <div className="lobby__waiting-icon">⏳</div>
          <p className="lobby__waiting-text">Waiting for host to launch the auction...</p>
        </div>
      </div>
    );
  }

  const join = () => {
    const trimmed = name.trim();
    if (!trimmed) { alert('Please enter your team / manager name.'); return; }
    setJoining(true);
    const token = getOrCreateToken();
    socket.emit('register-manager', trimmed, token);
  };

  return (
    <div className="lobby">
      <h1 className="lobby__title">FC 26 MULTIPLAYER AUCTION</h1>

      <div className="lobby__actions">
        <p className="lobby__hint">Enter your team name to join. The first person to join becomes the Host.</p>
        <label className="lobby__label" htmlFor="manager-name">Team / Manager Name</label>
        <input
          id="manager-name"
          className="lobby__input"
          type="text"
          placeholder="e.g. Real Madrid FC"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && join()}
          autoFocus
        />
        <button
          type="button"
          className="lobby__btn lobby__btn--primary"
          onClick={join}
          disabled={joining}
        >
          {joining ? 'Joining...' : '🎮 Join Auction Room'}
        </button>
      </div>
    </div>
  );
}

export default Lobby;
