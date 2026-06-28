import { useGame } from '../../context/GameContext';
import { socket } from '../../services/socket';
import '../../styles/components/BiddingHud.css';

function BiddingHud() {
  const { gameState, clientRole } = useGame();
  const { currentPlayer, currentBid, highestBidderId, timerValue, managers } = gameState;

  const myId = socket.id;
  const isHighestBidder = highestBidderId === myId;
  const increment = currentBid < 1000 ? 50 : 100;
  const nextBid = currentBid + increment;

  let bidderText = 'Awaiting next generation draw...';
  let bidderColor = '#9CA3AF';

  if (currentPlayer) {
    if (highestBidderId) {
      const bidder = managers[highestBidderId];
      bidderText = `Highest Bidder: ${bidder ? bidder.name : 'Unknown'}`;
      bidderColor = bidder?.color || '#FFF';
    } else {
      bidderText = 'Awaiting opening bids...';
    }
  }

  const timerClass = !currentPlayer
    ? 'bidding-hud__timer bidding-hud__timer--idle'
    : timerValue <= 5
      ? 'bidding-hud__timer bidding-hud__timer--warning'
      : 'bidding-hud__timer bidding-hud__timer--normal';

  return (
    <div className="bidding-hud">
      <p className="bidding-hud__label">Current Valuation</p>
      <h1 className="bidding-hud__price">
        {currentPlayer ? currentBid : 0}
        <span className="bidding-hud__price-unit"> Coins</span>
      </h1>
      <p className="bidding-hud__bidder" style={{ color: bidderColor }}>{bidderText}</p>

      <div className="bidding-hud__timer-wrap">
        <div className="bidding-hud__timer-ring" />
        <div className={timerClass}>{currentPlayer ? String(timerValue).padStart(2, '0') : '00'}</div>
      </div>

      <div className="bidding-hud__actions">
        <button
          type="button"
          className="bidding-hud__bid-btn"
          disabled={!currentPlayer || isHighestBidder}
          onClick={() => socket.emit('place-bid')}
        >
          {!currentPlayer
            ? 'LOCK OUT'
            : isHighestBidder
              ? 'YOUR HIGHEST BID'
              : `🔥 BID +${increment}c (${nextBid}c)`}
        </button>

        {clientRole === 'admin' && (
          <button type="button" className="bidding-hud__hammer-btn" onClick={() => socket.emit('admin-force-hammer')}>
            🔨 Force Hammer Down
          </button>
        )}
      </div>
    </div>
  );
}

export default BiddingHud;
