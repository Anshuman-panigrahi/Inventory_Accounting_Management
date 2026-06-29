"use client";

import { useEffect, useState } from "react";

interface Customer {
  id: string;
  name: string;
  outstandingBalance: number;
}

interface Supplier {
  id: string;
  name: string;
  outstandingDues: number;
}

interface CreditNote {
  id: string;
  noteNo: string;
  date: string;
  amount: number;
  reason: string;
  status: string;
  customer: Customer;
}

interface DebitNote {
  id: string;
  noteNo: string;
  date: string;
  amount: number;
  reason: string;
  status: string;
  supplier: Supplier;
}

export default function NotesPage() {
  const [activeTab, setActiveTab] = useState<"credit" | "debit">("credit");
  
  // Lists
  const [creditNotes, setCreditNotes] = useState<CreditNote[]>([]);
  const [debitNotes, setDebitNotes] = useState<DebitNote[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);

  // Credit Note Form Fields
  const [creditNoteNo, setCreditNoteNo] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [creditAmount, setCreditAmount] = useState("");
  const [creditReason, setCreditReason] = useState("");

  // Debit Note Form Fields
  const [debitNoteNo, setDebitNoteNo] = useState("");
  const [supplierId, setSupplierId] = useState("");
  const [debitAmount, setDebitAmount] = useState("");
  const [debitReason, setDebitReason] = useState("");

  // UI Status
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [showCreate, setShowCreate] = useState(false);

  useEffect(() => {
    fetchCustomers();
    fetchSuppliers();
    fetchCreditNotes();
    fetchDebitNotes();
    generateNoteNos();
  }, []);

  const getHeaders = () => {
    const token = localStorage.getItem("token") || "";
    const cleanToken = token.replace(/^["']|["']$/g, "").trim();
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${cleanToken}`,
    };
  };

  const generateNoteNos = () => {
    setCreditNoteNo("CN-" + Math.floor(100000 + Math.random() * 900000));
    setDebitNoteNo("DN-" + Math.floor(100000 + Math.random() * 900000));
  };

  const fetchCreditNotes = async () => {
    try {
      const companyId = localStorage.getItem("companyId") || "";
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/notes/credit?companyId=${companyId}`, {
        headers: getHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setCreditNotes(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchDebitNotes = async () => {
    try {
      const companyId = localStorage.getItem("companyId") || "";
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/notes/debit?companyId=${companyId}`, {
        headers: getHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setDebitNotes(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchCustomers = async () => {
    try {
      const companyId = localStorage.getItem("companyId") || "";
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/customer?companyId=${companyId}`, {
        headers: getHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setCustomers(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchSuppliers = async () => {
    try {
      const companyId = localStorage.getItem("companyId") || "";
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/supplier?companyId=${companyId}`, {
        headers: getHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setSuppliers(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateCreditNote = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    setIsError(false);

    const companyId = localStorage.getItem("companyId");
    if (!companyId || !customerId || !creditAmount || !creditReason) {
      setMessage("Please fill in all fields.");
      setIsError(true);
      return;
    }

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/notes/credit/create`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({
          noteNo: creditNoteNo,
          customerId,
          companyId,
          amount: parseFloat(creditAmount),
          reason: creditReason,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setMessage("Credit Note Created & Outstanding Balance Adjusted!");
        setIsError(false);
        setCustomerId("");
        setCreditAmount("");
        setCreditReason("");
        generateNoteNos();
        setShowCreate(false);
        fetchCreditNotes();
        fetchCustomers();
      } else {
        setMessage(data.message || "Failed to create Credit Note");
        setIsError(true);
      }
    } catch (err: any) {
      setMessage(err.message || "An error occurred");
      setIsError(true);
    }
  };

  const handleCreateDebitNote = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    setIsError(false);

    const companyId = localStorage.getItem("companyId");
    if (!companyId || !supplierId || !debitAmount || !debitReason) {
      setMessage("Please fill in all fields.");
      setIsError(true);
      return;
    }

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/notes/debit/create`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({
          noteNo: debitNoteNo,
          supplierId,
          companyId,
          amount: parseFloat(debitAmount),
          reason: debitReason,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setMessage("Debit Note Created & Outstanding Dues Adjusted!");
        setIsError(false);
        setSupplierId("");
        setDebitAmount("");
        setDebitReason("");
        generateNoteNos();
        setShowCreate(false);
        fetchDebitNotes();
        fetchSuppliers();
      } else {
        setMessage(data.message || "Failed to create Debit Note");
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
          <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight">Credit & Debit Notes</h1>
          <p className="text-slate-400 text-sm mt-1">Manage adjustments, refunds, and supplier returns</p>
        </div>
        <button
          onClick={() => setShowCreate(!showCreate)}
          className="bg-gradient-to-r from-teal-500 to-indigo-500 hover:from-teal-600 hover:to-indigo-600 text-slate-950 font-bold px-5 py-2.5 rounded-xl shadow-lg shadow-teal-500/10 transition-all cursor-pointer"
        >
          {showCreate ? "View Notes List" : `Create ${activeTab === "credit" ? "Credit" : "Debit"} Note`}
        </button>
      </div>

      <div className="flex border-b border-slate-800 gap-4">
        <button
          onClick={() => { setActiveTab("credit"); setShowCreate(false); setMessage(""); }}
          className={`pb-4 text-sm font-bold border-b-2 transition-all cursor-pointer ${
            activeTab === "credit" ? "border-teal-500 text-teal-400" : "border-transparent text-slate-400 hover:text-slate-300"
          }`}
        >
          Credit Notes (Customers)
        </button>
        <button
          onClick={() => { setActiveTab("debit"); setShowCreate(false); setMessage(""); }}
          className={`pb-4 text-sm font-bold border-b-2 transition-all cursor-pointer ${
            activeTab === "debit" ? "border-teal-500 text-teal-400" : "border-transparent text-slate-400 hover:text-slate-300"
          }`}
        >
          Debit Notes (Suppliers)
        </button>
      </div>

      {message && (
        <div className={`p-4 rounded-xl text-sm font-semibold border ${isError ? 'bg-rose-500/10 border-rose-500/30 text-rose-400' : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'}`}>
          {message}
        </div>
      )}

      {showCreate ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
          {activeTab === "credit" ? (
            <form onSubmit={handleCreateCreditNote} className="space-y-6">
              <h3 className="text-lg font-bold text-slate-200">New Customer Credit Note</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Note No</label>
                  <input
                    type="text"
                    value={creditNoteNo}
                    readOnly
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm focus:outline-none focus:border-teal-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Select Customer</label>
                  <select
                    value={customerId}
                    onChange={(e) => setCustomerId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm focus:outline-none focus:border-teal-500"
                  >
                    <option value="">Select Customer</option>
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} (Outstanding: ₹{c.outstandingBalance.toFixed(2)})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Adjustment Amount</label>
                  <input
                    type="number"
                    required
                    placeholder="Enter amount"
                    value={creditAmount}
                    onChange={(e) => setCreditAmount(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm focus:outline-none focus:border-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Reason</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Returned Goods, Excess Charges"
                    value={creditReason}
                    onChange={(e) => setCreditReason(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm focus:outline-none focus:border-teal-500"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t border-slate-800">
                <button
                  type="submit"
                  className="bg-teal-500 hover:bg-teal-600 text-slate-950 font-extrabold px-6 py-3 rounded-xl transition-all shadow-lg cursor-pointer"
                >
                  Adjust Customer Balance
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleCreateDebitNote} className="space-y-6">
              <h3 className="text-lg font-bold text-slate-200">New Supplier Debit Note</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Note No</label>
                  <input
                    type="text"
                    value={debitNoteNo}
                    readOnly
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm focus:outline-none focus:border-teal-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Select Supplier</label>
                  <select
                    value={supplierId}
                    onChange={(e) => setSupplierId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm focus:outline-none focus:border-teal-500"
                  >
                    <option value="">Select Supplier</option>
                    {suppliers.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} (Dues: ₹{s.outstandingDues.toFixed(2)})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Adjustment Amount</label>
                  <input
                    type="number"
                    required
                    placeholder="Enter amount"
                    value={debitAmount}
                    onChange={(e) => setDebitAmount(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm focus:outline-none focus:border-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Reason</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Defective items returned, rate difference"
                    value={debitReason}
                    onChange={(e) => setDebitReason(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm focus:outline-none focus:border-teal-500"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t border-slate-800">
                <button
                  type="submit"
                  className="bg-teal-500 hover:bg-teal-600 text-slate-950 font-extrabold px-6 py-3 rounded-xl transition-all shadow-lg cursor-pointer"
                >
                  Adjust Supplier Dues
                </button>
              </div>
            </form>
          )}
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
          {activeTab === "credit" ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/50">
                    <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Note No</th>
                    <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Customer</th>
                    <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Date</th>
                    <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">Adjusted Amount</th>
                    <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Reason</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {creditNotes.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-slate-500 text-sm">
                        No Credit Notes found.
                      </td>
                    </tr>
                  ) : (
                    creditNotes.map((n) => (
                      <tr key={n.id} className="hover:bg-slate-800/20 transition-colors">
                        <td className="p-4 text-sm font-semibold text-slate-300 font-mono">{n.noteNo}</td>
                        <td className="p-4 text-sm text-slate-300">{n.customer?.name}</td>
                        <td className="p-4 text-sm text-slate-400">
                          {new Date(n.date).toLocaleDateString()}
                        </td>
                        <td className="p-4 text-sm text-emerald-400 text-right font-mono font-semibold">
                          - ₹{n.amount.toFixed(2)}
                        </td>
                        <td className="p-4 text-sm text-slate-400">{n.reason}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/50">
                    <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Note No</th>
                    <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Supplier</th>
                    <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Date</th>
                    <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">Adjusted Amount</th>
                    <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Reason</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {debitNotes.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-slate-500 text-sm">
                        No Debit Notes found.
                      </td>
                    </tr>
                  ) : (
                    debitNotes.map((n) => (
                      <tr key={n.id} className="hover:bg-slate-800/20 transition-colors">
                        <td className="p-4 text-sm font-semibold text-slate-300 font-mono">{n.noteNo}</td>
                        <td className="p-4 text-sm text-slate-300">{n.supplier?.name}</td>
                        <td className="p-4 text-sm text-slate-400">
                          {new Date(n.date).toLocaleDateString()}
                        </td>
                        <td className="p-4 text-sm text-rose-400 text-right font-mono font-semibold">
                          - ₹{n.amount.toFixed(2)}
                        </td>
                        <td className="p-4 text-sm text-slate-400">{n.reason}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
