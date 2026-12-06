package aevumpay

import "strconv"

const (
	StatusOpen      = "OPEN"
	StatusSettled   = "SETTLED"
	StatusCancelled = "CANCELLED"
)

type Invoice struct {
	ID                  string
	Merchant            address
	ExternalInvoiceID   string
	AmountMicroUSD      int64
	Memo                string
	Status              string
	SettlementReference string
}

var invoices = map[string]Invoice{}

func CreateInvoice(cur realm, externalInvoiceID string, amountMicroUSD int64, memo string) string {
	if !cur.IsCurrent() {
		panic("aevumpay: invalid realm context")
	}
	merchant := cur.Previous().Address()
	if externalInvoiceID == "" {
		panic("aevumpay: external invoice ID is required")
	}
	if amountMicroUSD <= 0 {
		panic("aevumpay: amount must be positive")
	}

	id := merchant.String() + "/" + externalInvoiceID
	if _, exists := invoices[id]; exists {
		panic("aevumpay: invoice already exists")
	}

	invoices[id] = Invoice{
		ID:                id,
		Merchant:          merchant,
		ExternalInvoiceID: externalInvoiceID,
		AmountMicroUSD:    amountMicroUSD,
		Memo:              memo,
		Status:            StatusOpen,
	}
	return id
}

func SettleInvoice(cur realm, invoiceID string, settlementReference string) {
	if !cur.IsCurrent() {
		panic("aevumpay: invalid realm context")
	}
	caller := cur.Previous().Address()
	invoice, exists := invoices[invoiceID]
	if !exists {
		panic("aevumpay: invoice not found")
	}
	if invoice.Merchant != caller {
		panic("aevumpay: only the merchant can mark this invoice settled")
	}
	if invoice.Status != StatusOpen {
		panic("aevumpay: invoice is not open")
	}
	if settlementReference == "" {
		panic("aevumpay: settlement reference is required")
	}

	invoice.Status = StatusSettled
	invoice.SettlementReference = settlementReference
	invoices[invoiceID] = invoice
}

func CancelInvoice(cur realm, invoiceID string) {
	if !cur.IsCurrent() {
		panic("aevumpay: invalid realm context")
	}
	caller := cur.Previous().Address()
	invoice, exists := invoices[invoiceID]
	if !exists {
		panic("aevumpay: invoice not found")
	}
	if invoice.Merchant != caller {
		panic("aevumpay: only the merchant can cancel this invoice")
	}
	if invoice.Status != StatusOpen {
		panic("aevumpay: invoice is not open")
	}

	invoice.Status = StatusCancelled
	invoices[invoiceID] = invoice
}

func GetInvoice(invoiceID string) (Invoice, bool) {
	invoice, exists := invoices[invoiceID]
	return invoice, exists
}

func InvoiceCount() int {
	return len(invoices)
}

func Render(path string) string {
	return "# AevumPay Invoice Registry\n\n" +
		"On-chain invoice references: **" + strconv.Itoa(len(invoices)) + "**\n\n" +
		"Create an invoice with CreateInvoice, then retrieve it with GetInvoice. " +
		"Only the creating merchant can mark an open invoice settled or cancel it.\n\n" +
		"Settlement references are merchant-submitted attestations; this realm does not independently verify transactions on QDay Aevum or transfer tokens."
}
