"use client";

import { useEffect, useState } from "react";

interface Customer {
  id: string;
  name: string;
  address: string;
  mobile: string;
}

interface StockItem {
  id: string;
  name: string;
  sellingPrice: number;
}

interface ChallanItem {
  stockItemId: string;
  quantity: number;
  rate: number;
}

interface DeliveryChallan {
  id: string;
  challanNo: string;
  challanDate: string;
  status: string;
  totalAmount: number;
  customer: Customer;
  items: Array<{
    id: string;
    quantity: number;
    rate: number;
    amount: number;
    stockItem: { name: string; sku: string };
  }>;
}

export default function DeliveryChallansPage() {
  const [challans, setChallans] = useState<DeliveryChallan[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [stockItems, setStockItems] = useState<StockItem[]>([]);

  // Form Fields
  const [challanNo, setChallanNo] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [challanDate, setChallanDate] = useState("");
  const [items, setItems] = useState<ChallanItem[]>([{ stockItemId: "", quantity: 1, rate: 0 }]);

  // Dialogs & Status
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [printChallan, setPrintChallan] = useState<DeliveryChallan | null>(null);

  useEffect(() => {
    fetchChallans();
    fetchCustomers();
    fetchStockItems();
    generateChallanNo();
  }, []);

  const getHeaders = () => {
    const token = localStorage.getItem("token") || "";
    const cleanToken = token.replace(/^["']|["']$/g, "").trim();
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${cleanToken}`,
    };
  };

  const generateChallanNo = () => {
    setChallanNo("DC-" + Math.floor(100000 + Math.random() * 900000));
  };

  const fetchChallans = async () => {
    try {
      const companyId = localStorage.getItem("companyId") || "";
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/challan?companyId=${companyId}`, {
        headers: getHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setChallans(data);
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

  const handleItemChange = (index: number, field: keyof ChallanItem, value: any) => {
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

  const createChallan = async (e: React.FormEvent) => {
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
      setMessage("Please select a customer and stock items.");
      setIsError(true);
      return;
    }

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/challan/create`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({
          challanNo,
          customerId,
          companyId,
          challanDate: challanDate ? new Date(challanDate) : new Date(),
          items,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setMessage("Delivery Challan Created Successfully!");
        setIsError(false);
        setCustomerId("");
        setChallanDate("");
        setItems([{ stockItemId: "", quantity: 1, rate: 0 }]);
        generateChallanNo();
        setShowCreate(false);
        fetchChallans();
      } else {
        setMessage(data.message || "Failed to create Delivery Challan");
        setIsError(true);
      }
    } catch (err: any) {
      setMessage(err.message || "An error occurred");
      setIsError(true);
    }
  };

  const updateStatus = async (id: string, status: string) => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/challan/${id}/status`, {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        fetchChallans();
      } else {
        const d = await res.json();
        alert(d.message || "Failed to update status");
      }
    } catch (err: any) {
      alert(err.message || "An error occurred");
    }
  };

  const openPrint = async (id: string) => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/challan/${id}`, {
        headers: getHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setPrintChallan(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const triggerPrintWindow = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex justify-between items-center print:hidden">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight">Delivery Challans</h1>
          <p className="text-slate-400 text-sm mt-1">Generate challans, print documents, and track delivery status</p>
        </div>
        <button
          onClick={() => setShowCreate(!showCreate)}
          className="bg-gradient-to-r from-teal-500 to-indigo-500 hover:from-teal-600 hover:to-indigo-600 text-slate-950 font-bold px-5 py-2.5 rounded-xl shadow-lg shadow-teal-500/10 transition-all cursor-pointer"
        >
          {showCreate ? "View Challans List" : "Generate Challan"}
        </button>
      </div>

      {message && (
        <div className="p-4 rounded-xl text-sm font-semibold border bg-emerald-500/10 border-emerald-500/30 text-emerald-400 print:hidden">
          {message}
        </div>
      )}

      {showCreate ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl print:hidden">
          <h2 className="text-xl font-bold text-slate-100 mb-6">New Delivery Challan</h2>
          <form onSubmit={createChallan} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Challan No</label>
                <input
                  type="text"
                  value={challanNo}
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
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Challan Date</label>
                <input
                  type="date"
                  value={challanDate}
                  onChange={(e) => setChallanDate(e.target.value)}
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
                <span className="text-sm font-bold text-slate-400">Total Challan Value:</span>
                <span className="text-2xl font-black text-teal-400 ml-3 font-mono">₹{calculateTotal().toFixed(2)}</span>
              </div>
              <button
                type="submit"
                className="bg-teal-500 hover:bg-teal-600 text-slate-950 font-extrabold px-6 py-3 rounded-xl transition-all shadow-lg cursor-pointer"
              >
                Save Challan
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden print:hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/50">
                  <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Challan No</th>
                  <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Customer</th>
                  <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Date</th>
                  <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">Amount</th>
                  <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-center">Status</th>
                  <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {challans.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-500 text-sm">
                      No Delivery Challans found. Click "Generate Challan" to add one.
                    </td>
                  </tr>
                ) : (
                  challans.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-800/20 transition-colors">
                      <td className="p-4 text-sm font-semibold text-slate-300 font-mono">{c.challanNo}</td>
                      <td className="p-4 text-sm text-slate-300">{c.customer?.name}</td>
                      <td className="p-4 text-sm text-slate-400">
                        {new Date(c.challanDate).toLocaleDateString()}
                      </td>
                      <td className="p-4 text-sm text-slate-300 text-right font-mono font-semibold">
                        ₹{c.totalAmount.toFixed(2)}
                      </td>
                      <td className="p-4 text-center">
                        <select
                          value={c.status}
                          disabled={c.status === "cancelled"}
                          onChange={(e) => updateStatus(c.id, e.target.value)}
                          className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1 text-slate-200 text-xs font-semibold focus:outline-none"
                        >
                          <option value="pending">Pending</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td className="p-4 text-center">
                        <button
                          onClick={() => openPrint(c.id)}
                          className="text-xs bg-slate-800 hover:bg-slate-700 text-teal-400 px-3 py-1.5 rounded-lg font-bold transition-colors cursor-pointer"
                        >
                          View & Print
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

      {/* Print View modal */}
      {printChallan && (
        <div className="fixed inset-0 bg-slate-950 flex flex-col justify-start z-50 overflow-y-auto p-8 print:p-0 print:static print:bg-white print:text-black">
          <div className="w-full max-w-4xl mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl print:border-none print:shadow-none print:bg-white print:p-0">
            <div className="flex justify-between items-center pb-6 border-b border-slate-800 print:border-slate-300">
              <div>
                <h2 className="text-2xl font-black text-teal-400 print:text-black">DELIVERY CHALLAN</h2>
                <p className="text-slate-400 text-xs mt-1 print:text-slate-600">SmartERP Delivery Slip</p>
              </div>
              <div className="text-right">
                <span className="text-sm font-bold text-slate-300 print:text-black font-mono">#{printChallan.challanNo}</span>
                <p className="text-xs text-slate-400 print:text-slate-600 mt-1">
                  Date: {new Date(printChallan.challanDate).toLocaleDateString()}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-8 py-6 text-sm">
              <div>
                <h4 className="font-bold text-slate-400 print:text-slate-600 uppercase text-xs mb-2">Delivery To:</h4>
                <p className="font-bold text-slate-200 print:text-black">{printChallan.customer?.name}</p>
                <p className="text-slate-400 print:text-slate-700 mt-1">{printChallan.customer?.address}</p>
                <p className="text-slate-400 print:text-slate-700">Mob: {printChallan.customer?.mobile}</p>
              </div>
              <div className="text-right">
                <h4 className="font-bold text-slate-400 print:text-slate-600 uppercase text-xs mb-2">Status:</h4>
                <span className="text-xs font-bold uppercase text-teal-400 print:text-black">{printChallan.status}</span>
              </div>
            </div>

            <table className="w-full text-left border-collapse mt-6">
              <thead>
                <tr className="border-b border-slate-800 print:border-slate-300 bg-slate-950/45 print:bg-slate-100">
                  <th className="p-3 text-xs font-bold text-slate-400 print:text-slate-600 uppercase">Item Description</th>
                  <th className="p-3 text-xs font-bold text-slate-400 print:text-slate-600 uppercase text-center w-24">Qty</th>
                  <th className="p-3 text-xs font-bold text-slate-400 print:text-slate-600 uppercase text-right w-32">Rate</th>
                  <th className="p-3 text-xs font-bold text-slate-400 print:text-slate-600 uppercase text-right w-36">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40 print:divide-slate-300">
                {printChallan.items.map((item) => (
                  <tr key={item.id}>
                    <td className="p-3 text-sm text-slate-300 print:text-black font-semibold">
                      {item.stockItem?.name}
                      <span className="block text-xs text-slate-500 font-mono mt-0.5">{item.stockItem?.sku}</span>
                    </td>
                    <td className="p-3 text-sm text-slate-300 print:text-black text-center">{item.quantity}</td>
                    <td className="p-3 text-sm text-slate-300 print:text-black text-right font-mono">₹{item.rate.toFixed(2)}</td>
                    <td className="p-3 text-sm text-slate-300 print:text-black text-right font-mono font-semibold">₹{item.amount.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="flex justify-between items-start pt-6 border-t border-slate-800 print:border-slate-300 mt-6">
              <div>
                <p className="text-xs text-slate-500 print:text-slate-600">Thank you for choosing our services.</p>
              </div>
              <div className="text-right">
                <span className="text-xs text-slate-400 print:text-slate-600 font-bold uppercase">Grand Total</span>
                <p className="text-2xl font-black text-teal-400 print:text-black font-mono mt-1">₹{printChallan.totalAmount.toFixed(2)}</p>
              </div>
            </div>

            <div className="flex gap-4 justify-end mt-12 print:hidden">
              <button
                onClick={() => setPrintChallan(null)}
                className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold px-5 py-2.5 rounded-xl cursor-pointer"
              >
                Close Print View
              </button>
              <button
                onClick={triggerPrintWindow}
                className="bg-teal-500 hover:bg-teal-600 text-slate-950 font-bold px-5 py-2.5 rounded-xl shadow-lg cursor-pointer"
              >
                Print Challan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
