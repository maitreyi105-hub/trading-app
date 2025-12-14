import { db } from "../config/db.js";
import { ObjectId } from "mongodb";
import PDFDocument from "pdfkit";

// -------------------- CLEAN MARKDOWN --------------------
function cleanMarkdown(md) {
  if (!md || typeof md !== "string") return "";

  return md
    .replace(/^#+\s*/gm, "")     // remove markdown headings (#, ##, ###)
    .replace(/\*\*/g, "")        // remove bold markers
    .replace(/\*/g, "")          // remove *
    .replace(/_/g, "")           // remove italic markers
    .replace(/\r?\n\r?\n\r?\n+/g, "\n\n") // normalize spacing
    .trim();
}

// -------------------- SECTION TITLE --------------------
function heading(doc, text) {
  doc.moveDown();
  doc.fontSize(20).fillColor("#1a3d7c").text(text);
  doc.fillColor("black").moveDown(0.5);
}

// -------------------- DIVIDER --------------------
function divider(doc) {
  doc.moveTo(40, doc.y).lineTo(550, doc.y).strokeColor("#cccccc").stroke();
  doc.moveDown();
}

// -------------------- SAFE PAGE BREAK --------------------
function safeAddPage(doc) {
  if (doc.y > 700) doc.addPage();
}

// -------------------- RISK OBJECT → TEXT --------------------
function riskObjToString(obj) {
  if (!obj) return "";
  return `
Persona: ${obj.persona}
Action: ${obj.action}
Position Size: ${obj.positionSize}
Confidence: ${obj.confidence}
Reasoning: ${obj.reasoning || ""}
Notes: ${obj.riskNotes || ""}
`;
}

export async function generatePdf(req, res) {
  try {
    const { id } = req.params;

    const item = await db.collection("trade_history").findOne({
      _id: new ObjectId(id),
    });

    if (!item) return res.status(404).send("Report not found");

    const doc = new PDFDocument({ margin: 50, size: "A4" });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=Trading_Report_${item.ticker}_${item.date}.pdf`
    );

    doc.pipe(res);

    // -------------------- HEADER --------------------
    doc.fontSize(26)
      .fillColor("#0A2342")
      .text("AI Trading Intelligence Report", { align: "center" });
    doc.fillColor("black");
    divider(doc);

    doc.fontSize(14).text(`Ticker: ${item.ticker}`);
    doc.text(`Date: ${item.date}`);
    doc.text(`Email: ${item.email}`);
    divider(doc);

    // -------------------- UNIVERSAL SECTION WRITER --------------------
    function addSection(title, content) {
      if (content === undefined || content === null) return;

      heading(doc, title);

      const cleaned = cleanMarkdown(content);
      if (cleaned.length === 0) return; // nothing to print

      doc.fontSize(12).text(cleaned, { lineGap: 4 });

      divider(doc);
      safeAddPage(doc);
    }

    // ======================================================
    //                    ANALYST REPORTS
    // ======================================================
    heading(doc, "Analyst Reports");

    addSection("Fundamental Analyst", item.analysts?.fundamentalReport);
    addSection("News Analyst", item.analysts?.newsReport);
    addSection("Sentiment Analyst", item.analysts?.sentimentReport);
    addSection("Technical Analyst", item.analysts?.technicalReport);

    safeAddPage(doc);

    // ======================================================
    //                    RESEARCHER
    // ======================================================
    heading(doc, "Researcher Summary");

    addSection("Bullish View", item.researcher?.bullishView);
    addSection("Bearish View", item.researcher?.bearishView);
    addSection("Final Research Summary", item.researcher?.finalSummary);

    safeAddPage(doc);

    // ======================================================
    //                    TRADER
    // ======================================================
    heading(doc, "Trader Decision");

    if (item.trader) {
      doc.fontSize(12).text(`Action: ${item.trader.action}`);
      doc.text(`Confidence: ${item.trader.confidence}`);
      doc.text(`Position Size: ${item.trader.positionSize}`);
      doc.moveDown();
      divider(doc);

      addSection("Trader Reasoning", item.trader.reasoning);
    }

    safeAddPage(doc);

    // ======================================================
    //                    RISK COMMITTEE
    // ======================================================
    heading(doc, "Risk Committee Analysis");

    addSection("Conservative Persona", riskObjToString(item.risk?.conservative));
    addSection("Neutral Persona", riskObjToString(item.risk?.neutral));
    addSection("Risky Persona", riskObjToString(item.risk?.risky));

    safeAddPage(doc);

    // ======================================================
    //                    FUND MANAGER
    // ======================================================
    heading(doc, "Fund Manager Final Report");

    addSection("Final Report", item.fundManager?.finalReport);

    doc.end();

  } catch (err) {
    console.error("PDF generation error:", err);
    if (!res.headersSent) res.status(500).send("Error generating PDF");
  }
}
