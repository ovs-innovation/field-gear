"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Copy, Palette, Plus, Trash2, UsersRound } from "lucide-react";
import { KIT_SIZE_OPTIONS } from "@field-gear/shared";
import { useKitDesignerStore } from "@/hooks/useKitDesignerStore";
import { apiFetch, resolveMediaUrl } from "@/services/api";

export function TeamBuilderClient({
  initialDesignId,
  initialProductSlug,
}: {
  initialDesignId?: string;
  initialProductSlug?: string;
}) {
  const router = useRouter();
  const {
    teamMembers,
    savedDesignId,
    savedDesignCode,
    previewFrontDataUrl,
    previewBackDataUrl,
    addTeamMember,
    updateTeamMember,
    removeTeamMember,
    duplicateTeamMember,
    applyBulkSize,
    setTeamMembers,
  } = useKitDesignerStore();

  const [bulkSize, setBulkSize] = useState("L");
  const [validationError, setValidationError] = useState("");
  const [loadedDesign, setLoadedDesign] = useState<{
    _id: string;
    designCode: string;
    title: string;
    previewFrontUrl?: string;
    previewBackUrl?: string;
  } | null>(null);

  const effectiveDesignId = initialDesignId || savedDesignId || "";

  useEffect(() => {
    if (!effectiveDesignId) return;
    apiFetch(`/api/designs?id=${encodeURIComponent(effectiveDesignId)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.design) setLoadedDesign(d.design);
      })
      .catch(() => null);
  }, [effectiveDesignId]);

  const totalQuantity = useMemo(
    () => teamMembers.reduce((sum, m) => sum + (Number(m.quantity) || 0), 0),
    [teamMembers]
  );

  const sizeBreakdownSummary = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const m of teamMembers) {
      counts[m.size] = (counts[m.size] || 0) + (Number(m.quantity) || 0);
    }
    return Object.entries(counts);
  }, [teamMembers]);

  function loadNinePlayerSample() {
    setTeamMembers(
      Array.from({ length: 9 }).map((_, idx) => ({
        id: `sample-${idx + 1}`,
        memberName: `Team Member ${idx + 1}`,
        playerNumber: String(idx + 1),
        size: idx % 3 === 0 ? "M" : idx % 3 === 1 ? "L" : "XL",
        quantity: 1,
      }))
    );
    setValidationError("");
  }

  function handleProceedToEnquiry() {
    if (teamMembers.length === 0) {
      setValidationError("Please add at least one team member.");
      return;
    }
    const missing = teamMembers.find(
      (m) => !m.memberName.trim() || !m.size.trim() || m.quantity < 1
    );
    if (missing) {
      setValidationError(
        "Every team member row requires a name, size and quantity of at least 1."
      );
      return;
    }
    setValidationError("");
    const params = new URLSearchParams();
    if (effectiveDesignId) params.set("designId", effectiveDesignId);
    if (initialProductSlug) params.set("product", initialProductSlug);
    params.set("source", "team-builder");
    router.push(`/enquiry?${params.toString()}`);
  }

  return (
    <div className="fg-container py-10 lg:py-14 space-y-8">
      <div className="bg-fg-grey rounded-lg border border-fg-border p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {(loadedDesign?.previewFrontUrl || previewFrontDataUrl) && (
            <img
              src={resolveMediaUrl(loadedDesign?.previewFrontUrl) || previewFrontDataUrl || ""}
              alt="Custom Kit Front"
              className="w-16 h-20 object-contain bg-white rounded border border-fg-border p-1"
            />
          )}
          {(loadedDesign?.previewBackUrl || previewBackDataUrl) && (
            <img
              src={resolveMediaUrl(loadedDesign?.previewBackUrl) || previewBackDataUrl || ""}
              alt="Custom Kit Back"
              className="w-16 h-20 object-contain bg-white rounded border border-fg-border p-1"
            />
          )}
          <div>
            <div className="text-xs font-bold uppercase text-fg-orange">
              {loadedDesign?.designCode || savedDesignCode
                ? `Attached Kit Design: ${loadedDesign?.designCode || savedDesignCode}`
                : "No Custom Kit Attached Yet"}
            </div>
            <h2 className="font-heading text-lg font-black uppercase">
              {loadedDesign?.title || "Team Kit Roster & Sizing"}
            </h2>
            <p className="text-xs text-fg-slate">
              Add player names, jersey numbers, sizes and quantities to attach directly to your quotation request.
            </p>
          </div>
        </div>
        <Link
          href={
            initialProductSlug
              ? `/design-your-kit?product=${encodeURIComponent(initialProductSlug)}`
              : "/design-your-kit"
          }
          className="fg-btn-secondary px-4 py-2.5 text-xs shrink-0"
        >
          <Palette className="w-4 h-4" />
          {effectiveDesignId ? "Edit Kit Design" : "Design Your Kit First"}
        </Link>
      </div>

      <div className="bg-white rounded-lg border border-fg-border p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => addTeamMember()} className="fg-btn-primary px-4 py-2 text-xs">
            <Plus className="w-4 h-4" />
            Add Member
          </button>
          <button type="button" onClick={loadNinePlayerSample} className="fg-btn-secondary px-4 py-2 text-xs">
            <UsersRound className="w-4 h-4" />
            Load 9-Member Squad Template
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold uppercase text-fg-slate">Bulk Size:</span>
          <select value={bulkSize} onChange={(e) => setBulkSize(e.target.value)} className="px-2.5 py-1.5 border border-fg-border rounded text-xs bg-white font-bold">
            {KIT_SIZE_OPTIONS.map((sz) => (
              <option key={sz} value={sz}>{sz}</option>
            ))}
          </select>
          <button type="button" onClick={() => applyBulkSize(bulkSize)} className="px-3 py-1.5 rounded bg-fg-black text-white text-xs font-bold hover:bg-fg-orange transition-colors">
            Apply to All
          </button>
        </div>
      </div>

      {validationError && (
        <div className="p-3.5 rounded-md bg-red-50 border border-red-200 text-red-700 text-sm">
          {validationError}
        </div>
      )}

      <div className="bg-white rounded-lg border border-fg-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-fg-black text-white text-xs uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3 w-12">#</th>
                <th className="px-4 py-3">Member Name *</th>
                <th className="px-4 py-3 w-36">Player Number</th>
                <th className="px-4 py-3 w-36">Size *</th>
                <th className="px-4 py-3 w-28">Quantity *</th>
                <th className="px-4 py-3 text-right w-32">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-fg-border">
              {teamMembers.map((row, index) => (
                <tr key={row.id} className="hover:bg-fg-grey/40">
                  <td className="px-4 py-2.5 font-bold text-fg-slate">{index + 1}</td>
                  <td className="px-4 py-2.5">
                    <input value={row.memberName} onChange={(e) => updateTeamMember(row.id, { memberName: e.target.value })} placeholder="Full name or shirt name" className="w-full px-3 py-1.5 border border-fg-border rounded text-sm" />
                  </td>
                  <td className="px-4 py-2.5">
                    <input value={row.playerNumber} onChange={(e) => updateTeamMember(row.id, { playerNumber: e.target.value })} placeholder="e.g. 18" maxLength={6} className="w-full px-3 py-1.5 border border-fg-border rounded text-sm" />
                  </td>
                  <td className="px-4 py-2.5">
                    <select value={row.size} onChange={(e) => updateTeamMember(row.id, { size: e.target.value })} className="w-full px-2.5 py-1.5 border border-fg-border rounded text-sm bg-white font-semibold">
                      {KIT_SIZE_OPTIONS.map((sz) => (
                        <option key={sz} value={sz}>{sz}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-2.5">
                    <input type="number" min={1} max={500} value={row.quantity} onChange={(e) => updateTeamMember(row.id, { quantity: Math.max(1, Number(e.target.value)) })} className="w-full px-3 py-1.5 border border-fg-border rounded text-sm font-bold" />
                  </td>
                  <td className="px-4 py-2.5 text-right whitespace-nowrap">
                    <button type="button" onClick={() => duplicateTeamMember(row.id)} title="Duplicate row" className="p-1.5 rounded border border-fg-border hover:bg-fg-grey mr-1.5"><Copy className="w-3.5 h-3.5" /></button>
                    <button type="button" onClick={() => removeTeamMember(row.id)} title="Remove member" className="p-1.5 rounded border border-red-200 text-red-600 hover:bg-red-50"><Trash2 className="w-3.5 h-3.5" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-fg-grey px-5 py-4 border-t border-fg-border flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-sm font-bold">
              Total Squad Kits: <span className="text-fg-orange text-lg font-black">{totalQuantity} units</span> ({teamMembers.length} listed members)
            </div>
            <div className="flex flex-wrap gap-2 text-xs text-fg-slate">
              {sizeBreakdownSummary.map(([sz, count]) => (
                <span key={sz} className="px-2 py-0.5 rounded bg-white border border-fg-border font-semibold">
                  {sz}: {count}
                </span>
              ))}
            </div>
          </div>

          <button type="button" onClick={handleProceedToEnquiry} className="fg-btn-primary px-6 py-3 text-sm">
            Continue &amp; Submit Enquiry
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
