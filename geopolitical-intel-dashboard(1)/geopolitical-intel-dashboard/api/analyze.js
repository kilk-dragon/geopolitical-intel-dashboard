// Vercel Serverless Function — /api/analyze
// Proxies requests to Anthropic API so your key stays secret on the server
// Never exposed to the browser

export default async function handler(req, res) {
  // CORS headers for local dev
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error: "ANTHROPIC_API_KEY not configured",
      help: "Go to Vercel dashboard → your project → Settings → Environment Variables → add ANTHROPIC_API_KEY",
    });
  }

  const { region, prompt } = req.body || {};
  if (!region || !prompt) {
    return res.status(400).json({ error: "Missing region or prompt in request body" });
  }

  const today = new Date().toISOString().split("T")[0];
  const systemPrompt = `You are a senior geopolitical intelligence analyst writing for journalists and researchers. Search the web for the latest developments in the specified region, then provide precise, data-driven analysis with specific dates, names, and figures. Today is ${today}. Return ONLY valid JSON — no markdown, no backticks, no preamble, no trailing text.`;

  try {
    // Call Anthropic with web search
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1500,
        system: systemPrompt,
        messages: [{ role: "user", content: prompt }],
        tools: [{ type: "web_search_20250305", name: "web_search" }],
      }),
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => "");
      return res.status(502).json({ error: `Anthropic API error: ${response.status}`, detail: errText.slice(0, 300) });
    }

    const data = await response.json();
    const textBlocks = (data.content || [])
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("\n");

    // Try to parse JSON from response
    let parsed = tryParseJSON(textBlocks);

    // If initial parse fails, make a quick formatting call
    if (!parsed) {
      const retryResp = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1500,
          system: "Extract the geopolitical analysis and return ONLY a valid JSON object. No markdown. Fields: risk_score/stability_score/pressure_score/activity_score (0-100), trend (string), conflicts/developments (array of {name, severity, actors, summary}), key_stats (string[]), overall_assessment (string).",
          messages: [{ role: "user", content: textBlocks }],
        }),
      });
      const retryData = await retryResp.json();
      const retryText = (retryData.content || []).filter((b) => b.type === "text").map((b) => b.text).join("\n");
      parsed = tryParseJSON(retryText);
    }

    if (!parsed) {
      return res.status(422).json({ error: "Could not parse analysis into structured data", raw: textBlocks.slice(0, 500) });
    }

    return res.status(200).json({ data: parsed, source: "live", timestamp: new Date().toISOString() });
  } catch (err) {
    console.error("Analyze error:", err);
    return res.status(500).json({ error: err.message });
  }
}

function tryParseJSON(text) {
  if (!text) return null;
  const cleaned = text.replace(/```json\s*|```\s*/g, "").trim();
  try { return JSON.parse(cleaned); } catch {}
  const match = cleaned.match(/\{[\s\S]*\}/);
  if (match) { try { return JSON.parse(match[0]); } catch {} }
  return null;
}
