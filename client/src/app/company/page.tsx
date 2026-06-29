"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, PlusCircle, ArrowRight, Phone, MapPin, Calendar, HelpCircle, LogOut } from "lucide-react";

interface Company {
  id: string;
  companyName: string;
  address: string;
  phone: string;
  financialYear: string;
  state: string;
}

export default function CompanyPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [companyName, setCompanyName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [financialYear, setFinancialYear] = useState("2026-2027");
  const [state, setState] = useState("Karnataka");
  
  const [loading, setLoading] = useState(true);
  const [createLoading, setCreateLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  
  const router = useRouter();

  useEffect(() => {
    fetchCompanies();
  }, []);

  const getHeaders = () => {
    const token = localStorage.getItem("token") || "";
    const cleanToken = token.replace(/^["']|["']$/g, "").trim();
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${cleanToken}`,
    };
  };

  const fetchCompanies = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/company`, {
        headers: getHeaders(),
      });
      const data = await res.json();
      if (res.ok) {
        setCompanies(data);
      } else {
        setError(data.message || "Failed to load companies");
      }
    } catch (err) {
      console.error("Fetch companies error:", err);
      setError("Failed to fetch companies. Check if server is running.");
    } finally {
      setLoading(false);
    }
  };

  const selectCompany = (company: Company) => {
    localStorage.setItem("companyId", company.id);
    localStorage.setItem("companyName", company.companyName);
    router.push("/dashboard");
  };

  const handleCreateCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateLoading(true);
    setMessage("");
    setError("");

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/company/create`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({
          companyName,
          address,
          phone,
          financialYear,
          state,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setMessage("Company created successfully!");
        localStorage.setItem("companyId", data.company.id);
        localStorage.setItem("companyName", data.company.companyName);
        setTimeout(() => {
          router.push("/dashboard");
        }, 1000);
      } else {
        setError(data.message || "Failed to create company");
      }
    } catch (err) {
      console.error("Create company error:", err);
      setError("An error occurred during company creation.");
    } finally {
      setCreateLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("companyId");
    localStorage.removeItem("companyName");
    router.push("/login");
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-12 relative overflow-hidden font-sans flex flex-col justify-between">
      {/* Decorative Gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-teal-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Header */}
      <header className="max-w-6xl w-full mx-auto flex justify-between items-center z-10">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-teal-500 to-indigo-500 flex items-center justify-center shadow-lg">
            <span className="text-slate-950 font-black text-sm">SE</span>
          </div>
          <span className="text-lg font-extrabold tracking-tight text-white">SmartERP</span>
        </div>
        
        <button 
          onClick={handleLogout} 
          className="flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-rose-400 transition-colors"
        >
          <LogOut size={14} />
          Sign Out
        </button>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl w-full mx-auto py-12 grid grid-cols-1 lg:grid-cols-2 gap-12 items-start z-10 flex-1">
        
        {/* Left Side: Select Company */}
        <section className="space-y-6">
          <div>
            <h1 className="text-3xl font-extrabold text-white">Select Your Company</h1>
            <p className="text-slate-400 text-sm mt-1.5">Switch or choose an active workspace to enter the dashboard</p>
          </div>

          {error && !companies.length && (
            <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-sm">
              {error}
            </div>
          )}

          {loading ? (
            <div className="py-8 text-center text-slate-500 text-sm">Loading workspaces...</div>
          ) : (
            <div className="grid grid-cols-1 gap-4 max-h-[420px] overflow-y-auto pr-2">
              {companies.map((company) => (
                <div
                  key={company.id}
                  onClick={() => selectCompany(company)}
                  className="bg-slate-900 border border-slate-800 hover:border-teal-500/35 hover:bg-slate-850 p-5 rounded-2xl transition-all duration-200 cursor-pointer flex items-center justify-between group shadow-md"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-teal-500/10 text-teal-400 rounded-xl group-hover:scale-105 transition-transform">
                      <Building2 size={24} />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-200 group-hover:text-white transition-colors">{company.companyName}</h3>
                      <div className="flex items-center gap-3 text-xs text-slate-400 mt-1">
                        <span className="flex items-center gap-1"><MapPin size={12} /> {company.state}</span>
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-700"></span>
                        <span className="flex items-center gap-1"><Calendar size={12} /> {company.financialYear}</span>
                      </div>
                    </div>
                  </div>
                  <ArrowRight size={18} className="text-slate-500 group-hover:text-teal-400 group-hover:translate-x-1 transition-all" />
                </div>
              ))}

              {companies.length === 0 && (
                <div className="py-12 border border-dashed border-slate-800 rounded-2xl flex flex-col items-center justify-center text-slate-500 text-sm">
                  <Building2 size={32} className="text-slate-600 mb-2" />
                  <span>No companies linked to this account.</span>
                  <span className="text-xs text-slate-650 mt-1">Create one using the form on the right.</span>
                </div>
              )}
            </div>
          )}
        </section>

        {/* Right Side: Create Company */}
        <section className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-teal-500 to-indigo-500" />
          
          <h2 className="text-xl font-bold text-slate-200 mb-6 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-teal-400 block animate-pulse"></span>
            Register New Company
          </h2>

          {message && (
            <div className="mb-6 p-4 rounded-xl text-sm border border-emerald-500/20 bg-emerald-500/10 text-emerald-400 font-medium">
              {message}
            </div>
          )}

          {error && companies.length > 0 && (
            <div className="mb-6 p-4 rounded-xl text-sm border border-rose-500/20 bg-rose-500/10 text-rose-400 font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleCreateCompany} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Company Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Acme Corporations Inc."
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-teal-500 transition-colors text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Office Address *</label>
              <input
                type="text"
                required
                placeholder="e.g. 123 Tech Park, Phase 1"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-teal-500 transition-colors text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Phone Number *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. +91 9876543210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-teal-500 transition-colors text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">State *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Karnataka"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-teal-500 transition-colors text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Financial Year *</label>
              <select
                value={financialYear}
                onChange={(e) => setFinancialYear(e.target.value)}
                className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:border-teal-500 transition-colors text-sm"
              >
                <option value="2026-2027">2026 - 2027</option>
                <option value="2025-2026">2025 - 2026</option>
                <option value="2024-2025">2024 - 2025</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={createLoading}
              className="w-full mt-6 bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-slate-950 font-bold py-3.5 px-6 rounded-xl transition-all duration-200 shadow-lg shadow-teal-500/10 flex justify-center items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <PlusCircle size={18} />
              {createLoading ? "Creating..." : "Create Workspace"}
            </button>
          </form>
        </section>
      </main>

      {/* Footer */}
      <footer className="max-w-6xl w-full mx-auto py-6 text-center text-xs text-slate-500 border-t border-slate-900 z-10 mt-12">
        © 2026 SmartERP Inc. Manage workspaces securely.
      </footer>
    </div>
  );
}
