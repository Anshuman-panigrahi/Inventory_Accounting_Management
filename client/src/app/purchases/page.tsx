"use client";

import { useEffect, useState } from "react";
import { TrendingDown, Plus, Eye, Trash2, Search, X, FileDown, Printer } from "lucide-react";

interface Supplier { id: string; name: string; }
interface StockItem { id: string; name: string; purchasePrice: number; }
interface PurchaseItem { stockItemId: string; quantity: number; rate: number; gstRate: number; }
interface Purchase {
  id: string;
  billNo: string;
  date: string;
  subtotal: number;
  totalGst: number;
  grandTotal: number;
  status: string;
  supplier: Supplier;
  items: { stockItem: StockItem; quantity: number; rate: number; amount: number; gstRate: number }[];
}

export default function PurchasesPage() {
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [stockItems, setStockItems] = useState<StockItem[]>([]);
  const [billNo, setBillNo] = useState("");
  const [supplierId, setSupplierId] = useState("");
  const [items, setItems] = useState<PurchaseItem[]>([{ stockItemId: "", quantity: 1, rate: 0, gstRate: 0 }]);
  const [notes, setNotes] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [viewPurchase, setViewPurchase] = useState<Purchase | null>(null);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(true);

  const API = `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/purchase`;
  const getHeaders = () => ({ "Content-Type": "application/json", Authorization: `Bearer ${localStorage.getItem("token")}` });

  const fetchPurchases = async () => {
    try {
      setLoading(true);
      const companyId = localStorage.getItem("companyId");
      const res = await fetch(`${API}?companyId=${companyId}`, { headers: getHeaders() });
      const data = await res.json();
      setPurchases(Array.isArray(data) ? data : data.purchases || []);
    } catch { showMsg("Failed to load purchases", true); } finally { setLoading(false); }
  };

  const fetchDropdowns = async () => {
    const companyId = localStorage.getItem("companyId");
    const h = getHeaders();
    try {
      const [sRes, siRes] = await Promise.all([
        fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/supplier?companyId=${companyId}`, { headers: h }),
        fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/stockitem?companyId=${companyId}`, { headers: h }),
      ]);
      const sData = await sRes.json();
      const siData = await siRes.json();
      setSuppliers(Array.isArray(sData) ? sData : sData.suppliers || []);
      setStockItems(Array.isArray(siData) ? siData : siData.stockItems || []);
    } catch { /* silent */ }
  };

  useEffect(() => { fetchPurchases(); fetchDropdowns(); }, []);

  const showMsg = (msg: string, err = false) => {
    setMessage(msg); setIsError(err);
    setTimeout(() => setMessage(""), 3000);
  };

  const updateItem = (idx: number, field: keyof PurchaseItem, value: string | number) => {
    const updated = [...items];
    updated[idx] = { ...updated[idx], [field]: value };
    if (field === "stockItemId") {
      const item = stockItems.find((s) => s.id === value);
      if (item) updated[idx] = { ...updated[idx], rate: item.purchasePrice };
    }
    setItems(updated);
  };

  const addItem = () => setItems([...items, { stockItemId: "", quantity: 1, rate: 0, gstRate: 0 }]);
  const removeItem = (idx: number) => items.length > 1 && setItems(items.filter((_, i) => i !== idx));
  const calcTotal = () => items.reduce((sum, it) => sum + it.quantity * it.rate, 0);
  const calcGst = () => items.reduce((sum, it) => sum + (it.quantity * it.rate * it.gstRate) / 100, 0);

  const handleSubmit = async () => {
    if (!billNo || !supplierId || items.some((i) => !i.stockItemId)) return showMsg("Fill all fields", true);
    const companyId = localStorage.getItem("companyId");
    try {
      const res = await fetch(`${API}/create`, {
        method: "POST", headers: getHeaders(),
        body: JSON.stringify({ billNo, supplierId, companyId, notes, items: items.map((i) => ({ stockItemId: i.stockItemId, quantity: i.quantity, rate: i.rate, gstRate: i.gstRate })) }),
      });
      if (!res.ok) { const d = await res.json(); throw new Error(d.error || "Failed"); }
      showMsg("Purchase created successfully");
      resetForm(); fetchPurchases();
    } catch (err: unknown) { showMsg(err instanceof Error ? err.message : "Failed", true); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this purchase?")) return;
    try { await fetch(`${API}/${id}`, { method: "DELETE", headers: getHeaders() }); showMsg("Purchase deleted"); fetchPurchases(); } catch { showMsg("Delete failed", true); }
  };

  const downloadPDF = async (p: Purchase) => {
    const { default: jsPDF } = await import("jspdf");
    const doc = new jsPDF();
    doc.setFontSize(20); doc.setTextColor(13, 148, 136);
    doc.text(`Purchase Bill: ${p.billNo}`, 14, 22);
    doc.setFontSize(11); doc.setTextColor(60, 60, 60);
    doc.text(`Supplier: ${p.supplier?.name || "N/A"}`, 14, 34);
    doc.text(`Date: ${new Date(p.date).toLocaleDateString()}`, 14, 42);
    let y = 55;
    doc.setFillColor(240, 240, 240); doc.rect(14, y, 182, 8, "F");
    doc.setFontSize(9); doc.setTextColor(80, 80, 80);
    ["Item", "Qty", "Rate", "GST%", "Amount"].forEach((h, i) => doc.text(h, 16 + i * 36, y + 6));
    y += 12;
    (p.items || []).forEach((item) => {
      doc.setTextColor(40, 40, 40);
      doc.text(item.stockItem?.name || "", 16, y);
      doc.text(String(item.quantity), 52, y);
      doc.text(`₹${item.rate.toLocaleString()}`, 88, y);
      doc.text(`${item.gstRate}%`, 124, y);
      doc.text(`₹${item.amount.toLocaleString()}`, 160, y);
      y += 8;
    });
    y += 5;
    doc.setFontSize(11); doc.text(`Subtotal: ₹${p.subtotal.toLocaleString()}`, 130, y);
    doc.text(`GST: ₹${p.totalGst.toLocaleString()}`, 130, y + 8);
    doc.setFontSize(13); doc.setTextColor(13, 148, 136);
    doc.text(`Grand Total: ₹${p.grandTotal.toLocaleString()}`, 130, y + 18);
    doc.save(`Purchase_${p.billNo}.pdf`);
  };

  const resetForm = () => { setBillNo(""); setSupplierId(""); setItems([{ stockItemId: "", quantity: 1, rate: 0, gstRate: 0 }]); setNotes(""); setShowCreate(false); };

  const filtered = purchases.filter((p) => p.billNo.toLowerCase().includes(search.toLowerCase()) || p.supplier?.name?.toLowerCase().includes(search.toLowerCase()));
  const statusBadge = (status: string) => {
    const map: Record<string, string> = { paid: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20", unpaid: "bg-rose-500/10 text-rose-400 border-rose-500/20", partial: "bg-amber-500/10 text-amber-400 border-amber-500/20" };
    return map[status] || "bg-slate-500/10 text-slate-400 border-slate-500/20";
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-violet-500 to-purple-500 flex items-center justify-center shadow-lg shadow-violet-500/20">
            <TrendingDown size={24} className="text-white" />
          </div>
          <div><h1 className="text-2xl font-extrabold text-white">Purchases</h1><p className="text-sm text-slate-400">{purchases.length} record{purchases.length !== 1 ? "s" : ""}</p></div>
        </div>
        <button onClick={() => { resetForm(); setShowCreate(true); }} className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-teal-500 to-indigo-500 text-white text-sm font-bold rounded-xl shadow-lg shadow-teal-500/20 hover:shadow-teal-500/40 transition-all cursor-pointer">
          <Plus size={18} /> New Purchase
        </button>
      </div>

      {message && <div className={`mb-6 p-4 rounded-xl text-sm font-semibold border ${isError ? "bg-rose-500/10 text-rose-400 border-rose-500/20" : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"}`}>{message}</div>}

      {showCreate && (
        <div className="mb-8 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-white">Create Purchase</h2>
            <button onClick={resetForm} className="text-slate-400 hover:text-white cursor-pointer"><X size={20} /></button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div><label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Bill No</label><input value={billNo} onChange={(e) => setBillNo(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2.5 text-sm text-white focus:border-teal-500 outline-none transition" placeholder="BILL-001" /></div>
            <div><label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Supplier</label>
              <select value={supplierId} onChange={(e) => setSupplierId(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2.5 text-sm text-white focus:border-teal-500 outline-none transition">
                <option value="">Select supplier</option>{suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div><label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Notes</label><input value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2.5 text-sm text-white focus:border-teal-500 outline-none transition" placeholder="Optional" /></div>
          </div>
          <h3 className="text-sm font-bold text-slate-300 mb-3">Line Items</h3>
          {items.map((item, idx) => (
            <div key={idx} className="grid grid-cols-5 gap-3 mb-3">
              <select value={item.stockItemId} onChange={(e) => updateItem(idx, "stockItemId", e.target.value)} className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white col-span-2 focus:border-teal-500 outline-none"><option value="">Select item</option>{stockItems.map((s) => <option key={s.id} value={s.id}>{s.name} (₹{s.purchasePrice})</option>)}</select>
              <input type="number" min="1" value={item.quantity} onChange={(e) => updateItem(idx, "quantity", +e.target.value)} className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:border-teal-500 outline-none" placeholder="Qty" />
              <input type="number" value={item.rate} onChange={(e) => updateItem(idx, "rate", +e.target.value)} className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:border-teal-500 outline-none" placeholder="Rate" />
              <div className="flex items-center gap-2">
                <input type="number" value={item.gstRate} onChange={(e) => updateItem(idx, "gstRate", +e.target.value)} className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white w-20 focus:border-teal-500 outline-none" placeholder="GST%" />
                {items.length > 1 && <button onClick={() => removeItem(idx)} className="p-1.5 text-rose-400 hover:bg-rose-500/10 rounded-lg cursor-pointer"><Trash2 size={14} /></button>}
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
            <button onClick={handleSubmit} className="px-6 py-2.5 bg-gradient-to-r from-teal-500 to-indigo-500 text-white text-sm font-bold rounded-lg shadow-lg hover:shadow-teal-500/40 transition-all cursor-pointer">Create Purchase</button>
            <button onClick={resetForm} className="px-6 py-2.5 bg-slate-800 text-slate-300 text-sm font-semibold rounded-lg hover:bg-slate-700 transition cursor-pointer">Cancel</button>
          </div>
        </div>
      )}

      {viewPurchase && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setViewPurchase(null)}>
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">Purchase: {viewPurchase.billNo}</h2>
              <div className="flex items-center gap-2">
                <button onClick={() => downloadPDF(viewPurchase)} className="p-2 rounded-lg bg-slate-800 text-slate-300 hover:text-teal-400 transition cursor-pointer"><FileDown size={16} /></button>
                <button onClick={() => setViewPurchase(null)} className="text-slate-400 hover:text-white cursor-pointer"><X size={20} /></button>
              </div>
            </div>
            <p className="text-sm text-slate-400 mb-1"><strong>Supplier:</strong> {viewPurchase.supplier?.name}</p>
            <p className="text-sm text-slate-400 mb-4"><strong>Date:</strong> {new Date(viewPurchase.date).toLocaleDateString()}</p>
            <table className="w-full text-sm mb-4"><thead><tr className="border-b border-slate-700"><th className="text-left py-2 text-slate-400">Item</th><th className="py-2 text-slate-400">Qty</th><th className="py-2 text-slate-400">Rate</th><th className="py-2 text-slate-400">Amount</th></tr></thead>
              <tbody>{(viewPurchase.items || []).map((it, i) => (<tr key={i} className="border-b border-slate-800"><td className="py-2 text-white">{it.stockItem?.name}</td><td className="py-2 text-center text-slate-300">{it.quantity}</td><td className="py-2 text-center text-slate-300">₹{it.rate.toLocaleString()}</td><td className="py-2 text-center text-white">₹{it.amount.toLocaleString()}</td></tr>))}</tbody></table>
            <div className="text-right space-y-1">
              <p className="text-slate-400">Subtotal: <span className="text-white font-bold">₹{viewPurchase.subtotal.toLocaleString()}</span></p>
              <p className="text-slate-400">GST: <span className="text-white font-bold">₹{viewPurchase.totalGst.toLocaleString()}</span></p>
              <p className="text-lg text-teal-400 font-extrabold">Grand Total: ₹{viewPurchase.grandTotal.toLocaleString()}</p>
            </div>
          </div>
        </div>
      )}

      <div className="relative mb-6 max-w-md"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search purchases..." className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-teal-500 outline-none transition" /></div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <table className="w-full"><thead><tr className="border-b border-slate-800">
          <th className="text-left px-6 py-4 text-xs font-bold text-slate-400 uppercase">Bill No</th>
          <th className="text-left px-6 py-4 text-xs font-bold text-slate-400 uppercase">Supplier</th>
          <th className="text-left px-6 py-4 text-xs font-bold text-slate-400 uppercase">Date</th>
          <th className="text-right px-6 py-4 text-xs font-bold text-slate-400 uppercase">Total</th>
          <th className="text-center px-6 py-4 text-xs font-bold text-slate-400 uppercase">Status</th>
          <th className="text-right px-6 py-4 text-xs font-bold text-slate-400 uppercase">Actions</th>
        </tr></thead>
        <tbody>{loading ? (
          <tr><td colSpan={6} className="text-center py-16 text-slate-500">Loading...</td></tr>
        ) : filtered.length === 0 ? (
          <tr><td colSpan={6} className="text-center py-16 text-slate-500">No purchases found</td></tr>
        ) : filtered.map((p) => (
          <tr key={p.id} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
            <td className="px-6 py-4 text-sm font-semibold text-white">{p.billNo}</td>
            <td className="px-6 py-4 text-sm text-slate-300">{p.supplier?.name}</td>
            <td className="px-6 py-4 text-sm text-slate-300">{new Date(p.date).toLocaleDateString()}</td>
            <td className="px-6 py-4 text-sm text-right font-bold text-white">₹{p.grandTotal.toLocaleString()}</td>
            <td className="px-6 py-4 text-center"><span className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${statusBadge(p.status)}`}>{p.status}</span></td>
            <td className="px-6 py-4 text-right">
              <div className="flex items-center justify-end gap-1">
                <button onClick={() => setViewPurchase(p)} className="p-2 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-teal-400 transition cursor-pointer"><Eye size={14} /></button>
                <button onClick={() => downloadPDF(p)} className="p-2 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-indigo-400 transition cursor-pointer"><FileDown size={14} /></button>
                <button onClick={() => handleDelete(p.id)} className="p-2 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-rose-400 transition cursor-pointer"><Trash2 size={14} /></button>
              </div>
            </td>
          </tr>
        ))}</tbody></table>
      </div>
    </div>
  );
}
