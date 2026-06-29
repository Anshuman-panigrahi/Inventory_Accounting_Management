"use client";

import { useEffect, useState } from "react";

interface Endpoint {
  path: string;
  method: string;
  body?: string[];
  query?: string[];
  response: string;
  auth: boolean;
}

interface DocGroup {
  group: string;
  endpoints: Endpoint[];
}

export default function ApiDocsPage() {
  const [groups, setGroups] = useState<DocGroup[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDocs();
  }, []);

  const fetchDocs = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/docs`);
      if (res.ok) {
        const data = await res.json();
        setGroups(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getMethodColor = (method: string) => {
    switch (method.toUpperCase()) {
      case "GET":
        return "bg-emerald-500/10 text-emerald-400 border border-emerald-500/25";
      case "POST":
        return "bg-sky-500/10 text-sky-400 border border-sky-500/25";
      case "PUT":
        return "bg-amber-500/10 text-amber-400 border border-amber-500/25";
      case "DELETE":
        return "bg-rose-500/10 text-rose-400 border border-rose-500/25";
      default:
        return "bg-slate-500/10 text-slate-400 border border-slate-500/25";
    }
  };

  // Filter groups and endpoints based on search query
  const filteredGroups = groups
    .map((g) => {
      const endpoints = g.endpoints.filter(
        (e) =>
          e.path.toLowerCase().includes(search.toLowerCase()) ||
          g.group.toLowerCase().includes(search.toLowerCase())
      );
      return { ...g, endpoints };
    })
    .filter((g) => g.endpoints.length > 0);

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight">API Documentation</h1>
        <p className="text-slate-400 text-sm mt-1">
          Interactive developer reference for all SmartERP backend endpoints, request parameters, and authentication rules.
        </p>
      </div>

      <div className="flex gap-4 items-center">
        <input
          type="text"
          placeholder="Search endpoints by path or group..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm focus:outline-none focus:border-teal-500"
        />
        <button
          onClick={fetchDocs}
          className="bg-slate-800 hover:bg-slate-700 text-teal-400 font-bold border border-slate-800 px-4 py-3 rounded-xl transition-all cursor-pointer text-sm shrink-0"
        >
          Reload Docs
        </button>
      </div>

      {loading ? (
        <div className="text-center py-20 text-slate-500 text-sm">
          Loading developer documentation...
        </div>
      ) : (
        <div className="space-y-12">
          {filteredGroups.length === 0 ? (
            <div className="text-center py-10 text-slate-500 text-sm">
              No matching endpoints found.
            </div>
          ) : (
            filteredGroups.map((g) => (
              <div key={g.group} className="space-y-4">
                <h2 className="text-lg font-bold text-teal-400 border-b border-slate-800 pb-2 uppercase tracking-wider">
                  {g.group}
                </h2>
                <div className="space-y-4">
                  {g.endpoints.map((e, idx) => (
                    <div
                      key={idx}
                      className="bg-slate-900 border border-slate-800/80 rounded-2xl p-6 shadow-md hover:border-slate-700/60 transition-all space-y-4"
                    >
                      <div className="flex flex-wrap items-center gap-3">
                        <span className={`px-2.5 py-1 rounded-lg text-xs font-black font-mono tracking-wide ${getMethodColor(e.method)}`}>
                          {e.method}
                        </span>
                        <span className="text-sm font-semibold text-slate-200 font-mono">
                          {e.path}
                        </span>
                        {e.auth ? (
                          <span className="text-[10px] bg-amber-500/10 text-amber-400 border border-amber-500/20 font-bold uppercase px-2 py-0.5 rounded-md ml-auto">
                            Auth Required
                          </span>
                        ) : (
                          <span className="text-[10px] bg-slate-800 text-slate-500 font-bold uppercase px-2 py-0.5 rounded-md ml-auto">
                            Public
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 text-xs">
                        <div className="space-y-2">
                          {e.body && e.body.length > 0 && (
                            <div>
                              <h4 className="font-bold text-slate-400 uppercase mb-1">Request Body (JSON):</h4>
                              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 font-mono text-teal-400">
                                {JSON.stringify(
                                  e.body.reduce((obj, key) => ({ ...obj, [key]: "string" }), {}),
                                  null,
                                  2
                                )}
                              </div>
                            </div>
                          )}
                          {e.query && e.query.length > 0 && (
                            <div>
                              <h4 className="font-bold text-slate-400 uppercase mb-1">Query Parameters:</h4>
                              <div className="bg-slate-950 p-2 rounded-xl border border-slate-800 font-mono text-slate-400">
                                {e.query.join(", ")}
                              </div>
                            </div>
                          )}
                        </div>

                        <div>
                          <h4 className="font-bold text-slate-400 uppercase mb-1">Expected Response:</h4>
                          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 font-mono text-indigo-400">
                            {e.response}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
