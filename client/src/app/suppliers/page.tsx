"use client";

import { useEffect, useState } from "react";
import { Truck, Plus, Pencil, Trash2, Search, X, DollarSign } from "lucide-react";

interface Supplier {
  id: string;
  name: string;
  mobile: string;
  address: string;
  outstandingDues: number;
  createdAt: string;
}

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [address, setAddress] = useState("");
  const [editId, setEditId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(true);

  const API = `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/supplier`;

  const getHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  });

  const fetchSuppliers = async () => {
    try {
      setLoading(true);
      const companyId = localStorage.getItem("companyId");
      const res = await fetch(`${API}?companyId=${companyId}`, { headers: getHeaders() });
      const data = await res.json();
      setSuppliers(Array.isArray(data) ? data : data.suppliers || []);
    } catch {
      showMsg("Failed to load suppliers", true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchSuppliers(); }, []);

  const showMsg = (msg: string, err = false) => {
    setMessage(msg);
    setIsError(err);
    setTimeout(() => setMessage(""), 3000);
  };

  const handleSubmit = async () => {
    if (!name || !mobile || !address) return showMsg("All fields required", true);
    const companyId = localStorage.getItem("companyId");
    try {
      const url = editId ? `${API}/${editId}` : `${API}/create`;
      const method = editId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: getHeaders(),
        body: JSON.stringify({ name, mobile, address, companyId }),
      });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.message || "Failed");
      }
      showMsg(editId ? "Supplier updated" : "Supplier created");
      resetForm();
      fetchSuppliers();
    } catch (err: unknown) {
      showMsg(err instanceof Error ? err.message : "Operation failed", true);
    }
  };

  const handleEdit = (s: Supplier) => {
    setEditId(s.id);
    setName(s.name);
    setMobile(s.mobile);
    setAddress(s.address);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this supplier?")) return;
    try {
      await fetch(`${API}/${id}`, { method: "DELETE", headers: getHeaders() });
      showMsg("Supplier deleted");
      fetchSuppliers();
    } catch {
      showMsg("Delete failed", true);
    }
  };

  const resetForm = () => {
    setName("");
    setMobile("");
    setAddress("");
    setEditId(null);
    setShowForm(false);
  };

  const filtered = suppliers.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.mobile.includes(search) ||
      s.address.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-orange-500 to-rose-500 flex items-center justify-center shadow-lg shadow-orange-500/20">
            <Truck size={24} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-white">Suppliers</h1>
            <p className="text-sm text-slate-400">{suppliers.length} supplier{suppliers.length !== 1 ? "s" : ""} total</p>
          </div>
        </div>
        <button
          onClick={() => { resetForm(); setShowForm(true); }}
          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-teal-500 to-indigo-500 text-white text-sm font-bold rounded-xl shadow-lg shadow-teal-500/20 hover:shadow-teal-500/40 transition-all cursor-pointer"
        >
          <Plus size={18} /> Add Supplier
        </button>
      </div>

      {/* Notification */}
      {message && (
        <div className={`mb-6 p-4 rounded-xl text-sm font-semibold border ${
          isError ? "bg-rose-500/10 text-rose-400 border-rose-500/20" : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
        }`}>
          {message}
        </div>
      )}

      {/* Create / Edit Form */}
      {showForm && (
        <div className="mb-8 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-white">{editId ? "Edit Supplier" : "New Supplier"}</h2>
            <button onClick={resetForm} className="text-slate-400 hover:text-white cursor-pointer"><X size={20} /></button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Name</label>
              <input value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2.5 text-sm text-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none transition" placeholder="Supplier name" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Mobile</label>
              <input value={mobile} onChange={(e) => setMobile(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2.5 text-sm text-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none transition" placeholder="Mobile number" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Address</label>
              <input value={address} onChange={(e) => setAddress(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2.5 text-sm text-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none transition" placeholder="Address" />
            </div>
          </div>
          <div className="mt-6 flex gap-3">
            <button onClick={handleSubmit} className="px-6 py-2.5 bg-gradient-to-r from-teal-500 to-indigo-500 text-white text-sm font-bold rounded-lg shadow-lg hover:shadow-teal-500/40 transition-all cursor-pointer">
              {editId ? "Update" : "Create"}
            </button>
            <button onClick={resetForm} className="px-6 py-2.5 bg-slate-800 text-slate-300 text-sm font-semibold rounded-lg hover:bg-slate-700 transition cursor-pointer">Cancel</button>
          </div>
        </div>
      )}

      {/* Search */}
      <div className="relative mb-6 max-w-md">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search suppliers..."
          className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none transition"
        />
      </div>

      {/* Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-800">
                <th className="text-left px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Name</th>
                <th className="text-left px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Mobile</th>
                <th className="text-left px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Address</th>
                <th className="text-right px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Outstanding</th>
                <th className="text-right px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="text-center py-16 text-slate-500">Loading...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-16 text-slate-500">No suppliers found</td></tr>
              ) : (
                filtered.map((s) => (
                  <tr key={s.id} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-4 text-sm font-semibold text-white">{s.name}</td>
                    <td className="px-6 py-4 text-sm text-slate-300">{s.mobile}</td>
                    <td className="px-6 py-4 text-sm text-slate-300 max-w-xs truncate">{s.address}</td>
                    <td className="px-6 py-4 text-sm text-right">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold ${
                        s.outstandingDues > 0 ? "bg-rose-500/10 text-rose-400" : "bg-emerald-500/10 text-emerald-400"
                      }`}>
                        <DollarSign size={12} /> {s.outstandingDues.toLocaleString()}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => handleEdit(s)} className="p-2 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-teal-400 transition cursor-pointer"><Pencil size={14} /></button>
                        <button onClick={() => handleDelete(s.id)} className="p-2 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-rose-400 transition cursor-pointer"><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
