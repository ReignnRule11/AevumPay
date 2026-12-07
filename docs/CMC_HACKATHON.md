# CoinMarketCap API Hackathon — AevumPay Market Intelligence

## New hackathon-specific integration

AevumPay Market Intelligence is a new, clearly separated feature built on the existing AevumPay invoice-settlement product. It retrieves current USD-denominated cryptocurrency market quotes from CoinMarketCap and presents market capitalization, 24-hour volume, 24-hour price movement, and indicative BTC/ETH/SOL equivalents for a user-entered USD invoice reference value.

The feature does not modify the AevumPay Solidity contract, does not change the amount of an on-chain invoice, and does not trade, custody, bridge, or convert crypto assets.

## Track

Markets and Trading Tools.

## API integration

- Provider: CoinMarketCap API
- Authenticated endpoint: \`GET https://pro-api.coinmarketcap.com/v3/cryptocurrency/quotes/latest\`
- Keyless preview endpoint: \`GET https://pro-api.coinmarketcap.com/public-api/v3/cryptocurrency/quotes/latest\`
- Query parameters: \`id=1,1027,5426 (Bitcoin, Ethereum, Solana)\`, \`convert=USD\`
- Authentication for the hackathon submission: server-side \`X-CMC_PRO_API_KEY\` header
- Application endpoint: \`GET /api/market-quotes\`
- Refresh/cache window: 20 seconds upstream, 15 seconds browser-facing cache

The server uses the authenticated endpoint whenever \`CMC_API_KEY\` is present. Until the key is configured, it uses CoinMarketCap's documented keyless public endpoint so the deployed demo can still display genuine provider data. The UI labels this mode clearly. Keyless mode is a preview fallback; it does not replace the hackathon requirement to use the participant's own event-issued API key.

The API key is read only from the server-side \`CMC_API_KEY\` environment variable. It must never be prefixed with \`NEXT_PUBLIC_\`, committed to Git, included in a browser bundle, or pasted into public issue/PR comments.

## Local setup and hackathon registration

1. Create or use your own CoinMarketCap API account and key.
2. Register for Round 2 on DoraHacks using the same email address as the CoinMarketCap account to receive the event Startup-tier access.
3. Set \`CMC_API_KEY\` in the deployment provider's server-side environment.
4. Redeploy the application.
5. Open \`/markets\`, refresh the quotes, and confirm the UI reports authenticated API access.

## Evidence required before submission

- A successful public deployment with the participant's \`CMC_API_KEY\` configured.
- A live \`/markets\` screen recording showing BTC, ETH and SOL data returned by the authenticated CMC API.
- Visible provider timestamps for the returned quotes.
- The server route source and a redacted successful JSON response (no API key or request headers).
- CI typecheck and production build success.
- A short note describing what the API enabled and any constraints encountered.
- Public GitHub repository, working demo/deployed link or screen recording, selected track, and an X post linking the DoraHacks submission and demo with \`#BuildwithCMC\`.

## Known limitations

- This integration is read-only market intelligence, not a trading or execution feature.
- Quote values are snapshots and can change between refreshes.
- A successful HTTP response does not prove market-data correctness beyond the provider's response; show provider timestamps in the demo.
- Keyless mode is a temporary public-data fallback. The hackathon submission must use the participant's own event-issued API key.
- This integration must be identified as the new hackathon work in the DoraHacks submission.

## Verified production API response evidence

A redacted response captured from the deployed application on 2026-12-07 is committed at [docs/evidence/cmc-market-quotes-2026-12-07.json](evidence/cmc-market-quotes-2026-12-07.json). The HTTP response was 200 OK and identified `authenticated-api-key` mode. The exact server implementation is [frontend/app/api/market-quotes/route.ts](../frontend/app/api/market-quotes/route.ts). No API key or secret request headers are included in the evidence file.
