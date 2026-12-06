# AevumPay Gno Invoice Registry

A stateful Gno.land realm for merchant-owned invoice records. It is a separate component of the AevumPay ecosystem and is being developed for the Gnome Tavern Hackathon.

## Features

- Create an invoice record with a unique merchant-scoped external ID.
- Retrieve invoice state.
- Mark an open invoice settled by submitting a settlement reference.
- Cancel an open invoice.
- Restrict settlement and cancellation to the invoice's creating merchant.

Amounts are stored as integer micro-USD units (6 decimal places). The realm does not handle floating-point currency arithmetic.

## Live Onyx testnet deployment

- Chain ID: `onyx-1`
- Public realm: https://onyx.testnets.gno.land/r/g13djc7yc4rwqf2lc9dqjsln3zml9jjmlt8j37u4/aevumpay
- Package path: `gno.land/r/g13djc7yc4rwqf2lc9dqjsln3zml9jjmlt8j37u4/aevumpay`
- Deployment height: `1676370`
- Deployment transaction (Base64): `FujygL7BRzhbaauEw5ra+No5Xwjc2KlTZ51shU39+Y4=`

The live test invoice `INV-TEST-001` was created at height `1676542` and settled at height `1676648`. Its final state was independently queried as `SETTLED`, with settlement reference `QDAY-TEST-SETTLEMENT-001`. The verified invoice amount was 1,000,000 micro-USD.

## Important trust boundary

This realm does not transfer tokens, bridge QDay Aevum, or independently verify an external-chain transaction. A settlement reference is a merchant-submitted attestation. It is not cryptographic proof that a QDay Aevum payment occurred. The Gno realm and the EVM settlement contract remain separate systems. The test settlement reference is not evidence of an actual QDay payment.

See [the Gnome Tavern deployment and evidence guide](../../docs/GNOLAND_HACKATHON.md) for transaction hashes, block heights, verification commands and submission guidance.

## Development

Use the Gno toolchain pinned in the repository CI workflow:

```sh
gno fmt ./...
gno lint ./...
gno test ./...
```

Do not commit a mnemonic, private key or local keybase.
