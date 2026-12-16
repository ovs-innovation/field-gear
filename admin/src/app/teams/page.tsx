"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Search, Trash2, UsersRound } from "lucide-react";
import { AdminShell } from "@/layouts/AdminShell";
import { adminFetch } from "@/services/api";

interface TeamRow {
  _id: string;
  name: string;
  clubOrCompany: string;
  sportName: string;
  country: string;
  totalQuantity: number;
  savedDesignId?: { designCode: string; title: string; previewFrontUrl?: string };
  members: { memberName: string; playerNumber?: string; size: string; quantity: number }[];
  createdAt: string;
}

export default function AdminTeamsPage() {
  const [teams, setTeams] = useState<TeamRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("q", search.trim());
      const res = await adminFetch(`/api/admin/teams?${params.toString()}`);
      const json = await res.json();
      setTeams(json.items || []);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    load();
  }, [load]);

  async function removeTeam(id: string) {
    if (!confirm("Delete this team roster?")) return;
    const res = await adminFetch(`/api/admin/teams/${id}`, { method: "DELETE" });
    if (res.ok) load();
  }

  return (
    <AdminShell
      title="Teams & Squad Rosters"
      subtitle="Inspect customer-submitted team sizing rosters and player name/number lists."
    >
      <div className="bg-white rounded-lg border border-fg-border p-4 mb-4">
        <div className="flex items-center bg-fg-grey rounded-md px-3 py-2 max-w-md">
          <Search className="w-4 h-4 text-fg-slate shrink-0" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search teams, clubs or sports..."
            className="bg-transparent text-sm px-2.5 w-full focus:outline-none"
          />
        </div>
      </div>

      {loading ? (
        <div className="p-8 bg-white rounded-lg border border-fg-border text-center text-fg-slate">
          Loading team rosters...
        </div>
      ) : teams.length === 0 ? (
        <div className="p-12 bg-white rounded-lg border border-fg-border text-center text-fg-slate">
          <UsersRound className="w-8 h-8 mx-auto mb-2 opacity-50" />
          No saved team rosters yet. Teams created in the Team Kit Builder appear here.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {teams.map((t) => (
            <div
              key={t._id}
              className="bg-white rounded-lg border border-fg-border p-5 space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-xs font-bold uppercase text-fg-orange">
                    {t.sportName} • {t.country}
                  </span>
                  <h3 className="font-heading text-lg font-black uppercase">
                    {t.clubOrCompany}
                  </h3>
                  <p className="text-xs text-fg-slate">
                    Roster: {t.name} • Total Units: <strong>{t.totalQuantity}</strong>
                  </p>
                </div>
                <button
                  onClick={() => removeTeam(t._id)}
                  className="p-2 rounded border border-red-200 text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="border border-fg-border rounded overflow-hidden">
                <table className="w-full text-xs text-left">
                  <thead className="bg-fg-grey uppercase text-fg-slate">
                    <tr>
                      <th className="px-3 py-2">Member</th>
                      <th className="px-3 py-2">No.</th>
                      <th className="px-3 py-2">Size</th>
                      <th className="px-3 py-2">Qty</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-fg-border">
                    {t.members.map((m, idx) => (
                      <tr key={idx}>
                        <td className="px-3 py-1.5 font-semibold">{m.memberName}</td>
                        <td className="px-3 py-1.5">{m.playerNumber || "—"}</td>
                        <td className="px-3 py-1.5 font-bold">{m.size}</td>
                        <td className="px-3 py-1.5">{m.quantity}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}
    </AdminShell>
  );
}
