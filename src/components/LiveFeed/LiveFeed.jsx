import { useEffect, useRef } from 'react';
import { useGame } from '../../context/GameContext';
import '../../styles/components/LiveFeed.css';

function LiveFeed() {
  const { gameState } = useGame();
  const streamRef = useRef(null);

  useEffect(() => {
    if (streamRef.current) {
      streamRef.current.scrollTop = streamRef.current.scrollHeight;
    }
  }, [gameState.biddingHistory]);

  return (
    <div className="live-feed">
      <h3 className="live-feed__title">Live Feed Room Monitor</h3>
      <div ref={streamRef} className="live-feed__stream custom-scroll">
        {gameState.biddingHistory.map((log, index) => (
          <div key={`${log.text}-${index}`} className="live-feed__entry" style={{ color: log.color || '#FFF' }}>
            {log.text}
          </div>
        ))}
      </div>
    </div>
  );
}

export default LiveFeed;
