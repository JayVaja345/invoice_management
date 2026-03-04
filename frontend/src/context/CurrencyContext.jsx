import React, { createContext, useState, useContext } from "react";

const currencies = {
  INR: { symbol: "₹", name: "Indian Rupee", rate: 1 },
  USD: { symbol: "$", name: "US Dollar", rate: 0.012 }, // 1 INR = 0.012 USD
  EUR: { symbol: "€", name: "Euro", rate: 0.011 }, // 1 INR = 0.011 EUR
  GBP: { symbol: "£", name: "British Pound", rate: 0.0095 }, // 1 INR = 0.0095 GBP
  AED: { symbol: "د.إ", name: "UAE Dirham", rate: 0.044 }, // 1 INR = 0.044 AED
};

const CurrencyContext = createContext();

export const useCurrency = () => useContext(CurrencyContext);

export const CurrencyProvider = ({ children }) => {
  const [currency, setCurrency] = useState("INR");
  const [taxRate, setTaxRate] = useState(18); // Default GST 18%

  const convertAmount = (amountInINR) => {
    return amountInINR * currencies[currency].rate;
  };

  const formatAmount = (amountInINR) => {
    const converted = convertAmount(amountInINR);
    return `${currencies[currency].symbol} ${converted.toFixed(2)}`;
  };

  const calculateTax = (amount) => {
    const taxAmount = (amount * taxRate) / 100;
    const totalWithTax = amount + taxAmount;
    return { taxAmount, totalWithTax };
  };

  return (
    <CurrencyContext.Provider
      value={{
        currency,
        setCurrency,
        taxRate,
        setTaxRate,
        currencies,
        convertAmount,
        formatAmount,
        calculateTax,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
};
