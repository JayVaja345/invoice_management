# Invoice Management System

A simple **Full Stack Invoice Management Module** built using **React, Node.js, Express, and MongoDB**.

This project allows users to view invoices, manage payments, calculate tax, generate PDF invoices, and archive invoices.

---

# Features

* View invoice details
* Add payments
* Automatic balance calculation
* Tax calculation (backend)
* Invoice PDF generation
* Archive / Restore invoices
* Dashboard UI
* Multi-currency display

---

# Tech Stack

## Frontend

* React
* Material UI
* Framer Motion

## Backend

* Node.js
* Express

## Database

* MongoDB

## Libraries

* Axios
* jsPDF
* jsPDF-AutoTable
* date-fns

---

# Project Structure

```
invoice-app
│
├── backend
│   ├── controllers
│   ├── models
│   ├── routes
│   └── server.js
│
├── frontend
│   ├── pages
│   ├── services
│   ├── context
│   └── App.js
│
└── README.md
```

---

# Setup Instructions

## 1. Clone Repository

```
git clone https://github.com/your-username/invoice-app.git
cd invoice-app
```

---

# Backend Setup

Navigate to backend folder

```
cd backend
```

Install backend dependencies

```
npm install express mongoose cors dotenv nodemon
```

Create `.env` file

```
PORT=5000
MONGO_URI=your_mongodb_connection_string
```

Start backend server

```
npm run dev
```

or

```
node server.js
```

Backend runs on

```
http://localhost:5000
```

---

# Frontend Setup

Navigate to frontend folder

```
cd frontend
```

Install core dependencies

```
npm install axios react-router-dom @mui/material @mui/icons-material @emotion/react @emotion/styled
```

Install additional libraries

```
npm install framer-motion jspdf jspdf-autotable date-fns
```

Start frontend server

```
npm start
```

Frontend runs on

```
http://localhost:3000
```

---

# API Endpoints

## Get Invoice Details

```
GET /api/invoices/:id
```

Returns

* invoice
* lineItems
* payments
* subtotal
* taxAmount
* totalWithTax
* balanceDue

---

## Add Payment

```
POST /api/invoices/:id/payments
```

Example body

```
{
  "amount": 200
}
```

Rules

* amount must be greater than 0
* amount cannot exceed balanceDue

---

## Archive Invoice

```
POST /api/invoices/archive
```

---

## Restore Invoice

```
POST /api/invoices/restore
```

---

# Business Logic

Line Total

```
lineTotal = quantity × unitPrice
```

Subtotal

```
subtotal = sum(lineTotals
```

Tax

```
taxAmount = subtotal × taxRate
```

Total With Tax

```
totalWithTax = subtotal + taxAmount
```

Balance Due

```
balanceDue = totalWithTax − amountPaid
```

If balanceDue = 0

```
status = PAID
```

---

# Running the Project

Run backend and frontend simultaneously.

Backend

```
cd backend
npm run dev
```

Frontend

```
cd frontend
npm start
```

---

# Optional Features Implemented

* PDF invoice generation
* Tax logic
* Dashboard UI
* Archive invoices
* Multi-currency support
* Payment history

---

# Author

Jay Vaja
