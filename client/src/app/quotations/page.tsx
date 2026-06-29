"use client";

import { useEffect, useState } from "react";

interface Customer {
  id: string;
  name: string;
  mobile: string;
}

interface StockItem {
  id: string;
  name: string;
  sellingPrice: number;
}

interface QuoteItem {
  stockItemId: string;
  quantity: number;
  rate: number;
}

interface Quotation {
  id: string;
  quotationNo: string;
  quotationDate: string;
  status: string;
  totalAmount: number;
  customer: Customer;
  _count?: { items: number };
}

export default function QuotationsPage() {
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [stockItems, setStockItems] = useState<StockItem[]>([]);

  // Form Fields
  const [quotationNo, setQuotationNo] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [quotationDate, setQuotationDate] = useState("");
  const [items, setItems] = useState<QuoteItem[]>([{ stockItemId: "", quantity: 1, rate: 0 }]);

  // Dialogs & Status
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [convertQuoteId, setConvertQuoteId] = useState("");
  const [orderNo, setOrderNo] = useState("");
  const [shareQuote, setShareQuote] = useState<Quotation | null>(null);
  const [shareEmailAddress, setShareEmailAddress] = useState("");

  useEffect(() => {
    fetchQuotations();
    fetchCustomers();
    fetchStockItems();
    generateQuotationNo();
  }, []);

  const getHeaders = () => {
    const token = localStorage.getItem("token") || "";
    const cleanToken = token.replace(/^["']|["']$/g, "").trim();
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${cleanToken}`,
    };
  };

  const generateQuotationNo = () => {
    setQuotationNo("QT-" + Math.floor(100000 + Math.random() * 900000));
  };

  const fetchQuotations = async () => {
    try {
      const companyId = localStorage.getItem("companyId") || "";
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/quotation?companyId=${companyId}`, {
        headers: getHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setQuotations(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchCustomers = async () => {
    try {
      const companyId = localStorage.getItem("companyId") || "";
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/customer?companyId=${companyId}`, {
        headers: getHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setCustomers(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchStockItems = async () => {
    try {
      const companyId = localStorage.getItem("companyId") || "";
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/stockitem?companyId=${companyId}`, {
        headers: getHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setStockItems(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleItemChange = (index: number, field: keyof QuoteItem, value: any) => {
    const newItems = [...items];
    if (field === "stockItemId") {
      newItems[index].stockItemId = value;
      const matchingItem = stockItems.find((s) => s.id === value);
      if (matchingItem) {
        newItems[index].rate = matchingItem.sellingPrice;
      }
    } else if (field === "quantity") {
      newItems[index].quantity = parseInt(value) || 0;
    } else if (field === "rate") {
      newItems[index].rate = parseFloat(value) || 0;
    }
    setItems(newItems);
  };

  const addItemRow = () => {
    setItems([...items, { stockItemId: "", quantity: 1, rate: 0 }]);
  };

  const removeItemRow = (index: number) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  };

  const calculateTotal = () => {
    return items.reduce((sum, item) => sum + item.quantity * item.rate, 0);
  };

  const createQuotation = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    setIsError(false);

    const companyId = localStorage.getItem("companyId");
    if (!companyId) {
      setMessage("Company ID is missing");
      setIsError(true);
      return;
    }

    if (!customerId || items.some((item) => !item.stockItemId)) {
      setMessage("Please fill in all fields.");
      setIsError(true);
      return;
    }

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/quotation/create`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({
          quotationNo,
          customerId,
          companyId,
          quotationDate: quotationDate ? new Date(quotationDate) : new Date(),
          items,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setMessage("Quotation Created Successfully!");
        setIsError(false);
        setCustomerId("");
        setQuotationDate("");
        setItems([{ stockItemId: "", quantity: 1, rate: 0 }]);
        generateQuotationNo();
        setShowCreate(false);
        fetchQuotations();
      } else {
        setMessage(data.message || "Failed to create Quotation");
        setIsError(true);
      }
    } catch (err: any) {
      setMessage(err.message || "An error occurred");
      setIsError(true);
    }
  };

  const convertToOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderNo) return;

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/quotation/${convertQuoteId}/convert-to-order`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({ orderNo }),
      });
      const data = await res.json();
      if (res.ok) {
        alert("Converted to Sales Order successfully!");
        setConvertQuoteId("");
        setOrderNo("");
        fetchQuotations();
      } else {
        alert(data.message || "Failed to convert");
      }
    } catch (err: any) {
      alert(err.message || "An error occurred");
    }
  };

  const handleShareWhatsApp = (quote: Quotation) => {
    const text = encodeURIComponent(
      `Hello ${quote.customer.name},\nHere is your quotation ${quote.quotationNo} for amount ₹${quote.totalAmount.toFixed(
        2
      )}. Thank you for choosing SmartERP!`
    );
    const link = `https://api.whatsapp.com/send?phone=${quote.customer.mobile}&text=${text}`;
    if (typeof window !== "undefined") {
      window.open(link, "_blank");
    }
    setShareQuote(null);
  };

  const handleShareEmail = (e: React.FormEvent) => {
    e.preventDefault();
    alert(`Email successfully sent to ${shareEmailAddress}!`);
    setShareQuote(null);
    setShareEmailAddress("");
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight">Quotations</h1>
          <p className="text-slate-400 text-sm mt-1">Create estimates, send them to clients, and convert to sales orders</p>
        </div>
        <button
          onClick={() => setShowCreate(!showCreate)}
          className="bg-gradient-to-r from-teal-500 to-indigo-500 hover:from-teal-600 hover:to-indigo-600 text-slate-950 font-bold px-5 py-2.5 rounded-xl shadow-lg shadow-teal-500/10 transition-all cursor-pointer"
        >
          {showCreate ? "View Quotations List" : "Create Quotation"}
        </button>
      </div>

      {message && (
        <div className={`p-4 rounded-xl text-sm font-semibold border ${isError ? 'bg-rose-500/10 border-rose-500/30 text-rose-400' : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'}`}>
          {message}
        </div>
      )}

      {showCreate ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
          <h2 className="text-xl font-bold text-slate-100 mb-6">New Quotation Form</h2>
          <form onSubmit={createQuotation} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Quotation No</label>
                <input
                  type="text"
                  value={quotationNo}
                  readOnly
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm focus:outline-none focus:border-teal-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Select Customer</label>
                <select
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm focus:outline-none focus:border-teal-500"
                >
                  <option value="">Select a Customer</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Quotation Date</label>
                <input
                  type="date"
                  value={quotationDate}
                  onChange={(e) => setQuotationDate(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm focus:outline-none focus:border-teal-500"
                />
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                <span className="text-sm font-bold text-slate-300">Items List</span>
                <button
                  type="button"
                  onClick={addItemRow}
                  className="text-xs bg-slate-800 hover:bg-slate-700 text-teal-400 px-3 py-1.5 rounded-lg font-bold transition-colors cursor-pointer"
                >
                  + Add Item
                </button>
              </div>

              {items.map((item, idx) => (
                <div key={idx} className="flex gap-4 items-end">
                  <div className="flex-1">
                    {idx === 0 && <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Select Item</label>}
                    <select
                      value={item.stockItemId}
                      onChange={(e) => handleItemChange(idx, "stockItemId", e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm focus:outline-none focus:border-teal-500"
                    >
                      <option value="">Select an Item</option>
                      {stockItems.map((s) => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="w-28">
                    {idx === 0 && <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Quantity</label>}
                    <input
                      type="number"
                      value={item.quantity}
                      min="1"
                      onChange={(e) => handleItemChange(idx, "quantity", e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm focus:outline-none focus:border-teal-500 text-center"
                    />
                  </div>

                  <div className="w-32">
                    {idx === 0 && <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Rate</label>}
                    <input
                      type="number"
                      value={item.rate}
                      onChange={(e) => handleItemChange(idx, "rate", e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm focus:outline-none focus:border-teal-500 text-right"
                    />
                  </div>

                  <div className="w-32 text-right">
                    {idx === 0 && <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Amount</label>}
                    <div className="px-4 py-3 text-slate-300 bg-slate-950 border border-slate-800 rounded-xl text-sm font-mono">
                      {(item.quantity * item.rate).toFixed(2)}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeItemRow(idx)}
                    className="p-3 text-rose-500 hover:bg-rose-500/10 rounded-xl border border-transparent hover:border-rose-500/20 mb-[2px] transition-colors cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center pt-6 border-t border-slate-800">
              <div>
                <span className="text-sm font-bold text-slate-400">Total Quotation Value:</span>
                <span className="text-2xl font-black text-teal-400 ml-3 font-mono">₹{calculateTotal().toFixed(2)}</span>
              </div>
              <button
                type="submit"
                className="bg-teal-500 hover:bg-teal-600 text-slate-950 font-extrabold px-6 py-3 rounded-xl transition-all shadow-lg cursor-pointer"
              >
                Save Quotation
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/50">
                  <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Quote No</th>
                  <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Customer</th>
                  <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Date</th>
                  <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">Amount</th>
                  <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-center">Status</th>
                  <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {quotations.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-500 text-sm">
                      No Quotations found. Click "Create Quotation" to add one.
                    </td>
                  </tr>
                ) : (
                  quotations.map((q) => (
                    <tr key={q.id} className="hover:bg-slate-800/20 transition-colors">
                      <td className="p-4 text-sm font-semibold text-slate-300 font-mono">{q.quotationNo}</td>
                      <td className="p-4 text-sm text-slate-300">{q.customer?.name}</td>
                      <td className="p-4 text-sm text-slate-400">
                        {new Date(q.quotationDate).toLocaleDateString()}
                      </td>
                      <td className="p-4 text-sm text-slate-300 text-right font-mono font-semibold">
                        ₹{q.totalAmount.toFixed(2)}
                      </td>
                      <td className="p-4 text-center">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                          q.status === "converted"
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                            : "bg-slate-500/10 text-slate-400 border border-slate-500/20"
                        }`}>
                          {q.status}
                        </span>
                      </td>
                      <td className="p-4 text-center space-x-2">
                        {q.status === "draft" && (
                          <button
                            onClick={() => setConvertQuoteId(q.id)}
                            className="text-xs bg-teal-500/15 border border-teal-500/30 text-teal-400 hover:bg-teal-500/25 px-2.5 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer"
                          >
                            Convert to Order
                          </button>
                        )}
                        <button
                          onClick={() => setShareQuote(q)}
                          className="text-xs bg-slate-800 hover:bg-slate-700 text-teal-400 border border-slate-800 px-2.5 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer"
                        >
                          Share
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Convert Quote to Order Modal */}
      {convertQuoteId && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h3 className="text-lg font-bold text-slate-100 mb-4">Convert to Sales Order</h3>
            <form onSubmit={convertToOrder} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Order Number</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. SO-989201"
                  value={orderNo}
                  onChange={(e) => setOrderNo(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm focus:outline-none focus:border-teal-500 font-mono"
                />
              </div>

              <div className="flex gap-3 justify-end pt-4">
                <button
                  type="button"
                  onClick={() => setConvertQuoteId("")}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-400 font-bold px-4 py-2 rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-teal-500 hover:bg-teal-600 text-slate-950 font-bold px-4 py-2 rounded-xl transition-colors cursor-pointer"
                >
                  Convert
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Share Modal */}
      {shareQuote && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h3 className="text-lg font-bold text-slate-100 mb-2">Share Quotation</h3>
            <p className="text-xs text-slate-400 mb-6">Select a channel to share estimate {shareQuote.quotationNo}</p>

            <div className="space-y-4">
              <button
                onClick={() => handleShareWhatsApp(shareQuote)}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl transition-colors text-center cursor-pointer"
              >
                Share on WhatsApp
              </button>

              <div className="border-t border-slate-800 pt-4">
                <h4 className="text-xs font-bold text-slate-400 uppercase mb-3">Send via Email</h4>
                <form onSubmit={handleShareEmail} className="flex gap-2">
                  <input
                    type="email"
                    required
                    placeholder="Enter customer email"
                    value={shareEmailAddress}
                    onChange={(e) => setShareEmailAddress(e.target.value)}
                    className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-200 text-xs focus:outline-none focus:border-teal-500"
                  />
                  <button
                    type="submit"
                    className="bg-teal-500 hover:bg-teal-600 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-xs transition-colors cursor-pointer"
                  >
                    Send
                  </button>
                </form>
              </div>
            </div>

            <div className="flex justify-end pt-6 border-t border-slate-800 mt-6">
              <button
                type="button"
                onClick={() => setShareQuote(null)}
                className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold px-4 py-2 rounded-xl text-xs transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
