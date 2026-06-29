"use client";

import { useEffect, useState } from "react";

interface Unit {
  id: string;
  name: string;
}

export default function UnitPage() {
  const [units, setUnits] = useState<Unit[]>([]);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    fetchUnits();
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

  const createUnit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    setIsError(false);

    const companyId = localStorage.getItem("companyId");
    if (!companyId) {
      setMessage("Error: Company ID is missing in localStorage");
      setIsError(true);
      return;
    }

    if (!name) {
      setMessage("Unit name is required.");
      setIsError(true);
      return;
    }

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/unit/create`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({
          name: name.toUpperCase().trim(),
          companyId,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setMessage("Unit Created Successfully!");
        setIsError(false);
        setName("");
        fetchUnits();
      } else {
        setMessage(data.message || "Failed to create unit");
        setIsError(true);
      }
    } catch (err: any) {
      setMessage(err.message || "An error occurred");
      setIsError(true);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-8 font-sans">
      <div className="max-w-4xl mx-auto">
        {/* Header Section */}
        <header className="mb-10 text-center md:text-left">
          <h1 className="text-4xl font-extrabold bg-gradient-to-r from-teal-400 via-cyan-400 to-indigo-500 bg-clip-text text-transparent mb-2">
            Units of Measurement
          </h1>
          <p className="text-slate-400">
            Define units for your stock catalog (e.g., PCS, KG, BOX, LTR).
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Create Unit Form Card */}
          <div className="md:col-span-1 bg-slate-800 border border-slate-700/80 rounded-2xl p-6 shadow-xl relative overflow-hidden backdrop-blur-md">
            <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-teal-500 to-cyan-500" />
            <h2 className="text-xl font-bold text-slate-200 mb-6 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-teal-400 block animate-pulse"></span>
              Add New Unit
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

            <form onSubmit={createUnit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Unit Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. PCS, KG, LTR"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-teal-500 transition-colors"
                />
              </div>

              <button
                type="submit"
                className="w-full mt-6 bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-slate-900 font-bold py-3.5 px-6 rounded-xl transition-all duration-200 shadow-lg shadow-teal-500/15 flex justify-center items-center gap-2 cursor-pointer"
              >
                Create Unit
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-slate-700/60">
              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Common Examples:</h4>
              <div className="flex flex-wrap gap-2">
                {["PCS", "KG", "BOX", "LTR", "MTR", "SET"].map((ex) => (
                  <span
                    key={ex}
                    onClick={() => setName(ex)}
                    className="text-xs font-mono px-2 py-1 rounded bg-slate-900 hover:bg-slate-700 hover:text-teal-400 border border-slate-700 cursor-pointer transition-colors"
                  >
                    {ex}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* List Section */}
          <div className="md:col-span-2 flex flex-col">
            {/* Table Card */}
            <div className="bg-slate-800 border border-slate-700/80 rounded-2xl overflow-hidden shadow-xl flex-1 backdrop-blur-md">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-900/60 border-b border-slate-700 text-slate-400 text-xs font-semibold uppercase tracking-wider">
                      <th className="py-4 px-6">ID</th>
                      <th className="py-4 px-6">Unit Name</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/60 text-slate-200">
                    {units.map((unit) => (
                      <tr key={unit.id} className="hover:bg-slate-750/50 transition-colors">
                        <td className="py-4 px-6 font-mono text-sm text-slate-400">{unit.id}</td>
                        <td className="py-4 px-6">
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold bg-teal-500/10 text-teal-300 border border-teal-500/10">
                            {unit.name}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {units.length === 0 && (
                      <tr>
                        <td colSpan={2} className="py-12 px-6 text-center text-slate-500">
                          <div className="flex flex-col items-center justify-center space-y-3">
                            <svg className="w-12 h-12 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                            </svg>
                            <span>No units configured yet. Define your first unit!</span>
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
