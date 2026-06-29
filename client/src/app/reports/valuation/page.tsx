"use client";

import { useEffect, useState } from "react";

interface ValuationItem {
  id: string;
  name: string;
  sku: string;
  quantity: number;
  unit: string;
  defaultPrice: number;
  averageCost: number;
  averageValuation: number;
  fifoCost: number;
  fifoValuation: number;
}

export default function ValuationReportPage() {
  const [report, setReport] = useState<ValuationItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchValuationReport();
  }, []);

  const getHeaders = () => {
    const token = localStorage.getItem("token") || "";
    const cleanToken = token.replace(/^["']|["']$/g, "").trim();
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${cleanToken}`,
    };
  };

  const fetchValuationReport = async () => {
    try {
      setLoading(true);
      const companyId = localStorage.getItem("companyId") || "";
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/inventory/valuation/report?companyId=${companyId}`, {
        headers: getHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setReport(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const calculateTotals = () => {
    let totalQty = 0;
    let totalDefaultValue = 0;
    let totalAverageValue = 0;
    let totalFifoValue = 0;

    report.forEach((item) => {
      totalQty += item.quantity;
      totalDefaultValue += item.quantity * item.defaultPrice;
      totalAverageValue += item.averageValuation;
      totalFifoValue += item.fifoValuation;
    });

    return {
      totalQty,
      totalDefaultValue,
      totalAverageValue,
      totalFifoValue,
    };
  };

  const totals = calculateTotals();

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight">Inventory Valuation</h1>
          <p className="text-slate-400 text-sm mt-1">Real-time inventory asset values using FIFO and Average Cost methods</p>
        </div>
        <button
          onClick={fetchValuationReport}
          className="bg-slate-800 hover:bg-slate-700 text-teal-400 font-bold border border-slate-800 px-4 py-2 rounded-xl transition-all cursor-pointer"
        >
          Refresh Data
        </button>
      </div>

      {loading ? (
        <div className="text-center py-20 text-slate-500 text-sm">
          Loading valuation data... Please wait.
        </div>
      ) : (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Quantity</span>
              <p className="text-2xl font-black text-slate-100 font-mono mt-2">{totals.totalQty}</p>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Default Valuation</span>
              <p className="text-2xl font-black text-slate-100 font-mono mt-2">₹{totals.totalDefaultValue.toFixed(2)}</p>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl border-l-4 border-l-teal-500">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Average Cost Valuation</span>
              <p className="text-2xl font-black text-teal-400 font-mono mt-2 font-bold">₹{totals.totalAverageValue.toFixed(2)}</p>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl border-l-4 border-l-indigo-500">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">FIFO Valuation</span>
              <p className="text-2xl font-black text-indigo-400 font-mono mt-2 font-bold">₹{totals.totalFifoValue.toFixed(2)}</p>
            </div>
          </div>

          {/* Valuation Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/50">
                    <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider">SKU</th>
                    <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider font-semibold">Stock Item</th>
                    <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-center">Qty</th>
                    <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">Default Cost</th>
                    <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">Avg Unit Cost</th>
                    <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">Avg Valuation</th>
                    <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">FIFO Unit Cost</th>
                    <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">FIFO Valuation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {report.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="p-8 text-center text-slate-500 text-sm">
                        No stock items found to evaluate.
                      </td>
                    </tr>
                  ) : (
                    report.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-800/20 transition-colors">
                        <td className="p-4 text-xs font-mono text-slate-400">{item.sku}</td>
                        <td className="p-4 text-sm font-semibold text-slate-300">
                          {item.name}
                          <span className="text-[10px] text-slate-500 ml-1.5 bg-slate-950 border border-slate-850 px-1 py-0.5 rounded font-bold uppercase">
                            {item.unit}
                          </span>
                        </td>
                        <td className="p-4 text-sm text-slate-300 text-center font-mono font-semibold">{item.quantity}</td>
                        <td className="p-4 text-sm text-slate-400 text-right font-mono">₹{item.defaultPrice.toFixed(2)}</td>
                        <td className="p-4 text-sm text-slate-400 text-right font-mono">₹{item.averageCost.toFixed(2)}</td>
                        <td className="p-4 text-sm text-teal-400 text-right font-mono font-semibold">₹{item.averageValuation.toFixed(2)}</td>
                        <td className="p-4 text-sm text-slate-400 text-right font-mono">₹{item.fifoCost.toFixed(2)}</td>
                        <td className="p-4 text-sm text-indigo-400 text-right font-mono font-semibold">₹{item.fifoValuation.toFixed(2)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
