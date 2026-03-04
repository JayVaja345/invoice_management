const mongoose = require("mongoose");

const invoiceLineSchema = new mongoose.Schema({
  invoiceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Invoice",
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
    min: 0,
  },
  unitPrice: {
    type: Number,
    required: true,
    min: 0,
  },
  lineTotal: {
    type: Number,
    required: true,
  },
});

// Pre-save middleware to calculate line total - FIXED for Mongoose 7+
invoiceLineSchema.pre("save", function () {
  this.lineTotal = this.quantity * this.unitPrice;
});

module.exports = mongoose.model("InvoiceLine", invoiceLineSchema);
