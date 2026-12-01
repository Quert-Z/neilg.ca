import Link from "next/link";
import StocksStatusButton from "./StocksStatusButton";

export default function Home() {
  return (
    <main id="top">
      <div className="panel">
        <div className="smoke" aria-hidden="true">
          <div className="stars" id="starsHero" />
          <div className="aurora">
            <div className="aurora-rings" />
            <div className="aurora-glow" />
          </div>
          <div className="vig" />
        </div>
        <div className="hero-inner">
          <h1 className="hero-title" aria-label="Neil">
            <span className="l" style={{ "--i": "0" }} aria-hidden="true">N</span>
            <span className="l" style={{ "--i": "1" }} aria-hidden="true">e</span>
            <span className="l" style={{ "--i": "2" }} aria-hidden="true">i</span>
            <span className="l" style={{ "--i": "3" }} aria-hidden="true">l</span>
          </h1>
          <p className="hero-role">SWE @ YorkU</p>
          <div className="hero-cta">
            <span className="cta-in">
              <StocksStatusButton />
              <Link className="btn btn-sky" href="/music" data-music-open="" aria-label="Music — open the music player">
                <span className="plus">
                  <svg viewBox="0 0 24 24">
                    <path d="M9 18V5l12-2v13" />
                    <circle cx="6" cy="18" r="3" />
                    <circle cx="18" cy="16" r="3" />
                  </svg>
                </span>
                Music
              </Link>
            </span>
          </div>
          <button className="badge" id="writeupsOpen" type="button" style={{ marginTop: "26px" }} aria-haspopup="dialog" aria-controls="writeupsOverlay">
            <span className="badge-in">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 1c.7 5.8 2.9 8.6 11 11-8.1 2.4-10.3 5.2-11 11-.7-5.8-2.9-8.6-11-11C9.1 9.6 11.3 6.8 12 1z" />
              </svg>
              {"\n          Behind the Build\n        "}
            </span>
          </button>
          <div className="home-now-playing-slot">
            <section className="home-now-playing" id="homeNowPlaying" aria-label="Now playing" hidden>
              <button className="home-now-playing-track" id="homeNowPlayingOpen" type="button" data-music-open="">
                <img id="homeNowPlayingArt" alt="" />
                <span className="home-now-playing-text">
                  <span id="homeNowPlayingTitle" className="home-now-playing-title" />
                  <span id="homeNowPlayingArtist" className="home-now-playing-artist" />
                </span>
              </button>
              <button className="home-now-playing-control" id="homeNowPlayingPause" type="button" aria-label="Pause music">
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M6 4h4v16H6zM14 4h4v16h-4z" />
                </svg>
              </button>
              <button className="home-now-playing-control" id="homeNowPlayingNext" type="button" aria-label="Next track">
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M5 4.5v15L16 12zM17 5h2v14h-2z" />
                </svg>
              </button>
              <span className="home-now-playing-progress" id="homeNowPlayingProgress" aria-hidden="true" />
            </section>
          </div>
        </div>
        <div className="hero-bottom">
          <div className="fab" id="socialFab">
            <div className="fab-menu" id="fabMenu" aria-label="Social links" hidden>
              <a className="fab-item" style={{ "--n": "1", "--od": "0s", "--cd": ".08s" }} href="https://www.linkedin.com/in/ng143/" target="_blank" rel="noopener" aria-label="LinkedIn">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.47-.9 1.63-1.85 3.36-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45z" />
                </svg>
              </a>
              {" "}
              <a className="fab-item" style={{ "--n": "-1", "--od": ".08s", "--cd": "0s" }} href="https://www.youtube.com/@QuertZ" target="_blank" rel="noopener" aria-label="YouTube">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.88.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81zM9.55 15.57V8.43L15.82 12l-6.27 3.57z" />
                </svg>
              </a>
            </div>
            <button className="sc core hero-core fab-toggle" id="fabToggle" type="button" style={{ "--d": "0" }} aria-expanded="false" aria-haspopup="true" aria-controls="fabMenu" aria-label="Show social links">
              <svg className="fab-ic fab-ic-venn" viewBox="0 0 24 24" aria-hidden="true">
                <circle className="vn-c" cx="8.7" cy="12" r="5.8" />
                <circle className="vn-c r" cx="15.3" cy="12" r="5.8" />
              </svg>
              <svg className="fab-ic fab-ic-x" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
          <div className="hero-logos">
            <p>TOOLS I USED</p>
            <div className="marquee" aria-hidden="true">
              <div className="track" id="track">
                <div className="grp">
                  <span className="wordmark">
                    <svg viewBox="0 0 24 24">
                      <path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4" />
                    </svg>
                    Audacity
                  </span>
                  {" "}
                  <span className="wordmark">
                    <svg viewBox="0 0 24 24">
                      <path d="M6.5 18a4 4 0 1 1 .55-7.95A5.5 5.5 0 0 1 17.6 8.7 4.25 4.25 0 0 1 17.5 18h-11z" />
                    </svg>
                    Cloudflare
                  </span>
                  {" "}
                  <span className="wordmark">
                    <svg viewBox="0 0 24 24">
                      <circle cx="6" cy="6" r="2.5" />
                      <circle cx="6" cy="18" r="2.5" />
                      <circle cx="18" cy="8" r="2.5" />
                      <path d="M6 8.5v7M18 10.5c0 4.5-5.5 3.5-9 5.5" />
                    </svg>
                    GitHub
                  </span>
                  {" "}
                  <span className="wordmark">
                    <svg viewBox="0 0 24 24">
                      <path d="M12 3 23 22H1Z" fill="currentColor" stroke="none" />
                    </svg>
                    Vercel
                  </span>
                  {" "}
                  <span className="wordmark">
                    <svg viewBox="0 0 24 24">
                      <circle cx="12" cy="12" r="9" />
                      <path d="M8 17V7l8 10V7" />
                    </svg>
                    Next.js
                  </span>
                  {" "}
                  <span className="wordmark">
                    <svg viewBox="0 0 24 24">
                      <path d="M3 20V4M3 20h18" />
                      <path d="m6 15 4-4 3 2 5-7" />
                      <path d="M15 6h3v3" />
                    </svg>
                    Marketstack
                  </span>
                  {" "}
                  <span className="wordmark">
                    <svg viewBox="0 0 24 24">
                      <circle cx="12" cy="12" r="8.5" />
                      <path d="M12 6.5v11M15 9.2c-.6-1-1.7-1.6-3-1.6-1.7 0-3 1-3 2.3 0 3 6 1.6 6 4.1 0 1.3-1.3 2.3-3 2.3-1.3 0-2.4-.6-3-1.6" />
                    </svg>
                    Yahoo Finance
                  </span>
                  {" "}
                  <span className="wordmark">
                    <svg viewBox="0 0 24 24">
                      <ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(30 12 12)" />
                      <ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(-30 12 12)" />
                      <circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none" />
                    </svg>
                    Electron
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
