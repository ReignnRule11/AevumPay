# Gnome Tavern Hackathon — AevumPay Invoice Registry

## Project component

The Gno.land component is a standalone, stateful invoice registry that complements AevumPay's existing QDay Aevum testnet settlement demo. It lets a merchant create an invoice record, retrieve it, and mark it settled or cancelled. Each record stores the merchant, external invoice identifier, amount in 6-decimal micro-USD units, memo, status and optional settlement reference.

The Gno realm is not an EVM bridge, does not custody tokens, and does not verify QDay Aevum transactions. The merchant alone can submit a settlement reference and change an open invoice to settled. The reference is an attestation supplied by the merchant, not cryptographic proof of a cross-chain payment. This limitation must be stated in the demo.

## Gno.land deployment target

Use the current Onyx testnet:

- Chain ID: onyx-1
- RPC: https://rpc.onyx.testnets.gno.land:443
- Faucet: https://faucet.gno.land
- Realm path after configuring the deployer's address: gno.land/r/<G1_ADDRESS>/aevumpay

The checked-in gnomod.toml uses a local development namespace. Before deployment, change the module path to the address-based namespace belonging to the deployment key. The package name must remain aevumpay.

## Local verification

Install the Gno toolchain (the CI workflow pins v1.8.1), then run:

\`\`\`sh
cd gno/aevumpay
gno fmt ./...
gno lint ./...
gno test ./...
\`\`\`

## Testnet deployment outline

1. Install Gno v1.8.1 and verify gno version and gnokey version.
2. Create a dedicated testnet key with gnokey add aevumpay; securely store the mnemonic offline.
3. Obtain testnet ugnot from the official faucet for the current Onyx testnet.
4. Copy the derived g1... address and update gnomod.toml to gno.land/r/<G1_ADDRESS>/aevumpay.
5. Run formatting, lint and unit tests again.
6. Deploy from this directory:

\`\`\`sh
gnokey maketx addpkg \\
  -pkgpath "gno.land/r/<G1_ADDRESS>/aevumpay" \\
  -pkgdir . \\
  -gas-fee 5000ugnot -gas-wanted 5000000 \\
  -chainid onyx-1 \\
  -remote https://rpc.onyx.testnets.gno.land:443 \\
  aevumpay
\`\`\`

7. Save the deployment transaction hash and public realm URL.
8. Call CreateInvoice, GetInvoice, SettleInvoice and CancelInvoice using a wallet or gnokey to demonstrate the real deployed state transitions.

Do not commit a mnemonic, private key or local keybase.

## DoraHacks submission evidence

- Public repository containing the Gno source and test files.
- Passing Gno CI run.
- Live Onyx testnet realm URL and deployment transaction.
- Working demo showing invoice creation, retrieval, settlement attestation and cancellation.
- 3–5 minute demo video.
- Short project description and clear disclosure that settlement references are merchant-submitted attestations, not cross-chain verification.

The hackathon's advertised $40,000 pool is paid in GNOT and includes upfront awards plus builder-retention rewards; it should not be described as a guaranteed cash award.
