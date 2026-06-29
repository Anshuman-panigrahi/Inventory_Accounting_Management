"use client";

import { usePathname, useRouter } from "next/navigation";
import Sidebar from "./Sidebar";
import Header from "./Header";
import { useEffect, useState } from "react";
import { ShieldAlert } from "lucide-react";

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [role, setRole] = useState<string | null>(null);
  
  // Pages that don't need a sidebar layout
  const noSidebarPages = ["/login", "/register", "/company", "/"];
  const isNoSidebar = noSidebarPages.includes(pathname);

  useEffect(() => {
    // Authenticated check
    const token = localStorage.getItem("token");
    if (!token && !isNoSidebar) {
      router.push("/login");
      return;
    }

    const storedRole = localStorage.getItem("userRole");
    if (storedRole) {
      setRole(storedRole.replace(/^["']|["']$/g, "").trim().toLowerCase());
    } else {
      setRole("admin");
    }
  }, [pathname, isNoSidebar]);

  if (isNoSidebar) {
    return <>{children}</>;
  }

  // Define restricted routes
  const isStaffRestricted = pathname.startsWith("/purchases") || 
                            pathname.startsWith("/purchase-orders") ||
                            pathname.startsWith("/reports") ||
                            pathname.startsWith("/docs") ||
                            pathname.startsWith("/suppliers") ||
                            pathname.startsWith("/stockgroup") ||
                            pathname.startsWith("/unit") ||
                            pathname.startsWith("/warehouses") ||
                            pathname.startsWith("/inventory/adjustments");

  const isManagerRestricted = pathname.startsWith("/reports") || 
                              pathname.startsWith("/docs");

  const hasAccess = 
    !role || // Wait until loaded
    role === "admin" || 
    (role === "manager" && !isManagerRestricted) || 
    (role === "staff" && !isStaffRestricted);

  return (
    <div className="flex h-screen overflow-hidden bg-slate-950 text-slate-100">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto bg-slate-950">
          {hasAccess ? (
            children
          ) : (
            <div className="flex flex-col items-center justify-center h-full p-8 text-center max-w-md mx-auto space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-rose-500/10 flex items-center justify-center border border-rose-500/20 text-rose-400">
                <ShieldAlert size={36} />
              </div>
              <h2 className="text-2xl font-extrabold text-white">Access Denied</h2>
              <p className="text-slate-400 text-sm">
                Your account role (<span className="text-teal-400 font-bold capitalize">{role}</span>) does not have permission to access <code className="text-slate-350 bg-slate-900 border border-slate-800 px-1.5 py-0.5 rounded font-mono text-xs">{pathname}</code>.
              </p>
              <button 
                onClick={() => router.push("/dashboard")} 
                className="mt-2 px-5 py-2.5 bg-gradient-to-r from-teal-500 to-indigo-500 text-slate-950 text-sm font-bold rounded-xl shadow-lg hover:shadow-teal-500/20 transition-all cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
              >
                Return to Dashboard
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

