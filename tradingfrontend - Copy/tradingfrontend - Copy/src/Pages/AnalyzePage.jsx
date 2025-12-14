import React, { useState } from "react";
import { useUser } from "@clerk/clerk-react";
import "./MainPage.css";

// ----------------------
// PARSE FULL REPORT MARKDOWN
// ----------------------
function parseFullReport(markdown) {
  if (!markdown) return {};

  const extract = (title) => {
    const regex = new RegExp(`####\\s*${title}[\\s\\S]*?(?=####|$)`, "i");
    const match = markdown.match(regex);
    if (!match) return "";
    return match[0].replace(`#### ${title}`, "").trim();
  };

  return {
    analystInsights: extract("1. Analyst Insights Summary"),
    researchSummary: extract("2. Researcher Final Summary"),
    traderPlan: extract("3. Trader's Base Plan"),
    riskTeamDebate: extract("4. Risk Team Debate Summary"),
    finalLogic: extract("6. Fund Manager Final Logic"),
    decisionSummary: extract("7. Final Decision Summary"),
  };
}

const ALLOWED_TICKERS = [
  "AAPL", "MSFT", "GOOGL", "AMZN", "TSLA", "META",
  "NVDA", "NFLX", "RELIANCE.NS", "TCS.NS", "INFY.NS",
  "HDFCBANK.NS", "ICICIBANK.NS", "HINDUNILVR.NS", "SBIN.NS",
];

const MIN_DATE = "2024-03-01";
const MAX_DATE = "2025-11-30";

const INITIAL_STATUS = [
  { id: "analyst", label: "Analyst Agents", status: "pending" },
  { id: "researcher", label: "Researcher Agent", status: "pending" },
  { id: "trader", label: "Trader Agent", status: "pending" },
  { id: "risk", label: "Risk Management Team", status: "pending" },
  { id: "fundManager", label: "Fund Manager", status: "pending" },
];

export default function AnalyzePage() {
  const { user } = useUser();
  const userEmail = user?.primaryEmailAddress?.emailAddress;

  const [riskTone, setRiskTone] = useState("neutral");
  const [ticker, setTicker] = useState("");
  const [date, setDate] = useState("");
  const [loading, setLoading] = useState(false);

  const [finalDecision, setFinalDecision] = useState(null);
  const [fullReport, setFullReport] = useState(null);
  const [reportId, setReportId] = useState(null);

  const [tickerError, setTickerError] = useState("");
  const [agentStatus, setAgentStatus] = useState(INITIAL_STATUS);
  const [showResults, setShowResults] = useState(false);

  function updateStatus(stepId) {
    setAgentStatus((prev) =>
      prev.map((a) => (a.id === stepId ? { ...a, status: "completed" } : a))
    );
  }

  function resetAgents() {
    setAgentStatus(INITIAL_STATUS);
  }

  async function handleGenerate() {
    if (!userEmail) {
      setTickerError("User email not found. Please login again.");
      return;
    }

    setTickerError("");
    setShowResults(false);
    resetAgents();

    if (!ticker || !date) {
      setTickerError("Please enter ticker and date.");
      return;
    }

    const formattedTicker = ticker.trim().toUpperCase();

    if (!ALLOWED_TICKERS.includes(formattedTicker)) {
      setTickerError("Ticker not available.");
      return;
    }

    if (date < MIN_DATE || date > MAX_DATE) {
      setTickerError("Date out of supported range.");
      return;
    }

    setLoading(true);

    const url =
      `http://localhost:5000/api/pipeline/stream` +
      `?ticker=${formattedTicker}` +
      `&date=${date}` +
      `&riskPreference=${riskTone}` +
      `&email=${userEmail}`;

    const es = new EventSource(url);

    es.addEventListener("analyst", () => updateStatus("analyst"));
    es.addEventListener("researcher", () => updateStatus("researcher"));
    es.addEventListener("trader", () => updateStatus("trader"));
    es.addEventListener("risk", () => updateStatus("risk"));

    es.addEventListener("fundManager", (event) => {
      updateStatus("fundManager");

      const data = JSON.parse(event.data);
      setFinalDecision(data.finalDecision);

      const parsed = parseFullReport(data.finalReport);
      setFullReport(parsed);

      setShowResults(true);
    });

    es.addEventListener("historySaved", (event) => {
      const data = JSON.parse(event.data);
      setReportId(data.id);
      setLoading(false);
      es.close();
    });

    es.addEventListener("error", () => {
      setTickerError("Pipeline failed.");
      setLoading(false);
      es.close();
    });
  }

  function getStatusClass(status) {
    return `status-badge ${status}`;
  }

  return (
    <div className="content">

      <h1 className="page-title">Trading Parameters</h1>

      {/* INPUTS */}
      <div className="input-grid">
        <div className="input-box">
          <label>Enter Ticker</label>
          <input
            type="text"
            placeholder="AAPL, TSLA, RELIANCE.NS"
            value={ticker}
            onChange={(e) => setTicker(e.target.value.toUpperCase())}
          />
        </div>

        <div className="input-box">
          <label>Select Analysis Date</label>
          <input
            type="date"
            min={MIN_DATE}
            max={MAX_DATE}
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
      </div>

      {/* Date Disclaimer */}
      {date && (date < MIN_DATE || date > MAX_DATE) && (
        <p className="disclaimer">
          ⚠️ Data is only available from <b>Jan 1, 2024</b> to <b>Nov 30, 2025</b>.
        </p>
      )}

      {/* Ticker Disclaimer */}
      {ticker.length > 0 && !ALLOWED_TICKERS.includes(ticker) && (
        <p className="disclaimer">
          ⚠️ Invalid ticker. Supported tickers: {ALLOWED_TICKERS.join(", ")}
        </p>
      )}

      {tickerError && <p className="error-text">{tickerError}</p>}

      {/* RISK SECTION */}
      <h3 className="section-title">Choose Risk Tone</h3>
      <div className="risk-grid">
        {["conservative", "neutral", "risky"].map((mode) => (
          <div
            key={mode}
            className={`risk-card ${riskTone === mode ? "active" : ""}`}
            onClick={() => setRiskTone(mode)}
          >
            {mode.charAt(0).toUpperCase() + mode.slice(1)}
          </div>
        ))}
      </div>

      {/* GENERATE BUTTON */}
      <button className="generate-btn" onClick={handleGenerate}>
        Generate Trading Report
      </button>

      {/* ⭐ LOADING CIRCLE ADDED HERE */}
      {loading && (
        <div className="inline-loader">
          <div className="small-loader-circle"></div>
          <p>Analyzing data...</p>
        </div>
      )}

      {(loading || showResults) && (
        <div className="card">
          <h3>Agent Pipeline Status</h3>

          <div className="agent-tracker">
            {agentStatus.map((agent) => (
              <div key={agent.id} className="agent-row">
                <span>{agent.label}</span>
                <span className={getStatusClass(agent.status)}>
                  {agent.status.toUpperCase()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {showResults && fullReport && (
        <>
          <div className="card">
            <h3>Final Decision</h3>

            <p>{finalDecision.reason}</p>

            <span className={`tag ${finalDecision.action.toLowerCase()}`}>
              {finalDecision.action}
            </span>

            <p><strong>Confidence:</strong> {finalDecision.confidence}%</p>
            <p><strong>Position Size:</strong> {finalDecision.positionSize}</p>
          </div>

          <div className="card">
            <h3>Full Report</h3>
            <p><strong>Analyst Insights:</strong> {fullReport.analystInsights}</p>
            <p><strong>Research Summary:</strong> {fullReport.researchSummary}</p>
            <p><strong>Trader Plan:</strong> {fullReport.traderPlan}</p>
            <p><strong>Risk Debate:</strong> {fullReport.riskTeamDebate}</p>
            <p><strong>Final Logic:</strong> {fullReport.finalLogic}</p>
            <p><strong>Decision Summary:</strong> {fullReport.decisionSummary}</p>
          </div>

          <div className="card pdf-card">
            <h3>AI Trading Report PDF</h3>

            <div className="pdf-buttons">
              <button
                className="view-btn"
                disabled={!reportId}
                onClick={() => window.open(`/view/${reportId}`, "_blank")}>
                View PDF
              </button>

              <button
                className="download-btn"
                disabled={!reportId}
                onClick={() =>
                  window.open(`http://localhost:5000/api/history/${reportId}/pdf`)
                }>
                Download PDF
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
