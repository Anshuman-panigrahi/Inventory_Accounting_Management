"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Bell,
  X,
  Check,
  CheckCheck,
  AlertTriangle,
  CreditCard,
  FileText,
  Package,
  Users,
  Truck,
  BookOpen,
  ShoppingCart,
  Send,
  User,
  Settings,
  LogOut,
  Command,
} from "lucide-react";

interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

interface SearchResult {
  type: string;
  id: string;
  title: string;
  subtitle: string;
  link: string;
}

const typeIcons: Record<string, React.ElementType> = {
  Customer: Users,
  Supplier: Truck,
  Invoice: FileText,
  Sale: CreditCard,
  Purchase: Package,
  "Stock Item": Package,
  Ledger: BookOpen,
  Order: ShoppingCart,
  Quotation: Send,
};

const typeColors: Record<string, string> = {
  Customer: "text-cyan-400 bg-cyan-500/10",
  Supplier: "text-orange-400 bg-orange-500/10",
  Invoice: "text-blue-400 bg-blue-500/10",
  Sale: "text-emerald-400 bg-emerald-500/10",
  Purchase: "text-rose-400 bg-rose-500/10",
  "Stock Item": "text-indigo-400 bg-indigo-500/10",
  Ledger: "text-purple-400 bg-purple-500/10",
  Order: "text-teal-400 bg-teal-500/10",
  Quotation: "text-amber-400 bg-amber-500/10",
};

const notifIcons: Record<string, React.ElementType> = {
  low_stock: AlertTriangle,
  pending_payment: CreditCard,
  overdue_invoice: FileText,
  new_customer: Users,
};

const notifColors: Record<string, string> = {
  low_stock: "text-amber-400 bg-amber-500/10",
  pending_payment: "text-rose-400 bg-rose-500/10",
  overdue_invoice: "text-orange-400 bg-orange-500/10",
  new_customer: "text-emerald-400 bg-emerald-500/10",
};

export default function Header() {
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);

  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const [profileOpen, setProfileOpen] = useState(false);
  const [userName, setUserName] = useState("Admin");

  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchPanelRef = useRef<HTMLDivElement>(null);
  const notifPanelRef = useRef<HTMLDivElement>(null);
  const profilePanelRef = useRef<HTMLDivElement>(null);
  const searchTimerRef = useRef<NodeJS.Timeout | null>(null);

  const API = `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api`;
  const getHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  });

  // Fetch notifications on mount
  useEffect(() => {
    fetchNotifications();
    generateNotifications();

    const storedUser = localStorage.getItem("userName");
    if (storedUser) setUserName(storedUser.replace(/^["']|["']$/g, "").trim());
  }, []);

  // Keyboard shortcut: Ctrl/Cmd+K for search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen(true);
        setTimeout(() => searchInputRef.current?.focus(), 100);
      }
      if (e.key === "Escape") {
        setSearchOpen(false);
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (searchPanelRef.current && !searchPanelRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
      if (notifPanelRef.current && !notifPanelRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (profilePanelRef.current && !profilePanelRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const fetchNotifications = async () => {
    try {
      const companyId = localStorage.getItem("companyId");
      if (!companyId) return;
      const res = await fetch(`${API}/notifications?companyId=${companyId}&unreadOnly=false`, { headers: getHeaders() });
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications || []);
        setUnreadCount(data.unreadCount || 0);
      }
    } catch { /* silent */ }
  };

  const generateNotifications = async () => {
    try {
      const companyId = localStorage.getItem("companyId");
      if (!companyId) return;
      await fetch(`${API}/notifications/generate`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({ companyId }),
      });
      // Re-fetch after generation
      setTimeout(fetchNotifications, 500);
    } catch { /* silent */ }
  };

  const markAsRead = async (id: string) => {
    try {
      await fetch(`${API}/notifications/${id}/read`, { method: "PUT", headers: getHeaders() });
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch { /* silent */ }
  };

  const markAllAsRead = async () => {
    try {
      const companyId = localStorage.getItem("companyId");
      await fetch(`${API}/notifications/mark-all-read`, {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify({ companyId }),
      });
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch { /* silent */ }
  };

  const handleSearch = useCallback(async (query: string) => {
    if (query.trim().length < 2) {
      setSearchResults([]);
      return;
    }
    setSearchLoading(true);
    try {
      const companyId = localStorage.getItem("companyId");
      const res = await fetch(`${API}/search?q=${encodeURIComponent(query)}&companyId=${companyId}`, { headers: getHeaders() });
      if (res.ok) {
        const data = await res.json();
        setSearchResults(data.results || []);
      }
    } catch { setSearchResults([]); }
    finally { setSearchLoading(false); }
  }, []);

  const onSearchInput = (val: string) => {
    setSearchQuery(val);
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    searchTimerRef.current = setTimeout(() => handleSearch(val), 300);
  };

  const navigateToResult = (result: SearchResult) => {
    setSearchOpen(false);
    setSearchQuery("");
    setSearchResults([]);
    router.push(result.link);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("companyId");
    localStorage.removeItem("companyName");
    localStorage.removeItem("userName");
    router.push("/login");
  };

  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "Just now";
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  return (
    <>
      <header className="h-14 bg-slate-900/80 backdrop-blur-xl border-b border-slate-800/80 flex items-center justify-between px-6 shrink-0 z-10 sticky top-0">
        {/* Search Trigger */}
        <button
          onClick={() => { setSearchOpen(true); setTimeout(() => searchInputRef.current?.focus(), 100); }}
          className="flex items-center gap-2.5 bg-slate-800/60 hover:bg-slate-800 border border-slate-700/50 rounded-xl px-3.5 py-1.5 text-sm text-slate-400 hover:text-slate-300 transition-all cursor-pointer group w-72"
        >
          <Search size={14} className="text-slate-500 group-hover:text-slate-400 transition" />
          <span className="flex-1 text-left text-xs">Search everything...</span>
          <kbd className="hidden md:flex items-center gap-0.5 text-[10px] font-mono text-slate-500 bg-slate-700/50 px-1.5 py-0.5 rounded-md border border-slate-600/30">
            <Command size={10} /> K
          </kbd>
        </button>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          {/* Notification Bell */}
          <div ref={notifPanelRef} className="relative">
            <button
              onClick={() => { setNotifOpen(!notifOpen); setProfileOpen(false); }}
              className="relative p-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition cursor-pointer"
            >
              <Bell size={18} />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4.5 h-4.5 bg-rose-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center shadow-lg shadow-rose-500/30 animate-pulse">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-12 w-96 bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl shadow-black/40 overflow-hidden z-50">
                <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800">
                  <h3 className="text-sm font-bold text-white">Notifications</h3>
                  {unreadCount > 0 && (
                    <button onClick={markAllAsRead} className="text-xs text-teal-400 hover:text-teal-300 font-semibold cursor-pointer flex items-center gap-1">
                      <CheckCheck size={12} /> Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="text-center py-12 text-slate-500 text-sm">No notifications</div>
                  ) : (
                    notifications.slice(0, 20).map((n) => {
                      const Icon = notifIcons[n.type] || Bell;
                      const color = notifColors[n.type] || "text-slate-400 bg-slate-500/10";
                      return (
                        <div
                          key={n.id}
                          className={`flex items-start gap-3 px-4 py-3 border-b border-slate-800/50 hover:bg-slate-800/30 transition cursor-pointer ${
                            !n.isRead ? "bg-teal-500/5" : ""
                          }`}
                          onClick={() => !n.isRead && markAsRead(n.id)}
                        >
                          <div className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${color}`}>
                            <Icon size={14} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className={`text-xs font-semibold ${n.isRead ? "text-slate-400" : "text-white"}`}>{n.title}</p>
                            <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">{n.message}</p>
                            <p className="text-[10px] text-slate-600 mt-1">{timeAgo(n.createdAt)}</p>
                          </div>
                          {!n.isRead && (
                            <div className="w-2 h-2 rounded-full bg-teal-400 mt-1.5 shrink-0" />
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Profile */}
          <div ref={profilePanelRef} className="relative">
            <button
              onClick={() => { setProfileOpen(!profileOpen); setNotifOpen(false); }}
              className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-800 transition cursor-pointer"
            >
              <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-teal-500 to-indigo-500 flex items-center justify-center text-white text-[10px] font-bold shadow-md">
                {userName.charAt(0).toUpperCase()}
              </div>
            </button>

            {profileOpen && (
              <div className="absolute right-0 top-12 w-52 bg-slate-900 border border-slate-700/80 rounded-xl shadow-2xl shadow-black/40 overflow-hidden z-50">
                <div className="px-4 py-3 border-b border-slate-800">
                  <p className="text-sm font-semibold text-white truncate">{userName}</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">Administrator</p>
                </div>
                <div className="p-1.5">
                  <button
                    onClick={() => { setProfileOpen(false); router.push("/settings"); }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 transition cursor-pointer"
                  >
                    <Settings size={14} /> Settings
                  </button>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-slate-400 hover:text-rose-400 hover:bg-rose-500/5 transition cursor-pointer"
                  >
                    <LogOut size={14} /> Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Search Modal Overlay */}
      {searchOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-start justify-center pt-[15vh]" onClick={() => setSearchOpen(false)}>
          <div ref={searchPanelRef} className="w-full max-w-xl bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl shadow-black/60 overflow-hidden" onClick={(e) => e.stopPropagation()}>
            {/* Search Input */}
            <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-800">
              <Search size={18} className="text-slate-500 shrink-0" />
              <input
                ref={searchInputRef}
                value={searchQuery}
                onChange={(e) => onSearchInput(e.target.value)}
                placeholder="Search customers, invoices, items, suppliers..."
                className="flex-1 bg-transparent text-sm text-white placeholder-slate-500 outline-none"
                autoFocus
              />
              {searchQuery && (
                <button onClick={() => { setSearchQuery(""); setSearchResults([]); }} className="text-slate-500 hover:text-slate-300 cursor-pointer">
                  <X size={16} />
                </button>
              )}
              <kbd className="text-[10px] font-mono text-slate-500 bg-slate-800 px-2 py-0.5 rounded border border-slate-700/50">
                ESC
              </kbd>
            </div>

            {/* Results */}
            <div className="max-h-96 overflow-y-auto">
              {searchLoading ? (
                <div className="text-center py-8 text-slate-500 text-sm">Searching...</div>
              ) : searchResults.length > 0 ? (
                <div className="p-2">
                  {searchResults.map((r, idx) => {
                    const Icon = typeIcons[r.type] || Package;
                    const color = typeColors[r.type] || "text-slate-400 bg-slate-500/10";
                    return (
                      <button
                        key={`${r.type}-${r.id}-${idx}`}
                        onClick={() => navigateToResult(r)}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-800/60 transition cursor-pointer text-left group"
                      >
                        <div className={`p-1.5 rounded-lg shrink-0 ${color}`}>
                          <Icon size={14} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-slate-200 group-hover:text-white truncate">{r.title}</p>
                          <p className="text-[11px] text-slate-500 truncate">{r.subtitle}</p>
                        </div>
                        <span className="text-[10px] font-semibold text-slate-600 bg-slate-800 px-2 py-0.5 rounded-md uppercase tracking-wide shrink-0">
                          {r.type}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : searchQuery.length >= 2 ? (
                <div className="text-center py-8 text-slate-500 text-sm">No results found for &ldquo;{searchQuery}&rdquo;</div>
              ) : (
                <div className="text-center py-8 text-slate-500 text-sm">
                  <p className="mb-1">Type to search across all modules</p>
                  <p className="text-[11px] text-slate-600">Customers, Suppliers, Invoices, Stock Items, Ledgers...</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
