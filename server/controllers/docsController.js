exports.getApiDocs = (req, res) => {
  const docs = [
    {
      group: "Authentication",
      endpoints: [
        { path: "/api/auth/register", method: "POST", body: ["name", "email", "password"], response: "User object + JWT Token", auth: false },
        { path: "/api/auth/login", method: "POST", body: ["email", "password"], response: "User object + JWT Token", auth: false },
      ],
    },
    {
      group: "User & Theme Preference",
      endpoints: [
        { path: "/api/user/profile", method: "GET", response: "Profile object", auth: true },
        { path: "/api/user/profile", method: "PUT", body: ["name", "email"], response: "Updated profile", auth: true },
        { path: "/api/user/change-password", method: "PUT", body: ["currentPassword", "newPassword"], response: "Success message", auth: true },
        { path: "/api/user/theme", method: "PUT", body: ["theme"], response: "Theme preference", auth: true },
      ],
    },
    {
      group: "Order Management (Sales Orders)",
      endpoints: [
        { path: "/api/order/create", method: "POST", body: ["orderNo", "customerId", "companyId", "orderDate", "items"], response: "Created order object", auth: true },
        { path: "/api/order", method: "GET", query: ["companyId", "status"], response: "List of orders", auth: true },
        { path: "/api/order/:id", method: "GET", response: "Order details", auth: true },
        { path: "/api/order/:id/cancel", method: "POST", response: "Cancelled order details", auth: true },
        { path: "/api/order/:id/convert-to-invoice", method: "POST", body: ["invoiceNo"], response: "Created invoice object", auth: true },
      ],
    },
    {
      group: "Purchase Orders",
      endpoints: [
        { path: "/api/purchase-order/create", method: "POST", body: ["orderNo", "supplierId", "companyId", "orderDate", "items"], response: "Created PO object", auth: true },
        { path: "/api/purchase-order", method: "GET", query: ["companyId", "status"], response: "List of POs", auth: true },
        { path: "/api/purchase-order/:id/approve", method: "POST", response: "Approved PO details", auth: true },
        { path: "/api/purchase-order/:id/convert-to-purchase", method: "POST", body: ["billNo"], response: "Created purchase object", auth: true },
      ],
    },
    {
      group: "Delivery Challans",
      endpoints: [
        { path: "/api/challan/create", method: "POST", body: ["challanNo", "customerId", "companyId", "challanDate", "items"], response: "Created challan", auth: true },
        { path: "/api/challan", method: "GET", query: ["companyId", "status"], response: "List of challans", auth: true },
        { path: "/api/challan/:id/status", method: "PUT", body: ["status"], response: "Updated challan", auth: true },
      ],
    },
    {
      group: "Quotation Module",
      endpoints: [
        { path: "/api/quotation/create", method: "POST", body: ["quotationNo", "customerId", "companyId", "quotationDate", "items"], response: "Created quotation", auth: true },
        { path: "/api/quotation", method: "GET", query: ["companyId", "status"], response: "List of quotations", auth: true },
        { path: "/api/quotation/:id/convert-to-order", method: "POST", body: ["orderNo"], response: "Created sales order", auth: true },
      ],
    },
    {
      group: "Credit & Debit Notes",
      endpoints: [
        { path: "/api/notes/credit/create", method: "POST", body: ["noteNo", "customerId", "companyId", "amount", "reason"], response: "Adjusted customer balance", auth: true },
        { path: "/api/notes/credit", method: "GET", query: ["companyId"], response: "Credit notes list", auth: true },
        { path: "/api/notes/debit/create", method: "POST", body: ["noteNo", "supplierId", "companyId", "amount", "reason"], response: "Adjusted supplier dues", auth: true },
        { path: "/api/notes/debit", method: "GET", query: ["companyId"], response: "Debit notes list", auth: true },
      ],
    },
    {
      group: "Warehouse & Stock Transfers",
      endpoints: [
        { path: "/api/warehouse/create", method: "POST", body: ["name", "address", "companyId"], response: "Created warehouse", auth: true },
        { path: "/api/warehouse", method: "GET", query: ["companyId"], response: "Warehouses list", auth: true },
        { path: "/api/warehouse/transfer", method: "POST", body: ["transferNo", "sourceWarehouseId", "targetWarehouseId", "stockItemId", "quantity", "companyId"], response: "Transfer log", auth: true },
        { path: "/api/warehouse/stock-report", method: "GET", query: ["companyId"], response: "Warehouse stocks report", auth: true },
      ],
    },
    {
      group: "Stock Adjustments & Valuations",
      endpoints: [
        { path: "/api/inventory/adjust/adjust", method: "POST", body: ["adjustmentNo", "warehouseId", "stockItemId", "quantity", "reason", "companyId"], response: "Stock adjustment log", auth: true },
        { path: "/api/inventory/valuation/report", method: "GET", query: ["companyId"], response: "FIFO & Average valuation details", auth: true },
      ],
    },
    {
      group: "File Uploads",
      endpoints: [
        { path: "/api/upload", method: "POST", body: ["file (Multipart file field)"], response: "File URL path", auth: true },
      ],
    },
  ];

  res.status(200).json(docs);
};
