"use client";

import { useEffect, useState } from "react";

interface Warehouse {
  id: string;
  name: string;
  address: string;
}

interface StockItem {
  id: string;
  name: string;
}

interface WarehouseStockItem {
  stockItemId: string;
  name: string;
  sku: string;
  quantity: number;
  unit: string;
}

interface WarehouseReport {
  warehouseId: string;
  warehouseName: string;
  address: string;
  items: WarehouseStockItem[];
}

export default function WarehousesPage() {
  const [activeTab, setActiveTab] = useState<"warehouses" | "transfer" | "report">("warehouses");

  // Data Lists
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [stockItems, setStockItems] = useState<StockItem[]>([]);
  const [stockReport, setStockReport] = useState<WarehouseReport[]>([]);

  // Warehouse Form
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");

  // Transfer Form
  const [transferNo, setTransferNo] = useState("");
  const [sourceWarehouseId, setSourceWarehouseId] = useState("");
  const [targetWarehouseId, setTargetWarehouseId] = useState("");
  const [stockItemId, setStockItemId] = useState("");
  const [transferQty, setTransferQty] = useState("");

  // Status
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    fetchWarehouses();
    fetchStockItems();
    fetchStockReport();
    generateTransferNo();
  }, []);

  const getHeaders = () => {
    const token = localStorage.getItem("token") || "";
    const cleanToken = token.replace(/^["']|["']$/g, "").trim();
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${cleanToken}`,
    };
  };

  const generateTransferNo = () => {
    setTransferNo("TR-" + Math.floor(100000 + Math.random() * 900000));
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

  const fetchStockReport = async () => {
    try {
      const companyId = localStorage.getItem("companyId") || "";
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/warehouse/stock-report?companyId=${companyId}`, {
        headers: getHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setStockReport(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateWarehouse = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    setIsError(false);

    const companyId = localStorage.getItem("companyId");
    if (!companyId || !name || !address) {
      setMessage("Please fill in all fields.");
      setIsError(true);
      return;
    }

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/warehouse/create`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({ name, address, companyId }),
      });
      const data = await res.json();
      if (res.ok) {
        setMessage("Warehouse Created successfully!");
        setName("");
        setAddress("");
        fetchWarehouses();
        fetchStockReport();
      } else {
        setMessage(data.message || "Failed to create warehouse");
        setIsError(true);
      }
    } catch (err: any) {
      setMessage(err.message || "An error occurred");
      setIsError(true);
    }
  };

  const handleTransferStock = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    setIsError(false);

    const companyId = localStorage.getItem("companyId");
    if (!companyId || !transferNo || !sourceWarehouseId || !targetWarehouseId || !stockItemId || !transferQty) {
      setMessage("Please fill in all fields.");
      setIsError(true);
      return;
    }

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/warehouse/transfer`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({
          transferNo,
          sourceWarehouseId,
          targetWarehouseId,
          stockItemId,
          quantity: parseInt(transferQty),
          companyId,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setMessage("Stock transferred successfully!");
        setSourceWarehouseId("");
        setTargetWarehouseId("");
        setStockItemId("");
        setTransferQty("");
        generateTransferNo();
        fetchStockReport();
      } else {
        setMessage(data.message || "Transfer failed");
        setIsError(true);
      }
    } catch (err: any) {
      setMessage(err.message || "An error occurred");
      setIsError(true);
    }
  };

  const handleDeleteWarehouse = async (id: string) => {
    if (!confirm("Are you sure? This will delete the warehouse.")) return;
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/warehouse/${id}`, {
        method: "DELETE",
        headers: getHeaders(),
      });
      if (res.ok) {
        fetchWarehouses();
        fetchStockReport();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight">Warehouse Management</h1>
        <p className="text-slate-400 text-sm mt-1">Manage multiple warehouses, log stock transfers, and view stock reports</p>
      </div>

      <div className="flex border-b border-slate-800 gap-4">
        <button
          onClick={() => { setActiveTab("warehouses"); setMessage(""); }}
          className={`pb-4 text-sm font-bold border-b-2 transition-all cursor-pointer ${
            activeTab === "warehouses" ? "border-teal-500 text-teal-400" : "border-transparent text-slate-400 hover:text-slate-300"
          }`}
        >
          Warehouses List
        </button>
        <button
          onClick={() => { setActiveTab("transfer"); setMessage(""); }}
          className={`pb-4 text-sm font-bold border-b-2 transition-all cursor-pointer ${
            activeTab === "transfer" ? "border-teal-500 text-teal-400" : "border-transparent text-slate-400 hover:text-slate-300"
          }`}
        >
          Stock Transfer
        </button>
        <button
          onClick={() => { setActiveTab("report"); setMessage(""); }}
          className={`pb-4 text-sm font-bold border-b-2 transition-all cursor-pointer ${
            activeTab === "report" ? "border-teal-500 text-teal-400" : "border-transparent text-slate-400 hover:text-slate-300"
          }`}
        >
          Warehouse Stock Report
        </button>
      </div>

      {message && (
        <div className={`p-4 rounded-xl text-sm font-semibold border ${isError ? 'bg-rose-500/10 border-rose-500/30 text-rose-400' : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'}`}>
          {message}
        </div>
      )}

      {activeTab === "warehouses" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
            <h3 className="text-lg font-bold text-slate-200">Active Warehouses</h3>
            <div className="space-y-4">
              {warehouses.length === 0 ? (
                <p className="text-slate-500 text-sm">No warehouses created yet.</p>
              ) : (
                warehouses.map((w) => (
                  <div key={w.id} className="flex justify-between items-center p-4 bg-slate-950 border border-slate-800 rounded-xl">
                    <div>
                      <h4 className="font-bold text-slate-200 text-sm">{w.name}</h4>
                      <p className="text-xs text-slate-400 mt-1">{w.address}</p>
                    </div>
                    <button
                      onClick={() => handleDeleteWarehouse(w.id)}
                      className="text-xs text-rose-500 hover:bg-rose-500/15 border border-transparent hover:border-rose-500/20 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl h-fit">
            <h3 className="text-lg font-bold text-slate-200 mb-4">Add Warehouse</h3>
            <form onSubmit={handleCreateWarehouse} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Warehouse Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Central Hub, Mumbai Depot"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-200 text-sm focus:outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Address</label>
                <input
                  type="text"
                  required
                  placeholder="Street details, State"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-200 text-sm focus:outline-none focus:border-teal-500"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-teal-500 hover:bg-teal-600 text-slate-950 font-bold py-2.5 rounded-xl transition-all cursor-pointer"
              >
                Create Warehouse
              </button>
            </form>
          </div>
        </div>
      )}

      {activeTab === "transfer" && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl max-w-3xl mx-auto">
          <h3 className="text-lg font-bold text-slate-200 mb-6">Stock Transfer Form</h3>
          <form onSubmit={handleTransferStock} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Transfer No</label>
                <input
                  type="text"
                  value={transferNo}
                  readOnly
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm focus:outline-none focus:border-teal-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Select Stock Item</label>
                <select
                  value={stockItemId}
                  onChange={(e) => setStockItemId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm focus:outline-none focus:border-teal-500"
                >
                  <option value="">Select Item</option>
                  {stockItems.map((item) => (
                    <option key={item.id} value={item.id}>{item.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Source Warehouse</label>
                <select
                  value={sourceWarehouseId}
                  onChange={(e) => setSourceWarehouseId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm focus:outline-none focus:border-teal-500"
                >
                  <option value="">Select Source Warehouse</option>
                  {warehouses.map((w) => (
                    <option key={w.id} value={w.id}>{w.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Target Warehouse</label>
                <select
                  value={targetWarehouseId}
                  onChange={(e) => setTargetWarehouseId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm focus:outline-none focus:border-teal-500"
                >
                  <option value="">Select Target Warehouse</option>
                  {warehouses.map((w) => (
                    <option key={w.id} value={w.id}>{w.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Transfer Quantity</label>
                <input
                  type="number"
                  required
                  placeholder="Quantity to transfer"
                  value={transferQty}
                  onChange={(e) => setTransferQty(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm focus:outline-none focus:border-teal-500 text-center"
                />
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-slate-800">
              <button
                type="submit"
                className="bg-teal-500 hover:bg-teal-600 text-slate-950 font-extrabold px-6 py-3 rounded-xl transition-all shadow-lg cursor-pointer"
              >
                Log Stock Transfer
              </button>
            </div>
          </form>
        </div>
      )}

      {activeTab === "report" && (
        <div className="space-y-8">
          {stockReport.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center text-slate-500 text-sm">
              No warehouses or stocks reports available.
            </div>
          ) : (
            stockReport.map((wReport) => (
              <div key={wReport.warehouseId} className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
                <div className="px-6 py-4 bg-slate-950/60 border-b border-slate-800">
                  <h3 className="font-extrabold text-slate-100 text-base">{wReport.warehouseName}</h3>
                  <p className="text-xs text-slate-400 mt-0.5">{wReport.address}</p>
                </div>
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-950/20">
                      <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider">SKU</th>
                      <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider font-semibold">Stock Item Name</th>
                      <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-right w-44">Available Quantity</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/50">
                    {wReport.items.length === 0 ? (
                      <tr>
                        <td colSpan={3} className="p-6 text-center text-slate-500 text-xs">
                          No stock in this warehouse.
                        </td>
                      </tr>
                    ) : (
                      wReport.items.map((item) => (
                        <tr key={item.stockItemId} className="hover:bg-slate-800/10">
                          <td className="p-4 text-xs font-mono text-slate-400">{item.sku}</td>
                          <td className="p-4 text-sm font-semibold text-slate-200">{item.name}</td>
                          <td className="p-4 text-sm text-slate-300 text-right font-mono font-bold">
                            {item.quantity} <span className="text-xs font-semibold text-slate-500 ml-1">{item.unit}</span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
