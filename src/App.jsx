import { useGame } from './context/GameContext';
import Lobby from './components/Lobby/Lobby';
import AdminSetup from './components/AdminSetup/AdminSetup';
import GameArena from './components/GameArena/GameArena';

function App() {
  const { gameState, clientRole } = useGame();

  // Waiting for initial server connection
  if (!gameState) {
    return (
      <div className="loading-screen">
        <div className="loading-screen__spinner" />
        <p>Connecting to auction server…</p>
        <span className="loading-screen__hint">Make sure the backend is running on port 3000</span>
      </div>
    );
  }

  // Active auction
  if (gameState.phase !== 'setup' && clientRole) {
    return <GameArena />;
  }

  // Setup phase — admin sees config panel
  if (gameState.phase === 'setup' && clientRole === 'admin') {
    return <AdminSetup />;
  }

  // Everyone else: lobby
  return <Lobby />;
}

export default App;
