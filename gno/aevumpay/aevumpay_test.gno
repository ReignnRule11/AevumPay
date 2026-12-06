package aevumpay

import (
	"testing"

	"gno.land/p/nt/testutils/v0"
)

var (
	merchant = testutils.TestAddress("aevumpay-merchant")
	other    = testutils.TestAddress("aevumpay-other")
)

func TestInvoiceLifecycle(cur realm, t *testing.T) {
	testing.SetRealm(testing.NewUserRealm(merchant))

	id := CreateInvoice(cross(cur), "INV-1001", 125000000, "December software invoice")
	if id != merchant.String()+"/INV-1001" {
		t.Fatalf("unexpected invoice ID: %s", id)
	}

	invoice, exists := GetInvoice(id)
	if !exists {
		t.Fatal("created invoice was not found")
	}
	if invoice.Merchant != merchant {
		t.Fatal("invoice merchant does not match creator")
	}
	if invoice.AmountMicroUSD != 125000000 {
		t.Fatalf("unexpected amount: %d", invoice.AmountMicroUSD)
	}
	if invoice.Status != StatusOpen {
		t.Fatalf("expected OPEN, got %s", invoice.Status)
	}

	SettleInvoice(cross(cur), id, "qday-aevum-testnet:0xexample")
	invoice, exists = GetInvoice(id)
	if !exists || invoice.Status != StatusSettled {
		t.Fatal("invoice did not transition to SETTLED")
	}
	if invoice.SettlementReference != "qday-aevum-testnet:0xexample" {
		t.Fatal("settlement reference was not stored")
	}
	if InvoiceCount() != 1 {
		t.Fatalf("expected one invoice, got %d", InvoiceCount())
	}
}

func TestCancelInvoice(cur realm, t *testing.T) {
	testing.SetRealm(testing.NewUserRealm(merchant))
	id := CreateInvoice(cross(cur), "INV-CANCEL-1", 5000000, "Cancellation test")
	CancelInvoice(cross(cur), id)

	invoice, exists := GetInvoice(id)
	if !exists || invoice.Status != StatusCancelled {
		t.Fatal("invoice did not transition to CANCELLED")
	}
}

func TestDuplicateInvoiceRejected(cur realm, t *testing.T) {
	testing.SetRealm(testing.NewUserRealm(merchant))
	CreateInvoice(cross(cur), "INV-DUPLICATE-1", 1000000, "First")
	defer func() {
		if recover() == nil {
			t.Fatal("expected duplicate invoice creation to panic")
		}
	}()
	CreateInvoice(cross(cur), "INV-DUPLICATE-1", 1000000, "Duplicate")
}

func TestOtherMerchantCannotSettleInvoice(cur realm, t *testing.T) {
	testing.SetRealm(testing.NewUserRealm(merchant))
	id := CreateInvoice(cross(cur), "INV-OWNER-1", 1000000, "Ownership test")

	testing.SetRealm(testing.NewUserRealm(other))
	defer func() {
		if recover() == nil {
			t.Fatal("expected non-merchant settlement to panic")
		}
	}()
	SettleInvoice(cross(cur), id, "untrusted-reference")
}
