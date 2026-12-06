import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const CMC_QUOTES_URL = "https://pro-api.coinmarketcap.com/v3/cryptocurrency/quotes/latest";
const SYMBOLS = ["BTC", "ETH", "SOL"] as const;

type CmcQuote = {
  price?: number;
  percent_change_24h?: number;
  market_cap?: number;
  volume_24h?: number;
  last_updated?: string;
};

type CmcAsset = {
  name?: string;
  symbol?: string;
  quote?: Array<{ symbol?: string; price?: number; percent_change_24h?: number; market_cap?: number; volume_24h?: number; last_updated?: string }>;
};

export async function GET() {
  const apiKey = process.env.CMC_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "CoinMarketCap API is not configured. Add CMC_API_KEY to the server-side Vercel environment." },
      { status: 503 }
    );
  }

  const url = new URL(CMC_QUOTES_URL);
  url.searchParams.set("symbol", SYMBOLS.join(","));
  url.searchParams.set("convert", "USD");

  try {
    const response = await fetch(url, {
      headers: { "X-CMC_PRO_API_KEY": apiKey, Accept: "application/json" },
      next: { revalidate: 20 }
    });

    if (!response.ok) {
      const message = response.status === 401
        ? "CoinMarketCap rejected the API key. Check the server-side CMC_API_KEY setting."
        : response.status === 429
          ? "CoinMarketCap rate limit reached. Wait before refreshing."
          : `CoinMarketCap request failed with HTTP ${response.status}.`;
      return NextResponse.json({ error: message }, { status: response.status === 429 ? 429 : 502 });
    }

    const payload = await response.json() as { data?: CmcAsset[] };
    const quotes = (payload.data ?? []).flatMap((asset) => {
      const usd = asset.quote?.find((item) => item.symbol === "USD") ?? asset.quote?.[0];
      if (!asset.symbol || !usd || typeof usd.price !== "number") return [];
      return [{
        name: asset.name ?? asset.symbol,
        symbol: asset.symbol,
        priceUsd: usd.price,
        change24h: usd.percent_change_24h ?? null,
        marketCapUsd: usd.market_cap ?? null,
        volume24hUsd: usd.volume_24h ?? null,
        updatedAt: usd.last_updated ?? null
      }];
    });

    if (quotes.length === 0) {
      return NextResponse.json({ error: "CoinMarketCap returned no usable USD quotes." }, { status: 502 });
    }

    return NextResponse.json(
      { source: "CoinMarketCap", endpoint: "/v3/cryptocurrency/quotes/latest", quotes },
      { headers: { "Cache-Control": "private, max-age=15, stale-while-revalidate=5" } }
    );
  } catch {
    return NextResponse.json({ error: "Unable to reach CoinMarketCap. Try again shortly." }, { status: 502 });
  }
}
