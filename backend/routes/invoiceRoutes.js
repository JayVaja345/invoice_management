const express = require("express");
const router = express.Router();
const invoiceController = require("../controllers/invoiceController");

// Get all invoices (for dashboard)
router.get("/invoices", invoiceController.getAllInvoices);
router.get("/invoices/:id", invoiceController.getInvoiceDetails);
router.post("/invoices/:id/payments", invoiceController.addPayment);
router.post("/invoices/archive", invoiceController.archiveInvoice);
router.post("/invoices/restore", invoiceController.restoreInvoice);

module.exports = router;
