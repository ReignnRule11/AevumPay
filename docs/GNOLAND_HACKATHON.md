# Gnome Tavern Hackathon — AevumPay Invoice Registry

## Project component

The Gno.land component is a standalone, stateful invoice registry that complements AevumPay's QDay Aevum testnet settlement demo. It lets a merchant create an invoice record, retrieve it, and mark it settled or cancelled. Each record stores the merchant, external invoice identifier, amount in integer micro-USD units, memo, status and optional settlement reference.

The Gno realm is not an EVM bridge, does not custody tokens, and does not verify QDay Aevum transactions. The merchant alone can submit a settlement reference and change an open invoice to settled. The reference is an attestation supplied by the merchant, not cryptographic proof of a cross-chain payment. This limitation must be stated in the demo and submission.

## Live Onyx testnet deployment

**Deployment status:** Live Onyx testnet deployment verified.

- Network: Onyx testnet
- Chain ID: `onyx-1`
- RPC: https://rpc.onyx.testnets.gno.land:443
- Public realm: https://onyx.testnets.gno.land/r/g13djc7yc4rwqf2lc9dqjsln3zml9jjmlt8j37u4/aevumpay
- Package path: `gno.land/r/g13djc7yc4rwqf2lc9dqjsln3zml9jjmlt8j37u4/aevumpay`
- Deployer / merchant address: `g13djc7yc4rwqf2lc9dqjsln3zml9jjmlt8j37u4`
- Deployment block height: `1676370`
- Deployment transaction hash (Base64): `FujygL7BRzhbaauEw5ra+No5Xwjc2KlTZ51shU39+Y4=`
- On-chain package metadata query returned status `live`.
- Public realm rendering was queried successfully and displayed the AevumPay Invoice Registry page.

The package was deployed with a maximum storage deposit of `50000000ugnot`. This is a testnet deployment; it is not a production payment service.

## Live invoice lifecycle evidence

The following test invoice was created and then settled through transactions on Onyx. Both state transitions were independently checked using read-only `vm/qeval` queries.

| Operation | Result | Block height | Transaction hash (Base64) |
|---|---|---:|---|
| Create invoice | Succeeded; 1,049 bytes stored | `1676542` | `YvY7IE1J25drcPkkA9TWMd+5FdeokyAh/k9iTtasO/Q=` |
| Settle invoice | Succeeded; 51 bytes stored | `1676648` | `+uPfhU9+PsElHczi6MzkW1f081imU2hSYDzhENalC98=` |

Verified invoice fields after settlement:

- Invoice ID: `g13djc7yc4rwqf2lc9dqjsln3zml9jjmlt8j37u4/INV-TEST-001`
- External invoice ID: `INV-TEST-001`
- Merchant: `g13djc7yc4rwqf2lc9dqjsln3zml9jjmlt8j37u4`
- Amount: `1000000` micro-USD (USD 1.00)
- Memo: `AevumPay Onyx test invoice`
- Final status: `SETTLED`
- Settlement reference: `QDAY-TEST-SETTLEMENT-001`
- `GetInvoice(...)` returned the record and `true`; `InvoiceCount()` returned `1`.

**Critical evidence limitation:** `QDAY-TEST-SETTLEMENT-001` is a test reference supplied by the merchant. The successful Gno transaction proves that the realm persisted the merchant's settlement attestation. It does not prove that a QDay transaction occurred, that QDay funds were received, or that tokens were transferred. The Gno realm and the QDay EVM contract remain separate systems. Do not present this test as cross-chain settlement.

Cancellation is covered by the realm's local tests, but an on-chain cancellation transaction has not been demonstrated in this evidence set.

## Realm interface

The deployed package exposes these callable functions:

- `CreateInvoice(externalInvoiceID string, amountMicroUSD int64, memo string) string`
- `SettleInvoice(invoiceID string, settlementReference string) bool`
- `CancelInvoice(invoiceID string) bool`
- `GetInvoice(invoiceID string) (Invoice, bool)`
- `InvoiceCount() int`
- `Render(path string) string`

Gno automatically supplies the `cur realm` argument to realm calls. Read-only inspection can use `vm/qeval`; state changes must be submitted as transactions.

## Reproduce read-only verification

With `gnokey` installed and the Onyx RPC reachable:

```sh
PKG='gno.land/r/g13djc7yc4rwqf2lc9dqjsln3zml9jjmlt8j37u4/aevumpay'
RPC='https://rpc.onyx.testnets.gno.land:443'
ID='g13djc7yc4rwqf2lc9dqjsln3zml9jjmlt8j37u4/INV-TEST-001'

gnokey query vm/qpkgmeta_json -data "$PKG" -remote "$RPC"
gnokey query vm/qrender -data "$PKG:" -remote "$RPC"
gnokey query vm/qeval -data "$PKG.GetInvoice(\"$ID\")" -remote "$RPC"
gnokey query vm/qeval -data "$PKG.InvoiceCount()" -remote "$RPC"
```

The expected final invoice status is `SETTLED`, with settlement reference `QDAY-TEST-SETTLEMENT-001`.

## Local verification

Use the Gno toolchain pinned by the repository CI workflow, then run:

```sh
cd gno/aevumpay
gno fmt ./...
gno lint ./...
gno test ./...
```

The unit tests cover invoice lifecycle behavior, duplicate rejection and unauthorized settlement. The live Onyx test above separately demonstrates creation and settlement by the deployed merchant.

## Deployment configuration

The checked-in `gnomod.toml` is configured for the deployed address-based realm path. To deploy a separate copy, use a different Gno address and update the module path and package path accordingly. Do not overwrite the existing live realm accidentally.

Do not commit a mnemonic, private key or local keybase. Keep wallet credentials offline and enter passwords only in the local wallet CLI prompt.

## DoraHacks submission evidence

- Public repository containing the Gno source and test files.
- Gno CI workflow and local formatting, lint and unit-test results.
- Live Onyx realm URL and deployment transaction hash.
- Live invoice creation and settlement transaction hashes, block heights and read-only state verification.
- Working demo showing invoice creation, retrieval and settlement attestation; cancellation may be shown from local tests unless separately demonstrated on-chain.
- 3–5 minute demo video.
- Clear disclosure that settlement references are merchant-submitted attestations, not cross-chain verification.

The hackathon's advertised $40,000 pool is paid in GNOT and includes upfront awards plus builder-retention rewards; it should not be described as a guaranteed cash award.
