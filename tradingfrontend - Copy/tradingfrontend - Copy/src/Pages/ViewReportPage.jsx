import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import "./ViewReportPage.css";

// ⭐ NEW IMPORTS
import { glossary } from "../data/glossary";

import GlossaryPopup from "../Components/GlossaryPopup";


export default function ViewReportPage() {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  // ⭐ NEW STATE
  const [selectedWord, setSelectedWord] = useState(null);

  async function fetchReport() {
    try {
      const res = await fetch(`http://localhost:5000/api/history/${id}`);
      const data = await res.json();

      if (data.success) {
        setReport(data.item);
      } else {
        alert("Failed to load report.");
      }
    } catch (err) {
      console.error("Load error:", err);
      alert("Server error while loading report");
    }
    setLoading(false);
  }

  useEffect(() => {
    fetchReport();
  }, []);

  // ⭐ HIGHLIGHT GLOSSARY WORDS
  function highlightGlossary(text) {
    if (!text) return "";

    let result = text;

    Object.keys(glossary).forEach((key) => {
      const regex = new RegExp(`\\b${key}\\b`, "gi");

      result = result.replace(
        regex,
        `<span class="glossary-word" data-key="${key}">${key.toUpperCase()}</span>`
      );
    });

    return result;
  }

  // ⭐ CLICK HANDLER FOR GLOSSARY WORDS
  useEffect(() => {
    const handler = (e) => {
      if (e.target.classList.contains("glossary-word")) {
        const word = e.target.getAttribute("data-key");
        setSelectedWord(word);
      }
    };

    document.addEventListener("click", handler);
    return () => document.removeEventListener("click", handler);
  }, []);

  if (loading) return <h2>Loading report...</h2>;
  if (!report) return <h2>Report not found</h2>;

  const analysts = report.analysts ?? {};
  const researcher = report.researcher ?? {};
  const trader = report.trader ?? {};
  const risk = report.risk ?? {};
  const fundManager = report.fundManager ?? {};

  return (
    <div className="report-container">
      <h1 className="report-title">{report.ticker} – Full AI Trading Report</h1>
      <p className="report-date">Analysis Date: {report.date}</p>

      {/* FINAL DECISION */}
      <section className="section">
        <h2>Final Decision (Fund Manager)</h2>
        <p><strong>Action:</strong> {fundManager?.finalDecision?.action ?? "N/A"}</p>
        <p><strong>Position Size:</strong> {fundManager?.finalDecision?.positionSize ?? "N/A"}</p>
        <p><strong>Confidence:</strong> {fundManager?.finalDecision?.confidence ?? "N/A"}%</p>
        <p><strong>Reason:</strong> {fundManager?.finalDecision?.reason ?? "Not available"}</p>
      </section>

      {/* ANALYST REPORTS */}
      <section className="section">
        <h2>Analyst Reports</h2>

        <h3>Fundamental Analyst</h3>
        <div
          className="report-block"
          dangerouslySetInnerHTML={{
            __html: highlightGlossary(analysts.fundamentalReport),
          }}
        />

        <h3>Sentiment Analyst</h3>
        <div
          className="report-block"
          dangerouslySetInnerHTML={{
            __html: highlightGlossary(analysts.sentimentReport),
          }}
        />

        <h3>News Analyst</h3>
        <div
          className="report-block"
          dangerouslySetInnerHTML={{
            __html: highlightGlossary(analysts.newsReport),
          }}
        />

        <h3>Technical Analyst</h3>
        <div
          className="report-block"
          dangerouslySetInnerHTML={{
            __html: highlightGlossary(analysts.technicalReport),
          }}
        />
      </section>

      {/* RESEARCHER */}
      <section className="section">
        <h2>Researcher Summary</h2>

        <h3>Bullish View</h3>
        <div
          className="report-block"
          dangerouslySetInnerHTML={{
            __html: highlightGlossary(researcher.bullishView),
          }}
        />

        <h3>Bearish View</h3>
        <div
          className="report-block"
          dangerouslySetInnerHTML={{
            __html: highlightGlossary(researcher.bearishView),
          }}
        />

        <h3>Final Summary</h3>
        <div
          className="report-block"
          dangerouslySetInnerHTML={{
            __html: highlightGlossary(researcher.finalSummary),
          }}
        />
      </section>

      {/* TRADER */}
      <section className="section">
        <h2>Trader Decision</h2>
        <p><strong>Action:</strong> {trader?.action ?? "N/A"}</p>
        <p><strong>Confidence:</strong> {trader?.confidence ?? "N/A"}</p>
        <p><strong>Position Size:</strong> {trader?.positionSize ?? "N/A"}</p>
        <p><strong>Reason:</strong> {trader?.reasoning ?? "Not available"}</p>
      </section>

      {/* RISK TEAM */}
      <section className="section">
        <h2>Risk Analysis Personas</h2>

        {risk && Object.values(risk).length > 0 ? (
          Object.values(risk).map((p, i) => (
            <div key={i} className="persona-block">
              <h3>{p?.persona?.toUpperCase() ?? "UNKNOWN PERSONA"}</h3>
              <p><strong>Action:</strong> {p?.action ?? "N/A"}</p>
              <p><strong>Position Size:</strong> {p?.positionSize ?? "N/A"}</p>
              <p><strong>Confidence:</strong> {p?.confidence ?? "N/A"}</p>
              <p><strong>Notes:</strong> {p?.riskNotes ?? "Not available"}</p>
            </div>
          ))
        ) : (
          <p>No risk analysis available</p>
        )}
      </section>

      {/* FUND MANAGER FULL REPORT */}
      <section className="section">
        <h2>Fund Manager Full Report</h2>
        <div
          className="report-block"
          dangerouslySetInnerHTML={{
            __html: highlightGlossary(fundManager?.finalReport),
          }}
        />
      </section>

      {/* ⭐ GLOSSARY POPUP */}
      <GlossaryPopup
        word={selectedWord}
        meaning={glossary[selectedWord]}
        onClose={() => setSelectedWord(null)}
      />
    </div>
  );
}
