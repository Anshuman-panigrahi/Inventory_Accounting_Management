"use client";

import { useEffect, useState } from "react";
import { Layers, Trash2, PlusCircle, Search } from "lucide-react";

interface StockGroup {
  id: string;
  name: string;
}

export default function StockGroupPage() {
  const [groups, setGroups] = useState<StockGroup[]>([]);
  const [name, setName] = useState("");
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    fetchStockGroups();
  }, []);

  const getHeaders = () => {
    const token = localStorage.getItem("token") || "";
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

  const createStockGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    setIsError(false);

    const companyId = localStorage.getItem("companyId");
    if (!companyId) {
      setMessage("Error: Company ID is missing in localStorage");
      setIsError(true);
      return;
    }

    if (!name.trim()) {
      setMessage("Stock group name is required.");
      setIsError(true);
      return;
    }

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/stockgroup/create`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({
          name: name.toUpperCase().trim(),
          companyId,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setMessage("Stock Group Created Successfully!");
        setIsError(false);
        setName("");
        fetchStockGroups();
      } else {
        setMessage(data.message || "Failed to create stock group");
        setIsError(true);
      }
    } catch (err: any) {
      setMessage(err.message || "An error occurred");
      setIsError(true);
    }
  };

  const deleteStockGroup = async (id: string) => {
    if (!confirm("Are you sure you want to delete this stock group?")) return;

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/stockgroup/${id}`, {
        method: "DELETE",
        headers: getHeaders(),
      });

      if (res.ok) {
        setGroups(groups.filter((g) => g.id !== id));
      } else {
        const data = await res.json();
        alert(data.message || "Failed to delete group");
      }
    } catch (err: any) {
      alert(err.message || "An error occurred");
    }
  };

  const filteredGroups = groups.filter((g) =>
    g.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-8 font-sans">
      <div className="max-w-5xl mx-auto">
        {/* Header Section */}
        <header className="mb-10 text-center md:text-left">
          <h1 className="text-4xl font-extrabold bg-gradient-to-r from-teal-400 via-cyan-400 to-indigo-500 bg-clip-text text-transparent mb-2">
            Stock Groups Catalog
          </h1>
          <p className="text-slate-400">
            Organize and classify your inventory catalog items.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Create Form Card */}
          <div className="md:col-span-1 bg-slate-800 border border-slate-700/80 rounded-2xl p-6 shadow-xl relative overflow-hidden backdrop-blur-md">
            <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-teal-500 to-cyan-500" />
            <h2 className="text-xl font-bold text-slate-200 mb-6 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-teal-400 block animate-pulse"></span>
              Add New Group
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

            <form onSubmit={createStockGroup} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Group Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. ELECTRONICS, GROCERIES"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-teal-500 transition-colors"
                />
              </div>

              <button
                type="submit"
                className="w-full mt-6 bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-slate-950 font-bold py-3.5 px-6 rounded-xl transition-all duration-200 shadow-lg shadow-teal-500/15 flex justify-center items-center gap-2 cursor-pointer"
              >
                <PlusCircle size={18} />
                Create Group
              </button>
            </form>
          </div>

          {/* List Section */}
          <div className="md:col-span-2 flex flex-col space-y-6">
            {/* Search Input */}
            <div className="bg-slate-800 border border-slate-700/80 rounded-2xl p-4 shadow-xl backdrop-blur-md flex items-center gap-3">
              <Search className="text-slate-500" size={20} />
              <input
                type="text"
                placeholder="Search stock groups..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-teal-500 transition-colors text-sm"
              />
            </div>

            {/* Table Card */}
            <div className="bg-slate-800 border border-slate-700/80 rounded-2xl overflow-hidden shadow-xl flex-1 backdrop-blur-md">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-900/60 border-b border-slate-700 text-slate-400 text-xs font-semibold uppercase tracking-wider">
                      <th className="py-4 px-6">ID</th>
                      <th className="py-4 px-6">Group Name</th>
                      <th className="py-4 px-6 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/60 text-slate-200">
                    {filteredGroups.map((group) => (
                      <tr key={group.id} className="hover:bg-slate-750/50 transition-colors">
                        <td className="py-4 px-6 font-mono text-sm text-slate-400">{group.id.slice(0, 8)}...</td>
                        <td className="py-4 px-6">
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold bg-indigo-500/10 text-indigo-300 border border-indigo-500/10">
                            {group.name}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-center">
                          <button
                            onClick={() => deleteStockGroup(group.id)}
                            className="text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 p-2 rounded-xl transition-colors cursor-pointer"
                            title="Delete Group"
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {filteredGroups.length === 0 && (
                      <tr>
                        <td colSpan={3} className="py-12 px-6 text-center text-slate-500">
                          <div className="flex flex-col items-center justify-center space-y-3">
                            <Layers className="text-slate-600" size={40} />
                            <span>No stock groups found matching search query.</span>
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
