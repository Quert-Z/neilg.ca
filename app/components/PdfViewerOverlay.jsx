export default function PdfViewerOverlay() {
  return (
    <div className="wu-overlay wu-viewer-overlay" id="pdfViewerOverlay" aria-hidden="true">
      <div className="wu-backdrop" data-pdf-close="" />
      <div className="wu-viewer-panel" role="dialog" aria-modal="true" aria-label="PDF viewer">
        <div className="wu-viewer-head">
          <button className="wu-vbtn" id="pdfBack" type="button" aria-label="Back to writeups">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M19 12H5M11 6l-6 6 6 6" />
            </svg>
          </button>
          <div className="wu-viewer-meta">
            <div className="wu-viewer-title" id="pdfViewerTitle">Writeup</div>
          </div>
          <span className="sp" />
          {" "}
          <button className="wu-vbtn" id="pdfClose" type="button" aria-label="Close viewer">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
        <div className="wu-doc-main">
          <nav className="wu-doc-toc" id="wuDocToc" aria-label="Writeup sections">
            <div className="wu-doc-toc-inner" id="wuDocTocInner">
              <ul className="wu-doc-toc-list" id="wuDocTocList" />
            </div>
          </nav>
          <div className="wu-doc-scroll" id="pdfPages" aria-label="Document">
            <article className="wu-doc-page wu-doc-article" id="wuDoc-stockdash">
              <div className="wu-doc-kicker">Neil Gandhi · Technical Writeup · Personal Project</div>
              <h2 className="wu-doc-title">Stock Dashboard</h2>
              <p className="wu-doc-lede">A self-updating stock dashboard that allows the analysis of some of the strongest companies in the world. Fundamental and earnings-based analysis on continued growth metrics and parameters — all with no server and no database.</p>
              <div className="wu-doc-byline">Live Site: neilg.ca</div>
              <h3>1. Executive Summary</h3>
              <p>Most stock pages answer the easiest question in markets: what is the price right now? I built this dashboard to answer the one I actually invest on — what is the fundamental value of a company’s operating business? A trailing price-to-earnings (P/E) ratio divides price by net income, and net income includes things that have nothing to do with the core business. Equity gains are the clearest case in my universe: they can make trailing P/E look low for Alphabet and Amazon in a quarter when the underlying business got no cheaper at all.</p>
              <p>So the dashboard’s primary multiple is one I define and compute myself, directly from SEC filings:</p>
              <div className="wu-doc-formula">Core operational P/E = Enterprise Value / TTM Operating Income</div>
              <p>Enterprise Value = Market Cap + Total Debt − Cash − Short-Term Investments. TTM = trailing twelve months. Every fundamental input comes from SEC EDGAR filings, not from a quote site’s summary page.</p>
              <p>The public dashboard lives in the Stocks view of my personal site, neilg.ca. It tracks nine stocks — Alphabet (GOOG), Meta (META), Microsoft (MSFT), Amazon (AMZN), Netflix (NFLX), Uber (UBER), Mastercard (MA), Visa (V) and ASML — with SPY as the sole benchmark. They are dominant technology, payments and semiconductor-equipment companies, picked for durable moats, strong margins and consistent revenue growth. The site has six tabs: a stock chat that answers only from the dashboard’s own data, Valuation, Fundamental Analysis, Graph Analysis, Earnings + Filings, and a Simulation tab that back-tests a weighted mix of any tickers against a benchmark over 1, 2, 5 and 10 years.</p>
              <p>What makes it a technical project rather than a spreadsheet is that nobody maintains it by hand. A Python job runs on a schedule, reads new filings from EDGAR, recomputes the valuation only when a filing actually changes it, and publishes the result as static JSON files that the page reads live. If the job fails, the page keeps showing the last good data instead of breaking. This writeup is written for engineers and hiring managers evaluating the project: what it does, how the data flows, the three problems that were genuinely hard, how to run the pipeline yourself, and where it still falls short.</p>
              <p>
                <strong>The short version:</strong>
                {" filings in, JSON out, static page on top — with the valuation recomputed from source documents every time a new 10-Q or 10-K lands."}
              </p>
              <h3>{"2. Architecture & System Design"}</h3>
              <p>There is no application server behind this dashboard, and that is a deliberate choice, not a missing piece. The system is a data pipeline that ends in static files, plus a page that reads them. Hosting stays a plain GitHub Pages site, every number on screen can be traced to a value in a JSON file anyone can open, and a failed refresh degrades to stale-but-labelled data instead of an error page.</p>
              <div className="wu-doc-flow">
                <span>SEC EDGAR</span>
                <i>→</i>
                <span>Python updater</span>
                <i>→</i>
                <span>Four JSON files</span>
                <i>→</i>
                <span>Dashboard page</span>
              </div>
              <p className="wu-doc-flownote">A GitHub Action runs the updater weekdays at 22:05 UTC (17:05 EST) and commits only when a file changes. Prices come from Stooq, then Nasdaq, then Yahoo — first success wins. Two Cloudflare Workers sit beside the page: chat, and Simulation history.</p>
              <h4>How a run flows</h4>
              <ol>
                <li>
                  <strong>The Action wakes up.</strong>
                  {" Weekdays at 22:05 UTC, after the North American close, GitHub Actions checks out the site repository and runs "}
                  <code>update-stocks-data.py</code>
                  {" on Python 3.12."}
                </li>
                <li>
                  <strong>Prices refresh every run.</strong>
                  {" Quotes come from a cascade — Stooq first, then the Nasdaq quote API, then Yahoo — so one source being down does not stall the run. That day’s close is appended to each stock’s price history and the 50- and 200-day simple moving averages (SMAs) are recomputed."}
                </li>
                <li>
                  <strong>Fundamentals move only on a filing.</strong>
                  {" The script checks EDGAR’s submissions feed for each company. Only if the newest 10-Q, 10-K or 20-F has an accession number it has not seen does it recompute core P/E inputs and append a new quarter to the fundamental series. A price move alone never rewrites a valuation built on filed earnings."}
                </li>
                <li>
                  <strong>The page reads live.</strong>
                  {" The site fetches each JSON with a cache-buster on open. If a fetch fails, it falls back to a snapshot baked into the page, dated October 30, 2026 — labelled, dated data rather than a blank screen."}
                </li>
              </ol>
              <h4>Why this stack</h4>
              <p>Python, because the EDGAR work is JSON parsing and date arithmetic, and because a single script with no framework is easy to run identically on my machine and in CI. Static JSON as the data layer, because the read pattern is “nine stocks, read by everyone, written once a day” — a database would add cost and failure modes without buying anything. GitHub Actions as the scheduler, because the repository is already on GitHub and the commit history doubles as an audit log of every data change. Yahoo is used only where EDGAR cannot help — live prices and forward P/E — because its fundamentals endpoints return empty operating income fields for these companies, which is exactly the number this project exists to get right.</p>
              <h4>The data layer is four files, each owned by one view</h4>
              <div className="wu-doc-tablewrap">
                <table>
                  <tbody>
                    <tr>
                      <th>File</th>
                      <th>Feeds</th>
                      <th>Updates when</th>
                    </tr>
                    <tr>
                      <td>stocks-data.json</td>
                      <td>Valuation: price, core / forward / average P/E, revenue growth, market cap, TTM operating income</td>
                      <td>Prices every run; core inputs only on a new filing</td>
                    </tr>
                    <tr>
                      <td>stocks-graph.json</td>
                      <td>Graph Analysis: daily closes, 50- and 200-day SMAs, signal</td>
                      <td>Each run appends that day’s close, recomputes SMAs</td>
                    </tr>
                    <tr>
                      <td>stocks-fundamental.json</td>
                      <td>Fundamental: quarterly TTM revenue, EPS, FCF and EBITA, plus CAGRs</td>
                      <td>New quarter appended only on a new filing</td>
                    </tr>
                    <tr>
                      <td>stocks-earnings.json</td>
                      <td>Earnings + Filings: next earnings dates, SEC filings list</td>
                      <td>Filings appended from EDGAR; calendar best-effort</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p>
                {"A fifth file, "}
                <code>stocks-earnings-summaries.json</code>
                , holds the chat’s short summaries of each stock’s most recent earnings (beat or miss, revenue and EPS against consensus, guidance, what moved the stock). It is updated by hand each quarter — judging what moved a stock is not a scrape — and the automated job never touches it.
              </p>
              <h4>Tech stack</h4>
              <div className="wu-doc-tablewrap">
                <table>
                  <tbody>
                    <tr>
                      <th>Layer</th>
                      <th>Choice</th>
                    </tr>
                    <tr>
                      <td>Pipeline</td>
                      <td>Python 3.12, standard library only — no dependencies to install</td>
                    </tr>
                    <tr>
                      <td>Fundamentals</td>
                      <td>SEC EDGAR companyfacts and submissions APIs</td>
                    </tr>
                    <tr>
                      <td>Prices / forward P/E</td>
                      <td>Stooq CSV, Nasdaq quote API, Yahoo quote API, in that order</td>
                    </tr>
                    <tr>
                      <td>Scheduling / hosting</td>
                      <td>GitHub Actions cron (weekdays 22:05 UTC, commits only on change); GitHub Pages, repo Quert-Z.github.io, domain neilg.ca</td>
                    </tr>
                    <tr>
                      <td>Frontend</td>
                      <td>One self-contained index.html (HTML, CSS, vanilla JavaScript) in a phone frame; no build step</td>
                    </tr>
                    <tr>
                      <td>Edge services</td>
                      <td>Two Cloudflare Workers: chat backend, and stock-sim-history for Simulation history</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <h4>Two small Workers, two narrow jobs</h4>
              <p>
                The chat Worker answers questions from the dashboard’s data, its system prompt keeping it strictly to the nine stocks and the dashboard itself; two fixed portfolio questions are answered on-device with canned replies instead of a model call. The history Worker exists because a static page cannot reliably fetch ten years of prices cross-origin: it takes one parameter (
                <code>GET /?ticker=AAPL</code>
                ), returns weekly dates and closes as JSON, tries Stooq first and Yahoo second, and caches responses at the edge for a day. No keys, no storage, no state.
              </p>
              <p>On open, a welcome tour introduces the six tabs, one short screen each, skippable throughout. Graph Analysis draws one chart per stock rather than combining them, so each company is read on its own scale.</p>
              <h3>{"3. Core Features & Implementation"}</h3>
              <h4>Challenge 1: a clean twelve months out of messy filing data</h4>
              <p>
                {"EDGAR’s companyfacts feed does not hand you a trailing-twelve-month operating income. It hands you every value a company has ever tagged, in overlapping forms: discrete quarters, year-to-date figures, and annual totals, sometimes all three for the same period. Pick the wrong one and you double-count. The build follows three rules. First, always prefer the discrete quarterly value of "}
                <code>OperatingIncomeLoss</code>
                {" — the entry whose start and end dates span exactly one quarter. Second, derive the fourth quarter, because US filers never report Q4 on its own: it is the annual 10-K figure minus Q1, Q2 and Q3 from the 10-Qs. Third, respect fiscal calendars instead of forcing everyone onto December year-ends — Microsoft’s year ends June 30 and Visa’s ends September 30, so their quarter windows are computed from their own calendars."}
              </p>
              <pre>
                <code>{"def ttm_op_income(facts, report_date, fiscal):\n    units = units_of(facts, \"OperatingIncomeLoss\")\n    total = 0\n    for (s, e, yr, q) in quarter_defs(report_date, fiscal):\n        v = discrete_quarterly(units, s, e, yr, q, fiscal)\n        if v is None:\n            return None  # missing quarter: hold, do not guess\n        total += v\n    return total\n\n# inside discrete_quarterly(), when no discrete Q4 exists:\n# Q4 = FY annual (10-K) - Q1 - Q2 - Q3 (the three 10-Qs)"}</code>
              </pre>
              <p>Enterprise value is assembled to match: cash, short-term investments and debt are read from the balance sheet of the same filed quarter, market cap is the current price times shares outstanding, and the two are never mixed across periods. Every published row carries its filing vintage and price date, so a reader can tell which quarter produced the number.</p>
              <p>
                <strong>The ASML currency bug is the honest example of why this matters.</strong>
                {" ASML reports in euros but its US listing is priced in dollars. The first version divided a dollar enterprise value by a euro operating income and printed a core P/E of 39.1x — precise-looking and wrong. Converting TTM operating income of EUR 15.22 billion at the recorded rate of 1.1234 EUR/USD gives $17.10 billion and a core P/E of 34.8x. The rate is stored on the row itself so the conversion can be audited later. ASML is also a foreign filer (20-F and 6-K, no 10-Q), which is why its row is carried forward rather than appended by the script — more on that in Section 5."}
              </p>
              <p>The pipeline was verified end to end against the filings: Mastercard’s TTM operating income for Q3 2026 recomputed from companyfacts came out at $21.266 billion, matching the published JSON exactly, and Visa’s TTM revenue and operating income matched its FY2026 10-K filed November 5, 2026.</p>
              <h4>The pipeline has to be safe to leave running</h4>
              <h4>Challenge 2: a job that rewrites its own data, unattended</h4>
              <p>An automated job that edits the files a live page reads can do real damage quietly, so most of the engineering went into guards, not features. The recompute gate is the main one: valuation inputs are rebuilt only when EDGAR shows a filing whose accession number differs from the one already stored, so the filing-dependent work happens at most once per quarter per company.</p>
              <pre>
                <code>{"needs_recompute = (prev.get(\"ttm_op_income\") is None) or \\\n    (latest and latest[2] != prev.get(\"last_acc\"))"}</code>
              </pre>
              <p>Everything else follows the same principle — carry forward what you cannot freshly verify, and never write a null over a good value:</p>
              <ul>
                <li>
                  <strong>Filings guard.</strong>
                  {" Only filings newer than the newest date already in the file are appended, capped at 400. The guard exists because an early unguarded run swallowed 4,769 old filings in one pass."}
                </li>
                <li>
                  <strong>History guard.</strong>
                  {" A date already in the price history is never appended twice; history is capped at 1,500 entries."}
                </li>
                <li>
                  <strong>Price cascade.</strong>
                  {" Stooq, then Nasdaq, then Yahoo. If all three fail, prices carry forward instead of crashing — and "}
                  <code>as_of</code>
                  {" is derived from actual price dates, so it stays honest about freshness."}
                </li>
                <li>
                  <strong>Identifier check.</strong>
                  {" Visa’s CIK was corrected to 0001403161 after an earlier value turned out to be a different company. A wrong CIK silently fetches someone else’s filings."}
                </li>
                <li>
                  <strong>Per-stock isolation.</strong>
                  {" Each stock refreshes in its own try block (one-second pause between EDGAR calls), so one failure cannot take the other eight down."}
                </li>
              </ul>
              <h4>Challenge 3: ten years of history for any ticker, from a static page</h4>
              <p>The Simulation tab builds a portfolio from any tickers, sets each weight with a slider, and plots its growth against a benchmark (SPY by default) over 1, 2, 5 or 10 years. Both lines start at $100, buy-and-hold, no rebalancing: the portfolio line is the weight-blended growth of its holdings, each rebased to the window’s first close. The problem is data — the dashboard’s files only ever held about three years, and a browser page cannot reliably pull a decade of prices cross-origin.</p>
              <p>The fix splits in two. For SPY and the nine tracked stocks, weekly history back to June 2015 (dividend-adjusted closes) is baked into the page, so every window including 10Y draws with no fetch at all; Uber still starts at its 2019 IPO. For any other ticker, the page asks the stock-sim-history Worker, which fetches full history server-side, reduces it to weekly closes, and falls back from Stooq to Yahoo when the first source blocks or returns too little:</p>
              <pre>
                <code>{"try {\n  return json(await fromStooq(ticker));\n} catch (e1) {\n  try {\n    return json(await fromYahoo(ticker));\n  } catch (e2) {\n    return json({ error: \"no history found\" }, 502);\n  }\n}"}</code>
              </pre>
              <p>In practice Yahoo does most of the work — Stooq blocks the Worker’s requests, so the fallback is the common path, and its adjusted-close series is better data anyway. If the Worker is unreachable, the tab tries public CORS proxies; failing that, tracked tickers still work from the baked series.</p>
              <h3>{"4. Setup & Usage Guide"}</h3>
              <h4>Prerequisites</h4>
              <ul>
                <li>Python 3.12 — standard library only, nothing to pip install.</li>
                <li>A GitHub repository with Pages enabled, holding index.html, the updater, the workflow file, and the four seed JSONs.</li>
                <li>A free Cloudflare account for the chat and history Workers; the core tabs work without one.</li>
                <li>No API keys and no .env file. EDGAR asks for a descriptive User-Agent header; it is a constant in the script, not a secret.</li>
              </ul>
              <h4>Run the pipeline locally</h4>
              <pre>
                <code>{"git clone https://github.com/Quert-Z/Quert-Z.github.io.git\ncd Quert-Z.github.io\npython3 update-stocks-data.py"}</code>
              </pre>
              <p>The script reads the existing JSON files in its own directory first, then writes updated versions of all four. Two behaviours matter. First, the seed files must exist: if the graph, fundamental or earnings file is missing, that part is skipped with a log line — the script appends to history, it does not backfill it, so a deleted file is restored from the repository, not regenerated. Second, a run with no new filings still updates prices, graph closes and moving averages, while valuation and fundamental data carry forward untouched.</p>
              <h4>Turn on the automation</h4>
              <p>
                The workflow file (
                <code>stocks-data.yml</code>
                ) is the whole scheduler:
              </p>
              <pre>
                <code>{"on:\n  schedule:\n    - cron: '5 22 * * 1-5'   # 22:05 UTC, Mon-Fri\n  workflow_dispatch:          # manual runs from the Actions tab\npermissions:\n  contents: write             # so the job can commit the JSON"}</code>
              </pre>
              <p>
                {"After the script runs, the job stages the four JSON files and commits only if something changed. To deploy the history Worker, create a Worker named "}
                <code>stock-sim-history</code>
                {" in the Cloudflare dashboard, paste in the Worker code, and deploy; then set "}
                <code>SIM_WORKER_URL</code>
                {" in index.html to its workers.dev URL. Test it first: "}
                <code>…workers.dev/?ticker=AAPL</code>
                {" should return JSON whose dates and closes arrays reach back years. One note from experience: an index.html taken from the site’s Deploy-tab download must go through the portable patch script before pushing (the download bundles a runtime shim that hangs on GitHub Pages), and Pages needs roughly five minutes to deploy before you check."}
              </p>
              <h4>Using the dashboard</h4>
              <p>Open neilg.ca and enter the Stocks view. Ask the chat about any of the nine stocks — price against its moving averages, revenue growth, forward P/E, latest TTM totals, next earnings date, or how the last quarter went. In Valuation, tap a sort pill to reorder by that multiple. In Simulation, add tickers (non-US listings need their exchange suffix, e.g. VFV.TO for Toronto), drag the weight sliders or tap “Balance weights evenly”, pick a window, and read the portfolio line against the benchmark.</p>
              <h3>{"5. Limitations & Future Roadmap"}</h3>
              <h4>What is missing, stated plainly</h4>
              <ul>
                <li>
                  <strong>Earnings dates are the weakest data in the system.</strong>
                  {" No free source proved reliable: one API returns empty data, another only covers near-term dates, and Yahoo’s calendar endpoint rate-limits. So a stored date is replaced only by a confirmed future date, a passed date is marked “reported”, and dates are never invented. The cost is real: the calendar may go stale after January 2027."}
                </li>
                <li>
                  <strong>ASML is maintained by hand.</strong>
                  {" As an IFRS foreign filer it is carried forward whole — its valuation row uses a euro conversion at a fixed recorded rate, and its fundamental quarters are not appended automatically."}
                </li>
                <li>
                  <strong>Some gaps are in the source, not the code.</strong>
                  {" Visa has no diluted EPS or share-count tags in companyfacts, so its EPS is null. Mastercard and Visa tag amortization only annually, so no quarterly EBITA can be derived for them; Alphabet and Meta disclose it in filing notes, so their new quarters stay null while history carries forward. These render as absent, never as zero."}
                </li>
                <li>
                  <strong>Coverage is asymmetric.</strong>
                  {" The filings list is appended for six of the nine stocks (GOOG, META, AMZN, MSFT, NFLX, UBER); Mastercard, Visa and ASML filings are not added by the script."}
                </li>
                <li>
                  <strong>Freshness is bounded by the schedule.</strong>
                  {" Data is only as new as the last successful weekday run, the fallback snapshot is frozen at October 30, 2026 if live fetches fail, and the QQQ forward P/E the chat compares against (21.6x) is a stored constant, refreshed by hand."}
                </li>
                <li>
                  <strong>The Simulation is only as uniform as its sources.</strong>
                  {" Tracked tickers use the baked dividend-adjusted weekly series; tickers fetched through the Worker use whichever series the source returns — Yahoo’s adjusted close when available, Stooq’s split-adjusted close otherwise."}
                </li>
              </ul>
              <h4>Roadmap, in the order I would do it</h4>
              <ol>
                <li>
                  <strong>A reliable earnings-date source.</strong>
                  {" The current best-effort refresh is the one part of the pipeline I do not fully trust, and it is the first thing to fix — either a dependable feed, or deriving dates from the filings and releases themselves as they land."}
                </li>
                <li>
                  <strong>Automatic ASML appends.</strong>
                  {" Parse the 20-F and interim 6-K reports so ASML’s fundamentals update like the US filers’, with the euro conversion done at the rate current at each filing instead of a stored one."}
                </li>
                <li>
                  <strong>Filings coverage for the remaining three.</strong>
                  {" Extend the append path to Mastercard, Visa and ASML so the Earnings + Filings tab covers the full universe the dashboard tracks."}
                </li>
                <li>
                  <strong>A freshness check on the stored constants.</strong>
                  {" The QQQ comparison multiple and the baked fallback snapshot should flag themselves when they age past a set window, instead of relying on me remembering."}
                </li>
              </ol>
              <p>None of that changes the shape of the system, and that is the point. The design bet — filings as the source of truth, a scheduled job instead of a server, static files a page can read live — has held up through every fix above. The remaining work is widening the parts that are still manual.</p>
            </article>
            <article className="wu-doc-page wu-doc-article" id="wuDoc-musicplayer" hidden>
              <div className="wu-doc-kicker">Neil Gandhi · Technical Writeup · Personal Project</div>
              <h2 className="wu-doc-title">Music Player</h2>
              <p className="wu-doc-lede">A slowed-and-reverb music player with a 310-track library, streaming from object storage and running with no server and no database.</p>
              <div className="wu-doc-byline">Live Site: neilg.ca</div>
              <h3>1. Executive Summary</h3>
              <p>Most music players are built around a catalogue someone else owns. I built this one around my own library — slowed-and-reverb versions of songs I already listen to, 310 tracks as of November 2026, streamed from a Cloudflare R2 bucket I control. The player lives in the Music view of my personal site, neilg.ca, inside the same single self-contained index.html as the rest of the site. There is no backend, no database, and no API key in the page: the audio comes from R2, the metadata comes from a Google Sheet I fill in, and the playlists live in the browser’s localStorage.</p>
              <p>The hard part is not playback. Play, pause, and seek are solved problems. The hard part is the library: 761 MP3s migrated from an archive.org backup, a metadata sheet that decides what appears where, and a set of rules for artists, albums, and removals that have to hold for every track or the library falls apart. It is also a design exercise: one phone screen, no scroll, dark mode only, and a visualizer that reacts to the actual audio through the Web Audio API rather than a canned animation.</p>
              <p>This writeup is written for engineers and hiring managers evaluating the project: what it does, how the audio and metadata flow, the three problems that were genuinely hard, and how to set it up yourself.</p>
              <p>
                <strong>The short version:</strong>
                {" audio in R2, metadata in a sheet, one static page on top — with the library curated by hand, not by an algorithm."}
              </p>
              <h3>{"2. Architecture & System Design"}</h3>
              <p>There is no application server behind this player, and that is a deliberate choice, not a missing piece. The system is a static page plus two storage services: Cloudflare R2 holds the audio, a Google Sheet holds the metadata, and the browser holds the playlists. Hosting stays a plain GitHub Pages site. If R2 is down, nothing plays; if the Sheet is wrong, the library is wrong; but there is no server to crash and no database to keep in sync.</p>
              <div className="wu-doc-flow">
                <span>Google Sheet</span>
                <i>→</i>
                <span>R2 bucket neil-music</span>
                <i>→</i>
                <span>index.html</span>
                <i>→</i>
                <span>Browser localStorage</span>
              </div>
              <p className="wu-doc-flownote">Audio: R2 public base URL + URL-encoded filename. Metadata: the Sheet, mirrored to a local CSV. No request leaves the browser except the audio fetch.</p>
              <h4>How a track gets from the sheet to the speaker</h4>
              <ol>
                <li>
                  <strong>I add a row to the Sheet.</strong>
                  {" Filename, artist, album, title, effect, track number. The filename is the key — stream URLs are built from it, so a kept track’s filename is never renamed."}
                </li>
                <li>
                  <strong>The file goes into R2.</strong>
                  {" The MP3 lives in the neil-music bucket under its filename; the public base URL plus the URL-encoded filename is the stream URL. CORS allows GET and HEAD from any origin, so the browser can fetch it directly."}
                </li>
                <li>
                  <strong>The page carries the library.</strong>
                  {" The player reads its track list from the page itself — artist, album, title, and the R2 URL for each track — and renders Artist → album → song from it. The Sheet is where I curate; the page is what plays."}
                </li>
                <li>
                  <strong>Playback runs entirely in the browser.</strong>
                  {" An <audio> element streams from R2; an AnalyserNode taps the same stream for the visualizers; playlists and picks are read from and written to localStorage. No request leaves the browser except the audio fetch."}
                </li>
              </ol>
              <h4>Why this stack</h4>
              <p>R2, because audio files are large, static, and read-heavy — object storage with a public URL is the cheapest honest way to serve them, and there is no reason to proxy them through a server I would have to maintain. A Google Sheet, because the metadata is a table I edit by hand a few rows at a time, and a spreadsheet is the right tool for that; a database would add a backend for a job a sheet already does. localStorage, because playlists are personal and per-device — they belong in the browser, not on a server. One self-contained page, because the player is a front-end problem; a build step would add a toolchain for a file that is already a single HTML document.</p>
              <h4>The metadata layer is one sheet, seven columns</h4>
              <div className="wu-doc-tablewrap">
                <table>
                  <tbody>
                    <tr>
                      <th>Column</th>
                      <th>What it holds</th>
                    </tr>
                    <tr>
                      <td>filename</td>
                      <td>The MP3 filename in R2 — the stream key, never renamed once a track is kept</td>
                    </tr>
                    <tr>
                      <td>artist</td>
                      <td>Main artist only; featured artists go in the title as “ft. X”</td>
                    </tr>
                    <tr>
                      <td>album</td>
                      <td>Album name; “single” becomes Singles, “Leaks” becomes Leaks, “remove” drops the track</td>
                    </tr>
                    <tr>
                      <td>title</td>
                      <td>Bare title, no “ (S + R)”; the page appends it at render</td>
                    </tr>
                    <tr>
                      <td>effect</td>
                      <td>The effect applied to the track (slowed + reverb)</td>
                    </tr>
                    <tr>
                      <td>needs_check</td>
                      <td>Flag for tracks that need a listen before I keep them</td>
                    </tr>
                    <tr>
                      <td>track_no</td>
                      <td>Track number within the album</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p>The library came from a migration, not from uploads one at a time. On November 3, 2026 I moved 761 MP3s from an archive.org item, music-folder1, into R2; the archive.org item stays as the offline backup. A cleanup on November 7 deleted 102 bass-boosted files; 659 objects remain in the bucket and zero files match “bass”.</p>
              <h4>Tech stack</h4>
              <div className="wu-doc-tablewrap">
                <table>
                  <tbody>
                    <tr>
                      <th>Layer</th>
                      <th>Choice</th>
                    </tr>
                    <tr>
                      <td>Audio storage / delivery</td>
                      <td>Cloudflare R2 bucket neil-music; public base https://pub-310c4716cfa349e883e267dd989c95a3.r2.dev/; CORS open for GET/HEAD</td>
                    </tr>
                    <tr>
                      <td>Metadata</td>
                      <td>
                        {"Google Sheet “Slowed tracks - metadata” (ID "}
                        <code>1TXWWBgSEkZZx42WyvkkvuumoFjQS-VtTfinBeXOqLNw</code>
                        ); local CSV mirror, 330 data rows
                      </td>
                    </tr>
                    <tr>
                      <td>Hosting</td>
                      <td>GitHub Pages, repo Quert-Z.github.io, domain neilg.ca</td>
                    </tr>
                    <tr>
                      <td>Frontend</td>
                      <td>One self-contained index.html (HTML, CSS, vanilla JavaScript) in a phone frame; dark mode only; no build step</td>
                    </tr>
                    <tr>
                      <td>Playlists / picks</td>
                      <td>
                        {"localStorage, key "}
                        <code>music-player.user-playlists.v1</code>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p>{"On open, the splash shows a robot mascot, “My Slowed & Reverb Collection”, and a Headphone Advisory; after Continue, a welcome tour walks through Albums, Neil’s Picks, and All Songs, one short screen each, skippable throughout. The Albums grid is A–Z with Singles pinned and Leaks at the bottom."}</p>
              <h3>{"3. Core Features & Implementation"}</h3>
              <h4>Challenge 1: a library that stays consistent across 310 tracks</h4>
              <p>{"The Sheet looks simple until two artists share an album. The rules below are the whole consistency model — every track passes through them, and there is no manual fix-up step after. Combo credits are split on “&” or “,” so each artist gets their own tile and a shared album appears under EACH artist. JACKBOYS is the one exception: it is never split, and its album is not shared with Travis Scott. Album routing is by value: “single” becomes a per-artist Singles album, “Leaks” becomes a per-artist Leaks album, and “remove” drops the track; “remove this” or “delete this” appended to the filename cell does the same. Titles are stored bare and rendered with “ (S + R)” appended, under the subtitle “Mixed & Prod by Neil”."}</p>
              <pre>
                <code>{"# every track passes through these rules - no manual fix-up after\nartists = split_credit(sheet.artist)      # on \"&\" or \",\"\nif artist == \"JACKBOYS\":                  # never split, never shared\n    artists = [\"JACKBOYS\"]\nfor a in artists:\n    place(album, under=a)\n\nalbum == \"single\" -> per-artist \"Singles\"\nalbum == \"Leaks\"   -> per-artist \"Leaks\"\nalbum == \"remove\" -> drop the track\n\"remove this\" / \"delete this\" in filename -> drop the track\ntitle stored bare -> rendered as title + \" (S + R)\""}</code>
              </pre>
              <p>The filename rule is the one that protects the whole system. Stream URLs are built from filenames, so renaming a kept track would break its stream and orphan its row in the Sheet. That is why the cleanup deleted files by name rather than renaming anything, and why the one row with a blank filename is a decision, not a typo to quietly fix.</p>
              <h4>Challenge 2: playback that feels instant without preloading</h4>
              <p>Preloading was deliberately rejected. With 310 tracks, preloading burns bandwidth and memory for songs the listener may never play, and on a phone that cost is real. So the player starts streaming on tap and has to feel fast anyway. The queue is the mechanism that makes that work: a mini-bar queue button sits first in the transport row, play/pause last, so the queue control is where the thumb already is. Tapping it queues the current song; a queue sheet shows what is up next with per-row remove and Clear, a badge counts the queue, and every song row has its own queue button. The transport row also carries like, shuffle, repeat, and speed pills.</p>
              <p>Neil’s Picks is the curated side of the same idea: a read-only section whose order I set (create and add were removed), stored in localStorage alongside custom playlists, which the listener can create, fill, rename, and delete. The distinction is deliberate — picks are mine, playlists are theirs — and both live in the browser, not on a server.</p>
              <p>All Songs sorts by Title A–Z by default or Artist A–Z; album and pick screens stay in playlist order, because an album is a sequence, not a sort key.</p>
              <h4>Challenge 3: a visualizer that listens to the music</h4>
              <p>A fake visualizer is easy — animate bars on a sine wave and nobody can prove otherwise at a glance. This one taps the actual audio. An AnalyserNode sits between the audio element and the speakers, and both the Playing Now visualizer and the 44px header visualizer under the “320kbps” label read from it:</p>
              <pre>
                <code>{"var srcNode = vizAC.createMediaElementSource(audio);\nvizAnalyser = vizAC.createAnalyser();\nvizAnalyser.fftSize = 2048;\nvizAnalyser.smoothingTimeConstant = 0.82;\nsrcNode.connect(vizAnalyser);\nvizAnalyser.connect(vizAC.destination);"}</code>
              </pre>
              <p>The header visualizer is the same node with a different mapping: 12 bars spread across the lower 45% of the frequency bins, sampled denser at the low end, where the kick and bass live — so the bars move with the beat rather than with the clock:</p>
              <pre>
                <code>{"var HV_BARS = 12;\n// per bar: sample the lower 45% of bins, denser at the low end\nvar frac = i / HV_BARS;\nvar bin = Math.floor(Math.pow(frac, 1.5) * hvFreq.length * 0.45) + 1;\ntarget = hvFreq[bin] / 255;"}</code>
              </pre>
              <p>When nothing is playing, the bars idle on a sine animation instead of going flat, and under prefers-reduced-motion they hold steady — the visualizer is decoration when there is no audio, and it should not pretend otherwise. The standalone visualizer pages use the same node with a different effect: a letterboxed cinema frame, title card, big play button, and a bottom bar (play, seek, speed 0.80–1.25x, volume, fullscreen) over film grain, with a bass/kick-reactive animation — fast-attack/slow-release halo, core pulse, anamorphic flare, and clean beat rings.</p>
              <h3>{"4. Setup & Usage Guide"}</h3>
              <h4>Prerequisites</h4>
              <ul>
                <li>A Cloudflare account (free) with an R2 bucket; the bucket needs a public URL and CORS allowing GET and HEAD.</li>
                <li>A Google Sheet with the seven metadata columns, plus a local CSV mirror.</li>
                <li>A GitHub repository with Pages enabled, holding index.html.</li>
                <li>No API keys, no backend, no database. The page streams audio straight from R2.</li>
              </ul>
              <h4>Set up the storage</h4>
              <p>Create the R2 bucket, enable public access, and set CORS to allow origins “*” for GET and HEAD. Upload the MP3s. Filenames are the stream keys — decide them before uploading, because renaming a kept track breaks its URL. Create the Sheet with columns filename | artist | album | title | effect | needs_check | track_no, sorted A–Z by filename, and keep a local CSV mirror alongside it.</p>
              <h4>Put the player on the page</h4>
              <pre>
                <code>{"git clone https://github.com/Quert-Z/Quert-Z.github.io.git\ncd Quert-Z.github.io"}</code>
              </pre>
              <p>The player is the Music view inside index.html; the track list lives in the page, and each track’s audio URL is the R2 public base plus its URL-encoded filename. Push index.html to deploy. One note from experience: an index.html taken from the site’s Deploy-tab download must go through the portable patch script before pushing (the download bundles a runtime shim that hangs on GitHub Pages), and Pages needs roughly five minutes to deploy before you check.</p>
              <h4>Using the player</h4>
              <p>{"Open neilg.ca and enter the Music view. The splash shows the robot mascot, “My Slowed & Reverb Collection”, and the Headphone Advisory; tap Continue, then the welcome tour walks through Albums, Neil’s Picks, and All Songs (Skip tour any time). Browse Artist → album → song, or open All Songs (Title A–Z by default, or Artist A–Z). Tap a song to open Playing Now. Queue with the queue button in the transport row or the per-row queue button on any song; open the queue sheet to remove a row or Clear. Like, shuffle, repeat, and speed are in the transport row. Neil’s Picks is the curated read-only section; custom playlists (create, pick songs, rename, delete) are stored in localStorage on your device."}</p>
            </article>
            <article className="wu-doc-page wu-doc-article" id="wuDoc-tempmonitor" hidden>
              <div className="wu-doc-kicker">Neil Gandhi · Technical Writeup · Mini-Project</div>
              <h2 className="wu-doc-title">{"Temperature & Humidity Monitor"}</h2>
              <p className="wu-doc-lede">A room environment monitor that watches temperature and humidity, shows the readings live on an OLED display, and lights an LED when it gets too warm.</p>
              <h3>1. What I built</h3>
              <p>I built a room environment monitor that watches the temperature and humidity in a room and shows the readings live. It uses a Seeeduino Lotus board from the Grove Beginner Kit, a DHT20 temperature and humidity sensor, and a small OLED display. When the temperature goes above 26°C, an LED lights up as an alert. Every reading is logged to a CSV file on my PC, and a Flask web dashboard charts the readings live.</p>
              <h3>2. How it works</h3>
              <p>The DHT20 sensor reads the temperature and humidity every second. The Arduino shows the readings on the OLED display and checks the temperature against the 26°C threshold — above it, the LED on pin D4 turns on. The board sends each reading over USB serial to a Python script on my PC, which appends it to a CSV log. A Flask app reads that log and serves a dashboard with a live temperature chart.</p>
              <p>Parts: Seeeduino Lotus (Grove Beginner Kit) · DHT20 sensor · OLED display (I2C) · LED on D4 · Python CSV logging · Flask dashboard.</p>
              <h3>3. Demo</h3>
              <p>A frame from the demo I made for the project, at the alert state: the sensor reads the room, the OLED shows the readings, and past 26°C the alert LED switches on.</p>
              <div className="rm-demo">
                <div className="stage theme-cine" data-player="">
                  <svg className="wires" viewBox="0 0 800 450" preserveAspectRatio="none" aria-hidden="true">
                    <path d="M150 130 L150 184" stroke="var(--wire)" strokeWidth="2" fill="none" opacity="0.55" />
                    <path d="M303 273 L470 130" stroke="var(--wire)" strokeWidth="2" fill="none" opacity="0.55" />
                    <path d="M303 227 L660 120" stroke="var(--wire)" strokeWidth="2" fill="none" opacity="0.55" />
                    <path d="M305 330 L420 330" stroke="var(--wire)" strokeWidth="2" fill="none" strokeDasharray="7 7" opacity="0.7" />
                    <circle className="dot" r="5" fill="#39ffd8" cx="-20" cy="-20" />
                    <circle className="dot" r="5" fill="#39ffd8" cx="-20" cy="-20" />
                    <circle className="dot" r="5" fill="#39ffd8" cx="-20" cy="-20" />
                  </svg>
                  <div className="sensor">
                    <div className="grid" />
                    <div className="sname">DHT20</div>
                  </div>
                  <div className="lbl" style={{ left: "24%", top: "12%" }}>DHT20 sensor</div>
                  <div className="heat">
                    <div className="wave" />
                    <div className="wave w2" />
                    <div className="wave w3" />
                    <div className="orb" />
                  </div>
                  <div className="board">
                    <div className="usb" />
                    <div className="pins" />
                    <div className="pins2" />
                    <div className="chip" />
                    <div className="bname">
                      ARDUINO
                      <br />
                      UNO
                    </div>
                    <div className="bsub">ROOM MONITOR v1.0</div>
                    <div className="pwr" />
                  </div>
                  <div className="oled">
                    <div className="screen">
                      <div className="big oled-temp">TEMP 23.4°C</div>
                      <div className="big oled-hum">HUM  46.0%</div>
                      <div className="stat oled-stat">STATUS: OK</div>
                    </div>
                  </div>
                  <div className="lbl" style={{ left: "47%", top: "35.5%" }}>OLED readout</div>
                  <div className="ledplate">
                    <div className="led" />
                  </div>
                  <div className="lbl" style={{ left: "80%", top: "30%" }}>Alert · 26°C</div>
                  <div className="laptop">
                    <div className="lid">
                      <div className="lscreen">
                        <div className="ltitle">ROOM MONITOR — LIVE</div>
                        <div className="lsub">Flask dashboard · CSV stream</div>
                        <svg className="chart" viewBox="0 0 260 90" preserveAspectRatio="none" aria-hidden="true">
                          <line x1="0" y1="30" x2="260" y2="30" stroke="#ff5147" strokeWidth="1" strokeDasharray="4 4" />
                          <polyline className="line" fill="none" stroke="#39ffd8" strokeWidth="2.5" points="0.0,57.5" />
                        </svg>
                        <div className="log logbox" />
                      </div>
                    </div>
                    <div className="base" />
                  </div>
                  <div className="recdot">
                    <i />
                    REC
                  </div>
                  <div className="endbadge">End of demo</div>
                  <div className="caption cap">It just sits there. Watching the room.</div>
                  <button className="bigplay" aria-label="Play demo">
                    <span>▶</span>
                  </button>
                </div>
                <div className="controls">
                  <button className="cbtn playbtn">▶ Play</button>
                  {" "}
                  <button className="cbtn restartbtn">↺ Restart</button>
                  <div className="progress" role="presentation">
                    <i style={{ width: "0%" }} />
                  </div>
                  <span className="time">0:00 / 0:20</span>
                </div>
              </div>
              <h3>4. What I learned</h3>
              <p>The first USB cable I tried was charge-only, so the board never showed up on my PC — swapping the cable fixed it. The board shows up as COM5 on my PC, and the Python script has to open the right port. I picked an LED for the alert instead of the buzzer — a light is enough for a room monitor, and it is less annoying.</p>
              <h3>5. What's next</h3>
              <p>A second alert with the buzzer, and a dashboard I can check from my phone.</p>
            </article>
          </div>
        </div>
      </div>
    </div>
  );
}
