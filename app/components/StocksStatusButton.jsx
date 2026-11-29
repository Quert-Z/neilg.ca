"use client";

import { useEffect, useRef, useState } from "react";

export default function StocksStatusButton() {
  const [showStatus, setShowStatus] = useState(false);
  const dismissTimer = useRef(null);

  useEffect(() => () => clearTimeout(dismissTimer.current), []);

  function showMessage() {
    clearTimeout(dismissTimer.current);
    setShowStatus(true);
    dismissTimer.current = setTimeout(() => setShowStatus(false), 2000);
  }

  function dismissMessage() {
    clearTimeout(dismissTimer.current);
    setShowStatus(false);
  }

  return (
    <span className="stocks-cta">
      <button
        className="btn btn-sky stocks-cta-button"
        type="button"
        aria-expanded={showStatus}
        aria-controls="stocks-cta-status"
        onClick={showMessage}
        onKeyDown={(event) => {
          if (event.key === "Escape") dismissMessage();
        }}
      >
        <span className="plus" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="M4 4v16h16" />
            <path d="M7 14.5 11 10l3 3 4.5-5.5" />
          </svg>
        </span>
        Stocks
      </button>
      <span
        className="stocks-cta-status"
        id="stocks-cta-status"
        data-visible={showStatus}
        aria-hidden={!showStatus}
        role="status"
      >
        v2 in progress
      </span>
    </span>
  );
}
