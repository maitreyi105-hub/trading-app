import fetch from "node-fetch";

export const llm = {
  invoke: async (prompt) => {
    // ✅ Ensure string prompt
    if (typeof prompt !== "string") {
      prompt = JSON.stringify(prompt, null, 2);
    }

    const res = await fetch("http://localhost:5000/api/qwenhf/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt })
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`LLM error: ${res.status} - ${text}`);
    }

    const data = await res.json();

    return {
      content: data.answer
    };
  }
};
