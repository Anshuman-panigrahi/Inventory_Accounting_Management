"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Truck,
  Layers,
  Ruler,
  Package,
  TrendingUp,
  TrendingDown,
  FileText,
  LogOut,
  Building2,
  ShoppingCart,
  ClipboardList,
  FileCheck,
  Send,
  CreditCard,
  Receipt,
  Warehouse as WarehouseIcon,
  Settings2,
  BarChart3,
  BookOpen,
  ChevronDown,
  ChevronRight,
  User as UserIcon,
} from "lucide-react";
import { useEffect, useState } from "react";

interface MenuSection {
  label: string;
  items: { name: string; path: string; icon: React.ElementType }[];
}

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [companyName, setCompanyName] = useState("");
  const [role, setRole] = useState("admin");
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const stored = localStorage.getItem("companyName");
    if (stored) {
      setCompanyName(stored.replace(/^["']|["']$/g, "").trim());
    }
    const storedRole = localStorage.getItem("userRole");
    if (storedRole) {
      setRole(storedRole.replace(/^["']|["']$/g, "").trim().toLowerCase());
    }
  }, [pathname]);

  const sections: MenuSection[] = [
    {
      label: "Overview",
      items: [
        { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
        { name: "My Profile", path: "/profile", icon: UserIcon },
      ],
    },
    {
      label: "People",
      items: [
        { name: "Customers", path: "/customers", icon: Users },
        ...(role !== "staff" ? [{ name: "Suppliers", path: "/suppliers", icon: Truck }] : []),
      ],
    },
    {
      label: "Inventory",
      items: role === "staff"
        ? [
            { name: "Stock Items", path: "/stockitem", icon: Package },
          ]
        : [
            { name: "Stock Groups", path: "/stockgroup", icon: Layers },
            { name: "Units", path: "/unit", icon: Ruler },
            { name: "Stock Items", path: "/stockitem", icon: Package },
            { name: "Warehouses", path: "/warehouses", icon: WarehouseIcon },
            { name: "Adjustments", path: "/inventory/adjustments", icon: Settings2 },
          ],
    },
    {
      label: "Sales",
      items: [
        { name: "Quotations", path: "/quotations", icon: Send },
        { name: "Sales Orders", path: "/orders", icon: ShoppingCart },
        { name: "Invoices", path: "/invoice", icon: FileText },
        { name: "Sales", path: "/sales", icon: TrendingUp },
        { name: "Delivery Challans", path: "/delivery-challans", icon: ClipboardList },
        { name: "Credit Notes", path: "/notes?tab=credit", icon: CreditCard },
      ],
    },
    ...(role !== "staff"
      ? [
          {
            label: "Purchases",
            items: [
              { name: "Purchase Orders", path: "/purchase-orders", icon: FileCheck },
              { name: "Purchases", path: "/purchases", icon: TrendingDown },
              { name: "Debit Notes", path: "/notes?tab=debit", icon: Receipt },
            ],
          },
        ]
      : []),
    ...(role === "admin"
      ? [
          {
            label: "Reports",
            items: [
              { name: "Reports Center", path: "/reports", icon: BarChart3 },
              { name: "Valuation Report", path: "/reports/valuation", icon: BarChart3 },
              { name: "API Docs", path: "/docs", icon: BookOpen },
            ],
          },
        ]
      : []),
  ];

  const toggleSection = (label: string) => {
    setCollapsed((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("companyId");
    localStorage.removeItem("companyName");
    router.push("/login");
  };

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between h-screen sticky top-0 shrink-0 select-none z-20">
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Portal Logo */}
        <div className="px-6 py-5 border-b border-slate-800 shrink-0">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-teal-500 to-indigo-500 flex items-center justify-center shadow-lg shadow-teal-500/10">
              <span className="text-slate-950 font-black text-sm">SE</span>
            </div>
            <span className="text-lg font-extrabold tracking-tight bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
              SmartERP
            </span>
          </Link>
        </div>

        {/* Company Info */}
        {companyName && (
          <div className="px-6 py-3 border-b border-slate-800 flex items-center gap-2 text-slate-400 shrink-0">
            <Building2 size={16} className="text-teal-400 shrink-0" />
            <span
              className="text-xs font-semibold truncate uppercase"
              title={companyName}
            >
              {companyName}
            </span>
            <Link
              href="/company"
              className="text-[10px] bg-slate-800 hover:bg-slate-700 text-teal-400 font-bold px-1.5 py-0.5 rounded transition-colors ml-auto"
            >
              Switch
            </Link>
          </div>
        )}

        {/* Nav Links */}
        <nav className="mt-2 px-3 flex-1 overflow-y-auto pb-4 scrollbar-thin">
          {sections.map((section) => {
            const isCollapsed = collapsed[section.label] ?? false;
            const hasActiveItem = section.items.some(
              (item) =>
                pathname === item.path ||
                pathname.startsWith(`${item.path.split("?")[0]}/`) ||
                (item.path.includes("?") && pathname === item.path.split("?")[0])
            );

            return (
              <div key={section.label} className="mb-1">
                <button
                  onClick={() => toggleSection(section.label)}
                  className={`w-full flex items-center justify-between px-3 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors rounded-lg cursor-pointer ${
                    hasActiveItem
                      ? "text-teal-400/80"
                      : "text-slate-500 hover:text-slate-400"
                  }`}
                >
                  <span>{section.label}</span>
                  {isCollapsed ? (
                    <ChevronRight size={12} />
                  ) : (
                    <ChevronDown size={12} />
                  )}
                </button>
                {!isCollapsed && (
                  <div className="space-y-0.5 mt-0.5">
                    {section.items.map((item) => {
                      const Icon = item.icon;
                      const basePath = item.path.split("?")[0];
                      const isActive =
                        pathname === basePath ||
                        pathname.startsWith(`${basePath}/`);
                      return (
                        <Link
                          key={item.name}
                          href={item.path}
                          className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-semibold transition-all duration-200 group ${
                            isActive
                              ? "bg-gradient-to-r from-teal-500/15 to-indigo-500/15 border border-teal-500/20 text-teal-400"
                              : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 border border-transparent"
                          }`}
                        >
                          <Icon
                            size={16}
                            className={`transition-colors shrink-0 ${
                              isActive
                                ? "text-teal-400"
                                : "text-slate-500 group-hover:text-slate-300"
                            }`}
                          />
                          <span className="truncate">{item.name}</span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </div>

      {/* Logout */}
      <div className="p-4 border-t border-slate-800 shrink-0">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-slate-400 hover:text-rose-400 hover:bg-rose-500/5 transition-all duration-200 cursor-pointer"
        >
          <LogOut size={18} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
