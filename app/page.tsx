"use client";

import { useState } from "react";

type Headline = {
  title: string;
  link: string;
  source: string;
  pubDate: string | null;
  score: number;
  label: "positive" | "negative" | "neutral";
};

type Result = {
  company: string;
  prediction: "INCREASE" | "DECREASE" | "NEUTRAL";
  confidence: number;
  avgScore: number;
  analyzed: number;
  positives: number;
  negatives: number;
  neutrals: number;
  headlines: Headline[];
  generatedAt: string;
};

const ARROWS: Record<Result["prediction"], string> = {
  INCREASE: "↑ INCREASE",
  DECREASE: "↓ DECREASE",
  NEUTRAL: "→ NEUTRAL",
};

const EXAMPLES = ["Apple", "Tesla", "NVIDIA", "Amazon"];

export default function Home() {
  const [company, setCompany] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);

  async function predict(name: string) {
    const q = name.trim();
    if (!q || loading) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ company: q }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      setResult(data as Result);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="wrap">
      <div className="hero">
        <span className="badge">Sentiment-driven forecast</span>
        <h1>News Stock Predictor</h1>
        <p className="subtitle">
          Enter a company or ticker. We scrape the latest news headlines, score their
          sentiment, and predict whether the stock should move up or down.
        </p>
      </div>

      <form
        className="search"
        onSubmit={(e) => {
          e.preventDefault();
          predict(company);
        }}
      >
        <input
          type="text"
          placeholder="e.g. Apple, Tesla, NVDA…"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          aria-label="Company name or ticker"
        />
        <button type="submit" disabled={loading}>
          {loading ? <span className="spinner" /> : "Predict"}
        </button>
      </form>

      <div className="examples">
        <span>Try:</span>
        {EXAMPLES.map((ex) => (
          <span
            key={ex}
            className="chip"
            onClick={() => {
              setCompany(ex);
              predict(ex);
            }}
          >
            {ex}
          </span>
        ))}
      </div>

      {error && <div className="error">{error}</div>}

      {result && (
        <div className="result">
          <div className="verdict">
            <div className="company">{result.company}</div>
            <div className={`arrow ${result.prediction}`}>{ARROWS[result.prediction]}</div>
            <div className="conf-label">
              {result.confidence}% confidence · avg sentiment {result.avgScore} ·{" "}
              {result.analyzed} headlines
            </div>
            <div className="bar">
              <div
                className={result.prediction}
                style={{ width: `${result.confidence}%` }}
              />
            </div>
          </div>

          <div className="stats">
            <div className="stat">
              <div className="num pos">{result.positives}</div>
              <div className="lbl">Positive</div>
            </div>
            <div className="stat">
              <div className="num neu">{result.neutrals}</div>
              <div className="lbl">Neutral</div>
            </div>
            <div className="stat">
              <div className="num neg">{result.negatives}</div>
              <div className="lbl">Negative</div>
            </div>
          </div>

          <div className="headlines">
            <h3>Headlines analyzed</h3>
            {result.headlines.map((h, i) => (
              <a
                key={i}
                href={h.link}
                target="_blank"
                rel="noopener noreferrer"
                className="headline"
              >
                <span className={`dot ${h.label}`} />
                <span>
                  <span className="h-title">{h.title}</span>
                  <span className="h-meta">
                    {h.source}
                    {h.pubDate ? ` · ${new Date(h.pubDate).toLocaleDateString()}` : ""} ·
                    score {h.score > 0 ? `+${h.score}` : h.score}
                  </span>
                </span>
              </a>
            ))}
          </div>

          <p className="disclaimer">
            ⚠️ For educational and demonstration purposes only. Sentiment analysis of news
            headlines is <strong>not</strong> financial advice and does not reliably predict
            market movements. Do not make investment decisions based on this tool.
          </p>
        </div>
      )}

      <footer>
        Built with Next.js · News via Google News RSS · Sentiment via AFINN
      </footer>
    </main>
  );
}
