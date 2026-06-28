import { useState } from 'react';
import { useGame } from '../../context/GameContext';
import { parseExcelFile } from '../../utils/excelParser';
import '../../styles/components/AdminSetup.css';

const DEFAULT_MIN_RATINGS = { GK: 87, DF: 84, CM: 84, ST: 85 };

function AdminSetup() {
  const { socket, gameState, logout } = useGame();

  // Player upload state
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [minRatings, setMinRatings] = useState(DEFAULT_MIN_RATINGS);
  const [uploadDone, setUploadDone] = useState(false);
  const [showReplaceForm, setShowReplaceForm] = useState(false);

  // Room config state
  const [purse, setPurse] = useState(10000);
  const [timerDuration, setTimerDuration] = useState(15);
  const [maxPlayers, setMaxPlayers] = useState(20);
  const [superPowerEnabled, setSuperPowerEnabled] = useState(true);
  const [launching, setLaunching] = useState(false);

  // Trust actual player count over the flag — covers sessions created before the flag existed
  const playersAlreadyLoaded = gameState?.playersUploaded || (gameState?.playerCounts?.total > 0);
  const counts = gameState?.playerCounts;

  const updateMinRating = (role, value) => {
    setMinRatings((prev) => ({ ...prev, [role]: parseInt(value, 10) || prev[role] }));
  };

  const handleUpload = async () => {
    if (!file) { alert("Please select the 'Database FC 26.xlsx' file."); return; }
    setUploading(true);
    try {
      const players = await parseExcelFile(file, minRatings);
      if (players.length === 0) {
        alert('No players matched your minimum rating filters. Check the Excel file.');
        return;
      }

      socket.once('upload-success', () => {
        setUploadDone(true);
        setShowReplaceForm(false);
        setUploading(false);
      });

      socket.emit('upload-players', players);
    } catch (err) {
      alert(err.message || 'Failed to parse Excel file.');
      setUploading(false);
    }
  };

  const handleLaunch = () => {
    if (!playersAlreadyLoaded && !uploadDone) {
      alert('Upload the player database first.');
      return;
    }
    setLaunching(true);
    socket.emit('admin-init-game', { purse, timerDuration, maxPlayers, superPowerEnabled, minRatings });
  };

  return (
    <div className="admin-setup">
      <h2 className="admin-setup__title">👑 Host — Room Setup</h2>

      {/* ── Step 1: Player Database ── */}
      <div className="admin-setup__section">
        <h3 className="admin-setup__section-title">
          Step 1 — Player Database
          {(playersAlreadyLoaded || uploadDone) && (
            <span className="admin-setup__badge admin-setup__badge--success">✓ Loaded</span>
          )}
        </h3>

        {(playersAlreadyLoaded || uploadDone) && !showReplaceForm ? (
          <div className="admin-setup__loaded-info">
            <p>
              <strong>{counts?.total ?? '—'}</strong> players in database &nbsp;·&nbsp;
              GK: {counts?.GK ?? '—'} &nbsp;·&nbsp;
              DF: {counts?.DF ?? '—'} &nbsp;·&nbsp;
              CM: {counts?.CM ?? '—'} &nbsp;·&nbsp;
              ST: {counts?.ST ?? '—'}
            </p>
            <button
              type="button"
              className="admin-setup__btn--text"
              onClick={() => { setFile(null); setShowReplaceForm(true); }}
            >
              Replace with new file
            </button>
          </div>
        ) : (
          <>
            <div className="admin-setup__ratings">
              <p className="admin-setup__label">Minimum player ratings</p>
              <div className="admin-setup__ratings-grid">
                {['GK', 'DF', 'CM', 'ST'].map((role) => (
                  <div key={role} className="admin-setup__rating-field">
                    <label className="admin-setup__label">{role}</label>
                    <input
                      type="number"
                      className="admin-setup__number"
                      value={minRatings[role]}
                      onChange={(e) => updateMinRating(role, e.target.value)}
                    />
                  </div>
                ))}
              </div>
            </div>

            <label className="admin-setup__label" htmlFor="excel-file">
              Upload Excel File (Database FC 26.xlsx)
            </label>
            <input
              id="excel-file"
              className="admin-setup__file"
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                type="button"
                className="admin-setup__btn admin-setup__btn--upload"
                onClick={handleUpload}
                disabled={uploading || !file}
                style={{ flex: 1 }}
              >
                {uploading ? 'Processing...' : '📤 Upload & Save to Database'}
              </button>
              {showReplaceForm && (
                <button
                  type="button"
                  className="admin-setup__btn"
                  onClick={() => { setFile(null); setShowReplaceForm(false); }}
                  style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}
                >
                  Cancel
                </button>
              )}
            </div>
          </>
        )}
      </div>

      {/* ── Step 2: Room Configuration ── */}
      <div className="admin-setup__section">
        <h3 className="admin-setup__section-title">Step 2 — Room Configuration</h3>

        <div className="admin-setup__grid">
          <div>
            <label className="admin-setup__label" htmlFor="purse">
              Starting Purse: <span className="admin-setup__value">{purse}</span> coins
            </label>
            <input id="purse" type="range" min="10000" max="15000" step="500" value={purse}
              onChange={(e) => setPurse(Number(e.target.value))} />
          </div>
          <div>
            <label className="admin-setup__label" htmlFor="timer">
              Bid Timer: <span className="admin-setup__value">{timerDuration}</span> sec
            </label>
            <input id="timer" type="range" min="15" max="30" step="1" value={timerDuration}
              onChange={(e) => setTimerDuration(Number(e.target.value))} />
          </div>
        </div>

        <div className="admin-setup__grid">
          <div>
            <label className="admin-setup__label" htmlFor="max-players">Max Squad Size</label>
            <select id="max-players" className="admin-setup__select" value={maxPlayers}
              onChange={(e) => setMaxPlayers(Number(e.target.value))}>
              <option value={20}>20 Players</option>
              <option value={25}>25 Players</option>
            </select>
          </div>
          <div>
            <label className="admin-setup__label" htmlFor="superpower">Manager Super Power</label>
            <select id="superpower" className="admin-setup__select"
              value={String(superPowerEnabled)}
              onChange={(e) => setSuperPowerEnabled(e.target.value === 'true')}>
              <option value="true">Enabled (1x Release & Resell)</option>
              <option value="false">Disabled</option>
            </select>
          </div>
        </div>
      </div>

      <div className="admin-setup__footer">
        <button
          type="button"
          className="admin-setup__launch"
          onClick={handleLaunch}
          disabled={launching || (!playersAlreadyLoaded && !uploadDone)}
        >
          {launching ? 'Launching...' : '🚀 Launch Auction Room'}
        </button>
        <button type="button" className="admin-setup__logout" onClick={logout}>
          Logout
        </button>
      </div>
    </div>
  );
}

export default AdminSetup;
