export async function runPipeline(ticker, date, riskPreference = "default") {
  const response = await fetch("http://localhost:5000/api/pipeline", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ticker, date, riskPreference })
  });

  return await response.json();
}
