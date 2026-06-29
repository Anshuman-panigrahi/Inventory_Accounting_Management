# 🏢 SmartERP — Inventory & Accounting Management System

A full-stack **Inventory and Accounting Management** web application built for small-to-medium businesses. SmartERP provides end-to-end management of inventory, sales, purchases, invoicing, financial accounting, warehouse operations, and GST compliance — all within a modern, role-based dashboard.

---

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [Database Schema](#-database-schema)
- [API Reference](#-api-reference)
- [Role-Based Access Control](#-role-based-access-control)
- [Module Breakdown](#-module-breakdown)
- [Screenshots](#-screenshots)
- [Contributing](#-contributing)
- [License](#-license)

---

## ✨ Features

### 🔐 Authentication & Authorization
- User registration & login with JWT-based authentication
- Role-Based Access Control (RBAC) — **Admin**, **Manager**, **Staff**
- Secure password hashing with bcrypt
- Protected API routes with auth & role middleware
- Rate limiting (200 req/min per IP) to prevent abuse

### 📊 Dashboard & Analytics
- Real-time business overview with key metrics
- Revenue, expense, and profit tracking
- Low stock alerts & pending payment notifications
- Interactive charts & graphs (Recharts)

### 🏭 Multi-Company Support
- Create and manage multiple companies
- Switch between companies seamlessly
- Company-scoped data isolation (all data is company-specific)

### 📦 Inventory Management
- **Stock Groups** — Categorize products into groups
- **Stock Items** — Full product catalog with SKU, purchase/selling price, quantity tracking
- **Units of Measurement** — Custom units (kg, pieces, liters, etc.)
- **Low Stock Threshold Alerts** — Configurable per-item thresholds
- **Stock Movements** — Track every stock_in, stock_out, adjustment, and transfer
- **Inventory Valuation** — FIFO/LIFO/Weighted Average valuation reports

### 🏪 Warehouse Management
- Multiple warehouse support
- Per-warehouse stock tracking (WarehouseStock)
- **Stock Transfers** — Move inventory between warehouses with transfer tracking
- **Stock Adjustments** — Record damaged, expired, or manual quantity corrections

### 💰 Sales Module
- **Quotations** — Draft → Sent → Accepted → Declined → Converted workflow
- **Sales Orders** — Pending → Completed → Cancelled → Invoiced pipeline
- **Sales Transactions** — Record sales with line items, GST breakdown (CGST/SGST/IGST)
- **Invoices** — Full GST-compliant invoice generation with PDF export
- **Delivery Challans** — Track shipments (Pending → Delivered → Cancelled)
- **Credit Notes** — Issue credit notes for returns/adjustments

### 🛒 Purchase Module
- **Purchase Orders** — Draft → Pending Approval → Approved → Cancelled → Converted
- **Purchase Transactions** — Record purchases with supplier, line items, GST
- **Debit Notes** — Issue debit notes against suppliers

### 💼 Financial & Accounting
- **Cash Book** — Track all cash_in and cash_out transactions
- **Bank Accounts** — Manage multiple bank accounts with balances
- **Bank Transactions** — Record deposits & withdrawals per account
- **Expense Tracking** — Categorized expenses (Rent, Salary, Transport, etc.)
- **Income Tracking** — Categorized income (Commission, Service Charges, etc.)
- **Ledger Management** — Income, Expense, Asset, and Liability ledgers
- **Profit & Loss Statements** — Auto-generated financial reports
- **Balance Sheet** — Real-time financial position

### 📑 GST Compliance
- CGST, SGST, IGST calculation on all transactions
- GST rate per line-item for sales, purchases, and invoices
- GST filing-ready data and reports

### 📈 Reports Center (Admin Only)
- Sales Reports (daily, monthly, yearly)
- Purchase Reports
- Inventory Valuation Reports
- Financial Reports (P&L, Balance Sheet)
- GST Reports
- Exportable to **PDF** and **Excel**

### 🔔 Notifications
- Low stock alerts
- Pending payment reminders
- Overdue invoice warnings
- New customer notifications
- Read/Unread status tracking

### 🔍 Global Search
- Search across customers, suppliers, stock items, invoices, and more
- Instant results across all modules

### 💾 Backup & Restore
- JSON data backup for company data
- Download and restore capabilities

### 📖 API Documentation
- Built-in API Docs page (Admin only)
- Interactive route explorer

### 🎨 UI/UX
- Dark-themed, premium glassmorphism design
- Responsive sidebar with collapsible sections
- Smooth animations and micro-interactions
- Toast notifications (react-hot-toast)
- Data tables with sorting, filtering, and pagination (TanStack Table)

---

## 🛠 Tech Stack

### Frontend (Client)
| Technology | Purpose |
|---|---|
| **Next.js 16** (App Router) | React framework with SSR/SSG |
| **React 19** | UI component library |
| **TypeScript** | Type-safe development |
| **Tailwind CSS 4** | Utility-first CSS framework |
| **shadcn/ui + Radix UI** | Accessible UI component library |
| **Recharts** | Interactive charts & graphs |
| **TanStack React Table** | Powerful data tables |
| **Zustand** | Lightweight state management |
| **React Hook Form + Zod** | Form handling with validation |
| **Axios** | HTTP client for API calls |
| **Lucide React** | Icon library |
| **jsPDF + html2canvas** | PDF generation & export |
| **xlsx** | Excel file export |
| **react-hot-toast** | Toast notifications |

### Backend (Server)
| Technology | Purpose |
|---|---|
| **Node.js + Express 5** | REST API server |
| **Prisma ORM** | Database toolkit & query builder |
| **PostgreSQL** | Relational database |
| **JWT (jsonwebtoken)** | Token-based authentication |
| **bcryptjs** | Password hashing |
| **Multer** | File upload handling |
| **PDFKit** | Server-side PDF generation |
| **cookie-parser** | Cookie parsing middleware |
| **dotenv** | Environment variable management |
| **nodemon** | Development hot-reload |

---

## 🏗 Architecture

```
┌──────────────────────────────────────────────────────┐
│                    Client (Next.js)                   │
│  ┌─────────┐  ┌──────────┐  ┌──────────────────┐    │
│  │  Pages   │  │Components│  │  State (Zustand)  │    │
│  │(App Dir) │  │(Sidebar, │  │  Forms (RHF+Zod)  │    │
│  │         │  │ Header)  │  │  Tables (TanStack) │    │
│  └────┬────┘  └────┬─────┘  └────────┬──────────┘    │
│       └─────────────┴────────────────┘               │
│                     │ Axios HTTP                     │
└─────────────────────┼────────────────────────────────┘
                      │
              REST API (port 3000 → 5000)
                      │
┌─────────────────────┼────────────────────────────────┐
│                  Server (Express)                     │
│  ┌────────────┐  ┌───────────┐  ┌──────────────┐    │
│  │ Middleware  │  │  Routes   │  │ Controllers  │    │
│  │ • Auth JWT │  │ 34 route  │  │ 34 controller│    │
│  │ • RBAC     │  │  files    │  │    files     │    │
│  │ • RateLimit│  └─────┬─────┘  └──────┬───────┘    │
│  │ • Error    │        │               │            │
│  └────────────┘        └───────────────┘            │
│                              │                       │
│                     Prisma ORM Client                │
│                              │                       │
└──────────────────────────────┼───────────────────────┘
                               │
                    ┌──────────┴──────────┐
                    │   PostgreSQL DB     │
                    │  (30+ tables)      │
                    └────────────────────┘
```

---

## 📂 Project Structure

```
Inventory_Accounting_Management/
│
├── client/                          # Frontend (Next.js)
│   ├── src/
│   │   ├── app/                     # App Router pages
│   │   │   ├── page.tsx             # Landing page
│   │   │   ├── layout.tsx           # Root layout
│   │   │   ├── globals.css          # Global styles
│   │   │   ├── login/               # Login page
│   │   │   ├── register/            # Registration page
│   │   │   ├── company/             # Company selection/creation
│   │   │   ├── dashboard/           # Main dashboard
│   │   │   ├── customers/           # Customer management
│   │   │   ├── suppliers/           # Supplier management
│   │   │   ├── stockgroup/          # Stock group CRUD
│   │   │   ├── stockitem/           # Stock item CRUD
│   │   │   ├── unit/                # Unit of measurement
│   │   │   ├── warehouses/          # Warehouse management
│   │   │   ├── inventory/           # Inventory adjustments
│   │   │   ├── sales/               # Sales transactions
│   │   │   ├── orders/              # Sales orders
│   │   │   ├── quotations/          # Quotation management
│   │   │   ├── invoice/             # Invoice generation
│   │   │   ├── delivery-challans/   # Delivery challan tracking
│   │   │   ├── purchases/           # Purchase transactions
│   │   │   ├── purchase-orders/     # Purchase order management
│   │   │   ├── notes/               # Credit & Debit notes
│   │   │   ├── reports/             # Reports & analytics
│   │   │   ├── profile/             # User profile
│   │   │   └── docs/                # API documentation
│   │   ├── components/
│   │   │   ├── ClientLayout.tsx     # Auth guard & layout wrapper
│   │   │   ├── Sidebar.tsx          # Navigation sidebar
│   │   │   ├── Header.tsx           # Top header bar
│   │   │   └── ui/                  # shadcn/ui components
│   │   └── lib/                     # Utilities
│   ├── public/                      # Static assets
│   ├── package.json
│   ├── tsconfig.json
│   ├── next.config.ts
│   └── postcss.config.mjs
│
├── server/                          # Backend (Express)
│   ├── server.js                    # App entry point
│   ├── config/                      # Configuration files
│   ├── controllers/                 # Business logic (34 files)
│   │   ├── authController.js        # Login/Register
│   │   ├── dashboardController.js   # Dashboard analytics
│   │   ├── inventoryController.js   # Inventory operations
│   │   ├── salesController.js       # Sales logic
│   │   ├── purchaseController.js    # Purchase logic
│   │   ├── invoiceController.js     # Invoice CRUD + PDF
│   │   ├── financialController.js   # P&L, Balance Sheet
│   │   ├── gstController.js         # GST calculations
│   │   ├── bankController.js        # Bank account management
│   │   ├── cashbookController.js    # Cash book entries
│   │   ├── warehouseController.js   # Warehouse operations
│   │   ├── reportsController.js     # Report generation
│   │   ├── searchController.js      # Global search
│   │   ├── backupController.js      # Data backup/restore
│   │   └── ...                      # 20 more controllers
│   ├── routes/                      # API route definitions (34 files)
│   ├── middleware/
│   │   ├── authMiddleware.js        # JWT verification
│   │   ├── roleMiddleware.js        # RBAC enforcement
│   │   ├── rateLimit.js             # Rate limiting
│   │   └── errorMiddleware.js       # Centralized error handler
│   ├── prisma/
│   │   ├── schema.prisma            # Database schema (650+ lines)
│   │   └── migrations/              # Database migration history
│   ├── public/uploads/              # Uploaded files storage
│   └── package.json
│
└── README.md                        # This file
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v18+ 
- **PostgreSQL** v14+
- **npm** or **yarn**

### 1. Clone the Repository

```bash
git clone https://github.com/Anshuman-panigrahi/Inventory_Accounting_Management.git
cd Inventory_Accounting_Management
```

### 2. Setup the Backend (Server)

```bash
cd server

# Install dependencies
npm install

# Configure environment variables (see section below)
# Edit .env file with your database credentials

# Generate Prisma Client
npx prisma generate

# Run database migrations
npx prisma migrate dev

# Start the development server
npx nodemon server.js
```

The backend will start on **http://localhost:5000**

### 3. Setup the Frontend (Client)

```bash
cd client

# Install dependencies
npm install

# Start the development server
npm run dev
```

The frontend will start on **http://localhost:3000**

### 4. Access the Application

Open your browser and navigate to **http://localhost:3000**

1. **Register** a new account
2. **Create a Company** (or select an existing one)
3. Start managing your inventory & accounting!

---

## ⚙ Environment Variables

Create a `.env` file in the `server/` directory:

```env
# Server port
PORT=5000

# PostgreSQL Database URL
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/inventory_accounting"

# Direct URL (for Prisma migrations)
DIRECT_URL="postgresql://USER:PASSWORD@localhost:5432/inventory_accounting"

# JWT Secret Key (use a strong, random string in production)
JWT_SECRET=your_jwt_secret_key_here
```

> ⚠️ **Important:** Replace `USER`, `PASSWORD`, and the JWT secret with your own secure values for production use.

---

## 🗄 Database Schema

The PostgreSQL database contains **30+ tables** managed via Prisma ORM. Key models include:

### Core Entities
| Model | Description |
|---|---|
| `User` | App users with roles (admin/manager/staff) |
| `Company` | Business entities (multi-tenant) |
| `Customer` | Customers with outstanding balance tracking |
| `Supplier` | Suppliers with outstanding dues tracking |

### Inventory
| Model | Description |
|---|---|
| `StockGroup` | Product categories |
| `StockItem` | Products with SKU, prices, quantity, low-stock threshold |
| `Unit` | Units of measurement |
| `StockMovement` | Audit trail: stock_in, stock_out, adjustment, transfer |
| `Warehouse` | Physical storage locations |
| `WarehouseStock` | Per-warehouse inventory levels |
| `StockTransfer` | Inter-warehouse transfer records |
| `StockAdjustment` | Manual stock corrections (damaged, expired, etc.) |

### Sales & Purchases
| Model | Description |
|---|---|
| `Sale` / `SaleItem` | Sales with GST line items |
| `Purchase` / `PurchaseItem` | Purchases with GST line items |
| `Invoice` / `InvoiceItem` | GST-compliant invoices |
| `Order` / `OrderItem` | Sales orders |
| `PurchaseOrder` / `PurchaseOrderItem` | Purchase orders |
| `DeliveryChallan` / `DeliveryChallanItem` | Delivery tracking |
| `Quotation` / `QuotationItem` | Price quotations |
| `CreditNote` | Customer credit notes |
| `DebitNote` | Supplier debit notes |

### Financial
| Model | Description |
|---|---|
| `Ledger` | Accounting ledgers (income/expense/asset/liability) |
| `CashEntry` | Cash book entries (cash_in/cash_out) |
| `BankAccount` | Bank accounts with balance |
| `BankTransaction` | Bank deposits & withdrawals |
| `Expense` | Categorized business expenses |
| `Income` | Categorized business income |

### System
| Model | Description |
|---|---|
| `Notification` | System alerts (low stock, payment due, etc.) |
| `Settings` | Company-specific settings (JSON) |
| `Backup` | Data backup records |

---

## 🔌 API Reference

All API endpoints are prefixed with `/api`. The server runs on port **5000**.

### Authentication
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Register a new user |
| `POST` | `/api/auth/login` | Login & receive JWT token |

### User & Company
| Method | Endpoint | Description |
|---|---|---|
| `GET/PUT` | `/api/user/*` | User profile management |
| `GET/POST` | `/api/company/*` | Company CRUD operations |

### Inventory
| Method | Endpoint | Description |
|---|---|---|
| `CRUD` | `/api/stockgroup/*` | Stock group management |
| `CRUD` | `/api/stockitem/*` | Stock item management |
| `CRUD` | `/api/unit/*` | Unit management |
| `GET/POST` | `/api/inventory/*` | Inventory operations & movements |
| `POST` | `/api/inventory/adjust/*` | Stock adjustments |
| `GET` | `/api/inventory/valuation/*` | Inventory valuation reports |

### Warehouse
| Method | Endpoint | Description |
|---|---|---|
| `CRUD` | `/api/warehouse/*` | Warehouse management |

### Sales & Customers
| Method | Endpoint | Description |
|---|---|---|
| `CRUD` | `/api/customer/*` | Customer management |
| `CRUD` | `/api/sales/*` | Sales transactions |
| `CRUD` | `/api/order/*` | Sales orders |
| `CRUD` | `/api/quotation/*` | Quotations |
| `CRUD` | `/api/invoice/*` | Invoice management |
| `CRUD` | `/api/challan/*` | Delivery challans |

### Purchases & Suppliers
| Method | Endpoint | Description |
|---|---|---|
| `CRUD` | `/api/supplier/*` | Supplier management |
| `CRUD` | `/api/purchase/*` | Purchase transactions |
| `CRUD` | `/api/purchase-order/*` | Purchase orders |

### Financial & Accounting
| Method | Endpoint | Description |
|---|---|---|
| `CRUD` | `/api/bank/*` | Bank accounts & transactions |
| `CRUD` | `/api/cashbook/*` | Cash book entries |
| `CRUD` | `/api/expense/*` | Expense tracking |
| `CRUD` | `/api/income/*` | Income tracking |
| `GET` | `/api/financial/*` | P&L, Balance Sheet, Trial Balance |
| `GET` | `/api/gst/*` | GST reports & calculations |

### Reports & System
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/reports/*` | Sales, Purchase, Inventory reports |
| `GET` | `/api/dashboard/*` | Dashboard analytics |
| `GET/POST` | `/api/notifications/*` | Notification management |
| `GET` | `/api/search?q=...` | Global search |
| `GET/POST` | `/api/backup/*` | Data backup & restore |
| `GET/PUT` | `/api/settings/*` | Company settings |
| `POST` | `/api/upload/*` | File uploads |
| `GET` | `/api/docs/*` | API documentation |
| `CRUD` | `/api/notes/*` | Credit & Debit notes |

> 💡 **Note:** All endpoints (except auth) require a valid JWT token in the `Authorization: Bearer <token>` header.

---

## 🔒 Role-Based Access Control

SmartERP implements three user roles with different permission levels:

| Feature | Admin | Manager | Staff |
|---|:---:|:---:|:---:|
| Dashboard | ✅ | ✅ | ✅ |
| Profile | ✅ | ✅ | ✅ |
| Customers | ✅ | ✅ | ✅ |
| Suppliers | ✅ | ✅ | ❌ |
| Stock Items (view) | ✅ | ✅ | ✅ |
| Stock Groups | ✅ | ✅ | ❌ |
| Units | ✅ | ✅ | ❌ |
| Warehouses | ✅ | ✅ | ❌ |
| Stock Adjustments | ✅ | ✅ | ❌ |
| Quotations | ✅ | ✅ | ✅ |
| Sales Orders | ✅ | ✅ | ✅ |
| Invoices | ✅ | ✅ | ✅ |
| Sales | ✅ | ✅ | ✅ |
| Delivery Challans | ✅ | ✅ | ✅ |
| Credit Notes | ✅ | ✅ | ✅ |
| Purchase Orders | ✅ | ✅ | ❌ |
| Purchases | ✅ | ✅ | ❌ |
| Debit Notes | ✅ | ✅ | ❌ |
| Reports Center | ✅ | ❌ | ❌ |
| API Docs | ✅ | ❌ | ❌ |
| Backup & Restore | ✅ | ❌ | ❌ |

---

## 📦 Module Breakdown

### 1. Sales Lifecycle
```
Quotation → Sales Order → Invoice → Delivery Challan → (Credit Note if needed)
  draft       pending       unpaid      pending            pending
  sent        completed     paid        delivered          adjusted
  accepted    cancelled     partial     cancelled          refunded
  declined    invoiced      cancelled
  converted
```

### 2. Purchase Lifecycle
```
Purchase Order → Purchase → (Debit Note if needed)
  draft            unpaid       pending
  pending_approval paid         adjusted
  approved         partial      refunded
  cancelled
  converted
```

### 3. Inventory Flow
```
Purchase (stock_in) ──→ Warehouse Stock ──→ Sale (stock_out)
                              │
                    Stock Transfer (between warehouses)
                              │
                    Stock Adjustment (damaged/expired/manual)
```

---

## 🖥 Screenshots

> _To add screenshots, place images in the project root or a `/screenshots` directory and update this section._

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the **ISC License**.

---

## 👨‍💻 Author

**Anshuman Panigrahi**

- GitHub: [@Anshuman-panigrahi](https://github.com/Anshuman-panigrahi)

---

<p align="center">
  Built with ❤️ using Next.js, Express, Prisma & PostgreSQL
</p>
