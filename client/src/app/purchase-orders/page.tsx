"use client";

import { useEffect, useState } from "react";

interface Supplier {
  id: string;
  name: string;
}

interface StockItem {
  id: string;
  name: string;
  purchasePrice: number;
}

interface POItem {
  stockItemId: string;
  quantity: number;
  rate: number;
}

interface PurchaseOrder {
  id: string;
  orderNo: string;
  orderDate: string;
  status: string;
  totalAmount: number;
  supplier: Supplier;
  _count?: { items: number };
}

export default function PurchaseOrdersPage() {
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [stockItems, setStockItems] = useState<StockItem[]>([]);

  // Form Fields
  const [orderNo, setOrderNo] = useState("");
  const [supplierId, setSupplierId] = useState("");
  const [orderDate, setOrderDate] = useState("");
  const [items, setItems] = useState<POItem[]>([{ stockItemId: "", quantity: 1, rate: 0 }]);

  // Dialogs & Status
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [convertPOId, setConvertPOId] = useState("");
  const [billNo, setBillNo] = useState("");

  useEffect(() => {
    fetchPurchaseOrders();
    fetchSuppliers();
    fetchStockItems();
    generateOrderNo();
  }, []);

  const getHeaders = () => {
    const token = localStorage.getItem("token") || "";
    const cleanToken = token.replace(/^["']|["']$/g, "").trim();
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${cleanToken}`,
    };
  };

  const generateOrderNo = () => {
    setOrderNo("PO-" + Math.floor(100000 + Math.random() * 900000));
  };

  const fetchPurchaseOrders = async () => {
    try {
      const companyId = localStorage.getItem("companyId") || "";
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/purchase-order?companyId=${companyId}`, {
        headers: getHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setPurchaseOrders(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchSuppliers = async () => {
    try {
      const companyId = localStorage.getItem("companyId") || "";
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/supplier?companyId=${companyId}`, {
        headers: getHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setSuppliers(data);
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

  const handleItemChange = (index: number, field: keyof POItem, value: any) => {
    const newItems = [...items];
    if (field === "stockItemId") {
      newItems[index].stockItemId = value;
      const matchingItem = stockItems.find((s) => s.id === value);
      if (matchingItem) {
        newItems[index].rate = matchingItem.purchasePrice;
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

  const createPO = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    setIsError(false);

    const companyId = localStorage.getItem("companyId");
    if (!companyId) {
      setMessage("Company ID is missing");
      setIsError(true);
      return;
    }

    if (!supplierId || items.some((item) => !item.stockItemId)) {
      setMessage("Please select a supplier and stock items.");
      setIsError(true);
      return;
    }

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/purchase-order/create`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({
          orderNo,
          supplierId,
          companyId,
          orderDate: orderDate ? new Date(orderDate) : new Date(),
          items,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setMessage("Purchase Order Created Successfully!");
        setIsError(false);
        setSupplierId("");
        setOrderDate("");
        setItems([{ stockItemId: "", quantity: 1, rate: 0 }]);
        generateOrderNo();
        setShowCreate(false);
        fetchPurchaseOrders();
      } else {
        setMessage(data.message || "Failed to create Purchase Order");
        setIsError(true);
      }
    } catch (err: any) {
      setMessage(err.message || "An error occurred");
      setIsError(true);
    }
  };

  const approvePO = async (id: string) => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/purchase-order/${id}/approve`, {
        method: "POST",
        headers: getHeaders(),
      });
      if (res.ok) {
        fetchPurchaseOrders();
      } else {
        const d = await res.json();
        alert(d.message || "Failed to approve");
      }
    } catch (err: any) {
      alert(err.message || "An error occurred");
    }
  };

  const convertToPurchase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!billNo) return;

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/purchase-order/${convertPOId}/convert-to-purchase`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({ billNo }),
      });
      const data = await res.json();
      if (res.ok) {
        alert("Converted to Purchase successfully!");
        setConvertPOId("");
        setBillNo("");
        fetchPurchaseOrders();
      } else {
        alert(data.message || "Failed to convert");
      }
    } catch (err: any) {
      alert(err.message || "An error occurred");
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight">Purchase Orders</h1>
          <p className="text-slate-400 text-sm mt-1">Manage purchase orders, handle approvals, and record bills</p>
        </div>
        <button
          onClick={() => setShowCreate(!showCreate)}
          className="bg-gradient-to-r from-teal-500 to-indigo-500 hover:from-teal-600 hover:to-indigo-600 text-slate-950 font-bold px-5 py-2.5 rounded-xl shadow-lg shadow-teal-500/10 transition-all cursor-pointer"
        >
          {showCreate ? "View POs List" : "Create Purchase Order"}
        </button>
      </div>

      {message && (
        <div className={`p-4 rounded-xl text-sm font-semibold border ${isError ? 'bg-rose-500/10 border-rose-500/30 text-rose-400' : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'}`}>
          {message}
        </div>
      )}

      {showCreate ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
          <h2 className="text-xl font-bold text-slate-100 mb-6">New Purchase Order Form</h2>
          <form onSubmit={createPO} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">PO No</label>
                <input
                  type="text"
                  value={orderNo}
                  readOnly
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm focus:outline-none focus:border-teal-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Select Supplier</label>
                <select
                  value={supplierId}
                  onChange={(e) => setSupplierId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm focus:outline-none focus:border-teal-500"
                >
                  <option value="">Select a Supplier</option>
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">PO Date</label>
                <input
                  type="date"
                  value={orderDate}
                  onChange={(e) => setOrderDate(e.target.value)}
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
                <span className="text-sm font-bold text-slate-400">Total PO Amount:</span>
                <span className="text-2xl font-black text-teal-400 ml-3 font-mono">₹{calculateTotal().toFixed(2)}</span>
              </div>
              <button
                type="submit"
                className="bg-teal-500 hover:bg-teal-600 text-slate-950 font-extrabold px-6 py-3 rounded-xl transition-all shadow-lg cursor-pointer"
              >
                Save Purchase Order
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
                  <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider">PO No</th>
                  <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Supplier</th>
                  <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Date</th>
                  <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">Amount</th>
                  <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-center">Status</th>
                  <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {purchaseOrders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-500 text-sm">
                      No Purchase Orders found. Click "Create Purchase Order" to add one.
                    </td>
                  </tr>
                ) : (
                  purchaseOrders.map((o) => (
                    <tr key={o.id} className="hover:bg-slate-800/20 transition-colors">
                      <td className="p-4 text-sm font-semibold text-slate-300 font-mono">{o.orderNo}</td>
                      <td className="p-4 text-sm text-slate-300">{o.supplier?.name}</td>
                      <td className="p-4 text-sm text-slate-400">
                        {new Date(o.orderDate).toLocaleDateString()}
                      </td>
                      <td className="p-4 text-sm text-slate-300 text-right font-mono font-semibold">
                        ₹{o.totalAmount.toFixed(2)}
                      </td>
                      <td className="p-4 text-center">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                          o.status === "converted"
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                            : o.status === "approved"
                            ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20"
                            : o.status === "cancelled"
                            ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                            : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                        }`}>
                          {o.status}
                        </span>
                      </td>
                      <td className="p-4 text-center space-x-2">
                        {o.status === "draft" && (
                          <button
                            onClick={() => approvePO(o.id)}
                            className="text-xs bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 hover:bg-indigo-500/25 px-2.5 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer"
                          >
                            Approve
                          </button>
                        )}
                        {o.status === "approved" && (
                          <button
                            onClick={() => setConvertPOId(o.id)}
                            className="text-xs bg-teal-500/15 border border-teal-500/30 text-teal-400 hover:bg-teal-500/25 px-2.5 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer"
                          >
                            Convert to Purchase
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Convert PO to Purchase Modal */}
      {convertPOId && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h3 className="text-lg font-bold text-slate-100 mb-4">Record Purchase Bill</h3>
            <form onSubmit={convertToPurchase} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Supplier Bill Number</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. BILL-9908"
                  value={billNo}
                  onChange={(e) => setBillNo(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm focus:outline-none focus:border-teal-500 font-mono"
                />
              </div>

              <div className="flex gap-3 justify-end pt-4">
                <button
                  type="button"
                  onClick={() => setConvertPOId("")}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-400 font-bold px-4 py-2 rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-teal-500 hover:bg-teal-600 text-slate-950 font-bold px-4 py-2 rounded-xl transition-colors cursor-pointer"
                >
                  Convert & Receive
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
