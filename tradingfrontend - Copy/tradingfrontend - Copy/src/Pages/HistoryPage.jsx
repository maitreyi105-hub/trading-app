import React, { useEffect, useState } from "react";
import { useUser } from "@clerk/clerk-react";
import "./HistoryPage.css";

export default function HistoryPage() {
  const { isLoaded, user } = useUser();
  const email = user?.primaryEmailAddress?.emailAddress;

  const [reports, setReports] = useState([]);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  // Fetch history
  useEffect(() => {
    if (!isLoaded) return;
    if (!email) return;

    async function loadHistory() {
      try {
        const res = await fetch(
          `http://localhost:5000/api/history?email=${email}`
        );
        const data = await res.json();

        if (data.success) {
          setReports(data.items || []);
        }
      } catch (err) {
        console.error("History Fetch Failed:", err);
      }
    }

    loadHistory();
  }, [isLoaded, email]);

  const noHistory = reports.length === 0;

  // SEARCH + FILTER
  const filteredReports = reports.filter((r) => {
    const matchesSearch = r.ticker
      ?.toLowerCase()
      .includes(search.toLowerCase());

    const matchesFilter =
      filter === "all" ||
      r.fundManager?.finalDecision?.action?.toLowerCase() === filter;

    return matchesSearch && matchesFilter;
  });

  // PAGINATION
  const reportsPerPage = 5;
  const totalPages = Math.ceil(filteredReports.length / reportsPerPage);

  const paginatedReports = filteredReports.slice(
    (currentPage - 1) * reportsPerPage,
    currentPage * reportsPerPage
  );

  return (
    <div className="history-container">
      <h1 className="history-title">Trading Report History</h1>
      <p className="history-subtitle">Review and download past AI reports.</p>

      {/* LOADING STATE */}
      {!isLoaded && <p>Loading user...</p>}

      {/* NO HISTORY STATE */}
      {isLoaded && email && noHistory && (
        <p className="no-history-message">
          📭 No history available for this user.
        </p>
      )}

      {/* ONLY SHOW SEARCH + FILTERS + TABLE IF HISTORY EXISTS */}
      {!noHistory && (
        <>
          {/* SEARCH + FILTER */}
          <div className="top-bar">
            <input
              className="search-box"
              placeholder="Search ticker..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
            />

            <div className="filter-buttons">
              <button
                className={filter === "all" ? "active" : ""}
                onClick={() => setFilter("all")}
              >
                All
              </button>
              <button
                className={`buy ${filter === "buy" ? "active" : ""}`}
                onClick={() => setFilter("buy")}
              >
                Buy
              </button>
              <button
                className={`sell ${filter === "sell" ? "active" : ""}`}
                onClick={() => setFilter("sell")}
              >
                Sell
              </button>
              <button
                className={`hold ${filter === "hold" ? "active" : ""}`}
                onClick={() => setFilter("hold")}
              >
                Hold
              </button>
            </div>
          </div>

          {/* TABLE */}
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Ticker</th>
                  <th>Decision</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {paginatedReports.map((r, i) => (
                  <tr key={i}>
                    <td>{new Date(r.createdAt).toLocaleString()}</td>
                    <td>{r.ticker}</td>

                    <td>
                      <span
                        className={`tag ${
                          r.fundManager?.finalDecision?.action?.toLowerCase() || ""
                        }`}
                      >
                        {r.fundManager?.finalDecision?.action || "N/A"}
                      </span>
                    </td>

                    <td>
                      <button
                        className="view-btn"
                        onClick={() => window.open(`/view/${r._id}`, "_blank")}
                      >
                        View
                      </button>

                      <button
                        className="download-btn"
                        onClick={() =>
                          window.open(
                            `http://localhost:5000/api/history/${r._id}/pdf`
                          )
                        }
                      >
                        Download
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* PAGINATION */}
          <div className="pagination">
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i}
                className={`page ${currentPage === i + 1 ? "active" : ""}`}
                onClick={() => setCurrentPage(i + 1)}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
