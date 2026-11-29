export default function TrialPage() {
  return (
    <div className="trial-page" id="trialPage" role="dialog" aria-modal="true" aria-label="Free trial" aria-hidden="true">
      <button className="trial-close" id="trialClose" aria-label="Close">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      </button>
    </div>
  );
}
