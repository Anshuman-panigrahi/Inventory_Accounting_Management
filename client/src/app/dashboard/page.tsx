"use client";

import { useEffect, useState } from "react";
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  Truck, 
  Package, 
  AlertTriangle, 
  DollarSign, 
  PlusCircle, 
  ArrowRight,
  RefreshCw,
  Info
} from "lucide-react";
import Link from "next/link";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer, 
  AreaChart, 
  Area 
} from "recharts";

// Interfaces
interface SummaryData {
  totalSales: number;
  totalSalesCount: number;
  totalPurchases: number;
  totalPurchasesCount: number;
  totalCustomers: number;
  totalSuppliers: number;
  totalProducts: number;
  lowStockItems: number;
}

interface ChartData {
  month: string;
  sales: number;
  purchases: number;
}

interface TopProduct {
  name: string;
  totalQuantity: number;
  totalAmount: number;
}

// Mock Data for Demo Mode
const mockSummary: SummaryData = {
  totalSales: 482500,
  totalSalesCount: 142,
  totalPurchases: 320400,
  totalPurchasesCount: 89,
  totalCustomers: 48,
  totalSuppliers: 16,
  totalProducts: 124,
  lowStockItems: 8,
};

const mockChartData: ChartData[] = [
  { month: "Jan 2026", sales: 35000, purchases: 28000 },
  { month: "Feb 2026", sales: 42000, purchases: 31000 },
  { month: "Mar 2026", sales: 38000, purchases: 29000 },
  { month: "Apr 2026", sales: 48000, purchases: 35000 },
  { month: "May 2026", sales: 55000, purchases: 42000 },
  { month: "Jun 2026", sales: 62000, purchases: 45000 },
];

const mockTopProducts: TopProduct[] = [
  { name: "Premium Wireless Headset", totalQuantity: 140, totalAmount: 70000 },
  { name: "Mechanical Gaming Keyboard", totalQuantity: 95, totalAmount: 47500 },
  { name: "Ergonomic Office Chair", totalQuantity: 30, totalAmount: 45000 },
  { name: "Ultra-Wide Gaming Monitor", totalQuantity: 18, totalAmount: 36000 },
  { name: "USB-C Multiport Adapter", totalQuantity: 120, totalAmount: 24000 },
];

export default function DashboardPage() {
  const [isMounted, setIsMounted] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  const [summary, setSummary] = useState<SummaryData>(mockSummary);
  const [chartData, setChartData] = useState<ChartData[]>(mockChartData);
  const [topProducts, setTopProducts] = useState<TopProduct[]>(mockTopProducts);
  
  const [companyName, setCompanyName] = useState("Demo Company");

  useEffect(() => {
    setIsMounted(true);
    const token = localStorage.getItem("token");
    const companyId = localStorage.getItem("companyId");
    const storedCompanyName = localStorage.getItem("companyName");

    if (storedCompanyName) {
      setCompanyName(storedCompanyName.replace(/^["']|["']$/g, "").trim());
    }

    if (!token || !companyId) {
      setIsDemoMode(true);
      setLoading(false);
    } else {
      fetchDashboardData(companyId, token);
    }
  }, []);

  const getHeaders = (token: string) => {
    const cleanToken = token.replace(/^["']|["']$/g, "").trim();
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${cleanToken}`,
    };
  };

  const fetchDashboardData = async (companyId: string, token: string) => {
    setLoading(true);
    setError("");
    try {
      // Clean companyId
      const cleanCompanyId = companyId.replace(/^["']|["']$/g, "").trim();
      const headers = getHeaders(token);

      const [summaryRes, chartRes, productsRes] = await Promise.all([
        fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/dashboard/summary?companyId=${cleanCompanyId}`, { headers }),
        fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/dashboard/sales-chart?companyId=${cleanCompanyId}`, { headers }),
        fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/dashboard/top-products?companyId=${cleanCompanyId}`, { headers }),
      ]);

      if (summaryRes.ok) {
        const data = await summaryRes.json();
        setSummary(data);
      }
      if (chartRes.ok) {
        const data = await chartRes.json();
        if (data && data.length > 0) setChartData(data);
      }
      if (productsRes.ok) {
        const data = await productsRes.json();
        if (data && data.length > 0) setTopProducts(data);
      }
      
      setIsDemoMode(false);
    } catch (err: any) {
      console.error("Error fetching dashboard data:", err);
      setError("Could not connect to backend server. Operating in Demo Mode.");
      setIsDemoMode(true);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    const token = localStorage.getItem("token");
    const companyId = localStorage.getItem("companyId");
    if (token && companyId) {
      fetchDashboardData(companyId, token);
    } else {
      // In demo mode, refresh simply updates mock stats slightly to show interactivity
      setSummary(prev => ({
        ...prev,
        totalSales: prev.totalSales + Math.floor(Math.random() * 5000),
        totalPurchases: prev.totalPurchases + Math.floor(Math.random() * 3000),
      }));
    }
  };

  if (!isMounted) return null;

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-6 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Top Header */}
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-extrabold bg-gradient-to-r from-teal-400 via-cyan-400 to-indigo-500 bg-clip-text text-transparent">
                ERP Dashboard
              </h1>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                isDemoMode ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
              }`}>
                {isDemoMode ? "Demo Mode" : "Live"}
              </span>
            </div>
            <p className="text-slate-400 mt-1">
              Welcome back to <span className="font-semibold text-teal-400">{companyName}</span>. Here is your business overview.
            </p>
          </div>

          <div className="flex items-center gap-3 self-end md:self-center">
            {isDemoMode && (
              <div className="text-xs text-amber-400/80 bg-amber-500/5 px-3 py-1.5 rounded-xl border border-amber-500/10 flex items-center gap-2 max-w-sm">
                <Info size={14} className="flex-shrink-0" />
                <span>Local storage keys missing. Log in to load live data.</span>
              </div>
            )}
            <button
              onClick={handleRefresh}
              className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 cursor-pointer shadow-md hover:scale-[1.02]"
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>
        </header>

        {/* Info Banner if Error */}
        {error && (
          <div className="p-4 bg-rose-500/10 border border-rose-500/25 rounded-2xl text-rose-400 text-sm flex items-center gap-3">
            <AlertTriangle size={18} className="flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* 1. Key Metrics Cards Row */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Card 1: Total Sales */}
          <div className="relative overflow-hidden bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg group hover:border-teal-500/30 transition-all duration-300">
            <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-teal-500 to-cyan-500" />
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Total Sales</span>
              <div className="p-2.5 rounded-xl bg-teal-500/10 text-teal-400">
                <TrendingUp size={20} />
              </div>
            </div>
            <div className="mt-4">
              <span className="text-3xl font-extrabold font-mono tracking-tight text-white">
                ₹{summary.totalSales.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              <div className="mt-2 text-xs text-slate-400 flex items-center gap-1.5">
                <span className="font-semibold text-teal-400">{summary.totalSalesCount}</span> invoices generated
              </div>
            </div>
          </div>

          {/* Card 2: Total Purchases */}
          <div className="relative overflow-hidden bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg group hover:border-rose-500/30 transition-all duration-300">
            <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-rose-500 to-orange-500" />
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Total Purchases</span>
              <div className="p-2.5 rounded-xl bg-rose-500/10 text-rose-400">
                <TrendingDown size={20} />
              </div>
            </div>
            <div className="mt-4">
              <span className="text-3xl font-extrabold font-mono tracking-tight text-white">
                ₹{summary.totalPurchases.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              <div className="mt-2 text-xs text-slate-400 flex items-center gap-1.5">
                <span className="font-semibold text-rose-400">{summary.totalPurchasesCount}</span> purchase bills logged
              </div>
            </div>
          </div>

          {/* Card 3: Net Profit Margins */}
          <div className="relative overflow-hidden bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg group hover:border-indigo-500/30 transition-all duration-300">
            <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-indigo-500 to-purple-500" />
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Operating Margin</span>
              <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400">
                <DollarSign size={20} />
              </div>
            </div>
            <div className="mt-4">
              <span className="text-3xl font-extrabold font-mono tracking-tight text-white">
                ₹{(summary.totalSales - summary.totalPurchases).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              <div className="mt-2 text-xs text-slate-400">
                Sales minus Purchases value
              </div>
            </div>
          </div>

          {/* Card 4: Low Stock Alert */}
          <div className="relative overflow-hidden bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg group hover:border-amber-500/30 transition-all duration-300">
            <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-amber-500 to-yellow-500" />
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Low Stock Items</span>
              <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400">
                <AlertTriangle size={20} />
              </div>
            </div>
            <div className="mt-4">
              <span className={`text-3xl font-extrabold font-mono tracking-tight ${summary.lowStockItems > 0 ? "text-amber-400 animate-pulse" : "text-white"}`}>
                {summary.lowStockItems}
              </span>
              <div className="mt-2 text-xs text-slate-400">
                Items below critical threshold
              </div>
            </div>
          </div>
        </section>

        {/* 2. Secondary Metrics Row */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-slate-800/50 border border-slate-800 rounded-2xl p-4 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-cyan-500/10 text-cyan-400">
              <Users size={24} />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase">Customers</p>
              <p className="text-2xl font-bold text-white font-mono mt-0.5">{summary.totalCustomers}</p>
            </div>
          </div>

          <div className="bg-slate-800/50 border border-slate-800 rounded-2xl p-4 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-orange-500/10 text-orange-400">
              <Truck size={24} />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase">Suppliers</p>
              <p className="text-2xl font-bold text-white font-mono mt-0.5">{summary.totalSuppliers}</p>
            </div>
          </div>

          <div className="bg-slate-800/50 border border-slate-800 rounded-2xl p-4 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400">
              <Package size={24} />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase">Active Products</p>
              <p className="text-2xl font-bold text-white font-mono mt-0.5">{summary.totalProducts}</p>
            </div>
          </div>
        </section>

        {/* 3. Charts & Analytics */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Chart */}
          <div className="lg:col-span-2 bg-slate-800 border border-slate-700/50 rounded-2xl p-6 shadow-xl relative">
            <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-teal-500 to-indigo-500" />
            <h2 className="text-xl font-bold text-slate-200 mb-6">Sales vs Purchases Trend</h2>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={chartData}
                  margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#14b8a6" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorPurchases" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "#1e293b", borderColor: "#475569", borderRadius: "12px", color: "#f8fafc" }}
                    labelClassName="font-bold text-teal-400 mb-1"
                  />
                  <Legend wrapperStyle={{ paddingTop: "10px" }} />
                  <Area type="monotone" dataKey="sales" name="Sales (₹)" stroke="#14b8a6" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" />
                  <Area type="monotone" dataKey="purchases" name="Purchases (₹)" stroke="#f43f5e" strokeWidth={3} fillOpacity={1} fill="url(#colorPurchases)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Side Panel: Top Selling Products */}
          <div className="lg:col-span-1 bg-slate-800 border border-slate-700/50 rounded-2xl p-6 shadow-xl relative flex flex-col justify-between">
            <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-cyan-500 to-indigo-500" />
            <div>
              <h2 className="text-xl font-bold text-slate-200 mb-6">Top Selling Products</h2>
              <div className="space-y-4">
                {topProducts.map((product, idx) => (
                  <div key={idx} className="flex items-center justify-between border-b border-slate-750 pb-3 last:border-0 last:pb-0">
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-slate-200 line-clamp-1">{product.name}</p>
                      <p className="text-xs text-slate-400 font-medium">Qty: <span className="text-teal-400 font-mono">{product.totalQuantity}</span></p>
                    </div>
                    <span className="text-sm font-bold text-white font-mono">
                      ₹{product.totalAmount.toLocaleString("en-IN")}
                    </span>
                  </div>
                ))}
                {topProducts.length === 0 && (
                  <p className="text-slate-500 text-sm text-center py-12">No sales logged yet</p>
                )}
              </div>
            </div>
            
            <div className="mt-6 pt-4 border-t border-slate-700/50">
              <Link
                href="/stockitem"
                className="flex items-center justify-between text-xs text-teal-400 hover:text-teal-300 font-semibold group cursor-pointer"
              >
                <span>View Full Inventory Catalog</span>
                <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </section>

        {/* 4. Quick Actions Panel */}
        <section className="bg-slate-800 border border-slate-700/50 rounded-2xl p-6 shadow-xl relative">
          <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-teal-500 via-cyan-500 to-indigo-500" />
          <h2 className="text-xl font-bold text-slate-200 mb-6">Quick Accounting Actions</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Link
              href="/sales"
              className="flex flex-col items-center justify-center p-4 bg-slate-900 border border-slate-700/50 rounded-xl hover:border-teal-500/40 hover:bg-slate-850 transition-all duration-200 text-center gap-2 group cursor-pointer"
            >
              <PlusCircle size={24} className="text-teal-400 group-hover:scale-110 transition-transform" />
              <span className="text-sm font-bold text-slate-200">Create Sale</span>
              <span className="text-xs text-slate-400">Generate a customer receipt</span>
            </Link>

            <Link
              href="/purchases"
              className="flex flex-col items-center justify-center p-4 bg-slate-900 border border-slate-700/50 rounded-xl hover:border-rose-500/40 hover:bg-slate-850 transition-all duration-200 text-center gap-2 group cursor-pointer"
            >
              <PlusCircle size={24} className="text-rose-400 group-hover:scale-110 transition-transform" />
              <span className="text-sm font-bold text-slate-200">Create Purchase</span>
              <span className="text-xs text-slate-400">Record inventory intake</span>
            </Link>

            <Link
              href="/invoice"
              className="flex flex-col items-center justify-center p-4 bg-slate-900 border border-slate-700/50 rounded-xl hover:border-indigo-500/40 hover:bg-slate-850 transition-all duration-200 text-center gap-2 group cursor-pointer"
            >
              <PlusCircle size={24} className="text-indigo-400 group-hover:scale-110 transition-transform" />
              <span className="text-sm font-bold text-slate-200">New Invoice</span>
              <span className="text-xs text-slate-400">Bill customers directly</span>
            </Link>

            <Link
              href="/reports"
              className="flex flex-col items-center justify-center p-4 bg-slate-900 border border-slate-700/50 rounded-xl hover:border-cyan-500/40 hover:bg-slate-850 transition-all duration-200 text-center gap-2 group cursor-pointer"
            >
              <ArrowRight size={24} className="text-cyan-400 group-hover:scale-110 transition-transform" />
              <span className="text-sm font-bold text-slate-200">Financial Reports</span>
              <span className="text-xs text-slate-400">View tax, profit, & ledgers</span>
            </Link>
          </div>
        </section>

      </div>
    </div>
  );
}
