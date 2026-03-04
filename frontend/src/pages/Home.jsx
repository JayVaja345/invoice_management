import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  CircularProgress,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  Tooltip,
  TextField,
  InputAdornment,
  LinearProgress,
  Alert,
  Button,
  Divider,
} from "@mui/material";

import {
  Search as SearchIcon,
  Receipt as ReceiptIcon,
  Add as AddIcon,
  Visibility as ViewIcon,
  Archive as ArchiveIcon,
  Unarchive as UnarchiveIcon,
  Dashboard as DashboardIcon,
} from "@mui/icons-material";

import {
  getAllInvoices,
  archiveInvoice,
  restoreInvoice,
} from "../services/api";

import { formatCurrency, formatDate, getStatusColor } from "../utils/formatter";

// Animation variants
const pageVariants = {
  initial: { opacity: 0 },
  animate: {
    opacity: 1,
    transition: { duration: 0.5, staggerChildren: 0.1 },
  },
};

const sidebarVariants = {
  initial: { x: -50, opacity: 0 },
  animate: {
    x: 0,
    opacity: 1,
    transition: { type: "spring", damping: 20 },
  },
};

const headerVariants = {
  initial: { y: -20, opacity: 0 },
  animate: { y: 0, opacity: 1 },
};

const tableRowVariants = {
  initial: { opacity: 0, x: -20 },
  animate: { opacity: 1, x: 0 },
  hover: {
    scale: 1.01,
    backgroundColor: "rgba(0,0,0,0.04)",
    transition: { duration: 0.2 },
  },
  tap: { scale: 0.99 },
};

const chipVariants = {
  initial: { scale: 0.8, opacity: 0 },
  animate: { scale: 1, opacity: 1 },
  hover: { scale: 1.1 },
  tap: { scale: 0.9 },
};

const buttonVariants = {
  hover: { scale: 1.05 },
  tap: { scale: 0.95 },
};

const Home = () => {
  const navigate = useNavigate();

  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState(null);
  const [processingId, setProcessingId] = useState(null);
  const [filter, setFilter] = useState("ALL");
  const [hoveredRow, setHoveredRow] = useState(null);

  useEffect(() => {
    fetchAllInvoices();
  }, []);

  const fetchAllInvoices = async () => {
    try {
      setLoading(true);
      const res = await getAllInvoices();
      setInvoices(res.data);
      setError(null);
    } catch (err) {
      setError("Failed to load invoices");
    } finally {
      setLoading(false);
    }
  };

  const handleArchive = async (e, id) => {
    e.stopPropagation();
    setProcessingId(id);
    await archiveInvoice(id);
    fetchAllInvoices();
    setProcessingId(null);
  };

  const handleRestore = async (e, id) => {
    e.stopPropagation();
    setProcessingId(id);
    await restoreInvoice(id);
    fetchAllInvoices();
    setProcessingId(null);
  };

  // Filter invoices based on status and search
  const filteredInvoices = invoices.filter((inv) => {
    if (
      searchTerm &&
      !inv.invoiceNumber?.toLowerCase().includes(searchTerm.toLowerCase()) &&
      !inv.customerName?.toLowerCase().includes(searchTerm.toLowerCase())
    )
      return false;

    if (filter === "ARCHIVED") {
      return inv.isArchived === true;
    } else if (filter === "ACTIVE") {
      return inv.isArchived !== true;
    } else if (filter === "PAID") {
      return inv.status === "PAID" && !inv.isArchived;
    } else if (filter === "PENDING") {
      return inv.status === "PENDING" && !inv.isArchived;
    } else if (filter === "DRAFT") {
      return inv.status === "DRAFT" && !inv.isArchived;
    }

    return inv.isArchived !== true;
  });

  const counts = {
    active: invoices.filter((inv) => !inv.isArchived).length,
    archived: invoices.filter((inv) => inv.isArchived).length,
    paid: invoices.filter((inv) => inv.status === "PAID" && !inv.isArchived)
      .length,
    pending: invoices.filter(
      (inv) => inv.status === "PENDING" && !inv.isArchived,
    ).length,
    draft: invoices.filter((inv) => inv.status === "DRAFT" && !inv.isArchived)
      .length,
  };

  if (loading) {
    return (
      <Box
        display="flex"
        height="100vh"
        alignItems="center"
        justifyContent="center"
      >
        <motion.div
          animate={{
            rotate: 360,
            scale: [1, 1.2, 1],
          }}
          transition={{
            rotate: { duration: 2, repeat: Infinity, ease: "linear" },
            scale: { duration: 1, repeat: Infinity },
          }}
        >
          <CircularProgress />
        </motion.div>
      </Box>
    );
  }

  if (error) {
    return (
      <Box
        display="flex"
        height="100vh"
        alignItems="center"
        justifyContent="center"
      >
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", damping: 15 }}
        >
          <Alert severity="error">{error}</Alert>
        </motion.div>
      </Box>
    );
  }

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate">
      <Box display="flex" height="100vh" bgcolor="#f5f6fa">
        {/* Simplified Sidebar */}
        <motion.div variants={sidebarVariants}>
          <Box width={240} bgcolor="white" borderRight="1px solid #eee" p={3}>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Typography variant="h6" fontWeight="bold" mb={4} color="primary">
                📄 InvoiceFlow
              </Typography>
            </motion.div>

            <Box display="flex" flexDirection="column" gap={1}>
              {[
                {
                  icon: DashboardIcon,
                  label: "Active Invoices",
                  value: "ACTIVE",
                  count: counts.active,
                },
                { icon: ReceiptIcon, label: "All Invoices", value: "ALL" },
              ].map((item, index) => (
                <motion.div
                  key={item.label}
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ x: 5 }}
                >
                  <Button
                    startIcon={<item.icon />}
                    variant={filter === item.value ? "contained" : "text"}
                    color={filter === item.value ? "primary" : "inherit"}
                    onClick={() => setFilter(item.value)}
                    sx={{ justifyContent: "flex-start", px: 2, width: "100%" }}
                  >
                    {item.label} {item.count !== undefined && `(${item.count})`}
                  </Button>
                </motion.div>
              ))}

              <Divider sx={{ my: 2 }} />

              <motion.div
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                whileHover={{ x: 5 }}
              >
                <Button
                  startIcon={<ArchiveIcon />}
                  variant={filter === "ARCHIVED" ? "contained" : "text"}
                  color={filter === "ARCHIVED" ? "primary" : "inherit"}
                  onClick={() => setFilter("ARCHIVED")}
                  sx={{ justifyContent: "flex-start", px: 2, width: "100%" }}
                >
                  Archived ({counts.archived})
                </Button>
              </motion.div>
            </Box>
          </Box>
        </motion.div>

        {/* Main Content */}
        <Box flex={1} p={4} sx={{ overflow: "auto" }}>
          {/* Header */}
          <motion.div variants={headerVariants}>
            <Box
              display="flex"
              justifyContent="space-between"
              alignItems="center"
              mb={3}
            >
              <Box>
                <motion.div
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                >
                  <Typography variant="h4" fontWeight="bold" gutterBottom>
                    {filter === "ARCHIVED"
                      ? "Archived Invoices"
                      : filter === "ACTIVE"
                        ? "Active Invoices"
                        : filter === "ALL"
                          ? "All Invoices"
                          : `${filter} Invoices`}
                  </Typography>
                </motion.div>
                <motion.div
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.1 }}
                >
                  <Typography variant="body2" color="textSecondary">
                    {filteredInvoices.length} invoice
                    {filteredInvoices.length !== 1 ? "s" : ""} found
                  </Typography>
                </motion.div>
              </Box>

              <motion.div
                variants={buttonVariants}
                whileHover="hover"
                whileTap="tap"
              >
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => navigate("/create")}
                >
                  Create Invoice
                </Button>
              </motion.div>
            </Box>
          </motion.div>

          {/* Status Filter Chips */}
          {filter !== "ARCHIVED" && filter !== "ALL" && (
            <motion.div
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <Box display="flex" gap={1} mb={3}>
                {["DRAFT", "PENDING", "PAID"].map((status, index) => (
                  <motion.div
                    key={status}
                    variants={chipVariants}
                    initial="initial"
                    animate="animate"
                    whileHover="hover"
                    whileTap="tap"
                    transition={{ delay: index * 0.1 }}
                  >
                    <Chip
                      label={status}
                      clickable
                      color={filter === status ? "primary" : "default"}
                      onClick={() => setFilter(status)}
                      disabled={
                        (status === "DRAFT" && counts.draft === 0) ||
                        (status === "PENDING" && counts.pending === 0) ||
                        (status === "PAID" && counts.paid === 0)
                      }
                    />
                  </motion.div>
                ))}
              </Box>
            </motion.div>
          )}

          {/* Search */}
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <Paper sx={{ p: 2, mb: 3 }}>
              <TextField
                fullWidth
                placeholder="Search by invoice number or client name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                size="small"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <motion.div
                        animate={searchTerm ? { rotate: [0, 360] } : {}}
                        transition={{ duration: 0.5 }}
                      >
                        <SearchIcon />
                      </motion.div>
                    </InputAdornment>
                  ),
                }}
              />
            </Paper>
          </motion.div>

          {/* Table */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow sx={{ bgcolor: "#fafafa" }}>
                    <TableCell>Invoice Number</TableCell>
                    <TableCell>Client</TableCell>
                    <TableCell>Date</TableCell>
                    <TableCell align="right">Amount</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell align="center">Actions</TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  <AnimatePresence>
                    {filteredInvoices.length === 0 ? (
                      <motion.tr
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                      >
                        <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                          <motion.div
                            animate={{ y: [0, -10, 0] }}
                            transition={{ duration: 2, repeat: Infinity }}
                          >
                            <Typography color="textSecondary">
                              No {filter === "ARCHIVED" ? "archived" : ""}{" "}
                              invoices found
                            </Typography>
                          </motion.div>
                        </TableCell>
                      </motion.tr>
                    ) : (
                      filteredInvoices.map((invoice, index) => (
                        <motion.tr
                          key={invoice._id}
                          variants={tableRowVariants}
                          initial="initial"
                          animate="animate"
                          whileHover="hover"
                          whileTap="tap"
                          transition={{ delay: index * 0.05 }}
                          onHoverStart={() => setHoveredRow(invoice._id)}
                          onHoverEnd={() => setHoveredRow(null)}
                          style={{
                            cursor: "pointer",
                            backgroundColor: invoice.isArchived
                              ? "rgba(0,0,0,0.02)"
                              : "inherit",
                            opacity: invoice.isArchived ? 0.8 : 1,
                          }}
                          onClick={() => navigate(`/invoices/${invoice._id}`)}
                        >
                          <TableCell>
                            <motion.div
                              animate={
                                hoveredRow === invoice._id ? { x: 5 } : { x: 0 }
                              }
                            >
                              <Typography
                                color={
                                  invoice.isArchived
                                    ? "textSecondary"
                                    : "primary"
                                }
                                sx={{
                                  textDecoration: invoice.isArchived
                                    ? "line-through"
                                    : "none",
                                  fontWeight: "medium",
                                }}
                              >
                                {invoice.invoiceNumber}
                              </Typography>
                            </motion.div>
                          </TableCell>

                          <TableCell>
                            <motion.div
                              animate={
                                hoveredRow === invoice._id
                                  ? { scale: 1.02 }
                                  : { scale: 1 }
                              }
                            >
                              {invoice.customerName}
                            </motion.div>
                          </TableCell>

                          <TableCell>{formatDate(invoice.issueDate)}</TableCell>

                          <TableCell align="right">
                            <motion.div
                              animate={
                                hoveredRow === invoice._id
                                  ? { fontWeight: "bold" }
                                  : {}
                              }
                            >
                              {formatCurrency(invoice.total)}
                              {invoice.amountPaid > 0 && (
                                <motion.div
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                >
                                  <Typography
                                    variant="caption"
                                    display="block"
                                    color="success.main"
                                  >
                                    Paid: {formatCurrency(invoice.amountPaid)}
                                  </Typography>
                                </motion.div>
                              )}
                            </motion.div>
                          </TableCell>

                          <TableCell>
                            <motion.div
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                            >
                              <Chip
                                label={
                                  invoice.isArchived
                                    ? "ARCHIVED"
                                    : invoice.status
                                }
                                color={
                                  invoice.isArchived
                                    ? "default"
                                    : getStatusColor(invoice.status)
                                }
                                size="small"
                              />
                            </motion.div>
                          </TableCell>

                          <TableCell
                            align="center"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <motion.div
                              style={{ display: "inline-block" }}
                              whileHover={{ scale: 1.2, rotate: 5 }}
                              whileTap={{ scale: 0.8 }}
                            >
                              <Tooltip title="View Details">
                                <IconButton
                                  size="small"
                                  onClick={() =>
                                    navigate(`/invoices/${invoice._id}`)
                                  }
                                  disabled={processingId === invoice._id}
                                >
                                  <ViewIcon />
                                </IconButton>
                              </Tooltip>
                            </motion.div>

                            {!invoice.isArchived ? (
                              <motion.div
                                style={{ display: "inline-block" }}
                                whileHover={{ scale: 1.2, rotate: -5 }}
                                whileTap={{ scale: 0.8 }}
                                animate={
                                  processingId === invoice._id
                                    ? { rotate: 360 }
                                    : {}
                                }
                                transition={{ duration: 1, repeat: Infinity }}
                              >
                                <Tooltip title="Archive Invoice">
                                  <IconButton
                                    size="small"
                                    onClick={(e) =>
                                      handleArchive(e, invoice._id)
                                    }
                                    disabled={processingId === invoice._id}
                                  >
                                    <ArchiveIcon />
                                  </IconButton>
                                </Tooltip>
                              </motion.div>
                            ) : (
                              <motion.div
                                style={{ display: "inline-block" }}
                                whileHover={{ scale: 1.2, rotate: 5 }}
                                whileTap={{ scale: 0.8 }}
                              >
                                <Tooltip title="Restore Invoice">
                                  <IconButton
                                    size="small"
                                    onClick={(e) =>
                                      handleRestore(e, invoice._id)
                                    }
                                    disabled={processingId === invoice._id}
                                  >
                                    <UnarchiveIcon />
                                  </IconButton>
                                </Tooltip>
                              </motion.div>
                            )}
                          </TableCell>
                        </motion.tr>
                      ))
                    )}
                  </AnimatePresence>
                </TableBody>
              </Table>
            </TableContainer>
          </motion.div>
        </Box>
      </Box>
    </motion.div>
  );
};

export default Home;
