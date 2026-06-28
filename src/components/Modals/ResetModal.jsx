import { useGame } from '../../context/GameContext';
import '../../styles/components/Modal.css';

function ResetModal() {
  const { showResetModal, setShowResetModal, socket } = useGame();

  if (!showResetModal) return null;

  return (
    <div className="modal-overlay">
      <div className="modal modal--danger">
        <h3 className="modal__title modal__title--danger">Wipe Server?</h3>
        <p className="modal__text">
          This completely clears current manager dashboards, room states, and loaded player profiles.
        </p>
        <div className="modal__actions">
          <button
            type="button"
            className="modal__btn modal__btn--danger"
            onClick={() => {
              socket.emit('admin-restart-game');
              setShowResetModal(false);
            }}
          >
            Confirm Wipe
          </button>
          <button type="button" className="modal__btn modal__btn--cancel" onClick={() => setShowResetModal(false)}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

export default ResetModal;
