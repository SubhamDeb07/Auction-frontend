import { useGame } from '../../context/GameContext';
import '../../styles/components/DrawPanel.css';

const ROLES = [
  { key: 'GK', label: '🧤 GK' },
  { key: 'DF', label: '🛡️ DF' },
  { key: 'CM', label: '⚙️ CM' },
  { key: 'ST', label: '🎯 ST' },
];

function DrawPanel() {
  const { gameState, clientRole, socket } = useGame();
  const isAdmin = clientRole === 'admin';

  const targetPool = gameState.phase === 'phase2' ? gameState.unsoldPool : gameState.playerPool;
  const getCount = (role) => targetPool.filter((p) => p.RoleGroup === role && !p.status).length;

  return (
    <div className="draw-panel">
      <p className="draw-panel__title">
        {isAdmin ? 'Draw Next Player' : 'Players Remaining'}
      </p>
      {ROLES.map(({ key, label }) => (
        <button
          key={key}
          type="button"
          className={`draw-panel__btn ${!isAdmin ? 'draw-panel__btn--readonly' : ''}`}
          onClick={() => isAdmin && socket.emit('draw-player', key)}
          disabled={!isAdmin}
        >
          <span>{label}</span>
          <span className="draw-panel__count">{getCount(key)}</span>
        </button>
      ))}
    </div>
  );
}

export default DrawPanel;
