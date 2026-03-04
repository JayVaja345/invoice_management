const mongoose = require("mongoose");
const Invoice = require("./models/Invoice");
const InvoiceLine = require("./models/InvoiceLine");
const Payment = require("./models/Payment");
require("dotenv").config();

const seedVariousInvoices = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ Connected to MongoDB");

    // Clear existing data
    console.log("Clearing existing data...");
    await Invoice.deleteMany({});
    await InvoiceLine.deleteMany({});
    await Payment.deleteMany({});
    console.log("✅ Existing data cleared");

    // 1. FULLY PAID INVOICE
    const invoice1 = await Invoice.create({
      invoiceNumber: "INV-2024-001",
      customerName: "Acme Corporation",
      issueDate: new Date("2024-01-15"),
      dueDate: new Date("2024-02-15"),
      status: "PAID",
      isArchived: false,
      total: 3350,
      amountPaid: 3350,
      balanceDue: 0,
    });

    await InvoiceLine.create([
      {
        invoiceId: invoice1._id,
        description: "Web Development Services",
        quantity: 40,
        unitPrice: 75,
        lineTotal: 3000,
      },
      {
        invoiceId: invoice1._id,
        description: "Hosting Setup",
        quantity: 1,
        unitPrice: 200,
        lineTotal: 200,
      },
      {
        invoiceId: invoice1._id,
        description: "SSL Certificate",
        quantity: 1,
        unitPrice: 150,
        lineTotal: 150,
      },
    ]);

    await Payment.create([
      {
        invoiceId: invoice1._id,
        amount: 2000,
        paymentDate: new Date("2024-01-20"),
      },
      {
        invoiceId: invoice1._id,
        amount: 1350,
        paymentDate: new Date("2024-02-01"),
      },
    ]);

    // 2. PENDING (NO PAYMENT)
    const invoice2 = await Invoice.create({
      invoiceNumber: "INV-2024-002",
      customerName: "TechStart Inc",
      issueDate: new Date("2024-02-01"),
      dueDate: new Date("2024-03-01"),
      status: "PENDING",
      isArchived: false,
      total: 5200,
      amountPaid: 0,
      balanceDue: 5200,
    });

    await InvoiceLine.create([
      {
        invoiceId: invoice2._id,
        description: "UI/UX Design",
        quantity: 20,
        unitPrice: 85,
        lineTotal: 1700,
      },
      {
        invoiceId: invoice2._id,
        description: "Frontend Development",
        quantity: 35,
        unitPrice: 100,
        lineTotal: 3500,
      },
    ]);

    // 3. HALF PAYMENT DONE (50% paid)
    const invoice3 = await Invoice.create({
      invoiceNumber: "INV-2024-003",
      customerName: "Global Solutions",
      issueDate: new Date("2024-01-10"),
      dueDate: new Date("2024-02-10"),
      status: "PENDING",
      isArchived: false,
      total: 4200,
      amountPaid: 2100,
      balanceDue: 2100,
    });

    await InvoiceLine.create([
      {
        invoiceId: invoice3._id,
        description: "Consulting Services",
        quantity: 30,
        unitPrice: 120,
        lineTotal: 3600,
      },
      {
        invoiceId: invoice3._id,
        description: "Software License",
        quantity: 1,
        unitPrice: 600,
        lineTotal: 600,
      },
    ]);

    await Payment.create({
      invoiceId: invoice3._id,
      amount: 2100,
      paymentDate: new Date("2024-01-25"),
    });

    // 4. OVERDUE INVOICE
    const invoice4 = await Invoice.create({
      invoiceNumber: "INV-2023-004",
      customerName: "Innovation Labs",
      issueDate: new Date("2023-12-01"),
      dueDate: new Date("2023-12-31"),
      status: "OVERDUE",
      isArchived: false,
      total: 6800,
      amountPaid: 0,
      balanceDue: 6800,
    });

    await InvoiceLine.create([
      {
        invoiceId: invoice4._id,
        description: "Research & Development",
        quantity: 40,
        unitPrice: 150,
        lineTotal: 6000,
      },
      {
        invoiceId: invoice4._id,
        description: "Equipment Rental",
        quantity: 1,
        unitPrice: 800,
        lineTotal: 800,
      },
    ]);

    // 5. DRAFT INVOICE
    const invoice5 = await Invoice.create({
      invoiceNumber: "INV-2024-005",
      customerName: "Bright Future LLC",
      issueDate: new Date("2024-01-20"),
      dueDate: new Date("2024-02-20"),
      status: "DRAFT",
      isArchived: false,
      total: 1250,
      amountPaid: 0,
      balanceDue: 1250,
    });

    await InvoiceLine.create([
      {
        invoiceId: invoice5._id,
        description: "Social Media Marketing",
        quantity: 10,
        unitPrice: 125,
        lineTotal: 1250,
      },
    ]);

    // 6. PARTIAL PAYMENT (30% paid)
    const invoice6 = await Invoice.create({
      invoiceNumber: "INV-2024-006",
      customerName: "Horizon Tech Partners",
      issueDate: new Date("2024-02-05"),
      dueDate: new Date("2024-03-05"),
      status: "PENDING",
      isArchived: false,
      total: 8750,
      amountPaid: 2500,
      balanceDue: 6250,
    });

    await InvoiceLine.create([
      {
        invoiceId: invoice6._id,
        description: "Cloud Infrastructure Setup",
        quantity: 1,
        unitPrice: 5000,
        lineTotal: 5000,
      },
      {
        invoiceId: invoice6._id,
        description: "Annual Maintenance",
        quantity: 1,
        unitPrice: 2500,
        lineTotal: 2500,
      },
      {
        invoiceId: invoice6._id,
        description: "Training Sessions",
        quantity: 5,
        unitPrice: 250,
        lineTotal: 1250,
      },
    ]);

    await Payment.create({
      invoiceId: invoice6._id,
      amount: 2500,
      paymentDate: new Date("2024-02-15"),
    });

    // 7. ARCHIVED INVOICE (was paid)
    const invoice7 = await Invoice.create({
      invoiceNumber: "INV-2023-007",
      customerName: "Legacy Systems Inc",
      issueDate: new Date("2023-11-01"),
      dueDate: new Date("2023-12-01"),
      status: "ARCHIVED",
      isArchived: true,
      total: 3500,
      amountPaid: 3500,
      balanceDue: 0,
    });

    await InvoiceLine.create([
      {
        invoiceId: invoice7._id,
        description: "Legacy System Migration",
        quantity: 20,
        unitPrice: 175,
        lineTotal: 3500,
      },
    ]);

    await Payment.create({
      invoiceId: invoice7._id,
      amount: 3500,
      paymentDate: new Date("2023-11-15"),
    });

    // 8. ALMOST PAID (90% paid)
    const invoice8 = await Invoice.create({
      invoiceNumber: "INV-2024-008",
      customerName: "Digital Wave Media",
      issueDate: new Date("2024-01-25"),
      dueDate: new Date("2024-02-25"),
      status: "PENDING",
      isArchived: false,
      total: 6300,
      amountPaid: 5700,
      balanceDue: 600,
    });

    await InvoiceLine.create([
      {
        invoiceId: invoice8._id,
        description: "Digital Marketing Campaign",
        quantity: 3,
        unitPrice: 1500,
        lineTotal: 4500,
      },
      {
        invoiceId: invoice8._id,
        description: "Content Creation",
        quantity: 10,
        unitPrice: 150,
        lineTotal: 1500,
      },
      {
        invoiceId: invoice8._id,
        description: "Analytics Setup",
        quantity: 1,
        unitPrice: 300,
        lineTotal: 300,
      },
    ]);

    await Payment.create([
      {
        invoiceId: invoice8._id,
        amount: 3000,
        paymentDate: new Date("2024-02-01"),
      },
      {
        invoiceId: invoice8._id,
        amount: 2700,
        paymentDate: new Date("2024-02-10"),
      },
    ]);

    // 9. SMALL INVOICE - PENDING
    const invoice9 = await Invoice.create({
      invoiceNumber: "INV-2024-009",
      customerName: "Startup Hub",
      issueDate: new Date("2024-02-10"),
      dueDate: new Date("2024-03-10"),
      status: "PENDING",
      isArchived: false,
      total: 899,
      amountPaid: 0,
      balanceDue: 899,
    });

    await InvoiceLine.create([
      {
        invoiceId: invoice9._id,
        description: "Domain Registration",
        quantity: 1,
        unitPrice: 299,
        lineTotal: 299,
      },
      {
        invoiceId: invoice9._id,
        description: "Email Hosting",
        quantity: 2,
        unitPrice: 300,
        lineTotal: 600,
      },
    ]);

    console.log("\n✅ All test invoices created successfully!");
    console.log("=".repeat(50));
    console.log("📊 INVOICE SUMMARY:");
    console.log("=".repeat(50));

    const allInvoices = await Invoice.find();
    allInvoices.forEach((inv, index) => {
      console.log(`\n${index + 1}. ${inv.invoiceNumber} - ${inv.customerName}`);
      console.log(
        `   Status: ${inv.status} | Total: ₹${inv.total} | Paid: ₹${inv.amountPaid} | Balance: ₹${inv.balanceDue}`,
      );
      console.log(`   ID: ${inv._id}`);
    });

    console.log("\n" + "=".repeat(50));
    console.log("🔗 USE THESE IDs TO TEST:");
    console.log("=".repeat(50));

    const invoices = await Invoice.find();
    invoices.forEach((inv, index) => {
      console.log(
        `${inv.invoiceNumber}: http://localhost:3000/invoices/${inv._id}`,
      );
    });

    await mongoose.disconnect();
    console.log("\n👋 Disconnected from MongoDB");
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
};

seedVariousInvoices();
