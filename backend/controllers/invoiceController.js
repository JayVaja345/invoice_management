const Invoice = require("../models/Invoice");
const InvoiceLine = require("../models/InvoiceLine");
const Payment = require("../models/Payment");

// Define tax rate constant
const TAX_RATE = 18; // 18% GST

// Get all invoices (for dashboard)
exports.getAllInvoices = async (req, res) => {
  try {
    const invoices = await Invoice.find({}) // Get ALL invoices (both active and archived)
      .select(
        "invoiceNumber customerName issueDate total amountPaid status isArchived",
      ) // Include isArchived field
      .sort({ createdAt: -1 }); // Most recent first

    console.log(`Found ${invoices.length} invoices`); // Debug log
    res.json(invoices);
  } catch (error) {
    console.error("Error fetching invoices:", error);
    res.status(500).json({ message: error.message });
  }
};

// Get Invoice Details
exports.getInvoiceDetails = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);

    if (!invoice) {
      return res.status(404).json({ message: "Invoice not found" });
    }

    const lineItems = await InvoiceLine.find({ invoiceId: invoice._id });
    const payments = await Payment.find({ invoiceId: invoice._id });

    // subtotal
    const subtotal = lineItems.reduce((sum, item) => sum + item.lineTotal, 0);

    // tax calculation
    const taxAmount = (subtotal * TAX_RATE) / 100;
    const totalWithTax = subtotal + taxAmount;

    const amountPaid = payments.reduce(
      (sum, payment) => sum + payment.amount,
      0,
    );

    const balanceDue = totalWithTax - amountPaid;

    // update invoice
    invoice.total = subtotal;
    invoice.amountPaid = amountPaid;
    invoice.balanceDue = balanceDue;

    if (balanceDue <= 0) {
      invoice.status = "PAID";
    } else {
      invoice.status = "PENDING";
    }

    await invoice.save();

    res.json({
      invoice,
      lineItems,
      payments,
      subtotal: subtotal,
      taxRate: TAX_RATE,
      taxAmount,
      totalWithTax,
      amountPaid,
      balanceDue,
    });
  } catch (error) {
    console.error("Error fetching invoice details:", error);
    res.status(500).json({ message: error.message });
  }
};

// Add Payment
exports.addPayment = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);

    if (!invoice) {
      return res.status(404).json({ message: "Invoice not found" });
    }

    if (invoice.isArchived) {
      return res
        .status(400)
        .json({ message: "Cannot add payment to archived invoice" });
    }

    const { amount } = req.body;

    if (amount <= 0) {
      return res.status(400).json({ message: "Amount must be greater than 0" });
    }

    const lineItems = await InvoiceLine.find({ invoiceId: invoice._id });
    const existingPayments = await Payment.find({ invoiceId: invoice._id });

    const subtotal = lineItems.reduce((sum, item) => sum + item.lineTotal, 0);

    const taxAmount = (subtotal * TAX_RATE) / 100;
    const totalWithTax = subtotal + taxAmount;

    const amountPaid = existingPayments.reduce(
      (sum, payment) => sum + payment.amount,
      0,
    );

    const balanceDue = totalWithTax - amountPaid;

    if (amount > balanceDue) {
      return res
        .status(400)
        .json({ message: "Payment amount exceeds balance due" });
    }

    // create payment
    const payment = new Payment({
      invoiceId: invoice._id,
      amount,
      paymentDate: new Date(),
    });

    await payment.save();

    // recalc totals
    const newAmountPaid = amountPaid + amount;
    const newBalanceDue = totalWithTax - newAmountPaid;

    invoice.amountPaid = newAmountPaid;
    invoice.balanceDue = newBalanceDue;

    if (newBalanceDue <= 0) {
      invoice.status = "PAID";
    } else {
      invoice.status = "PENDING";
    }

    await invoice.save();

    res.status(201).json({
      payment,
      subtotal,
      taxRate: TAX_RATE,
      taxAmount,
      totalWithTax,
      amountPaid: newAmountPaid,
      balanceDue: newBalanceDue,
    });
  } catch (error) {
    console.error("Error adding payment:", error);
    res.status(500).json({ message: error.message });
  }
};

// Archive Invoice
exports.archiveInvoice = async (req, res) => {
  try {
    const { id } = req.body;
    const invoice = await Invoice.findById(id);

    if (!invoice) {
      return res.status(404).json({ message: "Invoice not found" });
    }

    invoice.isArchived = true;
    invoice.status = "ARCHIVED";
    await invoice.save();

    res.json({ message: "Invoice archived successfully", invoice });
  } catch (error) {
    console.error("Error archiving invoice:", error);
    res.status(500).json({ message: error.message });
  }
};

// Restore Invoice
exports.restoreInvoice = async (req, res) => {
  try {
    const { id } = req.body;
    const invoice = await Invoice.findById(id);

    if (!invoice) {
      return res.status(404).json({ message: "Invoice not found" });
    }

    invoice.isArchived = false;
    // Restore to previous status or PENDING
    invoice.status = invoice.balanceDue === 0 ? "PAID" : "PENDING";
    await invoice.save();

    res.json({ message: "Invoice restored successfully", invoice });
  } catch (error) {
    console.error("Error restoring invoice:", error);
    res.status(500).json({ message: error.message });
  }
};
