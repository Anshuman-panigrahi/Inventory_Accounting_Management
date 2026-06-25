"use client";

import Link from "next/link";
import { LayoutDashboard, Package, Layers, Ruler, ArrowRight, Activity, Cpu } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between font-sans relative overflow-hidden">
      {/* Decorative Gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-teal-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Header */}
      <header className="max-w-7xl w-full mx-auto px-6 py-6 flex justify-between items-center z-10">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-500 to-indigo-500 flex items-center justify-center shadow-lg shadow-teal-500/10">
            <Cpu size={20} className="text-slate-950 font-bold" />
          </div>
          <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
            SmartERP Portal
          </span>
        </div>
        <div className="text-xs font-semibold px-3 py-1 bg-slate-900 border border-slate-800 rounded-full text-slate-400">
          v1.0.0 Stable
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl w-full mx-auto px-6 py-12 flex flex-col items-center justify-center text-center z-10 flex-1">
        {/* Banner Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-400 text-xs font-semibold mb-6 animate-pulse">
          <Activity size={12} />
          <span>System Status: All Engines Go</span>
        </div>

        {/* Heading */}
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white max-w-2xl leading-[1.15]">
          Manage your enterprise inventory with{" "}
          <span className="bg-gradient-to-r from-teal-400 via-cyan-400 to-indigo-500 bg-clip-text text-transparent">
            SmartERP
          </span>
        </h1>
        
        <p className="text-slate-400 text-base md:text-lg max-w-lg mt-6 leading-relaxed">
          A premium inventory accounting suite with automated tax tracking, deep financial analytics, and robust catalog workflows.
        </p>

        {/* Dashboard CTA */}
        <div className="mt-10 w-full max-w-md">
          <Link
            href="/dashboard"
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-slate-950 font-bold py-4 px-8 rounded-2xl transition-all duration-200 shadow-xl shadow-teal-500/15 group cursor-pointer hover:scale-[1.01]"
          >
            <span>Enter Main Dashboard</span>
            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Module Sub-Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 w-full mt-16 text-left">
          {/* Card 1: Stock Catalog */}
          <Link
            href="/stockitem"
            className="bg-slate-900/60 border border-slate-850 hover:border-teal-500/30 hover:bg-slate-900 p-6 rounded-2xl transition-all duration-200 group cursor-pointer"
          >
            <div className="p-3 rounded-xl bg-teal-500/10 text-teal-400 w-fit mb-4 group-hover:scale-105 transition-transform">
              <Package size={22} />
            </div>
            <h3 className="text-lg font-bold text-slate-200">Stock Catalog</h3>
            <p className="text-slate-400 text-xs mt-2 leading-relaxed">
              Create, update, and manage your inventory item levels and low-stock alerts.
            </p>
          </Link>

          {/* Card 2: Stock Groups */}
          <Link
            href="/stockgroup"
            className="bg-slate-900/60 border border-slate-850 hover:border-indigo-500/30 hover:bg-slate-900 p-6 rounded-2xl transition-all duration-200 group cursor-pointer"
          >
            <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400 w-fit mb-4 group-hover:scale-105 transition-transform">
              <Layers size={22} />
            </div>
            <h3 className="text-lg font-bold text-slate-200">Stock Groups</h3>
            <p className="text-slate-400 text-xs mt-2 leading-relaxed">
              Categorize and group stock items for cleaner accounting and search filters.
            </p>
          </Link>

          {/* Card 3: Stock Units */}
          <Link
            href="/unit"
            className="bg-slate-900/60 border border-slate-850 hover:border-cyan-500/30 hover:bg-slate-900 p-6 rounded-2xl transition-all duration-200 group cursor-pointer"
          >
            <div className="p-3 rounded-xl bg-cyan-500/10 text-cyan-400 w-fit mb-4 group-hover:scale-105 transition-transform">
              <Ruler size={22} />
            </div>
            <h3 className="text-lg font-bold text-slate-200">Stock Units</h3>
            <p className="text-slate-400 text-xs mt-2 leading-relaxed">
              Define standard operational unit types (Kgs, Pcs, Liters) for catalog stock.
            </p>
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 py-6 text-center text-xs text-slate-500 z-10">
        © 2026 SmartERP Inc. Pair Programmed with Antigravity AI.
      </footer>
    </div>
  );
}
