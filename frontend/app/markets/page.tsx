"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import styles from "./markets.module.css";

type Quote = {
  name: string;
  symbol: string;
  priceUsd: number;
  change24h: number | null;
  marketCapUsd: number | null;
  volume24hUsd: number | null;
  updatedAt: string | null;
};

type QuoteResponse = {
  source?: string;
  endpoint?: string;
  authentication?: "authenticated-api-key" | "keyless-public-api";
  quotes?: Quote[];
  error?: string;
};

const money = (value: number, digits = 2) => new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: digits,
  minimumFractionDigits: digits
}).format(value);

const compactMoney = (value: number | null) => value === null
  ? "—"
  : new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 2 }).format(value);

export default function MarketIntelligencePage() {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [amount, setAmount] = useState("100");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [updatedAt, setUpdatedAt] = useState("");
  const [authentication, setAuthentication] = useState<QuoteResponse["authentication"]>();

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/market-quotes", { cache: "no-store" });
      const payload = await response.json() as QuoteResponse;
      if (!response.ok) throw new Error(payload.error || "Market data request failed.");
      setQuotes(payload.quotes ?? []);
      setAuthentication(payload.authentication);
      setUpdatedAt(new Date().toLocaleTimeString());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Market data request failed.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  const invoiceValue = Number(amount);
  const validAmount = Number.isFinite(invoiceValue) && invoiceValue > 0;
  const equivalents = useMemo(() => quotes.map((quote) => ({
    ...quote,
    units: validAmount ? invoiceValue / quote.priceUsd : 0
  })), [quotes, invoiceValue, validAmount]);

  return (
    <main className={styles.shell}>
      <nav className={styles.nav}>
        <a className={styles.brand} href="/">AevumPay <span>/ Market intelligence</span></a>
        <a className={styles.back} href="/">← Invoice settlement</a>
      </nav>

      <header className={styles.hero}>
        <div className={styles.eyebrow}>COINMARKETCAP API INTEGRATION · MARKETS & TRADING TOOLS</div>
        <h1>Market-aware<br /><em>invoice intelligence.</em></h1>
        <p>Use live CoinMarketCap market quotes to understand the crypto-market equivalent of an invoice before settling it in tUSD8 on QDay Aevum.</p>
        <div className={styles.actions}>
          <button onClick={() => void refresh()} disabled={loading}>{loading ? "Refreshing…" : "Refresh market data ↻"}</button>
          <span>{updatedAt ? \`Updated at \${updatedAt}\` : "Waiting for market data"}</span>
        </div>
        {authentication === "keyless-public-api" && (
          <p role="status">Live CoinMarketCap public data is active. Add your event-issued CMC_API_KEY in Vercel to switch to authenticated hackathon access.</p>
        )}
        {authentication === "authenticated-api-key" && (
          <p role="status">Authenticated CoinMarketCap API access is active.</p>
        )}
      </header>

      {error && <div className={styles.error} role="alert">{error}</div>}

      <section className={styles.marketGrid} aria-label="Live market quotes">
        {quotes.length === 0 && !error && <div className={styles.empty}>Loading CoinMarketCap quotes…</div>}
        {quotes.map((quote) => (
          <article className={styles.card} key={quote.symbol}>
            <div className={styles.assetHead}>
              <span>{quote.symbol}</span>
              <small>{quote.name}</small>
            </div>
            <strong className={styles.price}>{money(quote.priceUsd, quote.priceUsd < 1 ? 6 : 2)}</strong>
            <span className={quote.change24h !== null && quote.change24h < 0 ? styles.negative : styles.positive}>
              {quote.change24h === null ? "24h change unavailable" : \`\${quote.change24h >= 0 ? "+" : ""}\${quote.change24h.toFixed(2)}% · 24h\`}
            </span>
            <div className={styles.metrics}>
              <div><small>MARKET CAP</small><b>{compactMoney(quote.marketCapUsd)}</b></div>
              <div><small>24H VOLUME</small><b>{compactMoney(quote.volume24hUsd)}</b></div>
            </div>
            <small className={styles.quoteTimestamp}>
              Provider timestamp: {quote.updatedAt ? new Date(quote.updatedAt).toLocaleString() : "not supplied"}
            </small>
          </article>
        ))}
      </section>

      <section className={styles.calculator}>
        <div>
          <div className={styles.eyebrow}>INVOICE REFERENCE CALCULATOR</div>
          <h2>What does this invoice represent in the market?</h2>
          <p>Enter an invoice value in USD terms. The calculator uses the latest returned CMC USD price to show indicative BTC, ETH and SOL equivalents.</p>
          <label htmlFor="invoice-value">Invoice reference value (USD)</label>
          <div className={styles.inputWrap}><span>$</span><input id="invoice-value" value={amount} onChange={(event) => setAmount(event.target.value)} inputMode="decimal" /></div>
          {!validAmount && <small className={styles.validation}>Enter a positive amount.</small>}
        </div>
        <div className={styles.equivalents}>
          {equivalents.map((quote) => (
            <div className={styles.equivalent} key={quote.symbol}>
              <span>{quote.symbol}</span>
              <strong>{validAmount ? quote.units.toLocaleString("en-US", { maximumSignificantDigits: 8 }) : "—"}</strong>
            </div>
          ))}
          {quotes.length === 0 && <div className={styles.empty}>Equivalent values appear when market data loads.</div>}
        </div>
      </section>

      <section className={styles.disclosure}>
        <strong>Data and settlement disclosure</strong>
        <p>Market data is retrieved server-side from CoinMarketCap. This page provides indicative reference values only; it does not execute trades, convert assets, change the on-chain invoice amount, or affect the tUSD8 settlement contract. Prices can move between refreshes. Verify all amounts independently before signing a transaction.</p>
        <small>API endpoint: GET /v3/cryptocurrency/quotes/latest · Symbols: BTC, ETH, SOL · Convert: USD · App API: GET /api/market-quotes</small>
      </section>

      <footer className={styles.footer}>
        <a href="https://coinmarketcap.com/api/documentation/pro-api-reference/cryptocurrency">CoinMarketCap API documentation ↗</a>
        <span>AevumPay · Testnet only · No real funds</span>
      </footer>
    </main>
  );
}
