import { useGame } from '../../context/GameContext';
import ArenaHeader from '../ArenaHeader/ArenaHeader';
import DrawPanel from '../DrawPanel/DrawPanel';
import PlayerCard from '../PlayerCard/PlayerCard';
import BiddingHud from '../BiddingHud/BiddingHud';
import LiveFeed from '../LiveFeed/LiveFeed';
import ManagerDashboard from '../ManagerDashboard/ManagerDashboard';
import Phase2Modal from '../Modals/Phase2Modal';
import ResetModal from '../Modals/ResetModal';
import '../../styles/components/GameArena.css';

function GameArena() {
  const { gameState } = useGame();

  return (
    <div className="game-arena">
      <ArenaHeader />

      <div className="game-arena__main-grid">
        <div className="game-arena__stage">
          <DrawPanel />
          <PlayerCard player={gameState.currentPlayer} />
          <BiddingHud />
        </div>
        <LiveFeed />
      </div>

      <ManagerDashboard />
      <Phase2Modal />
      <ResetModal />
    </div>
  );
}

export default GameArena;
