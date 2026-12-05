export default function Music() {
  return (
    <div id="musicView" hidden>
      <div className="mp-root splash-open" id="mpRoot">
        <div className="loader" id="loader" role="status" aria-label="Loading">
          <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
            <circle cx="50" cy="50" r="42" fill="none" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" strokeDasharray="72 15.97" transform="rotate(-90 50 50)" />
          </svg>
          <div className="loader-label">Loading...</div>
        </div>
        <div className="splash" id="splash" role="dialog" aria-modal="true" aria-label="Welcome">
          <video className="splash-video" id="splashVideo" autoPlay muted loop playsInline preload="auto" aria-hidden="true" src="/assets/splash-bg.mp4" />
          <div className="splash-inner">
            <div className="splash-center">
              <p className="splash-kicker s-in" style={{ "--d": ".15s" }}>{"Mixed & Prod by Neil"}</p>
              <h1 className="splash-title s-in" style={{ "--d": ".35s" }}>{"My Slowed & Reverb Collection"}</h1>
            </div>
            <button className="splash-btn s-in" style={{ "--d": ".85s" }} id="splashStart" type="button">Get started</button>
          </div>
        </div>
        <div className="splash splash-page2" id="splash2" role="dialog" aria-label="Headphone advisory">
          <div className="splash-inner">
            <div className="splash-center">
              <div className="splash-hero s-in" style={{ "--d": ".1s" }} aria-hidden="true">
                <svg viewBox="0 0 120 120" fill="none" aria-hidden="true">
                  <path d="M24 76v-12a36 36 0 0 1 72 0v12" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />
                  <rect x="15" y="66" width="19" height="36" rx="9.5" fill="#ffffff" />
                  <rect x="86" y="66" width="19" height="36" rx="9.5" fill="#ffffff" />
                </svg>
              </div>
              <h1 className="splash-title splash-title--sm s-in" style={{ "--d": ".35s" }}>Headphone Advisory</h1>
              <p className="splash-sub s-in" style={{ "--d": ".55s" }}>For the best experience, I highly recommend listening with headphones or earbuds.</p>
            </div>
            <div className="splash-actions">
              <button className="splash-tour-option s-in" style={{ "--d": ".8s" }} id="splashTakeTour" type="button">Take a Tour</button>
              <button className="splash-btn splash-btn--shine s-in" style={{ "--d": ".9s" }} id="splashContinue" type="button">Continue</button>
            </div>
          </div>
        </div>
        <div className="phone">
          <img className="phone-bg-img" alt="" aria-hidden="true" src="/assets/phone-bg-geometric.jpg" />
          <div className="phone-bg-overlay" aria-hidden="true" />
          <div className="music-tour gone" id="musicTour" role="dialog" aria-modal="true" aria-label="Welcome to Neil's music player">
            <img className="phone-bg-img" alt="" aria-hidden="true" src="/assets/phone-bg-geometric.jpg" />
            <div className="phone-bg-overlay" aria-hidden="true" />
            <div className="mp-tour-page active" data-mp-tour-page="">
              <div className="mp-tour-center">
                <div className="mp-tour-hero" aria-hidden="true">
                  <svg viewBox="0 0 24 24">
                    <path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5Z" />
                    <path d="M21 14h-3a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-5Z" />
                    <path d="M3 14v-3a9 9 0 0 1 18 0v3" />
                  </svg>
                </div>
                <h2 className="mp-tour-title">Welcome to Neil's Music Player</h2>
                <p className="mp-tour-sub">A quick tour of the three tabs at the bottom.</p>
              </div>
            </div>
            <div className="mp-tour-page" data-mp-tour-page="">
              <div className="mp-tour-center">
                <div className="mp-tour-hero" aria-hidden="true">
                  <svg viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="9" />
                    <circle cx="12" cy="12" r="2.6" />
                  </svg>
                </div>
                <h2 className="mp-tour-title">Albums</h2>
                <p className="mp-tour-sub">Browse albums, search or sort the collection, and tap a cover to open it.</p>
              </div>
            </div>
            <div className="mp-tour-page" data-mp-tour-page="">
              <div className="mp-tour-center">
                <div className="mp-tour-hero" aria-hidden="true">
                  <svg viewBox="0 0 24 24">
                    <path d="M9 6h11M9 12h11M9 18h11" />
                    <circle cx="4.5" cy="6" r="1.1" />
                    <circle cx="4.5" cy="12" r="1.1" />
                    <circle cx="4.5" cy="18" r="1.1" />
                  </svg>
                </div>
                <h2 className="mp-tour-title">Top Picks</h2>
                <p className="mp-tour-sub">Explore Neil's favorite albums and tap one to see its songs.</p>
              </div>
            </div>
            <div className="mp-tour-page" data-mp-tour-page="">
              <div className="mp-tour-center">
                <div className="mp-tour-hero" aria-hidden="true">
                  <svg viewBox="0 0 24 24">
                    <path d="M9 18V5l12-2v13" />
                    <circle cx="6" cy="18" r="3" />
                    <circle cx="18" cy="16" r="3" />
                  </svg>
                </div>
                <h2 className="mp-tour-title">All Songs</h2>
                <p className="mp-tour-sub">Browse every track in one list, then search or sort to find a song.</p>
              </div>
            </div>
            <div className="mp-tour-foot">
              <div className="mp-tour-dots" aria-hidden="true">
                <span className="mp-tour-dot on" />
                <span className="mp-tour-dot" />
                <span className="mp-tour-dot" />
                <span className="mp-tour-dot" />
              </div>
              <button className="mp-tour-btn" id="mpTourNext" type="button">Get started</button>
              {" "}
              <button className="mp-tour-skip" id="mpTourSkip" type="button">Skip tour</button>
            </div>
          </div>
          <div className="phone-arcs" aria-hidden="true">
            <svg viewBox="0 0 200 200">
              <circle cx="100" cy="26" r="82" />
              <circle cx="22" cy="52" r="82" />
              <circle cx="178" cy="52" r="82" />
            </svg>
          </div>
          <header className="phone-header">
            <button className="phone-head-btn" id="phoneHomeBtn" type="button" aria-label="Home — back to the main page" title="Home">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m3 9.5 9-7 9 7V20a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <path d="M9 22v-8h6v8" />
              </svg>
            </button>
            <div className="phone-logo" aria-hidden="true">Neil</div>
            <div className="phone-head-spacer" aria-hidden="true" />
            <div className="phone-bitrate-stack">
              <div className="phone-bitrate" aria-label="320kbps">
                320
                <span>kbps</span>
              </div>
              <canvas id="headerViz" className="phone-viz" width="88" height="24" aria-hidden="true" />
            </div>
          </header>
          <aside className="instagram-browser-tip" id="instagramBrowserTip" hidden aria-label="Instagram browser tip">
            <div>
              <strong>Listening with your screen locked?</strong>
              <p>Tap Instagram’s menu (⋯) and choose “Open in browser” to listen in your phone’s browser.</p>
            </div>
            <button id="dismissInstagramBrowserTip" type="button" aria-label="Dismiss browser tip">×</button>
          </aside>
          <div className="phone-scroll">
            <section className="screen show browse-all-mode" id="view-albums" aria-label="Albums">
              <div className="search">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
                <input type="search" id="albumSearch" placeholder="Search albums or artists…" aria-label="Search albums" autoComplete="off" />
                <button className="clear-search" id="clearAlbumSearch" type="button" aria-label="Clear search">
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="album-view-tabs" id="albumViewTabs" data-active="albums" role="tablist" aria-label="Browse music">
                <span className="album-view-indicator" aria-hidden="true" />
                <button className="album-view-tab active" type="button" role="tab" id="albumsTab" aria-selected="true" aria-controls="albumGrid">Albums</button>
                <button className="album-view-tab" type="button" role="tab" id="recentlyAddedTab" aria-selected="false" aria-controls="recentGrid">Recently Added</button>
              </div>
              <div className="count-row">
                <span className="count-label" id="albumCountLabel">74 Albums</span>
              </div>
              <div className="album-grid" id="albumGrid" />
              <div className="album-grid recent-grid" id="recentGrid" hidden />
              <div className="empty" id="albumEmpty" hidden>
                <b>No albums</b>
                <span id="albumEmptyText">Nothing here yet.</span>
              </div>
            </section>
            <section className="screen" id="view-playlists" aria-label="Top Picks">
              <h1 className="screen-h center">Top Picks</h1>
              <div className="count-row">
                <span className="count-label" id="playlistCountLabel">4 Albums</span>
              </div>
              <ul className="pl-list" id="playlistList" />
              <div className="empty" id="playlistEmpty" hidden>
                <b>No picks yet</b>
                Nothing here yet.
              </div>
            </section>
            <section className="screen" id="view-tracks" aria-label="Songs">
              <div className="screen-head">
                <button className="back-btn" id="tracksBackBtn" type="button" aria-label="Back to albums">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m15 18-6-6 6-6" />
                  </svg>
                </button>
                <div className="head-spacer" />
              </div>
              <div id="allSongsHead">
                <h1 className="screen-h center">All Songs</h1>
                <p className="all-songs-sub" id="allSongsCount">309 songs in the library</p>
              </div>
              <div className="album-banner" id="albumBanner" style={{ display: "none" }}>
                <img id="bannerImg" alt="" src="/assets/art-hardstone.jpg" />
                <div>
                  <h2 id="bannerTitle" />
                  <p id="bannerSub" />
                </div>
              </div>
              <div className="list-actions">
                <button className="small-btn solid" id="playAllBtn" type="button">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M7 4.5v15l13-7.5z" />
                  </svg>
                  {" Play all\n      "}
                </button>
                {" "}
                <button className="small-btn" id="shufflePlayBtn" type="button">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M16 3h5v5" />
                    <path d="M4 20 21 3" />
                    <path d="M21 16v5h-5" />
                    <path d="m15 15 6 6" />
                    <path d="M4 4l5 5" />
                  </svg>
                  {" Shuffle play\n      "}
                </button>
                {" "}
                <button className="small-btn" id="queueAllBtn" type="button" style={{ display: "none" }}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 6h13M4 12h13M4 18h9" />
                    <path d="M18.5 15.5v6M15.5 18.5h6" />
                  </svg>
                  {" Add to queue\n      "}
                </button>
              </div>
              <div className="list-tools" id="listTools">
                <div className="search">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <circle cx="11" cy="11" r="7" />
                    <path d="m21 21-4.3-4.3" />
                  </svg>
                  <input type="search" id="search" placeholder="Search title or artist…" aria-label="Search tracks" autoComplete="off" />
                  <button className="clear-search" id="clearSearch" type="button" aria-label="Clear search">
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                      <path d="M18 6 6 18M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <select className="sort" id="sortSel" aria-label="Sort songs">
                  <option value="title">Title A–Z</option>
                  <option value="artist">Artist A–Z</option>
                </select>
              </div>
              <ul className="rows" id="rows" />
              <div className="empty" id="emptyState" hidden>
                <b>No matches</b>
                Nothing here matches that search. Try a shorter word, or clear the search.
              </div>
              <div className="queue-note" id="queueNote">Playing in the order shown. Tap a song to open the player.</div>
            </section>
            <section className="screen" id="view-player" aria-label="Now playing">
              <div className="screen-head">
                <button className="back-btn" id="playerBackBtn" type="button" aria-label="Back to songs">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </button>
                <div className="screen-title">Playing Now</div>
                <div className="head-spacer" aria-hidden="true" />
              </div>
              <div className="player-display">
                <div className="ring-wrap">
                  <div className="ring-box">
                    <svg className="ring" viewBox="0 0 300 300" aria-hidden="true">
                      <circle className="ring-bg" cx="150" cy="150" r="146" />
                      <circle className="ring-fg" id="ringFg" cx="150" cy="150" r="146" style={{ strokeDasharray: "917.345", strokeDashoffset: "917.345" }} />
                    </svg>
                    <div className="ring-art">
                      <img id="ringArt" alt="" src="/assets/art-hardstone.jpg" />
                    </div>
                    <div className="ring-dot" id="ringDot" style={{ display: "none" }} />
                  </div>
                </div>
                <div className="now-info">
                  <div className="now-text">
                    <div className="now-title" id="nowTitle">Pick a track</div>
                    <div className="now-artist" id="nowArtist">Browse albums to get started</div>
                  </div>
                  <div className="player-note" id="nowNote" />
                </div>
              </div>
              <div className="seekbar">
                <input type="range" id="seek" min="0" max="1000" defaultValue="0" step="1" aria-label="Seek" style={{ background: "linear-gradient(90deg, var(--ink) 0%, var(--line2) 0%)" }} />
                <div className="seek-times">
                  <span className="cur" id="tCur">0:00</span>
                  <span className="dur" id="tDur">0:00</span>
                </div>
              </div>
              <div className="wave" id="wave" role="presentation" aria-hidden="true">
                <div className="wave-bars" id="waveBars" />
              </div>
              <div className="controls">
                <button className="ctl" id="prevBtn" type="button" aria-label="Previous track" title="Previous">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M6 5h2v14H6zM20 5v14L9.5 12z" />
                  </svg>
                </button>
                <div className="play-viz-wrap">
                  <canvas id="vizCanvas" aria-hidden="true" />
                  <button className="ctl-play" id="playBtn" type="button" aria-label="Play" title="Play / pause (Space)">
                    <svg id="playIcon" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M7 4.5v15l13-7.5z" />
                    </svg>
                  </button>
                </div>
                <button className="ctl" id="nextBtn" type="button" aria-label="Next track" title="Next">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M16 5h2v14h-2zM4 5v14l10.5-7z" />
                  </svg>
                </button>
                {" "}
                <button className="ctl queue-btn" id="queueBtn" type="button" aria-label="Show queue" title="Queue">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 6h16M4 12h16M4 18h13" />
                  </svg>
                  <span className="queue-count" id="queueCount" hidden>0</span>
                </button>
              </div>
              <div className="vol">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M11 5 6 9H2v6h4l5 4z" fill="currentColor" stroke="none" />
                  <path d="M15.5 8.5a5 5 0 0 1 0 7" />
                  <path d="M18.5 5.5a9 9 0 0 1 0 13" />
                </svg>
                <input type="range" id="vol" min="0" max="100" defaultValue="85" aria-label="Volume" />
              </div>
            </section>
            <section className="screen" id="view-deploy" aria-label="Add your tracks and deploy">
              <div className="screen-head">
                <button className="back-btn" id="deployBackBtn" type="button" aria-label="Back to albums">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m15 18-6-6 6-6" />
                  </svg>
                </button>
                <div className="screen-title left">Add your tracks · Deploy</div>
                <div className="head-spacer" />
              </div>
              <div className="deploy">
                <h2>Add your tracks, then publish</h2>
                <p>
                  {"This page is one self-contained file — the same shape as the public Stock Dashboard. The whole library lives in a single "}
                  <code>TRACKS</code>
                  {" list near the top of the script, and the album and player screens are all built from it, so adding your ~500 slowed tracks is a list edit, not a rebuild."}
                </p>
                <div className="dl-row">
                  <button className="dl-btn" id="downloadBtn" type="button">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <path d="m7 10 5 5 5-5" />
                      <path d="M12 15V3" />
                    </svg>
                    {"\n          Download index.html\n        "}
                  </button>
                  {" "}
                  <span className="dl-note">Downloads this exact page, ready to edit and push.</span>
                </div>
                <h3>1 · Point the library at your files</h3>
                <p>
                  {"Each track is one line: a title, an artist, an album, and a "}
                  <code>src</code>
                  {". The artist and album names are what group tracks onto the browse screens — new artists and albums appear automatically. The "}
                  <code>src</code>
                  {" can be a file sitting next to the page, or a direct streaming link — the player treats them the same."}
                </p>
                <div className="swap-grid">
                  <div className="swap-card">
                    <h4>Files on GitHub (curated set)</h4>
                    <p>
                      {"Put MP3s in a "}
                      <code>tracks/</code>
                      {" folder in the same repo and use a relative path. Best for a best-of set kept under ~1 GB total."}
                    </p>
                  </div>
                  <div className="swap-card">
                    <h4>archive.org (full archive)</h4>
                    <p>Upload everything once, then use each file's direct download link. The page stays tiny no matter how many tracks you add.</p>
                  </div>
                </div>
                <pre>{"// in the <script>, add yours to the list:\n{ title: \"Song Name (Slowed)\", artist: \"Artist Name\",\n  album: \"Album Name\", src: \"tracks/song-name-slowed.mp3\" }\n\n// or, hosted on archive.org:\n{ title: \"Song Name (Slowed)\", artist: \"Artist Name\",\n  album: \"Album Name\",\n  src: \"https://archive.org/download/YOUR-ITEM/song-name-slowed.mp3\" }\n\n// optional \"art\" field = that album's real cover, saved in assets/:\n{ title: \"4X4\", artist: \"Don Toliver\", album: \"HARDSTONE PSYCHO\",\n  art: \"assets/art-hardstone.jpg\",\n  src: \"https://pub-310c4716cfa349e883e267dd989c95a3.r2.dev/4X4%20sr.mp3\" }"}</pre>
                <p>
                  {"290 tracks are wired in this way — streaming from the "}
                  <code>music-folder1</code>
                  {" archive.org item, with their real album covers saved under "}
                  <code>assets/art-*.jpg</code>
                  {" where the sheet gave one. Tracks whose sheet artwork was missing use the fallback cover, and each artist's “Leaks” tracks form their own Leaks album with a custom cover ("}
                  <code>assets/art-leaks-don-toliver.jpg</code>
                  {", "}
                  <code>assets/art-leaks-ssgkobe.jpg</code>
                  ).
                </p>
                <p>
                  {"Covers: each album uses its real cover via the track's "}
                  <code>art</code>
                  {" field. Artist credits are split on “&” and “,” into individual artists, so a shared album appears in full under each artist's catalogue and combo credits never get their own tile — except JACKBOYS, which stays a single artist of its own. Durations fill in automatically the first time each track loads."}
                </p>
                <h3>2 · Publish on GitHub Pages</h3>
                <ol>
                  <li>
                    {"Create a "}
                    <b>public</b>
                    {" repo (or reuse your website repo) and add this file as "}
                    <code>index.html</code>
                    {", plus the "}
                    <code>assets/</code>
                    {" folder."}
                  </li>
                  <li>
                    {"If your tracks live in the repo, add them under "}
                    <code>tracks/</code>
                    {" in the same commit."}
                  </li>
                  <li>
                    {"Push, then open the repo's "}
                    <b>Settings → Pages</b>
                    .
                  </li>
                  <li>
                    {"Under “Build and deployment”, set the source to "}
                    <b>Deploy from a branch</b>
                    {", branch "}
                    <code>main</code>
                    {", folder "}
                    <code>/ (root)</code>
                    , and save.
                  </li>
                  <li>
                    {"Wait about a minute — your player is live at "}
                    <code>https://YOURNAME.github.io/REPO/</code>
                    .
                  </li>
                  <li>
                    {"Wire the website's "}
                    <b>Music</b>
                    {" button to that URL (or drop this file in as "}
                    <code>music/index.html</code>
                    {" in the website repo and link to "}
                    <code>/music/</code>
                    ).
                  </li>
                </ol>
                <h3>3 · One heads-up</h3>
                <p>Slowed edits are still the original artists' recordings underneath. A public page is the most visible way to share them — a curated set of your best edits carries less takedown risk than the full archive, wherever you host it.</p>
              </div>
            </section>
          </div>
          <button className="music-scroll-top" id="musicScrollTop" type="button" aria-label="Back to top" title="Back to top" aria-hidden="true" tabIndex={-1}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m6 14 6-6 6 6" />
            </svg>
          </button>
          <nav className="phone-tabs" aria-label="Music sections">
            <button className="phone-tab active" type="button" data-tab="albums" aria-label="Albums">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="9" />
                <circle cx="12" cy="12" r="2.6" fill="currentColor" stroke="none" />
              </svg>
              <span>ALBUMS</span>
            </button>
            {" "}
            <button className="phone-tab" type="button" data-tab="playlists" aria-label="Top Picks">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 6h11M9 12h11M9 18h11" />
                <circle cx="4.5" cy="6" r="1.1" fill="currentColor" stroke="none" />
                <circle cx="4.5" cy="12" r="1.1" fill="currentColor" stroke="none" />
                <circle cx="4.5" cy="18" r="1.1" fill="currentColor" stroke="none" />
              </svg>
              <span>TOP PICKS</span>
            </button>
            {" "}
            <button className="phone-tab" type="button" data-tab="songs" aria-label="All Songs">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 18V5l12-2v13" />
                <circle cx="6" cy="18" r="3" />
                <circle cx="18" cy="16" r="3" />
              </svg>
              <span>ALL SONGS</span>
            </button>
          </nav>
          <div className="mini" id="mini" role="button" tabIndex="0" aria-label="Open now playing">
            <img id="miniImg" alt="" src="/assets/art-hardstone.jpg" />
            <div className="mini-text">
              <div className="mini-title" id="miniTitle" />
              <div className="mini-sub" id="miniSub" />
            </div>
            <button className="mini-open" id="miniQueueBtn" type="button" aria-label="Add current song to queue" title="Add to queue">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 6h13M4 12h13M4 18h9" />
                <path d="M18.5 15.5v6M15.5 18.5h6" />
              </svg>
            </button>
            {" "}
            <button className="mini-play" id="miniPlayBtn" type="button" aria-label="Play or pause">
              <svg id="miniPlayIcon" viewBox="0 0 24 24" fill="currentColor">
                <path d="M7 4.5v15l13-7.5z" />
              </svg>
            </button>
          </div>
          <div className="mp-toast" id="mpToast" role="status" aria-live="polite">Added to queue</div>
          <div className="overlay overlay-bottom" id="queueOverlay" hidden>
            <div className="queue-sheet" role="dialog" aria-modal="true" aria-label="Queue">
              <div className="queue-sheet-head">
                <span className="queue-sheet-title">Queue</span>
                {" "}
                <span className="queue-sheet-actions">
                  <button className="queue-shuffle" id="queueShuffleBtn" type="button" hidden aria-label="Shuffle queued songs" title="Shuffle queue">
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="m18 14 4 4-4 4M18 2l4 4-4 4M2 18h2.5a5 5 0 0 0 4-2l7-10a5 5 0 0 1 4-2H22M2 6h2.5a5 5 0 0 1 4 2l1.5 2M14 14l1.5 2a5 5 0 0 0 4 2H22" />
                    </svg>
                    Shuffle
                  </button>
                  <button className="queue-clear" id="queueClearBtn" type="button" hidden>Clear</button>
                  {" "}
                  <button className="queue-close" id="queueCloseBtn" type="button" aria-label="Close queue">
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                      <path d="M18 6 6 18M6 6l12 12" />
                    </svg>
                  </button>
                </span>
              </div>
              <ul className="queue-list" id="queueList" />
              <p className="queue-empty" id="queueEmpty">
                Your queue is empty.
                <br />
                Add the song that's playing from the mini player and it will play next, in order.
              </p>
            </div>
          </div>
        </div>
        <audio id="audio" preload="metadata" crossOrigin="anonymous" />
      </div>
    </div>
  );
}
