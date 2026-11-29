export default function PdfViewerOverlay() {
  return (
    <div className="wu-overlay wu-viewer-overlay" id="pdfViewerOverlay" aria-hidden="true">
      <div className="wu-backdrop" data-pdf-close="" />
      <div className="wu-viewer-panel" role="dialog" aria-modal="true" aria-label="Writeup viewer">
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
          <div className="wu-doc-scroll" id="pdfPages" role="region" aria-label="Document" tabIndex={0}>
            <article className="wu-doc-page wu-doc-article" id="wuDoc-stockdash">
              <div className="wu-doc-kicker">Neil Gandhi · Technical Writeup · Personal Project</div>
              <h2 className="wu-doc-title">Stock Dashboard</h2>
              <p className="wu-doc-lede">A self-updating stock dashboard that allows the analysis of some of the strongest companies in the world. Fundamental and earnings-based analysis on continued growth metrics and parameters — all with no server and no database.</p>
              <h3>1. Executive Summary</h3>
              <p>Most stock pages answer the easiest question in markets: what is the price right now? I built this dashboard to answer the one I actually invest on — what is the fundamental value of a company’s operating business? A trailing price-to-earnings (P/E) ratio divides price by net income, and net income includes things that have nothing to do with the core business. Equity gains are the clearest case in my universe: they can make trailing P/E look low for Alphabet and Amazon in a quarter when the underlying business got no cheaper at all.</p>
              <p>So the dashboard’s primary multiple is one I define and compute myself, directly from SEC filings:</p>
              <div className="wu-doc-formula">Core operational P/E = Enterprise Value / TTM Operating Income</div>
              <p>Enterprise Value = Market Cap + Total Debt − Cash − Short-Term Investments. TTM = trailing twelve months. Every fundamental input comes from SEC EDGAR filings, not from a quote site’s summary page.</p>
              <p>The dashboard tracks nine stocks — Alphabet (GOOG), Meta (META), Microsoft (MSFT), Amazon (AMZN), Netflix (NFLX), Uber (UBER), Mastercard (MA), Visa (V) and ASML — with SPY as the sole benchmark. They are technology, payments and semiconductor-equipment companies chosen for durable businesses and consistent growth. The dashboard has six tabs: stock chat, Valuation, Fundamental Analysis, Graph Analysis, Earnings + Filings, and Simulation, which back-tests weighted portfolios against a benchmark over 1, 2, 5 and 10 years.</p>
              <p>A Python job runs on a schedule, reads new filings from EDGAR, recomputes valuation inputs when filings change, and publishes static JSON for the dashboard. The site is a Next.js application deployed through Vercel. If a scheduled update fails, the dashboard can keep showing its last good data rather than breaking.</p>
              <p>
                <strong>The short version:</strong>
                {" filings in, JSON out, static page on top — with the valuation recomputed from source documents every time a new 10-Q or 10-K lands."}
              </p>
              <h3>{"2. Architecture & System Design"}</h3>
              <p>The dashboard uses a scheduled data pipeline and a statically deployed Next.js frontend. The pipeline publishes JSON files to the repository, GitHub Actions runs the weekday refresh, and Vercel deploys the application from the production branch. If a refresh fails, the site retains its last good snapshot.</p>
              <div className="wu-doc-flow">
                <span>SEC EDGAR</span>
                <i>→</i>
                <span>Python updater</span>
                <i>→</i>
                <span>Five JSON files</span>
                <i>→</i>
                <span>Dashboard page</span>
              </div>
              <p className="wu-doc-flownote">A GitHub Actions workflow refreshes stock data on weekdays and commits only when files change. Price sources are tried in sequence. Cloudflare Workers provide the stock chat and additional Simulation history.</p>
              <h4>How a run flows</h4>
              <ol>
                <li>
                  <strong>The Action wakes up.</strong>
                  {" On weekday evenings after the North American close, GitHub Actions checks out the site repository and runs "}
                  <code>update-stocks-data.py</code>
                  {" on Python 3.12."}
                </li>
                <li>
                  <strong>Prices refresh every run.</strong>
                  {" The updater selects dated historical prices from Nasdaq, StockAnalysis, and Yahoo in sequence, accepting only data through the last completed market session. The selected bars update each stock’s price and graph history, then the 50- and 200-day simple moving averages (SMAs) are recomputed."}
                </li>
                <li>
                  <strong>Fundamentals move only on a filing.</strong>
                  {" The script checks EDGAR’s submissions feed for each company. Only if the newest 10-Q, 10-K or 20-F has an accession number it has not seen does it recompute core P/E inputs and append a new quarter to the fundamental series. A price move alone never rewrites a valuation built on filed earnings."}
                </li>
                <li>
                  <strong>The page reads live.</strong>
                  {" The dashboard reads its published data files and keeps a labelled fallback snapshot available if a request fails, rather than leaving the view blank."}
                </li>
              </ol>
              <h4>Why this stack</h4>
              <p>Python keeps the filing and market-data pipeline straightforward to run locally and in CI. Static JSON fits a dashboard that many people read while an automated job updates the source files. GitHub Actions runs the scheduled refresh and records changes in version control. SEC EDGAR supplies filings, while historical price and market-statistics providers fill the fields EDGAR does not publish.</p>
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
                      <td>Each run merges verified session closes and recomputes SMAs</td>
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
                    <tr>
                      <td>stocks-sim10.json</td>
                      <td>Simulation: bundled ten-year weekly benchmark and tracked-ticker history</td>
                      <td>Rebuilt from weekly price history when changed</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p>
                {"A fifth file, "}
                <code>stocks-earnings-summaries.json</code>
                , holds short summaries of each stock’s most recent earnings. It is updated by hand each quarter, and the automated job never touches it.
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
                      <td>Dated historical prices from Nasdaq, StockAnalysis, and Yahoo; forward multiples from StockAnalysis with a Yahoo fallback</td>
                    </tr>
                    <tr>
                      <td>Scheduling / hosting</td>
                      <td>GitHub Actions scheduled workflow; Vercel production deployment from main</td>
                    </tr>
                    <tr>
                      <td>Frontend</td>
                      <td>Next.js application with React components, shared site CSS, and client-side interactions</td>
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
                The chat Worker answers questions from the dashboard’s data, with its system prompt scoped to the tracked companies and dashboard; two fixed portfolio questions are answered on-device. A separate history Worker supplies weekly price history for custom simulation tickers and caches responses at the edge. Neither Worker stores user portfolios.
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
                  {" The updater uses its historical-price source sequence. If all sources fail, prices carry forward instead of crashing — and "}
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
              <p>The fix splits in two. For SPY and the nine tracked stocks, weekly history back to June 2015 (dividend-adjusted closes) is bundled with the site, so every window including 10Y draws without a history request; Uber starts at its 2019 IPO. For any other ticker, the page asks the stock history Worker, which fetches full history server-side, reduces it to weekly closes, and falls back between its market-data sources when needed:</p>
              <pre>
                <code>{"try {\n  return json(await fromStooq(ticker));\n} catch (e1) {\n  try {\n    return json(await fromYahoo(ticker));\n  } catch (e2) {\n    return json({ error: \"no history found\" }, 502);\n  }\n}"}</code>
              </pre>
              <p>If the Worker is unavailable, tracked tickers still work from the bundled weekly series. Custom tickers require the Worker’s history service.</p>
              <h3>{"4. Setup & Usage Guide"}</h3>
              <h4>Prerequisites</h4>
              <ul>
                <li>Python 3.12 — standard library only, nothing to pip install.</li>
                <li>The site repository, Node.js for the Next.js frontend, and Python 3.12 for the data updater.</li>
                <li>GitHub Actions enabled for scheduled data refreshes and Vercel connected to the production branch.</li>
                <li>Cloudflare Worker deployments for stock chat and custom-ticker history.</li>
                <li>No local secret file is required for the stock data updater. EDGAR requests use a descriptive User-Agent configured in the script.</li>
              </ul>
              <h4>Run the pipeline locally</h4>
              <pre>
                <code>{"pnpm install\npython update-stocks-data.py\npnpm dev"}</code>
              </pre>
              <p>The script reads the existing JSON files in its own directory first, then writes updated versions of all four. Two behaviours matter. First, the seed files must exist: if the graph, fundamental or earnings file is missing, that part is skipped with a log line — the script appends to history, it does not backfill it, so a deleted file is restored from the repository, not regenerated. Second, a run with no new filings still updates prices, graph closes and moving averages, while valuation and fundamental data carry forward untouched.</p>
              <h4>Turn on the automation</h4>
              <p>
                The workflow file (
                <code>stocks-data.yml</code>
                ) is the whole scheduler:
              </p>
              <pre>
                <code>{"on:\n  schedule:\n    - cron: '5 0 * * 2-6'    # weekday evenings after close (ET)\n  workflow_dispatch:          # manual runs from the Actions tab\npermissions:\n  contents: write             # so the job can commit the JSON"}</code>
              </pre>
              <p>
                The scheduled workflow runs the updater after weekday market sessions and commits the stock data files only when they change. Vercel builds the Next.js site from the production branch. The stock chat and custom-ticker history features depend on their deployed Cloudflare Workers; tracked ticker charts remain available from the data bundled with the site.
              </p>
              <h4>Using the dashboard</h4>
              <p>Enter the Stocks view. Ask the chat about any of the nine stocks — price against its moving averages, revenue growth, forward P/E, latest TTM totals, next earnings date, or how the last quarter went. In Valuation, tap a sort pill to reorder by that multiple. In Simulation, add tickers (non-US listings need their exchange suffix, e.g. VFV.TO for Toronto), drag the weight sliders or tap “Balance weights evenly”, pick a window, and read the portfolio line against the benchmark.</p>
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
                  {" Data freshness depends on the last successful weekday run. The fallback snapshot and some market comparisons are maintained separately and can become older than the live data."}
                </li>
                <li>
                  <strong>The Simulation is only as uniform as its sources.</strong>
                  {" Tracked tickers use the bundled dividend-adjusted weekly series; custom tickers use the history returned by the Worker’s market-data sources."}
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
                  {" The QQQ comparison multiple and fallback snapshot could flag themselves when they age past a set window."}
                </li>
              </ol>
              <p>None of that changes the shape of the system, and that is the point. The design bet — filings as the source of truth, a scheduled job instead of a server, static files a page can read live — has held up through every fix above. The remaining work is widening the parts that are still manual.</p>
            </article>
            <article className="wu-doc-page wu-doc-article" id="wuDoc-musicplayer" hidden>
              <div className="wu-doc-kicker">Neil Gandhi · Technical Writeup · Personal Project</div>
              <h2 className="wu-doc-title">Music Player</h2>
              <p className="wu-doc-lede">A slowed-and-reverb music player streaming its library directly from object storage, with no application server or database.</p>
              <h3>1. Executive Summary</h3>
              <p>Most music players are built around a catalogue someone else owns. I built this one around my own library — slowed-and-reverb versions of songs I already listen to, streamed from a Cloudflare R2 bucket I control. There is no backend or database: the audio comes from R2, the track catalog and album art are deployed with the site, and playlists live in the browser’s localStorage.</p>
              <p>The hard part is not playback. It is keeping filenames, metadata, album routing, covers, and artist credits consistent as the library grows. The player is designed for phone screens and includes visualizers driven by the actual audio through the Web Audio API.</p>
              <p>This writeup explains the player, its audio and metadata flow, the engineering decisions behind it, and the simple folder-based workflow for adding tracks.</p>
              <p>
                <strong>The short version:</strong>
                {" public MP3s in R2, a catalog in the site repository, and a folder watcher that imports and publishes new tracks."}
              </p>
              <h3>{"2. Architecture & System Design"}</h3>
              <p>The player has no application server or database. Cloudflare R2 serves public audio files, the site repository contains the catalog and album art, and the browser stores personal playlists. Vercel hosts the Next.js site. A local importer reads MP3 metadata, uploads audio, updates the catalog and art, then pushes the changes to the production branches.</p>
              <div className="wu-doc-flow">
                <span>MP3 import folder</span>
                <i>→</i>
                <span>Importer → R2 + catalog</span>
                <i>→</i>
                <span>GitHub → Vercel</span>
                <i>→</i>
                <span>Browser localStorage</span>
              </div>
              <p className="wu-doc-flownote">Audio streams directly from public object storage using the original MP3 filename. The importer writes catalog metadata and local album art into the site repository.</p>
              <h4>How a track gets from the sheet to the speaker</h4>
              <ol>
                <li>
                  <strong>I drop an MP3 into music-import/.</strong>
                  {" The folder watcher waits for the copy to finish, then reads the title, artist, album, track number, effect, and any embedded cover art from the file’s metadata. The original filename is preserved as the R2 key."}
                </li>
                <li>
                  <strong>The importer uploads audio and prepares its cover.</strong>
                  {" Audio is uploaded under the exact MP3 filename. Existing album art is reused; otherwise the importer uses embedded art or looks up a matching release. Missing or ambiguous metadata can be supplied in the importer’s overrides file or through its review interface."}
                </li>
                <li>
                  <strong>The catalog and cover are published with the site.</strong>
                  {" The importer updates the music catalog and local album art. It commits the music changes and pushes them to main and neil-origin, which triggers the Vercel production deployment."}
                </li>
                <li>
                  <strong>Playback runs entirely in the browser.</strong>
                  {" An <audio> element streams from R2; playlists and picks are read from and written to localStorage. Mobile playback uses the native audio path to preserve background playback."}
                </li>
              </ol>
              <h4>Why this stack</h4>
              <p>R2 serves large audio files directly from public object URLs, so playback does not need an application server. MP3 metadata supplies the initial catalog details, while small overrides handle missing or ambiguous album information. The Next.js site repository keeps its catalog and art versioned together, and Vercel deploys catalog updates from GitHub. localStorage keeps playlists personal to each device.</p>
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
              <p>The library has grown through both an initial migration and ongoing imports. The importer preserves each original MP3 filename as the storage key; it does not rename the audio to normalize naming inconsistencies.</p>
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
                      <td>Public Cloudflare R2 object storage, streamed directly by the browser with cross-origin read access</td>
                    </tr>
                    <tr>
                      <td>Metadata</td>
                      <td>
                        Metadata sheet mirrored locally for imports; seven fields per track
                      </td>
                    </tr>
                    <tr>
                      <td>Hosting</td>
                      <td>Vercel deployment from the production branch</td>
                    </tr>
                    <tr>
                      <td>Frontend</td>
                      <td>Next.js and React application with shared site styling and responsive music-player views</td>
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
              <p>Singles and Leaks use shared collection artwork; opening a single shows its official release cover. Leak collections reuse existing artist covers or generate collection artwork. Recently Added sorts tracks by the importer’s recorded creation time, and the newest fifteen tracks carry a “New” badge.</p>
              <h3>{"3. Core Features & Implementation"}</h3>
              <h4>Challenge 1: a library that stays consistent as it grows</h4>
              <p>{"The metadata rules keep shared albums consistent. Combo credits separated by “&” or “,” create a tile under each credited artist, and the shared album appears under each one. JACKBOYS is never split, and its album is not shared with Travis Scott. “single” routes a track into that artist’s Singles collection; “Leaks” routes it into the Leaks collection; removal values exclude the row. Titles are stored bare and the player appends “(S + R)” only when the effect field marks the track as slowed and reverbed."}</p>
              <pre>
                <code>{"# JACKBOYS remains one artist credit\nartists = [\"JACKBOYS\"] if is_jackboys(artist) else split_credit(artist)\nfor credited_artist in artists:\n    place(album, under=credited_artist)\n\n\"single\" -> artist's Singles collection\n\"Leaks\" -> artist's Leaks collection\nremoval value -> exclude track\neffect == \"slowed+reverb\" -> append \" (S + R)\" at display time"}</code>
              </pre>
              <p>The filename rule protects the whole system. Stream object keys and catalog entries use the original filenames, so renaming a kept track would break its stream reference. This is why the importer preserves the filename exactly.</p>
              <h4>Challenge 2: playback that feels instant without preloading</h4>
              <p>Preloading was deliberately rejected. Loading only the selected audio avoids spending bandwidth on songs the listener may never play, especially on a phone. Queue controls are available in the player and beside each track, with a queue sheet for removing items or clearing the list. The transport also includes like, shuffle, repeat, and playback-speed controls.</p>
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
                <li>A Cloudflare account with a public R2 bucket configured for browser playback.</li>
                <li>Node.js 24, pnpm, and GitHub push access on the computer running the watcher.</li>
                <li>A local <code>.env.music.local</code> file with R2 account ID, access key ID, and secret access key.</li>
                <li>A public R2 bucket and a GitHub repository connected to Vercel for production deployments.</li>
              </ul>
              <h4>Set up automatic imports</h4>
              <p>Install the project dependencies, add an R2 S3 API token with Object Read &amp; Write access scoped to neil-music, and save its values in <code>.env.music.local</code> at the project root. Authenticate Git for pushes to the repository. Start the watcher from PowerShell in the project folder with:</p>
              <pre><code>{"pnpm music:watch"}</code></pre>
              <p>Leave the watcher running and drop each MP3 into <code>music-import/</code>. It waits until the file stops changing, reads its metadata, uploads the audio, updates the catalog and album art, then commits and pushes the music changes to <code>main</code> and <code>neil-origin</code>. Vercel deploys from <code>main</code>. If metadata is missing or a release match is ambiguous, use the importer’s override file or desktop review interface. The watcher needs to be started again after signing in to Windows or restarting the computer.</p>
              <p>The Electron Music Importer offers a desktop workflow for selecting MP3s, reviewing metadata and artwork, choosing Released Song, Leak, or Single, resolving multiple album matches, and publishing the batch. A selected source file is read and uploaded; it is not moved or renamed on the computer.</p>
              <h4>Using the player</h4>
              <p>{"Enter the Music view. The splash shows the robot mascot, “My Slowed & Reverb Collection”, and the Headphone Advisory; tap Continue, then the welcome tour walks through Albums, Neil’s Picks, and All Songs (Skip tour any time). Browse Artist → album → song, or open All Songs (Title A–Z by default, or Artist A–Z). Tap a song to open Playing Now. Queue with the queue button in the transport row or the per-row queue button on any song; open the queue sheet to remove a row or Clear. Like, shuffle, repeat, and speed are in the transport row. Neil’s Picks is the curated read-only section; custom playlists (create, pick songs, rename, delete) are stored in localStorage on your device."}</p>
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
