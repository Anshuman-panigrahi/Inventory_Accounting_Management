"use client";

import { useEffect, useState } from "react";

interface StockGroup {
  id: string;
  name: string;
}

interface Unit {
  id: string;
  name: string;
}

interface StockItem {
  id: string;
  name: string;
  sku: string;
  purchasePrice: number;
  sellingPrice: number;
  quantity: number;
  stockGroupId: string;
  stockGroup?: StockGroup;
  unitId: string;
  unit?: Unit;
}

export default function StockItemPage() {
  const [items, setItems] = useState<StockItem[]>([]);
  const [groups, setGroups] = useState<StockGroup[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [search, setSearch] = useState("");

  // Form fields
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [purchasePrice, setPurchasePrice] = useState("");
  const [sellingPrice, setSellingPrice] = useState("");
  const [quantity, setQuantity] = useState("");
  const [stockGroupId, setStockGroupId] = useState("");
  const [unitId, setUnitId] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    fetchStockGroups();
    fetchUnits();
    fetchStockItems();
  }, []);

  const getHeaders = () => {
    const token = localStorage.getItem("token") || "";
    // Clean any quotes in token
    const cleanToken = token.replace(/^["']|["']$/g, "").trim();
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${cleanToken}`,
    };
  };

  const fetchStockGroups = async () => {
    try {
      const companyId = localStorage.getItem("companyId") || "";
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/stockgroup?companyId=${companyId}`, {
        headers: getHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setGroups(data);
      }
    } catch (err) {
      console.error("Error fetching stock groups:", err);
    }
  };

  const fetchUnits = async () => {
    try {
      const companyId = localStorage.getItem("companyId") || "";
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/unit/all?companyId=${companyId}`, {
        headers: getHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setUnits(data);
      }
    } catch (err) {
      console.error("Error fetching units:", err);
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
        setItems(data);
      }
    } catch (err) {
      console.error("Error fetching stock items:", err);
    }
  };

  const createStockItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    setIsError(false);

    const companyId = localStorage.getItem("companyId");
    if (!companyId) {
      setMessage("Error: Company ID is missing in localStorage");
      setIsError(true);
      return;
    }

    if (!name || !sku || !purchasePrice || !sellingPrice || !stockGroupId || !unitId) {
      setMessage("Please fill in all required fields.");
      setIsError(true);
      return;
    }

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/stockitem/create`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({
          name,
          sku,
          purchasePrice: parseFloat(purchasePrice),
          sellingPrice: parseFloat(sellingPrice),
          quantity: parseInt(quantity) || 0,
          stockGroupId,
          unitId,
          companyId,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setMessage("Stock Item Created Successfully!");
        setIsError(false);
        // Clear fields
        setName("");
        setSku("");
        setPurchasePrice("");
        setSellingPrice("");
        setQuantity("");
        setStockGroupId("");
        setUnitId("");
        fetchStockItems();
      } else {
        setMessage(data.message || "Failed to create stock item");
        setIsError(true);
      }
    } catch (err: any) {
      setMessage(err.message || "An error occurred");
      setIsError(true);
    }
  };

  const deleteStockItem = async (id: string) => {
    if (!confirm("Are you sure you want to delete this stock item?")) return;

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/stockitem/${id}`, {
        method: "DELETE",
        headers: getHeaders(),
      });

      const data = await res.json();
      if (res.ok) {
        setItems(items.filter((item) => item.id !== id));
      } else {
        alert(data.message || "Failed to delete item");
      }
    } catch (err: any) {
      alert(err.message || "An error occurred");
    }
  };

  // Filter items by search query (case-insensitive search matching name or SKU)
  const filteredItems = items.filter(
    (item) =>
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.sku.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-8 font-sans">
      <div className="max-w-6xl mx-auto">
        {/* Header Section */}
        <header className="mb-10 text-center md:text-left">
          <h1 className="text-4xl font-extrabold bg-gradient-to-r from-teal-400 via-cyan-400 to-indigo-500 bg-clip-text text-transparent mb-2">
            Stock Items Management
          </h1>
          <p className="text-slate-400">
            Create, search, and manage your inventory stock catalog.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Create Stock Item Card Form */}
          <div className="lg:col-span-1 bg-slate-800 border border-slate-700/80 rounded-2xl p-6 shadow-xl relative overflow-hidden backdrop-blur-md">
            <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-teal-500 to-cyan-500" />
            <h2 className="text-xl font-bold text-slate-200 mb-6 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-teal-400 block animate-pulse"></span>
              Add New Stock Item
            </h2>

            {message && (
              <div
                className={`mb-6 p-4 rounded-xl text-sm border font-medium ${
                  isError
                    ? "bg-rose-500/10 border-rose-500/20 text-rose-400"
                    : "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                }`}
              >
                {message}
              </div>
            )}

            <form onSubmit={createStockItem} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Item Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Laptop, Mouse, Rice"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-teal-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  SKU Code *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. LAPTOP001"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-teal-500 transition-colors"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    Purchase Price *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="0.00"
                    value={purchasePrice}
                    onChange={(e) => setPurchasePrice(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-teal-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    Selling Price *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="0.00"
                    value={sellingPrice}
                    onChange={(e) => setSellingPrice(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-teal-500 transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    Initial Quantity
                  </label>
                  <input
                    type="number"
                    placeholder="0"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-teal-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    Stock Unit *
                  </label>
                  <select
                    required
                    value={unitId}
                    onChange={(e) => setUnitId(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:border-teal-500 transition-colors"
                  >
                    <option value="" disabled className="text-slate-500">
                      Select Unit
                    </option>
                    {units.map((unit) => (
                      <option key={unit.id} value={unit.id}>
                        {unit.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Stock Group *
                </label>
                <select
                  required
                  value={stockGroupId}
                  onChange={(e) => setStockGroupId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:border-teal-500 transition-colors"
                >
                  <option value="" disabled className="text-slate-500">
                    Select a Group
                  </option>
                  {groups.map((group) => (
                    <option key={group.id} value={group.id}>
                      {group.name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="w-full mt-6 bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-slate-900 font-bold py-3.5 px-6 rounded-xl transition-all duration-200 shadow-lg shadow-teal-500/15 flex justify-center items-center gap-2 cursor-pointer"
              >
                Create Stock Item
              </button>
            </form>
          </div>

          {/* Catalog & Search Section */}
          <div className="lg:col-span-2 flex flex-col space-y-6">
            {/* Search and Filters Header */}
            <div className="bg-slate-800 border border-slate-700/80 rounded-2xl p-6 shadow-xl backdrop-blur-md">
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </span>
                <input
                  type="text"
                  placeholder="Search by Item Name or SKU code..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-12 pr-4 py-3.5 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-teal-500 transition-colors"
                />
              </div>
            </div>

            {/* Table Card */}
            <div className="bg-slate-800 border border-slate-700/80 rounded-2xl overflow-hidden shadow-xl flex-1 backdrop-blur-md">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-900/60 border-b border-slate-700 text-slate-400 text-xs font-semibold uppercase tracking-wider">
                      <th className="py-4 px-6">Item Details</th>
                      <th className="py-4 px-6">SKU</th>
                      <th className="py-4 px-6 text-right">Purchase Price</th>
                      <th className="py-4 px-6 text-right">Selling Price</th>
                      <th className="py-4 px-6 text-center">Group / Unit</th>
                      <th className="py-4 px-6 text-center">Qty</th>
                      <th className="py-4 px-6 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/60 text-slate-200">
                    {filteredItems.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-750/50 transition-colors">
                        <td className="py-4 px-6">
                          <div className="font-semibold text-slate-100">{item.name}</div>
                        </td>
                        <td className="py-4 px-6 font-mono text-sm text-cyan-400">{item.sku}</td>
                        <td className="py-4 px-6 text-right font-mono text-slate-300">
                          ₹{item.purchasePrice.toFixed(2)}
                        </td>
                        <td className="py-4 px-6 text-right font-mono text-emerald-400 font-medium">
                          ₹{item.sellingPrice.toFixed(2)}
                        </td>
                        <td className="py-4 px-6 text-center space-y-1">
                          <div>
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-500/10 text-indigo-300 border border-indigo-500/10">
                              {item.stockGroup?.name || "N/A"}
                            </span>
                          </div>
                          <div>
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-mono bg-emerald-500/10 text-emerald-300 border border-emerald-500/10">
                              {item.unit?.name || "N/A"}
                            </span>
                          </div>
                        </td>
                        <td className="py-4 px-6 text-center">
                          <span
                            className={`font-semibold font-mono text-sm px-2 py-1 rounded ${
                              item.quantity <= 10
                                ? "text-rose-400 bg-rose-500/5"
                                : "text-slate-200"
                            }`}
                          >
                            {item.quantity}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-center">
                          <button
                            onClick={() => deleteStockItem(item.id)}
                            className="text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 p-2 rounded-xl transition-colors cursor-pointer"
                            title="Delete Stock Item"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </td>
                      </tr>
                    ))}
                    {filteredItems.length === 0 && (
                      <tr>
                        <td colSpan={7} className="py-12 px-6 text-center text-slate-500">
                          <div className="flex flex-col items-center justify-center space-y-3">
                            <svg className="w-12 h-12 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                            </svg>
                            <span>No stock items matched your search query.</span>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
