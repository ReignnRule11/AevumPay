# CoinMarketCap Hackathon Submission Pack — AevumPay

Prepared: 2026-12-07  
Track: **Markets and Trading Tools**  
Submission deadline: **2026-12-09 23:59 UTC**

## Project details

- Project: AevumPay — Market Intelligence
- Demo: https://aevumpay-puce.vercel.app/markets
- Main application: https://aevumpay-puce.vercel.app/
- Public source repository: https://github.com/ReignnRule11/AevumPay
- CMC documentation: https://coinmarketcap.com/api/documentation/pro-api-reference/cryptocurrency

## Submission description

AevumPay is an invoice-based tUSD8 settlement application for QDay Aevum Testnet. Its new CoinMarketCap Market Intelligence feature gives merchants and payers a live market reference before they settle an invoice.

The Markets page retrieves USD quotes for BTC, ETH and SOL through CoinMarketCap's authenticated Pro API. It presents each asset's current USD price, 24-hour price movement, market capitalization and 24-hour volume. A user-entered USD invoice reference amount is divided by each returned asset price to calculate indicative BTC, ETH and SOL equivalents.

This is a read-only decision-support feature. It does not trade, custody, bridge or convert crypto assets; it does not change an on-chain invoice amount or execute tUSD8 settlement. AevumPay's existing settlement flow remains separate.

The CMC integration is the new hackathon-specific work added to the existing AevumPay project.

## Problem and solution

Merchants and payers handling stablecoin-denominated invoices may want a quick view of how an invoice compares with current crypto-market prices. AevumPay places that reference information beside the invoice workflow without confusing market valuation with payment execution.

## CoinMarketCap API usage

- Provider endpoint: `GET https://pro-api.coinmarketcap.com/v3/cryptocurrency/quotes/latest`
- Query parameters: `id=1,1027,5426` (Bitcoin, Ethereum, Solana) and `convert=USD`
- Authentication: server-side `X-CMC_PRO_API_KEY` header
- Server environment variable: `CMC_API_KEY` (never expose or commit its value)
- Application endpoint: `GET /api/market-quotes`
- Displayed fields: USD price, 24-hour percent change, market capitalization, 24-hour volume and provider update timestamp
- Cache behavior documented in [CMC integration notes](CMC_HACKATHON.md): 20-second upstream window and 15-second browser-facing cache

The application uses the authenticated endpoint when `CMC_API_KEY` is configured. A keyless public endpoint exists as a clearly labelled preview fallback; it is not the mode used for the verified hackathon demo.

## Verification evidence already collected

### Production API

- The deployed application endpoint `GET https://aevumpay-puce.vercel.app/api/market-quotes` returned HTTP 200.
- The response identified its authentication mode as `authenticated-api-key`.
- The response returned BTC, ETH and SOL USD quote data, including price, 24-hour change, market capitalization, volume and provider timestamp.
- A fresh response was captured on 2026-12-07 at 07:37:14 UTC (HTTP response date); provider quote timestamp: 2026-12-07T07:30:02.000Z. The redacted response is committed at [docs/evidence/cmc-market-quotes-2026-12-07.json](evidence/cmc-market-quotes-2026-12-07.json).
- Exact server route source: [frontend/app/api/market-quotes/route.ts](https://github.com/ReignnRule11/AevumPay/blob/main/frontend/app/api/market-quotes/route.ts). The route sends `X-CMC_PRO_API_KEY` only from the server and returns a normalized response without forwarding request headers.
- The CMC key is configured as a sensitive, Production-only Vercel environment variable named `CMC_API_KEY`. Its value was not exposed.

### Mobile browser functional checks

On 2026-12-07, the deployed Markets page was opened and checked on an Android phone.

- The page displayed the authenticated CMC access status.
- BTC, ETH and SOL cards displayed market data and provider timestamps.
- Refresh advanced the page update time from 8:25:39 AM to 8:31:44 AM and the provider timestamp from 8:24:03 AM to 8:30:02 AM; the displayed market prices also changed.
- Changing the invoice reference value to USD 250 produced these displayed equivalents:
  - BTC: 0.0051926431
  - ETH: 0.16784847
  - SOL: 4.0352258
- The page displayed the read-only market-data and testnet disclosures.

The above is evidence of the deployed UI and API behavior. It is not a claim that an independent trade, conversion or tUSD8 settlement occurred.

### Build and repository evidence

- Public GitHub repository: https://github.com/ReignnRule11/AevumPay
- CMC integration PR: https://github.com/ReignnRule11/AevumPay/pull/5
- Follow-up market fallback PR: https://github.com/ReignnRule11/AevumPay/pull/7
- Latest documented Gno/on-chain evidence PR: https://github.com/ReignnRule11/AevumPay/pull/8
- CI run for Gno documentation/deployment evidence: https://github.com/ReignnRule11/AevumPay/actions/runs/47717144127
- Main CI run covering dependency audit, TypeScript typecheck and Next.js build: https://github.com/ReignnRule11/AevumPay/actions/runs/47701223886

The redacted raw production JSON response and direct API-route source permalink are now included above. The response contains market data only; no API key or request headers are included.

## What the API made possible

CoinMarketCap supplied a single authenticated quote request for three assets and the USD-denominated market fields needed to build a compact market snapshot and invoice-equivalent calculator. Provider timestamps make the freshness of each quote visible to the user.

## Integration constraints and feedback

The API key must remain server-side. This required a server-side application route and a protected deployment environment variable rather than calling the authenticated endpoint directly from browser code. Quote values are snapshots and can change between refreshes; the interface therefore shows provider timestamps and describes the calculator output as indicative only.

No rate-limit failure or missing-field blocker was recorded in the verification sessions. Do not invent additional API complaints; add any further reproducible issue only if encountered.

## 3-minute demo recording plan

1. **0:00–0:25 — Context:** Introduce AevumPay as a testnet invoice settlement app and identify Market Intelligence as the new CMC hackathon feature.
2. **0:25–1:10 — Live quotes:** Open the Markets page, point out authenticated API status, BTC/ETH/SOL, market metrics and provider timestamps.
3. **1:10–1:45 — Refresh:** Tap Refresh and show the update timestamp and quote values changing.
4. **1:45–2:20 — Calculator:** Enter USD 250 and show the three indicative asset equivalents recalculating.
5. **2:20–2:45 — Architecture and safety:** Explain the server-side CMC key and application API route. Emphasize that market intelligence does not trade or settle invoices.
6. **2:45–3:00 — Close:** Show the public repository and selected Markets and Trading Tools track.

Record the deployed site on the phone. Keep the CMC API key and all secret-bearing settings screens out of the recording.

## X post draft

AevumPay now brings live CoinMarketCap market intelligence to invoice workflows.

Track BTC, ETH and SOL USD prices, 24h movement, market cap and volume, then calculate indicative crypto equivalents for a USD invoice reference — powered by authenticated CMC API data.

Read-only market intelligence; tUSD8 settlement remains separate and testnet-only.

Demo: https://aevumpay-puce.vercel.app/markets  
Repo: https://github.com/ReignnRule11/AevumPay  
DoraHacks submission: [ADD FINAL DORAHACKS BUILD URL]

#BuildwithCMC

Post this only after the DoraHacks Build URL and demo recording are available. Paste the published X post URL into the DoraHacks submission.

## Final submission checklist

- [x] Select **Markets and Trading Tools**.
- [x] Public GitHub repository.
- [x] Working deployed demo.
- [x] Name the CMC provider endpoint and application endpoint.
- [x] Verify authenticated production API response (HTTP 200).
- [x] Verify live refresh and invoice calculator on Android.
- [x] Explain the feature's value and known integration constraints.
- [x] Capture and attach a redacted raw production JSON response.
- [x] Add a direct GitHub permalink to the exact server API route source.
- [ ] Record and upload the 3-minute demo.
- [ ] Create the DoraHacks Build and copy its public URL.
- [ ] Publish the X post with the DoraHacks Build URL, demo link and `#BuildwithCMC`.
- [ ] Paste the X post URL into the DoraHacks form and submit before the deadline.

## Integrity and safety notes

- Never publish `CMC_API_KEY` or any private key, seed phrase or wallet credential.
- Do not describe indicative equivalents as executable exchange quotes or guaranteed conversion amounts.
- Do not claim the CMC feature executes a trade or changes a tUSD8 invoice.
- AevumPay is a testnet demonstration; no real funds are involved.
- The Gno invoice registry is a separate component. Its merchant-submitted settlement reference is an attestation, not independent cryptographic proof of a QDay transaction.
