export default function Stocks() {
  return (
    <div id="stocksView" hidden>
      <div className="sdemo">
        <div className="phone" role="region" aria-label="Stock dashboard">
          <div className="screen">
            <img className="phone-bg-img" alt="" aria-hidden="true" src="/assets/phone-bg-geometric.jpg" />
            <div className="phone-bg-overlay" aria-hidden="true" />
            <svg className="rings" viewBox="0 0 560 560" fill="none" aria-hidden="true">
              <circle cx="280" cy="180" r="150" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="1.4" />
              <circle cx="150" cy="290" r="170" stroke="#ffffff" strokeOpacity="0.4" strokeWidth="1.4" />
              <circle cx="420" cy="300" r="180" stroke="#ffffff" strokeOpacity="0.4" strokeWidth="1.4" />
              <circle cx="280" cy="430" r="190" stroke="#ffffff" strokeOpacity="0.28" strokeWidth="1.4" />
            </svg>
            <div className="stock-tour" id="stockTour" role="dialog" aria-modal="true" aria-label="Welcome to Neil's stock dashboard">
              <img className="phone-bg-img" alt="" aria-hidden="true" src="/assets/phone-bg-geometric.jpg" />
              <div className="phone-bg-overlay" aria-hidden="true" />
              <div className="tour-page active" data-tour-page="">
                <div className="tour-center">
                  <div className="tour-hero" aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <path d="M3 3v16a2 2 0 0 0 2 2h16" />
                      <path d="m7 14 4-4 3 3 5-6" />
                    </svg>
                  </div>
                  <h2 className="tour-title">Welcome to Neil's Stock Dashboard</h2>
                  <p className="tour-sub">A quick tour of the six tabs at the bottom.</p>
                </div>
              </div>
              <div className="tour-page" data-tour-page="">
                <div className="tour-center">
                  <div className="tour-hero" aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <path d="m3 10.5 9-7.5 9 7.5" />
                      <path d="M5.5 9v11a1.5 1.5 0 0 0 1.5 1.5h10A1.5 1.5 0 0 0 18.5 20V9" />
                      <path d="M9.5 21.5v-6h5v6" />
                    </svg>
                  </div>
                  <h2 className="tour-title">Home</h2>
                  <p className="tour-sub">Ask the chat anything about Neil's stocks and this dashboard.</p>
                </div>
              </div>
              <div className="tour-page" data-tour-page="">
                <div className="tour-center">
                  <div className="tour-hero" aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <path d="M3 3v16a2 2 0 0 0 2 2h16" />
                      <path d="m7 14 4-4 3 3 5-6" />
                    </svg>
                  </div>
                  <h2 className="tour-title">Graph Analysis</h2>
                  <p className="tour-sub">Compare prices with the 50-day and 200-day averages, and view BUY or HOLD signals.</p>
                </div>
              </div>
              <div className="tour-page" data-tour-page="">
                <div className="tour-center">
                  <div className="tour-hero" aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <path d="M3 3v16a2 2 0 0 0 2 2h16" />
                      <path d="M7 16v-5" />
                      <path d="M12 16V8" />
                      <path d="M17 16v-8" />
                    </svg>
                  </div>
                  <h2 className="tour-title">Fundamental</h2>
                  <p className="tour-sub">Revenue, EPS and growth, quarter by quarter.</p>
                </div>
              </div>
              <div className="tour-page" data-tour-page="">
                <div className="tour-center">
                  <div className="tour-hero" aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
                      <path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
                      <path d="M7 21h10" />
                      <path d="M12 3v18" />
                      <path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2" />
                    </svg>
                  </div>
                  <h2 className="tour-title">Valuation</h2>
                  <p className="tour-sub">P/E ratios that show what's cheap and what's pricey.</p>
                </div>
              </div>
              <div className="tour-page" data-tour-page="">
                <div className="tour-center">
                  <div className="tour-hero" aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <path d="M8 2v4" />
                      <path d="M16 2v4" />
                      <rect x="3" y="4" width="18" height="18" rx="2" />
                      <path d="M3 10h18" />
                    </svg>
                  </div>
                  <h2 className="tour-title">Earnings</h2>
                  <p className="tour-sub">Upcoming report dates and the latest SEC filings.</p>
                </div>
              </div>
              <div className="tour-page" data-tour-page="">
                <div className="tour-center">
                  <div className="tour-hero" aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <path d="M3 3v16a2 2 0 0 0 2 2h16" />
                      <path d="m7 13 3.5-4 3 3L19 5" />
                      <path d="M14 5h5v5" />
                    </svg>
                  </div>
                  <h2 className="tour-title">Simulation</h2>
                  <p className="tour-sub">Build a portfolio from any tickers and race it against SPY over the past 1, 2, 5 or 10 years.</p>
                </div>
              </div>
              <div className="tour-foot">
                <div className="tour-dots" aria-hidden="true">
                  <span className="tour-dot on" />
                  <span className="tour-dot" />
                  <span className="tour-dot" />
                  <span className="tour-dot" />
                  <span className="tour-dot" />
                  <span className="tour-dot" />
                  <span className="tour-dot" />
                </div>
                <button className="tour-btn" id="tourNext" type="button">Get started</button>
                {" "}
                <button className="tour-skip" id="tourSkip" type="button">Skip tour</button>
              </div>
            </div>
            <div className="appbar">
              <button className="icon-btn" id="stocksHomeBtn" type="button" aria-label="Home — back to the main page" title="Home">
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m3 9.5 9-7 9 7V20a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                  <path d="M9 22v-8h6v8" />
                </svg>
              </button>
              <div className="brand-name" aria-label="Neil">Neil</div>
              <button className="icon-btn" id="refreshBtn" type="button" aria-label="Refresh stock data and prices" title="Refresh">
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 12a9 9 0 1 0 2.64-6.36" />
                  <path d="M3 4v5h5" />
                </svg>
              </button>
            </div>
            <div className="refresh-status" id="refreshStatus" role="status" aria-live="polite" hidden />
            <div className="data-date" id="dataDate">Loading latest data…</div>
            <div className="views">
              <div className="stocks-loading" id="stocksLoading" hidden role="status" aria-live="polite">
                <div className="stocks-spinner" aria-hidden="true" />
                <p>Loading the latest market data…</p>
              </div>
              <section className="view active" id="view-home">
                <div className="scroll" id="scroll">
                  <section className="hero" id="hero">
                    <h1>What would you like to know?</h1>
                    <p className="sub">Feel free to ask any questions related to this stock dashboard and I will be able to pull info from Neil's dashboard to answer your questions</p>
                  </section>
                  <div className="messages" id="messages" aria-live="polite" />
                </div>
                <div className="composer-zone">
                  <div className="chips" id="chips">
                    <button type="button" className="chip">Which stocks does Neil track?</button>
                    <button type="button" className="chip">What is Neil's investment thesis?</button>
                    <button type="button" className="chip">Is Meta a good buy right now?</button>
                  </div>
                  <form className="composer" id="composer">
                    <textarea id="input" rows="1" placeholder="Ask about your stocks…" aria-label="Message" />
                    <button className="send-btn" id="sendBtn" type="submit" aria-label="Send message">
                      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 19V5" />
                        <path d="m5 12 7-7 7 7" />
                      </svg>
                    </button>
                  </form>
                </div>
              </section>
              <section className="view" id="view-graph">
                <div className="scroll">
                  <h2 className="sec-title">Graph Analysis</h2>
                  <p className="sec-note" id="graphNote">The graph automatically recognizes if a stock is a buy or hold based on the SMA lines</p>
                  <div className="picker" id="graphPicker" />
                  <div className="dcard">
                    <div className="chart-head">
                      <h3 id="graphTitle">—</h3>
                      <div className="range-pills" id="graphRanges">
                        <button type="button" className="rpill" data-range="13">3M</button>
                        {" "}
                        <button type="button" className="rpill" data-range="27">6M</button>
                        {" "}
                        <button type="button" className="rpill active" data-range="53">1Y</button>
                        {" "}
                        <button type="button" className="rpill" data-range="999">3Y</button>
                      </div>
                    </div>
                    <p className="dsub" id="graphSub" />
                    <div className="chart-wrap" id="graphChart" />
                    <div className="chart-inspect" id="graphInspect" aria-live="polite" />
                    <div className="legend">
                      <span>
                        <span className="sw" style={{ background: "var(--accent)" }} />
                        Price
                      </span>
                      {" "}
                      <span>
                        <span className="sw sw-dots" style={{ "--swc": "var(--amber)" }} />
                        SMA 50
                      </span>
                      {" "}
                      <span>
                        <span className="sw sw-dash" style={{ "--swc": "var(--muted)" }} />
                        SMA 200
                      </span>
                    </div>
                  </div>
                  <div className="dcard">
                    <div className="stat-grid" id="graphStats" />
                  </div>
                </div>
              </section>
              <section className="view" id="view-fundamental">
                <div className="scroll">
                  <h2 className="sec-title">Fundamental</h2>
                  <p className="sec-note" id="fundNote">Trailing-twelve-month revenue and EPS per quarter, from SEC filings.</p>
                  <div className="picker" id="fundPicker" />
                  <div className="dcard">
                    <h3 id="fundTitle">—</h3>
                    <p className="dsub" id="fundSub" />
                    <div className="range-pills fund-ranges" id="fundRanges" role="group" aria-label="Chart timeframe">
                      <button type="button" className="rpill" data-years="1">1Y</button>
                      {" "}
                      <button type="button" className="rpill" data-years="2">2Y</button>
                      {" "}
                      <button type="button" className="rpill" data-years="5">5Y</button>
                      {" "}
                      <button type="button" className="rpill" data-years="10">10Y</button>
                      {" "}
                      <button type="button" className="rpill" data-years="15">15Y</button>
                    </div>
                    <div className="stat-grid" id="fundStats" style={{ marginBottom: "12px" }} />
                    <p className="sec-h" style={{ margin: "4px 0 6px" }}>Revenue · TTM ($B)</p>
                    <div className="chart-wrap" id="fundRevChart" />
                    <div className="chart-inspect" id="fundRevInspect" aria-live="polite" />
                    <p className="sec-h" style={{ margin: "12px 0 6px" }}>EPS · TTM ($)</p>
                    <div className="chart-wrap" id="fundEpsChart" />
                    <div className="chart-inspect" id="fundEpsInspect" aria-live="polite" />
                  </div>
                </div>
              </section>
              <section className="view" id="view-valuation">
                <div className="scroll">
                  <h2 className="sec-title">Valuation</h2>
                  <p className="sec-note" id="valNote">
                    {"Public Stock Dashboard data as of "}
                    <span id="valAsOf">Nov 13, 2026</span>
                    <span id="valSnapTag">{" · snapshot"}</span>
                  </p>
                  <div className="val-sort" id="valSort" role="group" aria-label="Sort valuation by">
                    <span className="val-sort-label" aria-hidden="true">Sort by</span>
                    {" "}
                    <button type="button" className="vsort active" data-sort="core" aria-pressed="true">
                      {"Operational P/E "}
                      <span className="vsort-arrow" aria-hidden="true">↑</span>
                    </button>
                    {" "}
                    <button type="button" className="vsort" data-sort="fwd" aria-pressed="false">
                      {"Forward P/E "}
                      <span className="vsort-arrow" aria-hidden="true" />
                    </button>
                    {" "}
                    <button type="button" className="vsort" data-sort="rev" aria-pressed="false">
                      {"Rev growth "}
                      <span className="vsort-arrow" aria-hidden="true" />
                    </button>
                  </div>
                  <div id="valList" />
                </div>
              </section>
              <section className="view" id="view-earnings">
                <div className="scroll">
                  <h2 className="sec-title">Earnings</h2>
                  <p className="sec-note" id="earnNote">Earnings calendar and recent SEC filings  ·  Data as of Oct 30, 2026</p>
                  <p className="sec-h" style={{ marginTop: "2px" }}>Upcoming earnings</p>
                  <div id="earnList" />
                  <p className="sec-h">Recent SEC filings</p>
                  <div id="filingList" />
                </div>
              </section>
              <section className="view" id="view-simulation">
                <div className="scroll">
                  <h2 className="sec-title">Simulation</h2>
                  <div className="range-pills sim-ranges" id="simRanges" role="group" aria-label="Simulation timeframe">
                    <button type="button" className="rpill active" data-years="1">1Y</button>
                    {" "}
                    <button type="button" className="rpill" data-years="2">2Y</button>
                    {" "}
                    <button type="button" className="rpill" data-years="5">5Y</button>
                    {" "}
                    <button type="button" className="rpill" data-years="10">10Y</button>
                  </div>
                  <div className="dcard">
                    <div className="chart-head">
                      <h3>Growth of $100</h3>
                    </div>
                    <p className="dsub" id="simSub">Pick a timeframe and weights below.</p>
                    <div className="chart-wrap" id="simChart" />
                    <div className="legend" id="simLegend" />
                    <p className="sim-status" id="simStatus" role="status" aria-live="polite" />
                  </div>
                  <div className="dcard">
                    <div className="stat-grid" id="simStats" />
                  </div>
                  <div className="dcard">
                    <h3>Portfolio</h3>
                    <p className="dsub">Drag a slider or type a weight for each holding. Anything not allocated stays in cash.</p>
                    <div id="simRows" />
                    <div className="sim-total" id="simTotal" />
                    <form className="sim-add" id="simAddForm">
                      <input id="simAddInput" type="text" placeholder="Enter a Stock Ticker" aria-label="Ticker to add" autoComplete="off" autoCapitalize="characters" spellCheck="false" maxLength="15" />
                      <button type="submit" className="sim-add-btn">Add</button>
                    </form>
                    <p className="sim-err" id="simAddErr" role="alert" hidden />
                    <div className="sim-bench">
                      <label htmlFor="simBenchInput">Benchmark</label>
                      <input id="simBenchInput" type="text" defaultValue="SPY" aria-label="Benchmark ticker" autoComplete="off" autoCapitalize="characters" spellCheck="false" maxLength="15" />
                    </div>
                    <button type="button" className="sim-balance" id="simBalance">Balance weights evenly</button>
                  </div>
                </div>
              </section>
            </div>
            <nav className="tabbar" id="tabbar" aria-label="Dashboard sections">
              <button className="tab active" type="button" data-view="home">
                <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m3 10.5 9-7.5 9 7.5" />
                  <path d="M5.5 9v11a1.5 1.5 0 0 0 1.5 1.5h10A1.5 1.5 0 0 0 18.5 20V9" />
                  <path d="M9.5 21.5v-6h5v6" />
                </svg>
                <span className="tab-label">Home</span>
              </button>
              {" "}
              <button className="tab" type="button" data-view="graph">
                <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 3v16a2 2 0 0 0 2 2h16" />
                  <path d="m7 14 4-4 3 3 5-6" />
                </svg>
                <span className="tab-label">Graph Analysis</span>
              </button>
              {" "}
              <button className="tab" type="button" data-view="fundamental">
                <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 3v16a2 2 0 0 0 2 2h16" />
                  <path d="M7 16v-5" />
                  <path d="M12 16V8" />
                  <path d="M17 16v-8" />
                </svg>
                <span className="tab-label">Fundamental</span>
              </button>
              {" "}
              <button className="tab" type="button" data-view="valuation">
                <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
                  <path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
                  <path d="M7 21h10" />
                  <path d="M12 3v18" />
                  <path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2" />
                </svg>
                <span className="tab-label">Valuation</span>
              </button>
              {" "}
              <button className="tab" type="button" data-view="earnings">
                <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M8 2v4" />
                  <path d="M16 2v4" />
                  <rect x="3" y="4" width="18" height="18" rx="2" />
                  <path d="M3 10h18" />
                </svg>
                <span className="tab-label">Earnings</span>
              </button>
              {" "}
              <button className="tab" type="button" data-view="simulation">
                <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 3v16a2 2 0 0 0 2 2h16" />
                  <path d="m7 13 3.5-4 3 3L19 5" />
                  <path d="M14 5h5v5" />
                </svg>
                <span className="tab-label">Simulation</span>
              </button>
            </nav>
          </div>
        </div>
      </div>
    </div>
  );
}
