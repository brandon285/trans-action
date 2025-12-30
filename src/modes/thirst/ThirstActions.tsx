import React from "react";
import { Link } from "react-router-dom";

const SAFETY_USER = "00000000-0000-0000-0000-000000000000";

export const ThirstActions: React.FC = () => {
  function onLike() {
    // UI-only: log action
    // eslint-disable-next-line no-console
    console.log('[Thirst] Like');
  }
  function onPass() {
    // eslint-disable-next-line no-console
    console.log('[Thirst] Pass');
  }

  return (
    <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 16 }}>
      <button className="thirst-btn thirst-primary" onClick={onLike} aria-label="Like" onMouseDown={() => (document.activeElement as HTMLElement)?.blur()}>🔥 Like</button>
      <button className="thirst-btn thirst-ghost" onClick={onPass} aria-label="Pass">❌ Pass</button>
      <Link to={`/safety?userId=${SAFETY_USER}`} style={{ textDecoration: 'none' }}>
        <button className="thirst-btn thirst-warning" aria-label="Safety">⚠️ Safety</button>
      </Link>
    </div>
  );
};

export default ThirstActions;
