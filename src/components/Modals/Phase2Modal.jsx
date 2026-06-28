import { useGame } from '../../context/GameContext';
import '../../styles/components/Modal.css';

function Phase2Modal() {
  const { gameState, clientRole, socket } = useGame();

  if (gameState.phase !== 'phase2-prompt') return null;

  const isAdmin = clientRole === 'admin';

  return (
    <div className="modal-overlay">
      <div className="modal">
        <h3 className="modal__title">Phase 1 Complete!</h3>
        <p className="modal__text">
          Would the managers like to start Phase 2 to auction off players that went unsold?
        </p>

        {isAdmin ? (
          <div className="modal__actions">
            <button type="button" className="modal__btn modal__btn--confirm" onClick={() => socket.emit('admin-phase2-decision', true)}>
              Yes, Start Phase 2
            </button>
            <button type="button" className="modal__btn modal__btn--danger" onClick={() => socket.emit('admin-phase2-decision', false)}>
              No, End Draft
            </button>
          </div>
        ) : (
          <p className="modal__wait">Waiting for host decision...</p>
        )}
      </div>
    </div>
  );
}

export default Phase2Modal;
