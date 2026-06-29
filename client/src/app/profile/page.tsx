"use client";

import { useEffect, useState } from "react";
import { User, Mail, Shield, Check, Eye, EyeOff, KeyRound, Monitor, Sun, Moon } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";

interface UserProfile {
  name: string;
  email: string;
  role: string;
  theme: string;
  createdAt: string;
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("admin");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [changingPass, setChangingPass] = useState(false);

  const getHeaders = () => {
    const token = localStorage.getItem("token") || "";
    const cleanToken = token.replace(/^["']|["']$/g, "").trim();
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${cleanToken}`,
    };
  };

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/user/profile`, {
        headers: getHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setProfile(data);
        setName(data.name);
        setEmail(data.email);
        setRole(data.role);
        localStorage.setItem("userRole", data.role);
      } else {
        toast.error("Failed to load profile");
      }
    } catch {
      toast.error("Network error loading profile");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdating(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/user/profile`, {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify({ name, email, role }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Profile updated successfully");
        setProfile(data.user);
        localStorage.setItem("userRole", data.user.role);
        localStorage.setItem("token", data.token); // Save newly signed token
        // Force routing updates
        window.dispatchEvent(new Event("storage"));
      } else {
        toast.error(data.message || "Failed to update profile");
      }
    } catch {
      toast.error("Network error updating profile");
    } finally {
      setUpdating(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }
    setChangingPass(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/user/change-password`, {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Password changed successfully");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        toast.error(data.message || "Failed to change password");
      }
    } catch {
      toast.error("Network error changing password");
    } finally {
      setChangingPass(false);
    }
  };

  const handleUpdateTheme = async (newTheme: string) => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/user/theme`, {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify({ theme: newTheme }),
      });
      if (res.ok) {
        toast.success(`Theme updated to ${newTheme}`);
        if (profile) setProfile({ ...profile, theme: newTheme });
      }
    } catch {
      toast.error("Failed to update theme preference");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] text-slate-500 text-sm">
        Loading user profile...
      </div>
    );
  }

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8 bg-slate-950 min-h-screen text-slate-100 font-sans">
      <Toaster position="top-right" />
      <div>
        <h1 className="text-3xl font-extrabold bg-gradient-to-r from-teal-400 to-indigo-500 bg-clip-text text-transparent tracking-tight">
          User Profile
        </h1>
        <p className="text-slate-400 text-sm mt-1">Manage your accounting profile, theme settings, and simulated roles</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Profile Card Summary */}
        <div className="md:col-span-1 bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 rounded-3xl p-6 relative overflow-hidden flex flex-col items-center text-center shadow-xl">
          <div className="absolute top-0 left-0 right-0 h-[4px] bg-gradient-to-r from-teal-500 to-indigo-500" />
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-teal-500 to-indigo-500 flex items-center justify-center text-slate-950 text-3xl font-black shadow-lg shadow-teal-500/10 mb-4 mt-2">
            {profile?.name.charAt(0).toUpperCase()}
          </div>
          <h2 className="text-xl font-bold text-white">{profile?.name}</h2>
          <p className="text-xs text-slate-400 mt-1">{profile?.email}</p>
          <span className="mt-4 px-3 py-1 bg-teal-500/10 border border-teal-500/20 text-teal-400 rounded-full text-xs font-bold uppercase tracking-wider">
            {profile?.role}
          </span>
          <div className="mt-6 w-full border-t border-slate-850 pt-6 text-left space-y-4">
            <div>
              <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Registered Since</span>
              <p className="text-sm font-semibold text-slate-350 font-mono mt-0.5">
                {profile ? new Date(profile.createdAt).toLocaleDateString() : "N/A"}
              </p>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Theme Preference</span>
              <div className="flex gap-2 mt-1.5">
                <button onClick={() => handleUpdateTheme("light")} className={`p-2 rounded-lg border text-xs cursor-pointer ${profile?.theme === 'light' ? 'bg-teal-500/10 border-teal-500/30 text-teal-400' : 'border-slate-800 hover:border-slate-700 text-slate-400'}`} title="Light Mode"><Sun size={14} /></button>
                <button onClick={() => handleUpdateTheme("dark")} className={`p-2 rounded-lg border text-xs cursor-pointer ${profile?.theme === 'dark' ? 'bg-teal-500/10 border-teal-500/30 text-teal-400' : 'border-slate-800 hover:border-slate-700 text-slate-400'}`} title="Dark Mode"><Moon size={14} /></button>
                <button onClick={() => handleUpdateTheme("system")} className={`p-2 rounded-lg border text-xs cursor-pointer ${profile?.theme === 'system' ? 'bg-teal-500/10 border-teal-500/30 text-teal-400' : 'border-slate-800 hover:border-slate-700 text-slate-400'}`} title="System Default"><Monitor size={14} /></button>
              </div>
            </div>
          </div>
        </div>

        {/* Action Panel */}
        <div className="md:col-span-2 space-y-6">
          {/* Profile Form */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl relative">
            <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2"><User size={18} className="text-teal-400" /> Account Settings</h3>
            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Full Name</label>
                  <input type="text" value={name} onChange={(e) => setName(e.target.value)} required className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 focus:outline-none focus:border-teal-500 transition-colors text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Email Address</label>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 focus:outline-none focus:border-teal-500 transition-colors text-sm" />
                </div>
              </div>
              
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Shield size={14} className="text-indigo-400" /> Role Simulation (Demo Settings)
                </label>
                <select value={role} onChange={(e) => setRole(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 focus:outline-none focus:border-teal-500 transition-colors text-sm font-semibold cursor-pointer">
                  <option value="admin">Admin (Full Control)</option>
                  <option value="manager">Manager (Sales + Purchases)</option>
                  <option value="staff">Staff (Sales Only)</option>
                </select>
                <p className="text-[11px] text-slate-500 mt-1.5 leading-relaxed">
                  Select a role and click Save Settings. This will instantly configure your user permissions. The client navigation and backend APIs will dynamically re-route themselves based on the chosen role.
                </p>
              </div>

              <button type="submit" disabled={updating} className="px-6 py-3 bg-gradient-to-r from-teal-500 to-indigo-500 text-slate-950 font-bold rounded-xl shadow-lg hover:shadow-teal-500/10 transition-all cursor-pointer hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 text-sm">
                {updating ? "Saving Changes..." : "Save Settings"}
              </button>
            </form>
          </div>

          {/* Password Form */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
            <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2"><KeyRound size={18} className="text-indigo-400" /> Security Settings</h3>
            <form onSubmit={handleChangePassword} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Current Password</label>
                <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 focus:outline-none focus:border-teal-500 transition-colors text-sm" placeholder="••••••••" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">New Password</label>
                  <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 focus:outline-none focus:border-teal-500 transition-colors text-sm" placeholder="••••••••" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Confirm New Password</label>
                  <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 focus:outline-none focus:border-teal-500 transition-colors text-sm" placeholder="••••••••" />
                </div>
              </div>
              <button type="submit" disabled={changingPass} className="px-6 py-3 bg-slate-800 hover:bg-slate-750 text-slate-100 font-bold rounded-xl border border-slate-700 transition-all cursor-pointer hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 text-sm">
                {changingPass ? "Updating Password..." : "Change Password"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
