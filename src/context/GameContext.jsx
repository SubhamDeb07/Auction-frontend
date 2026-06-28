import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { socket } from '../services/socket';
import { getOrCreateToken, saveSession, loadSession, clearSession } from '../utils/token';

const GameContext = createContext(null);

export function GameProvider({ children }) {
  // Load role/name from localStorage immediately — no waiting for socket
  const savedSession = loadSession();
  const [gameState, setGameState] = useState(null);
  const [clientRole, setClientRole] = useState(savedSession?.role || null);
  const [clientName, setClientName] = useState(savedSession?.name || '');
  const [error, setError] = useState(null);
  const [showResetModal, setShowResetModal] = useState(false);

  useEffect(() => {
    const token = getOrCreateToken();

    const onConnect = () => {
      socket.emit('reconnect-session', token);
    };

    const onStateUpdate = (state) => {
      setGameState(state);
    };

    // Server confirmed the token is valid — save locally for next refresh
    const onSessionRestored = ({ role, name }) => {
      saveSession(role, name);
      setClientRole(role);
      setClientName(name);
    };

    // Server says token is unknown (new session / after wipe) — clear saved role
    const onSessionNotFound = () => {
      clearSession();
      setClientRole(null);
      setClientName('');
    };

    // New registration confirmed — save locally
    const onRegisterSuccess = ({ role, name }) => {
      saveSession(role, name);
      setClientRole(role);
      setClientName(name);
    };

    const onError = (message) => setError(message);

    // Server wiped the game — all sessions are gone, return everyone to lobby
    const onGameWiped = () => {
      clearSession();
      setClientRole(null);
      setClientName('');
    };

    socket.on('connect', onConnect);
    socket.on('state-update', onStateUpdate);
    socket.on('session-restored', onSessionRestored);
    socket.on('session-not-found', onSessionNotFound);
    socket.on('register-success', onRegisterSuccess);
    socket.on('error-msg', onError);
    socket.on('game-wiped', onGameWiped);

    if (socket.connected) {
      socket.emit('reconnect-session', token);
    }

    return () => {
      socket.off('connect', onConnect);
      socket.off('state-update', onStateUpdate);
      socket.off('session-restored', onSessionRestored);
      socket.off('session-not-found', onSessionNotFound);
      socket.off('register-success', onRegisterSuccess);
      socket.off('error-msg', onError);
      socket.off('game-wiped', onGameWiped);
    };
  }, []);

  useEffect(() => {
    if (error) {
      alert(error);
      setError(null);
    }
  }, [error]);

  const logout = () => {
    clearSession();
    setClientRole(null);
    setClientName('');
  };

  const value = useMemo(() => ({
    gameState,
    clientRole,
    clientName,
    showResetModal,
    setShowResetModal,
    socket,
    logout,
  }), [gameState, clientRole, clientName, showResetModal]);

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) throw new Error('useGame must be used within GameProvider');
  return context;
}
