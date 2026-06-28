import { useEffect, useRef, useState } from 'react';
import { useGame } from '../../context/GameContext';
import { socket } from '../../services/socket';
import '../../styles/components/PlayerCard.css';

const BACKEND_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3000';
const STAT_KEYS = ['Pac', 'Sho', 'Pas', 'Dri', 'Def', 'Phy'];
const STAT_LABELS = ['PAC', 'SHO', 'PAS', 'DRI', 'DEF', 'PHY'];

function getInitials(name = '') {
  return name.split(' ').slice(0, 2).map((w) => w[0]).join('');
}

function getCardTier(rating) {
  if (rating >= 96) return { cls: 'icon',    badge: '⭐ Icon',    badgeCls: 'icon' };
  if (rating >= 93) return { cls: 'rainbow', badge: '💎 Elite',   badgeCls: 'rainbow' };
  if (rating >= 90) return { cls: 'gold',    badge: '🥇 Gold',    badgeCls: 'gold' };
  if (rating >= 89) return { cls: 'silver',  badge: '🥈 Silver',  badgeCls: 'silver' };
  return null;
}

function PlayerCard({ player }) {
  const { clientRole } = useGame();
  const isAdmin = clientRole === 'admin';
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [urlValue, setUrlValue] = useState('');
  const [imageKey, setImageKey] = useState(0);

  const bumpImage = () => setImageKey((k) => k + 1);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !player) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      const res = await fetch(`${BACKEND_URL}/api/players/${player.id}/image`, {
        method: 'POST',
        headers: { 'x-socket-id': socket.id },
        body: formData,
      });
      if (res.ok) bumpImage();
      else { const d = await res.json(); alert(d.message || 'Upload failed.'); }
    } catch { alert('Upload failed. Check your connection.'); }
    finally { setUploading(false); e.target.value = ''; }
  };

  const handleUrlSave = async () => {
    const url = urlValue.trim();
    if (!url || !player) return;
    setUploading(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/players/${player.id}/image-url`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-socket-id': socket.id },
        body: JSON.stringify({ url }),
      });
      if (res.ok) { bumpImage(); setShowUrlInput(false); setUrlValue(''); }
      else { const d = await res.json(); alert(d.message || 'Failed to fetch image from URL.'); }
    } catch { alert('Network error. Check the backend is running.'); }
    finally { setUploading(false); }
  };

  const imageUrl = player?.id
    ? `${BACKEND_URL}/api/players/${player.id}/image?v=${imageKey}`
    : null;

  const tier = player ? getCardTier(player.Rating) : null;
  const cardClass = `player-card${tier ? ` player-card--${tier.cls}` : ''}`;

  // Empty card — no player drawn yet
  if (!player) {
    return (
      <div className="player-card">
        <div className="player-card__bg-avatar">FC</div>
        <div className="player-card__overlay" />
        <div className="player-card__top">
          <div>
            <div className="player-card__rating">--</div>
            <div className="player-card__pos">POS</div>
          </div>
        </div>
        <div className="player-card__spacer" />
        <div className="player-card__footer">
          <div className="player-card__name">DRAFT WAITING</div>
          <div className="player-card__stats">
            {STAT_LABELS.map((label) => (
              <div key={label}>
                <div>--</div>
                <div className="player-card__stat-label">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cardClass}>
      {/* Full-card background image or avatar */}
      <PlayerBg url={imageUrl} name={player.Name} key={`${player.id}-${imageKey}`} />

      {/* Dark gradient so text is readable over image */}
      <div className="player-card__overlay" />

      {/* Special tier badge */}
      {tier && (
        <div className={`player-card__special-badge player-card__special-badge--${tier.badgeCls}`}>
          {tier.badge}
        </div>
      )}

      {/* Admin image controls — top center */}
      {isAdmin && !showUrlInput && (
        <div className="player-card__img-actions">
          <button type="button" className="player-card__upload-btn"
            onClick={() => fileInputRef.current?.click()} disabled={uploading}>
            {uploading ? '⏳' : '📁 File'}
          </button>
          <button type="button" className="player-card__upload-btn"
            onClick={() => setShowUrlInput(true)} disabled={uploading}>
            🔗 URL
          </button>
          <input ref={fileInputRef} type="file" accept="image/*"
            className="player-card__upload-input" onChange={handleFileUpload} />
        </div>
      )}
      {isAdmin && showUrlInput && (
        <div className="player-card__url-input-wrap">
          <input className="player-card__url-input" type="text"
            placeholder="Paste direct image URL…" value={urlValue}
            onChange={(e) => setUrlValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleUrlSave()}
            autoFocus />
          <button type="button" className="player-card__upload-btn"
            onClick={handleUrlSave} disabled={uploading || !urlValue.trim()}>
            {uploading ? '⏳' : '✓'}
          </button>
          <button type="button" className="player-card__upload-btn"
            onClick={() => { setShowUrlInput(false); setUrlValue(''); }}>
            ✕
          </button>
        </div>
      )}

      {/* Top badges */}
      <div className="player-card__top">
        <div>
          <div className="player-card__rating">{player.Rating}</div>
          <div className="player-card__pos">{player.Position}</div>
        </div>
        <div className="player-card__alt-positions">
          {player.AltPositions?.length > 0 && <span>ALT POS</span>}
          {player.AltPositions?.map((ap) => (
            <span key={ap} className="player-card__alt-tag">{ap}</span>
          ))}
        </div>
      </div>

      <div className="player-card__spacer" />

      {/* Footer — name, stats, playstyles */}
      <div className="player-card__footer">
        <div className="player-card__name">{player.Name}</div>

        <div className="player-card__stats">
          {STAT_KEYS.map((key, idx) => (
            <div key={key}>
              <div>{player[key]}</div>
              <div className="player-card__stat-label">{STAT_LABELS[idx]}</div>
            </div>
          ))}
        </div>

        {player.Playstyles?.length > 0 && (
          <div className="player-card__playstyles custom-scroll">
            <div className="player-card__playstyles-title">Playstyles+</div>
            {player.Playstyles.map((style) => (
              <div key={style} className="player-card__playstyle-item">
                <span>⚡</span><span>{style}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// Full-card background — image fills the card, fallback to initials
function PlayerBg({ url, name }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [url]);

  if (failed || !url) {
    return (
      <div className="player-card__bg-avatar">{getInitials(name)}</div>
    );
  }

  return (
    <img
      className="player-card__bg-image"
      src={url}
      alt={name}
      onError={() => setFailed(true)}
    />
  );
}

export default PlayerCard;
