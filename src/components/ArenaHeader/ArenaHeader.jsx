import { useGame } from '../../context/GameContext';
import { exportDraftData } from '../../utils/excelParser';
import '../../styles/components/ArenaHeader.css';

function ArenaHeader() {
  const { gameState, clientRole, clientName, setShowResetModal, socket, logout } = useGame();
  const isAdmin = clientRole === 'admin';

  const handleExport = async () => {
    const text = exportDraftData(gameState);
    try {
      await navigator.clipboard.writeText(text);
      alert('Rosters summary sheet copied directly to your dashboard clipboard successfully!');
    } catch {
      alert('Failed to write to system clipboard. Please check browser privacy constraints.');
    }
  };

  return (
    <div className="arena-header">
      <div>
        <h2 className="arena-header__title">FC 26 MULTIPLAYER ARENA</h2>
        <p className="arena-header__phase">{gameState.phase.toUpperCase()}</p>
      </div>

      {isAdmin && (
        <div className="arena-header__controls">
          <button type="button" className="arena-header__btn arena-header__btn--rebid" onClick={() => socket.emit('admin-trigger-rebid')}>
            🔄 Rebid Last Player
          </button>
          <button type="button" className="arena-header__btn arena-header__btn--end" onClick={() => socket.emit('admin-end-phase1')}>
            🛑 End Phase 1
          </button>
          <button type="button" className="arena-header__btn arena-header__btn--wipe" onClick={() => setShowResetModal(true)}>
            Wipe Server
          </button>
        </div>
      )}

      <div className="arena-header__right">
        <button type="button" className="arena-header__btn arena-header__btn--export" onClick={handleExport}>
          Export Rosters
        </button>
        <div className="arena-header__user">
          <span className="arena-header__username">{clientName}</span>
          <button type="button" className="arena-header__btn arena-header__btn--logout" onClick={logout}>
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}

export default ArenaHeader;
