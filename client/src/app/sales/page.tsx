"use client";

import { useEffect, useState } from "react";
import { TrendingUp, Plus, Eye, Trash2, Search, X, FileDown, Printer } from "lucide-react";

interface Customer { id: string; name: string; }
interface StockItem { id: string; name: string; sellingPrice: number; }
interface SaleItem { stockItemId: string; quantity: number; rate: number; gstRate: number; }
interface Sale {
  id: string;
  invoiceNo: string;
  date: string;
  subtotal: number;
  totalGst: number;
  grandTotal: number;
  status: string;
  customer: Customer;
  items: { stockItem: StockItem; quantity: number; rate: number; amount: number; gstRate: number }[];
}

export default function SalesPage() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [stockItems, setStockItems] = useState<StockItem[]>([]);
  const [invoiceNo, setInvoiceNo] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [items, setItems] = useState<SaleItem[]>([{ stockItemId: "", quantity: 1, rate: 0, gstRate: 0 }]);
  const [notes, setNotes] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [viewSale, setViewSale] = useState<Sale | null>(null);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(true);

  const API = `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/sales`;
  const getHeaders = () => ({ "Content-Type": "application/json", Authorization: `Bearer ${localStorage.getItem("token")}` });

  const fetchSales = async () => {
    try {
      setLoading(true);
      const companyId = localStorage.getItem("companyId");
      const res = await fetch(`${API}?companyId=${companyId}`, { headers: getHeaders() });
      const data = await res.json();
      setSales(Array.isArray(data) ? data : data.sales || []);
    } catch { showMsg("Failed to load sales", true); } finally { setLoading(false); }
  };

  const fetchDropdowns = async () => {
    const companyId = localStorage.getItem("companyId");
    const h = getHeaders();
    try {
      const [cRes, sRes] = await Promise.all([
        fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/customer?companyId=${companyId}`, { headers: h }),
        fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/stockitem?companyId=${companyId}`, { headers: h }),
      ]);
      const cData = await cRes.json();
      const sData = await sRes.json();
      setCustomers(Array.isArray(cData) ? cData : cData.customers || []);
      setStockItems(Array.isArray(sData) ? sData : sData.stockItems || []);
    } catch { /* silent */ }
  };

  useEffect(() => { fetchSales(); fetchDropdowns(); }, []);

  const showMsg = (msg: string, err = false) => {
    setMessage(msg); setIsError(err);
    setTimeout(() => setMessage(""), 3000);
  };

  const updateItem = (idx: number, field: keyof SaleItem, value: string | number) => {
    const updated = [...items];
    updated[idx] = { ...updated[idx], [field]: value };
    if (field === "stockItemId") {
      const item = stockItems.find((s) => s.id === value);
      if (item) updated[idx] = { ...updated[idx], rate: item.sellingPrice };
    }
    setItems(updated);
  };

  const addItem = () => setItems([...items, { stockItemId: "", quantity: 1, rate: 0, gstRate: 0 }]);
  const removeItem = (idx: number) => items.length > 1 && setItems(items.filter((_, i) => i !== idx));

  const calcTotal = () => items.reduce((sum, it) => sum + it.quantity * it.rate, 0);
  const calcGst = () => items.reduce((sum, it) => sum + (it.quantity * it.rate * it.gstRate) / 100, 0);

  const handleSubmit = async () => {
    if (!invoiceNo || !customerId || items.some((i) => !i.stockItemId)) return showMsg("Fill all fields", true);
    const companyId = localStorage.getItem("companyId");
    try {
      const res = await fetch(`${API}/create`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({
          invoiceNo, customerId, companyId, notes,
          items: items.map((i) => ({ stockItemId: i.stockItemId, quantity: i.quantity, rate: i.rate, gstRate: i.gstRate })),
        }),
      });
      if (!res.ok) { const d = await res.json(); throw new Error(d.error || "Failed"); }
      showMsg("Sale created successfully");
      resetForm();
      fetchSales();
    } catch (err: unknown) {
      showMsg(err instanceof Error ? err.message : "Failed to create sale", true);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this sale?")) return;
    try {
      await fetch(`${API}/${id}`, { method: "DELETE", headers: getHeaders() });
      showMsg("Sale deleted");
      fetchSales();
    } catch { showMsg("Delete failed", true); }
  };

  const handlePrint = (sale: Sale) => {
    const win = window.open("", "_blank");
    if (!win) return;
    win.document.write(`
      <html><head><title>Sale ${sale.invoiceNo}</title>
      <style>body{font-family:Arial,sans-serif;padding:40px;color:#333}table{width:100%;border-collapse:collapse;margin:20px 0}th,td{padding:10px;border:1px solid #ddd;text-align:left}th{background:#f5f5f5}h1{color:#0d9488}.total{text-align:right;font-size:18px;font-weight:bold;margin-top:10px}</style>
      </head><body>
      <h1>Sale Invoice: ${sale.invoiceNo}</h1>
      <p><strong>Customer:</strong> ${sale.customer?.name || "N/A"}</p>
      <p><strong>Date:</strong> ${new Date(sale.date).toLocaleDateString()}</p>
      <table><thead><tr><th>Item</th><th>Qty</th><th>Rate</th><th>GST %</th><th>Amount</th></tr></thead>
      <tbody>${(sale.items || []).map(i => `<tr><td>${i.stockItem?.name || ""}</td><td>${i.quantity}</td><td>₹${i.rate.toLocaleString()}</td><td>${i.gstRate}%</td><td>₹${i.amount.toLocaleString()}</td></tr>`).join("")}</tbody></table>
      <div class="total"><p>Subtotal: ₹${sale.subtotal.toLocaleString()}</p><p>GST: ₹${sale.totalGst.toLocaleString()}</p><p>Grand Total: ₹${sale.grandTotal.toLocaleString()}</p></div>
      </body></html>`);
    win.document.close();
    win.print();
  };

  const downloadPDF = async (sale: Sale) => {
    const { default: jsPDF } = await import("jspdf");
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.setTextColor(13, 148, 136);
    doc.text(`Sale Invoice: ${sale.invoiceNo}`, 14, 22);
    doc.setFontSize(11);
    doc.setTextColor(60, 60, 60);
    doc.text(`Customer: ${sale.customer?.name || "N/A"}`, 14, 34);
    doc.text(`Date: ${new Date(sale.date).toLocaleDateString()}`, 14, 42);

    let y = 55;
    doc.setFillColor(240, 240, 240);
    doc.rect(14, y, 182, 8, "F");
    doc.setFontSize(9);
    doc.setTextColor(80, 80, 80);
    ["Item", "Qty", "Rate", "GST%", "Amount"].forEach((h, i) => doc.text(h, 16 + i * 36, y + 6));
    y += 12;

    (sale.items || []).forEach((item) => {
      doc.setTextColor(40, 40, 40);
      doc.text(item.stockItem?.name || "", 16, y);
      doc.text(String(item.quantity), 52, y);
      doc.text(`₹${item.rate.toLocaleString()}`, 88, y);
      doc.text(`${item.gstRate}%`, 124, y);
      doc.text(`₹${item.amount.toLocaleString()}`, 160, y);
      y += 8;
    });

    y += 5;
    doc.setFontSize(11);
    doc.text(`Subtotal: ₹${sale.subtotal.toLocaleString()}`, 130, y);
    doc.text(`GST: ₹${sale.totalGst.toLocaleString()}`, 130, y + 8);
    doc.setFontSize(13);
    doc.setTextColor(13, 148, 136);
    doc.text(`Grand Total: ₹${sale.grandTotal.toLocaleString()}`, 130, y + 18);

    doc.save(`Sale_${sale.invoiceNo}.pdf`);
  };

  const resetForm = () => {
    setInvoiceNo("");
    setCustomerId("");
    setItems([{ stockItemId: "", quantity: 1, rate: 0, gstRate: 0 }]);
    setNotes("");
    setShowCreate(false);
  };

  const filtered = sales.filter((s) =>
    s.invoiceNo.toLowerCase().includes(search.toLowerCase()) ||
    s.customer?.name?.toLowerCase().includes(search.toLowerCase())
  );

  const statusBadge = (status: string) => {
    const map: Record<string, string> = {
      paid: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
      unpaid: "bg-rose-500/10 text-rose-400 border-rose-500/20",
      partial: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    };
    return map[status] || "bg-slate-500/10 text-slate-400 border-slate-500/20";
  };

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <TrendingUp size={24} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-white">Sales</h1>
            <p className="text-sm text-slate-400">{sales.length} transaction{sales.length !== 1 ? "s" : ""}</p>
          </div>
        </div>
        <button onClick={() => { resetForm(); setShowCreate(true); }} className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-teal-500 to-indigo-500 text-white text-sm font-bold rounded-xl shadow-lg shadow-teal-500/20 hover:shadow-teal-500/40 transition-all cursor-pointer">
          <Plus size={18} /> New Sale
        </button>
      </div>

      {message && (
        <div className={`mb-6 p-4 rounded-xl text-sm font-semibold border ${isError ? "bg-rose-500/10 text-rose-400 border-rose-500/20" : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"}`}>{message}</div>
      )}

      {/* Create Form */}
      {showCreate && (
        <div className="mb-8 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-white">Create Sale</h2>
            <button onClick={resetForm} className="text-slate-400 hover:text-white cursor-pointer"><X size={20} /></button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Invoice No</label>
              <input value={invoiceNo} onChange={(e) => setInvoiceNo(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2.5 text-sm text-white focus:border-teal-500 outline-none transition" placeholder="INV-001" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Customer</label>
              <select value={customerId} onChange={(e) => setCustomerId(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2.5 text-sm text-white focus:border-teal-500 outline-none transition">
                <option value="">Select customer</option>
                {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Notes</label>
              <input value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2.5 text-sm text-white focus:border-teal-500 outline-none transition" placeholder="Optional notes" />
            </div>
          </div>

          <h3 className="text-sm font-bold text-slate-300 mb-3">Line Items</h3>
          {items.map((item, idx) => (
            <div key={idx} className="grid grid-cols-5 gap-3 mb-3">
              <select value={item.stockItemId} onChange={(e) => updateItem(idx, "stockItemId", e.target.value)} className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white col-span-2 focus:border-teal-500 outline-none transition">
                <option value="">Select item</option>
                {stockItems.map((s) => <option key={s.id} value={s.id}>{s.name} (₹{s.sellingPrice})</option>)}
              </select>
              <input type="number" min="1" value={item.quantity} onChange={(e) => updateItem(idx, "quantity", +e.target.value)} className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:border-teal-500 outline-none transition" placeholder="Qty" />
              <input type="number" value={item.rate} onChange={(e) => updateItem(idx, "rate", +e.target.value)} className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:border-teal-500 outline-none transition" placeholder="Rate" />
              <div className="flex items-center gap-2">
                <input type="number" value={item.gstRate} onChange={(e) => updateItem(idx, "gstRate", +e.target.value)} className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white w-20 focus:border-teal-500 outline-none transition" placeholder="GST%" />
                {items.length > 1 && (
                  <button onClick={() => removeItem(idx)} className="p-1.5 text-rose-400 hover:bg-rose-500/10 rounded-lg cursor-pointer"><Trash2 size={14} /></button>
                )}
              </div>
            </div>
          ))}
          <button onClick={addItem} className="text-teal-400 text-sm font-semibold hover:text-teal-300 transition cursor-pointer mt-1">+ Add Item</button>

          <div className="mt-4 text-right text-sm text-slate-300 space-y-1">
            <p>Subtotal: <span className="font-bold text-white">₹{calcTotal().toLocaleString()}</span></p>
            <p>GST: <span className="font-bold text-white">₹{calcGst().toLocaleString()}</span></p>
            <p className="text-lg">Grand Total: <span className="font-extrabold text-teal-400">₹{(calcTotal() + calcGst()).toLocaleString()}</span></p>
          </div>

          <div className="mt-6 flex gap-3">
            <button onClick={handleSubmit} className="px-6 py-2.5 bg-gradient-to-r from-teal-500 to-indigo-500 text-white text-sm font-bold rounded-lg shadow-lg hover:shadow-teal-500/40 transition-all cursor-pointer">Create Sale</button>
            <button onClick={resetForm} className="px-6 py-2.5 bg-slate-800 text-slate-300 text-sm font-semibold rounded-lg hover:bg-slate-700 transition cursor-pointer">Cancel</button>
          </div>
        </div>
      )}

      {/* View Dialog */}
      {viewSale && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setViewSale(null)}>
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">Sale: {viewSale.invoiceNo}</h2>
              <div className="flex items-center gap-2">
                <button onClick={() => handlePrint(viewSale)} className="p-2 rounded-lg bg-slate-800 text-slate-300 hover:text-white transition cursor-pointer" title="Print"><Printer size={16} /></button>
                <button onClick={() => downloadPDF(viewSale)} className="p-2 rounded-lg bg-slate-800 text-slate-300 hover:text-teal-400 transition cursor-pointer" title="Download PDF"><FileDown size={16} /></button>
                <button onClick={() => setViewSale(null)} className="text-slate-400 hover:text-white cursor-pointer"><X size={20} /></button>
              </div>
            </div>
            <p className="text-sm text-slate-400 mb-1"><strong>Customer:</strong> {viewSale.customer?.name}</p>
            <p className="text-sm text-slate-400 mb-4"><strong>Date:</strong> {new Date(viewSale.date).toLocaleDateString()}</p>
            <table className="w-full text-sm mb-4">
              <thead><tr className="border-b border-slate-700"><th className="text-left py-2 text-slate-400">Item</th><th className="py-2 text-slate-400">Qty</th><th className="py-2 text-slate-400">Rate</th><th className="py-2 text-slate-400">Amount</th></tr></thead>
              <tbody>
                {(viewSale.items || []).map((it, i) => (
                  <tr key={i} className="border-b border-slate-800"><td className="py-2 text-white">{it.stockItem?.name}</td><td className="py-2 text-center text-slate-300">{it.quantity}</td><td className="py-2 text-center text-slate-300">₹{it.rate.toLocaleString()}</td><td className="py-2 text-center text-white">₹{it.amount.toLocaleString()}</td></tr>
                ))}
              </tbody>
            </table>
            <div className="text-right space-y-1">
              <p className="text-slate-400">Subtotal: <span className="text-white font-bold">₹{viewSale.subtotal.toLocaleString()}</span></p>
              <p className="text-slate-400">GST: <span className="text-white font-bold">₹{viewSale.totalGst.toLocaleString()}</span></p>
              <p className="text-lg text-teal-400 font-extrabold">Grand Total: ₹{viewSale.grandTotal.toLocaleString()}</p>
            </div>
          </div>
        </div>
      )}

      {/* Search */}
      <div className="relative mb-6 max-w-md">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search sales..." className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-teal-500 outline-none transition" />
      </div>

      {/* Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <table className="w-full">
          <thead><tr className="border-b border-slate-800">
            <th className="text-left px-6 py-4 text-xs font-bold text-slate-400 uppercase">Invoice No</th>
            <th className="text-left px-6 py-4 text-xs font-bold text-slate-400 uppercase">Customer</th>
            <th className="text-left px-6 py-4 text-xs font-bold text-slate-400 uppercase">Date</th>
            <th className="text-right px-6 py-4 text-xs font-bold text-slate-400 uppercase">Total</th>
            <th className="text-center px-6 py-4 text-xs font-bold text-slate-400 uppercase">Status</th>
            <th className="text-right px-6 py-4 text-xs font-bold text-slate-400 uppercase">Actions</th>
          </tr></thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} className="text-center py-16 text-slate-500">Loading...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-16 text-slate-500">No sales found</td></tr>
            ) : filtered.map((sale) => (
              <tr key={sale.id} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                <td className="px-6 py-4 text-sm font-semibold text-white">{sale.invoiceNo}</td>
                <td className="px-6 py-4 text-sm text-slate-300">{sale.customer?.name}</td>
                <td className="px-6 py-4 text-sm text-slate-300">{new Date(sale.date).toLocaleDateString()}</td>
                <td className="px-6 py-4 text-sm text-right font-bold text-white">₹{sale.grandTotal.toLocaleString()}</td>
                <td className="px-6 py-4 text-center">
                  <span className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${statusBadge(sale.status)}`}>{sale.status}</span>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <button onClick={() => setViewSale(sale)} className="p-2 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-teal-400 transition cursor-pointer"><Eye size={14} /></button>
                    <button onClick={() => downloadPDF(sale)} className="p-2 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-indigo-400 transition cursor-pointer"><FileDown size={14} /></button>
                    <button onClick={() => handleDelete(sale.id)} className="p-2 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-rose-400 transition cursor-pointer"><Trash2 size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
