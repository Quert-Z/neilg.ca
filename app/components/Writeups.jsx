export default function Writeups() {
  return (
    <div className="wu-overlay" id="writeupsOverlay" aria-hidden="true">
      <div className="wu-backdrop" data-wu-close="" />
      <div className="wu-panel" role="dialog" aria-modal="true" aria-label="Technical writeups">
        <div className="wu-search">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20.5 20.5-4.6-4.6" />
          </svg>
          <input id="writeupsSearch" type="text" placeholder="Search writeups…" autoComplete="off" spellCheck="false" aria-label="Search writeups" />
        </div>
        <div className="wu-list" id="writeupsList" role="listbox" aria-label="Writeups" />
        <div className="wu-empty" id="writeupsEmpty" hidden>
          {"No writeups match "}
          <b id="writeupsEmptyQ" />
          .
          <br />
          Try a different search.
        </div>
      </div>
    </div>
  );
}
