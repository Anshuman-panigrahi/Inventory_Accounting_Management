"use client";

import { useEffect, useState } from "react";

interface Warehouse {
  id: string;
  name: string;
}

interface StockItem {
  id: string;
  name: string;
  quantity: number;
}

interface Adjustment {
  id: string;
  adjustmentNo: string;
  quantity: number;
  reason: string;
  date: string;
  stockItem: { name: string; sku: string };
}

export default function StockAdjustmentsPage() {
  const [adjustments, setAdjustments] = useState<Adjustment[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [stockItems, setStockItems] = useState<StockItem[]>([]);

  // Form Fields
  const [adjustmentNo, setAdjustmentNo] = useState("");
  const [warehouseId, setWarehouseId] = useState("");
  const [stockItemId, setStockItemId] = useState("");
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState(""); // Damaged Stock, Expired Stock, Manual Adjustment

  // Status
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [showCreate, setShowCreate] = useState(false);

  useEffect(() => {
    fetchAdjustments();
    fetchWarehouses();
    fetchStockItems();
    generateAdjustmentNo();
  }, []);

  const getHeaders = () => {
    const token = localStorage.getItem("token") || "";
    const cleanToken = token.replace(/^["']|["']$/g, "").trim();
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${cleanToken}`,
    };
  };

  const generateAdjustmentNo = () => {
    setAdjustmentNo("ADJ-" + Math.floor(100000 + Math.random() * 900000));
  };

  const fetchAdjustments = async () => {
    try {
      const companyId = localStorage.getItem("companyId") || "";
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/inventory/adjust?companyId=${companyId}`, {
        headers: getHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setAdjustments(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchWarehouses = async () => {
    try {
      const companyId = localStorage.getItem("companyId") || "";
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/warehouse?companyId=${companyId}`, {
        headers: getHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setWarehouses(data);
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

  const handleCreateAdjustment = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    setIsError(false);

    const companyId = localStorage.getItem("companyId");
    if (!companyId || !adjustmentNo || !warehouseId || !stockItemId || !quantity || !reason) {
      setMessage("Please fill in all fields.");
      setIsError(true);
      return;
    }

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/inventory/adjust/adjust`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({
          adjustmentNo,
          warehouseId,
          stockItemId,
          quantity: parseInt(quantity),
          reason,
          companyId,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setMessage("Stock Adjusted successfully!");
        setWarehouseId("");
        setStockItemId("");
        setQuantity("");
        setReason("");
        generateAdjustmentNo();
        setShowCreate(false);
        fetchAdjustments();
      } else {
        setMessage(data.message || "Adjustment failed");
        setIsError(true);
      }
    } catch (err: any) {
      setMessage(err.message || "An error occurred");
      setIsError(true);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight">Stock Adjustments</h1>
          <p className="text-slate-400 text-sm mt-1">Deduct damaged or expired stock, and log manual reconciliations</p>
        </div>
        <button
          onClick={() => setShowCreate(!showCreate)}
          className="bg-gradient-to-r from-teal-500 to-indigo-500 hover:from-teal-600 hover:to-indigo-600 text-slate-950 font-bold px-5 py-2.5 rounded-xl shadow-lg shadow-teal-500/10 transition-all cursor-pointer"
        >
          {showCreate ? "View Adjustments List" : "Adjust Stock"}
        </button>
      </div>

      {message && (
        <div className={`p-4 rounded-xl text-sm font-semibold border ${isError ? 'bg-rose-500/10 border-rose-500/30 text-rose-400' : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'}`}>
          {message}
        </div>
      )}

      {showCreate ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl max-w-3xl mx-auto">
          <h2 className="text-xl font-bold text-slate-100 mb-6">New Stock Adjustment</h2>
          <form onSubmit={handleCreateAdjustment} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Adjustment No</label>
                <input
                  type="text"
                  value={adjustmentNo}
                  readOnly
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm focus:outline-none focus:border-teal-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Select Warehouse</label>
                <select
                  value={warehouseId}
                  onChange={(e) => setWarehouseId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm focus:outline-none focus:border-teal-500"
                >
                  <option value="">Select Warehouse</option>
                  {warehouses.map((w) => (
                    <option key={w.id} value={w.id}>{w.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Select Stock Item</label>
                <select
                  value={stockItemId}
                  onChange={(e) => setStockItemId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm focus:outline-none focus:border-teal-500"
                >
                  <option value="">Select Item</option>
                  {stockItems.map((s) => (
                    <option key={s.id} value={s.id}>{s.name} (Global qty: {s.quantity})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">
                  Adjustment Qty (use negative for deduction, positive for addition)
                </label>
                <input
                  type="number"
                  required
                  placeholder="e.g. -5 for damage, 3 for count addition"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm focus:outline-none focus:border-teal-500 text-center"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Adjustment Reason</label>
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm focus:outline-none focus:border-teal-500"
                >
                  <option value="">Select a Reason</option>
                  <option value="Damaged Stock">Damaged Stock</option>
                  <option value="Expired Stock">Expired Stock</option>
                  <option value="Manual Adjustment">Manual Adjustment / Recount</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-slate-800">
              <button
                type="submit"
                className="bg-teal-500 hover:bg-teal-600 text-slate-950 font-extrabold px-6 py-3 rounded-xl transition-all shadow-lg cursor-pointer"
              >
                Log Adjustment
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
                  <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Adjustment No</th>
                  <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider font-semibold">Stock Item</th>
                  <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Date</th>
                  <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">Qty</th>
                  <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {adjustments.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-slate-500 text-sm">
                      No stock adjustments logged yet. Click "Adjust Stock" to create one.
                    </td>
                  </tr>
                ) : (
                  adjustments.map((a) => (
                    <tr key={a.id} className="hover:bg-slate-800/20 transition-colors">
                      <td className="p-4 text-sm font-semibold text-slate-300 font-mono">{a.adjustmentNo}</td>
                      <td className="p-4 text-sm text-slate-300">
                        {a.stockItem?.name}
                        <span className="block text-xs text-slate-500 font-mono mt-0.5">{a.stockItem?.sku}</span>
                      </td>
                      <td className="p-4 text-sm text-slate-400">
                        {new Date(a.date).toLocaleDateString()}
                      </td>
                      <td className={`p-4 text-sm text-right font-mono font-bold ${
                        a.quantity > 0 ? "text-emerald-400" : "text-rose-400"
                      }`}>
                        {a.quantity > 0 ? `+${a.quantity}` : a.quantity}
                      </td>
                      <td className="p-4 text-sm text-slate-400">{a.reason}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
