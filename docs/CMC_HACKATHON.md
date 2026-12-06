# CoinMarketCap API Hackathon — AevumPay Market Intelligence

## New hackathon-specific integration

AevumPay Market Intelligence is a new, clearly separated feature built on the existing AevumPay invoice-settlement product. It retrieves current USD-denominated cryptocurrency market quotes from CoinMarketCap and presents market capitalization, 24-hour volume, 24-hour price movement, and indicative BTC/ETH/SOL equivalents for a user-entered USD invoice reference value.

The feature does not modify the AevumPay Solidity contract, does not change the amount of an on-chain invoice, and does not trade, custody, bridge, or convert crypto assets.

## Track

Markets and Trading Tools.

## API integration

- Provider: CoinMarketCap Pro API
- Endpoint: `GET https://pro-api.coinmarketcap.com/v3/cryptocurrency/quotes/latest`
- Query parameters: `symbol=BTC,ETH,SOL`, `convert=USD`
- Authentication: server-side `X-CMC_PRO_API_KEY` header
- Application endpoint: `GET /api/market-quotes`
- Refresh/cache window: 20 seconds upstream, 15 seconds browser-facing cache

The API key is read only from the server-side `CMC_API_KEY` environment variable. It must never be prefixed with `NEXT_PUBLIC_`, committed to Git, included in a browser bundle, or pasted into public issue/PR comments.

## Local setup

1. Create or use your own CoinMarketCap API account and key.
2. Register for the Round 2 hackathon on DoraHacks using the same email address as the CoinMarketCap account to receive the event Startup-tier access.
3. Set `CMC_API_KEY` in the deployment provider's server-side environment.
4. Restart/redeploy the application.
5. Open `/markets` and refresh the quotes.

## Evidence required before submission

- A successful deployment with `CMC_API_KEY` configured.
- A live `/markets` screen recording showing BTC, ETH and SOL data returned by the app.
- The server route source and a redacted successful JSON response (no API key or request headers).
- CI typecheck and production build success.
- A short note describing what the API enabled and any constraints encountered.
- Public GitHub repository, working demo/deployed link or screen recording, selected track, and an X post linking the DoraHacks submission and demo with `#BuildwithCMC`.

## Known limitations

- This integration is read-only market intelligence, not a trading or execution feature.
- Quote values are snapshots and can change between refreshes.
- A successful HTTP response does not prove market-data correctness beyond the provider's response; the demo must show the provider timestamp.
- If the API key is absent or rejected, the UI displays an actionable error rather than fabricating data.
- This integration must be identified as the new hackathon work in the DoraHacks submission.

## API response evidence

Add a redacted example response captured from the deployed application after the key is configured. Do not add an invented or sample response as live evidence.
