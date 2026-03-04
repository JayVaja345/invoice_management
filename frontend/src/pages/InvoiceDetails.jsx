import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Container,
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Chip,
  Box,
  Grid,
  Modal,
  TextField,
  Alert,
  Card,
  CardContent,
  Divider,
  IconButton,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Tooltip,
} from "@mui/material";

import {
  ArrowBack as ArrowBackIcon,
  Archive as ArchiveIcon,
  Unarchive as UnarchiveIcon,
  Payment as PaymentIcon,
  PictureAsPdf as PdfIcon,
} from "@mui/icons-material";

import {
  getInvoiceDetails,
  addPayment,
  archiveInvoice,
  restoreInvoice,
} from "../services/api";

import { formatCurrency, formatDate, getStatusColor } from "../utils/formatter";
import { useCurrency } from "../context/CurrencyContext";
import { generateSingleInvoicePDF } from "../utils/pdfGenerator";

// Animation variants
const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, staggerChildren: 0.1 },
  },
  exit: { opacity: 0, y: -20 },
};

const itemVariants = {
  initial: { opacity: 0, scale: 0.9 },
  animate: { opacity: 1, scale: 1 },
  hover: { scale: 1.02, transition: { duration: 0.2 } },
  tap: { scale: 0.98 },
};

const cardVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  hover: {
    y: -5,
    boxShadow: "0px 10px 30px rgba(0,0,0,0.1)",
    transition: { duration: 0.3 },
  },
};

const tableRowVariants = {
  initial: { opacity: 0, x: -20 },
  animate: { opacity: 1, x: 0 },
  hover: {
    backgroundColor: "rgba(0,0,0,0.04)",
    transition: { duration: 0.2 },
  },
};

const modalVariants = {
  initial: { opacity: 0, scale: 0.8, y: 50 },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { type: "spring", damping: 25, stiffness: 300 },
  },
  exit: { opacity: 0, scale: 0.8, y: 50 },
};

const modalStyle = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: 400,
  bgcolor: "background.paper",
  boxShadow: 24,
  p: 4,
  borderRadius: 2,
};

const InvoiceDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currency, setCurrency, currencies, formatAmount } = useCurrency();

  const [invoiceData, setInvoiceData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentError, setPaymentError] = useState("");
  const [processing, setProcessing] = useState(false);
  const [hoveredRow, setHoveredRow] = useState(null);

  useEffect(() => {
    if (id) fetchInvoiceDetails();
  }, [id]);

  const fetchInvoiceDetails = async () => {
    try {
      setLoading(true);
      const res = await getInvoiceDetails(id);
      setInvoiceData(res.data);
    } catch (err) {
      setError("Failed to load invoice");
    } finally {
      setLoading(false);
    }
  };

  const handleAddPayment = async () => {
    const amount = parseFloat(paymentAmount);

    if (isNaN(amount) || amount <= 0) {
      setPaymentError("Enter valid amount");
      return;
    }

    if (amount > invoiceData.balanceDue) {
      setPaymentError(
        `Amount cannot exceed ${formatAmount(invoiceData.balanceDue)}`,
      );
      return;
    }

    try {
      setProcessing(true);
      await addPayment(id, amount);
      setModalOpen(false);
      setPaymentAmount("");
      await fetchInvoiceDetails();
    } catch (err) {
      setPaymentError("Payment failed");
    } finally {
      setProcessing(false);
    }
  };

  const handleArchive = async () => {
    await archiveInvoice(id);
    fetchInvoiceDetails();
  };

  const handleRestore = async () => {
    await restoreInvoice(id);
    fetchInvoiceDetails();
  };

  const handleDownloadPDF = () => {
    generateSingleInvoicePDF(invoiceData, currency, invoiceData.taxRate || 18);
  };

  if (loading) {
    return (
      <Container sx={{ mt: 4, textAlign: "center" }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{
            duration: 0.5,
            repeat: Infinity,
            repeatType: "reverse",
          }}
        >
          <CircularProgress />
        </motion.div>
      </Container>
    );
  }

  const {
    invoice,
    lineItems,
    payments,
    subtotal,
    taxAmount,
    totalWithTax,
    amountPaid,
    balanceDue,
  } = invoiceData;

  const isPaid = balanceDue <= 0;

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <motion.div whileHover={{ x: -5 }} whileTap={{ scale: 0.95 }}>
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate("/")}
            sx={{ mb: 2 }}
          >
            Back
          </Button>
        </motion.div>

        {/* HEADER */}
        <motion.div variants={itemVariants}>
          <Paper sx={{ p: 3, mt: 2, mb: 3 }}>
            <Box display="flex" justifyContent="space-between">
              <Box>
                <motion.div
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                >
                  <Typography variant="h4">
                    Invoice #{invoice.invoiceNumber}
                  </Typography>
                </motion.div>

                <motion.div
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  <Typography color="textSecondary">
                    {invoice.customerName}
                  </Typography>
                </motion.div>

                <motion.div
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.4 }}
                >
                  <Typography variant="body2">
                    {formatDate(invoice.issueDate)}
                  </Typography>
                </motion.div>
              </Box>

              <Box display="flex" gap={1}>
                <FormControl size="small">
                  <InputLabel>Currency</InputLabel>
                  <Select
                    value={currency}
                    label="Currency"
                    onChange={(e) => setCurrency(e.target.value)}
                  >
                    {Object.keys(currencies).map((code) => (
                      <MenuItem key={code} value={code}>
                        {code}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <motion.div
                  whileHover={{ rotate: 360 }}
                  transition={{ duration: 0.5 }}
                >
                  <Tooltip title="Download PDF">
                    <IconButton onClick={handleDownloadPDF}>
                      <PdfIcon />
                    </IconButton>
                  </Tooltip>
                </motion.div>

                {!invoice.isArchived ? (
                  <motion.div
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <IconButton onClick={handleArchive}>
                      <ArchiveIcon />
                    </IconButton>
                  </motion.div>
                ) : (
                  <motion.div
                    whileHover={{ scale: 1.1, rotate: -5 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <IconButton onClick={handleRestore}>
                      <UnarchiveIcon />
                    </IconButton>
                  </motion.div>
                )}
              </Box>
            </Box>
          </Paper>
        </motion.div>

        {/* SUMMARY CARDS */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          {[
            { label: "Subtotal", value: subtotal, color: "text.primary" },
            { label: "Tax", value: taxAmount, color: "info.main" },
            { label: "Total", value: totalWithTax, color: "primary.main" },
            { label: "Paid", value: amountPaid, color: "success.main" },
          ].map((item, index) => (
            <Grid item xs={12} md={3} key={item.label}>
              <motion.div
                variants={cardVariants}
                initial="initial"
                animate="animate"
                whileHover="hover"
                transition={{ delay: index * 0.1 }}
              >
                <Card>
                  <CardContent>
                    <Typography variant="caption">{item.label}</Typography>
                    <Typography fontWeight="bold" color={item.color}>
                      {formatAmount(item.value)}
                    </Typography>
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>
          ))}

          <Grid item xs={12}>
            <motion.div
              variants={cardVariants}
              initial="initial"
              animate="animate"
              whileHover="hover"
              transition={{ delay: 0.4 }}
            >
              <Card
                sx={{
                  bgcolor: isPaid ? "success.light" : "error.light",
                  color: "white",
                }}
              >
                <CardContent>
                  <Typography variant="caption">Remaining Balance</Typography>
                  <motion.div
                    animate={
                      balanceDue > 0
                        ? {
                            scale: [1, 1.02, 1],
                            transition: { duration: 2, repeat: Infinity },
                          }
                        : {}
                    }
                  >
                    <Typography variant="h5" fontWeight="bold">
                      {formatAmount(balanceDue)}
                    </Typography>
                  </motion.div>
                </CardContent>
              </Card>
            </motion.div>
          </Grid>
        </Grid>

        {/* LINE ITEMS */}
        <motion.div variants={itemVariants}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6">Line Items</Typography>

            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Description</TableCell>
                  <TableCell align="right">Qty</TableCell>
                  <TableCell align="right">Price</TableCell>
                  <TableCell align="right">Total</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                <AnimatePresence>
                  {lineItems.map((item, index) => (
                    <motion.tr
                      key={item._id}
                      variants={tableRowVariants}
                      initial="initial"
                      animate="animate"
                      whileHover="hover"
                      transition={{ delay: index * 0.05 }}
                      onHoverStart={() => setHoveredRow(item._id)}
                      onHoverEnd={() => setHoveredRow(null)}
                      style={{
                        backgroundColor:
                          hoveredRow === item._id
                            ? "rgba(0,0,0,0.04)"
                            : "transparent",
                      }}
                    >
                      <TableCell>
                        <motion.div
                          animate={
                            hoveredRow === item._id ? { x: 5 } : { x: 0 }
                          }
                        >
                          {item.description}
                        </motion.div>
                      </TableCell>
                      <TableCell align="right">
                        <motion.div
                          animate={
                            hoveredRow === item._id
                              ? { scale: 1.1 }
                              : { scale: 1 }
                          }
                        >
                          {item.quantity}
                        </motion.div>
                      </TableCell>
                      <TableCell align="right">
                        {formatAmount(item.unitPrice)}
                      </TableCell>
                      <TableCell align="right">
                        <motion.div
                          animate={
                            hoveredRow === item._id
                              ? { fontWeight: "bold" }
                              : {}
                          }
                        >
                          {formatAmount(item.lineTotal)}
                        </motion.div>
                      </TableCell>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </TableBody>
            </Table>
          </Paper>
        </motion.div>

        {/* PAYMENTS */}
        <motion.div variants={itemVariants}>
          <Paper sx={{ p: 3 }}>
            <Box display="flex" justifyContent="space-between">
              <Typography variant="h6">Payments</Typography>

              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button
                  variant="contained"
                  startIcon={<PaymentIcon />}
                  onClick={() => setModalOpen(true)}
                  disabled={balanceDue <= 0}
                >
                  Add Payment
                </Button>
              </motion.div>
            </Box>

            <Divider sx={{ my: 2 }} />

            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Date</TableCell>
                  <TableCell align="right">Amount</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                <AnimatePresence>
                  {payments.map((p, index) => (
                    <motion.tr
                      key={p._id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <TableCell>{formatDate(p.paymentDate)}</TableCell>
                      <TableCell align="right">
                        <motion.span
                          animate={
                            p.amount > 1000
                              ? {
                                  color: ["#2e7d32", "#4caf50", "#2e7d32"],
                                }
                              : {}
                          }
                          transition={{ duration: 2, repeat: Infinity }}
                        >
                          {formatAmount(p.amount)}
                        </motion.span>
                      </TableCell>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </TableBody>
            </Table>
          </Paper>
        </motion.div>

        {/* ADD PAYMENT MODAL */}
        <AnimatePresence>
          {modalOpen && (
            <Modal open={modalOpen} onClose={() => setModalOpen(false)}>
              <motion.div
                variants={modalVariants}
                initial="initial"
                animate="animate"
                exit="exit"
              >
                <Box sx={modalStyle}>
                  <motion.div
                    initial={{ y: -20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.1 }}
                  >
                    <Typography variant="h6">Add Payment</Typography>
                  </motion.div>

                  <motion.div
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.2 }}
                  >
                    <TextField
                      fullWidth
                      label="Amount"
                      type="number"
                      sx={{ mt: 2 }}
                      value={paymentAmount}
                      onChange={(e) => setPaymentAmount(e.target.value)}
                    />
                  </motion.div>

                  <AnimatePresence>
                    {paymentError && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                      >
                        <Alert severity="error" sx={{ mt: 2 }}>
                          {paymentError}
                        </Alert>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <Box mt={2} display="flex" justifyContent="flex-end">
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Button onClick={() => setModalOpen(false)}>
                        Cancel
                      </Button>
                    </motion.div>

                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      animate={processing ? { rotate: [0, 360] } : {}}
                      transition={{
                        duration: 1,
                        repeat: processing ? Infinity : 0,
                      }}
                    >
                      <Button
                        variant="contained"
                        onClick={handleAddPayment}
                        sx={{ ml: 2 }}
                        disabled={processing}
                      >
                        {processing ? "Adding..." : "Add"}
                      </Button>
                    </motion.div>
                  </Box>
                </Box>
              </motion.div>
            </Modal>
          )}
        </AnimatePresence>
      </Container>
    </motion.div>
  );
};

export default InvoiceDetails;
