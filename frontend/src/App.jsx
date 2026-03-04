import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import InvoiceDetails from "./pages/InvoiceDetails";
import Home from "./pages/Home";
import { CurrencyProvider } from "./context/CurrencyContext";

const theme = createTheme({
  palette: {
    primary: {
      main: "#1976d2",
    },
    secondary: {
      main: "#dc004e",
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <CurrencyProvider>
        <Router>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/invoices/:id" element={<InvoiceDetails />} />
          </Routes>
        </Router>
      </CurrencyProvider>
    </ThemeProvider>
  );
}

export default App;
