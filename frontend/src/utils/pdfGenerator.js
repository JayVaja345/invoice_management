import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

// Currency formatter for PDF (avoid ₹ encoding issue)
const formatPdfCurrency = (amount) => {
  if (amount === undefined || amount === null) return "INR 0.00";

  const rounded = Math.round(amount * 100) / 100;
  const parts = rounded.toFixed(2).split(".");
  const wholePart = parts[0];
  const decimalPart = parts[1];

  if (wholePart.length > 3) {
    const lastThree = wholePart.slice(-3);
    const otherNumbers = wholePart.slice(0, -3);
    const formatted =
      otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," + lastThree;

    return `INR ${formatted}.${decimalPart}`;
  }

  return `INR ${wholePart}.${decimalPart}`;
};

export const generateSingleInvoicePDF = (invoiceData, currency, taxRate) => {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const { invoice, lineItems, payments, total, amountPaid } = invoiceData;

  const taxAmount = (total * taxRate) / 100;
  const totalWithTax = total + taxAmount;
  const remainingBalance = totalWithTax - amountPaid;

  const pdfFormat = (amt) => formatPdfCurrency(amt);

  /* ---------- HEADER ---------- */

  doc.setFillColor(41, 98, 255);
  doc.rect(0, 0, doc.internal.pageSize.width, 35, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont("helvetica", "bold");
  doc.text("TAX INVOICE", 14, 20);

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");

  doc.text("GSTIN: 22AAAAA0000A1Z5", doc.internal.pageSize.width - 60, 15);
  doc.text("PAN: AAAAA0000A", doc.internal.pageSize.width - 60, 22);
  doc.text(
    `Currency: ${currency || "INR"}`,
    doc.internal.pageSize.width - 60,
    29,
  );

  /* ---------- INVOICE DETAILS ---------- */

  doc.setTextColor(0, 0, 0);
  doc.setFontSize(10);

  doc.setFont("helvetica", "bold");
  doc.text("Bill To:", 14, 45);

  doc.setFont("helvetica", "normal");
  doc.text(invoice.customerName, 14, 52);
  doc.text("Customer ID: CUST" + invoice._id.toString().slice(-6), 14, 59);

  const rightColX = 130;

  doc.setFont("helvetica", "bold");
  doc.text("Invoice Details:", rightColX, 45);

  doc.setFont("helvetica", "normal");
  doc.text(`Invoice #: ${invoice.invoiceNumber}`, rightColX, 52);

  doc.text(
    `Date: ${new Date(invoice.issueDate).toLocaleDateString("en-IN")}`,
    rightColX,
    59,
  );

  doc.text(
    `Due Date: ${new Date(invoice.dueDate).toLocaleDateString("en-IN")}`,
    rightColX,
    66,
  );

  /* ---------- STATUS BADGE ---------- */

  const status = remainingBalance <= 0 ? "PAID" : invoice.status || "PENDING";

  const statusColor = remainingBalance <= 0 ? [76, 175, 80] : [255, 152, 0];

  doc.setFillColor(statusColor[0], statusColor[1], statusColor[2]);
  doc.rect(rightColX, 72, 40, 8, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9);
  doc.text(status, rightColX + 5, 78);

  doc.setTextColor(0, 0, 0);

  /* ---------- LINE ITEMS TABLE ---------- */

  autoTable(doc, {
    startY: 90,

    head: [["Description", "Qty", "Unit Price (INR)", "Total (INR)"]],

    body: lineItems.map((item) => [
      item.description,
      item.quantity.toString(),
      pdfFormat(item.unitPrice).replace("INR ", ""),
      pdfFormat(item.lineTotal).replace("INR ", ""),
    ]),

    theme: "grid",

    headStyles: {
      fillColor: [41, 98, 255],
      textColor: [255, 255, 255],
      fontSize: 10,
      fontStyle: "bold",
    },

    columnStyles: {
      0: { cellWidth: 70, halign: "left" },
      1: { cellWidth: 20, halign: "center" },
      2: { cellWidth: 35, halign: "right" },
      3: { cellWidth: 35, halign: "right" },
    },

    styles: {
      fontSize: 9,
      cellPadding: 3,
    },

    alternateRowStyles: {
      fillColor: [245, 245, 245],
    },

    margin: { left: 14, right: 14 },
  });

  /* ---------- SUMMARY ---------- */

  const finalY = doc.lastAutoTable.finalY + 10;

  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.text("Tax Summary:", 14, finalY);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);

  doc.text(`Tax Rate: ${taxRate}%`, 14, finalY + 7);
  doc.text(`Tax Amount: ${pdfFormat(taxAmount)}`, 14, finalY + 14);
  doc.text(`Total with Tax: ${pdfFormat(totalWithTax)}`, 14, finalY + 21);

  /* ---------- AMOUNT SUMMARY ---------- */

  doc.setFont("helvetica", "bold");
  doc.text("Amount Summary:", 120, finalY);

  doc.setFont("helvetica", "normal");

  const summaryLines = [
    ["Subtotal:", pdfFormat(total)],
    [`Tax (${taxRate}%):`, pdfFormat(taxAmount)],
    ["Total:", pdfFormat(totalWithTax)],
    ["Amount Paid:", pdfFormat(amountPaid)],
    ["Balance Due:", pdfFormat(remainingBalance)],
  ];

  let yPos = finalY + 7;

  summaryLines.forEach(([label, value]) => {
    doc.text(label, 120, yPos);
    doc.text(value, 180, yPos, { align: "right" });
    yPos += 7;
  });

  /* ---------- PAYMENT HISTORY ---------- */

  if (payments && payments.length > 0) {
    const paymentStartY = yPos + 10;

    doc.setFont("helvetica", "bold");
    doc.text("Payment History:", 14, paymentStartY);

    autoTable(doc, {
      startY: paymentStartY + 5,

      head: [["Date", "Amount (INR)", "Status"]],

      body: payments.map((p) => [
        new Date(p.paymentDate).toLocaleDateString("en-IN"),
        pdfFormat(p.amount).replace("INR ", ""),
        "Completed",
      ]),

      theme: "grid",

      headStyles: {
        fillColor: [76, 175, 80],
        textColor: [255, 255, 255],
      },

      columnStyles: {
        0: { cellWidth: 50 },
        1: { cellWidth: 40, halign: "right" },
        2: { cellWidth: 30, halign: "center" },
      },

      margin: { left: 14, right: 14 },
    });
  }

  /* ---------- FOOTER ---------- */

  const pageHeight = doc.internal.pageSize.height;

  doc.setFontSize(8);
  doc.setTextColor(128, 128, 128);

  doc.text("Terms & Conditions:", 14, pageHeight - 25);

  doc.setFontSize(7);

  doc.text(
    "1. This is a computer generated invoice and does not require a physical signature.",
    14,
    pageHeight - 20,
  );

  doc.text(
    "2. Payment is due within 30 days of invoice date.",
    14,
    pageHeight - 16,
  );

  doc.text(
    "3. Late payments may incur interest at 2% per month.",
    14,
    pageHeight - 12,
  );

  doc.text(
    `Generated on ${new Date().toLocaleString("en-IN")}`,
    doc.internal.pageSize.width / 2,
    pageHeight - 8,
    { align: "center" },
  );

  const pageCount = doc.internal.getNumberOfPages();

  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);

    doc.setFontSize(7);

    doc.text(
      `Page ${i} of ${pageCount}`,
      doc.internal.pageSize.width - 20,
      pageHeight - 8,
      { align: "right" },
    );
  }

  doc.save(`tax-invoice-${invoice.invoiceNumber}.pdf`);
};
