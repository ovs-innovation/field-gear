"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Search, Trash2, Upload, X } from "lucide-react";
import { AdminShell } from "@/layouts/AdminShell";
import { adminFetch, resolveMediaUrl } from "@/services/api";

export interface CrudField {
  name: string;
  label: string;
  type: "text" | "textarea" | "number" | "select" | "boolean" | "image" | "color" | "tags" | "json";
  required?: boolean;
  options?: { label: string; value: string }[];
  placeholder?: string;
  defaultValue?: unknown;
}

export interface CrudColumn {
  key: string;
  label: string;
  render?: (item: Record<string, unknown>) => React.ReactNode;
}

interface CrudManagerProps {
  title: string;
  subtitle: string;
  endpoint: string;
  columns: CrudColumn[];
  fields: CrudField[];
  filterParam?: {
    name: string;
    label: string;
    options: { label: string; value: string }[];
  };
  uploadFolder?: string;
  createLabel?: string;
}

export function CrudManager({
  title,
  subtitle,
  endpoint,
  columns,
  fields,
  filterParam,
  uploadFolder = "admin",
  createLabel = "Add New",
}: CrudManagerProps) {
  const [items, setItems] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterVal, setFilterVal] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formState, setFormState] = useState<Record<string, unknown>>({});
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [error, setError] = useState("");

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("q", search.trim());
      if (filterParam && filterVal) params.set(filterParam.name, filterVal);
      const res = await adminFetch(`${endpoint}?${params.toString()}`);
      const json = await res.json();
      if (res.ok) setItems(json.items || []);
    } finally {
      setLoading(false);
    }
  }, [endpoint, search, filterParam, filterVal]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  function openCreate() {
    const initial: Record<string, unknown> = {};
    for (const f of fields) {
      if (f.defaultValue !== undefined) initial[f.name] = f.defaultValue;
      else if (f.type === "boolean") initial[f.name] = true;
      else if (f.type === "number") initial[f.name] = 0;
      else if (f.type === "tags") initial[f.name] = [];
      else initial[f.name] = "";
    }
    setEditingId(null);
    setFormState(initial);
    setError("");
    setModalOpen(true);
  }

  function openEdit(item: Record<string, unknown>) {
    const next: Record<string, unknown> = {};
    for (const f of fields) {
      let val = item[f.name];
      if (val && typeof val === "object" && "_id" in (val as Record<string, unknown>)) {
        val = (val as Record<string, unknown>)._id;
      }
      if (f.type === "json" && val && typeof val !== "string") {
        val = JSON.stringify(val, null, 2);
      }
      next[f.name] = val ?? (f.type === "boolean" ? false : "");
    }
    setEditingId(String(item._id));
    setFormState(next);
    setError("");
    setModalOpen(true);
  }

  async function handleFileUpload(fieldName: string, file: File) {
    setUploadingField(fieldName);
    setError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", uploadFolder);
      const res = await adminFetch("/api/admin/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Upload failed");
      setFormState((prev) => ({ ...prev, [fieldName]: json.asset.url }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploadingField(null);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload: Record<string, unknown> = { ...formState };
      for (const f of fields) {
        if (f.type === "tags" && typeof payload[f.name] === "string") {
          payload[f.name] = String(payload[f.name])
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);
        }
        if (f.type === "json" && typeof payload[f.name] === "string") {
          const raw = String(payload[f.name]).trim();
          payload[f.name] = raw ? JSON.parse(raw) : [];
        }
        if (f.type === "select" && payload[f.name] === "") {
          delete payload[f.name];
        }
      }

      const url = editingId ? `${endpoint}/${editingId}` : endpoint;
      const method = editingId ? "PATCH" : "POST";
      const res = await adminFetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save record.");

      setModalOpen(false);
      await fetchItems();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this item permanently?")) return;
    const res = await adminFetch(`${endpoint}/${id}`, { method: "DELETE" });
    if (res.ok) await fetchItems();
  }

  return (
    <AdminShell
      title={title}
      subtitle={subtitle}
      actions={
        <button onClick={openCreate} className="fg-btn-primary px-4 py-2 text-xs">
          <Plus className="w-4 h-4" />
          {createLabel}
        </button>
      }
    >
      <div className="bg-white rounded-lg border border-fg-border p-4 mb-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="flex items-center bg-fg-grey rounded-md px-3 py-2 flex-1 max-w-md">
          <Search className="w-4 h-4 text-fg-slate shrink-0" />
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search records..." className="bg-transparent text-sm px-2.5 w-full focus:outline-none" />
        </div>
        {filterParam && (
          <select value={filterVal} onChange={(e) => setFilterVal(e.target.value)} className="px-3 py-2 border border-fg-border rounded-md text-sm bg-white">
            <option value="">All {filterParam.label}</option>
            {filterParam.options.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        )}
      </div>

      <div className="bg-white rounded-lg border border-fg-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-fg-grey text-xs uppercase text-fg-slate">
              <tr>
                {columns.map((c) => (
                  <th key={c.key} className="px-4 py-3 whitespace-nowrap">{c.label}</th>
                ))}
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-fg-border">
              {loading ? (
                <tr><td colSpan={columns.length + 1} className="px-4 py-10 text-center text-fg-slate">Loading records...</td></tr>
              ) : items.length === 0 ? (
                <tr><td colSpan={columns.length + 1} className="px-4 py-12 text-center text-fg-slate">No records found. Click &ldquo;{createLabel}&rdquo; to create one.</td></tr>
              ) : (
                items.map((item) => (
                  <tr key={String(item._id)} className="hover:bg-fg-grey/40">
                    {columns.map((c) => (
                      <td key={c.key} className="px-4 py-3 align-middle">
                        {c.render ? c.render(item) : String(item[c.key] ?? "—")}
                      </td>
                    ))}
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <button onClick={() => openEdit(item)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-fg-border hover:bg-fg-grey text-xs font-semibold mr-2">
                        <Pencil className="w-3.5 h-3.5" />Edit
                      </button>
                      <button onClick={() => handleDelete(String(item._id))} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold">
                        <Trash2 className="w-3.5 h-3.5" />Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg border border-fg-border w-full max-w-2xl max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-fg-border flex items-center justify-between">
              <h2 className="font-heading text-lg font-black uppercase">{editingId ? "Edit Record" : createLabel}</h2>
              <button onClick={() => setModalOpen(false)} className="p-1 text-fg-slate hover:text-fg-black"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSave} className="p-6 overflow-y-auto space-y-4 flex-1">
              {error && <div className="p-3 rounded bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>}
              {fields.map((f) => {
                const value = formState[f.name];
                if (f.type === "boolean") {
                  return (
                    <label key={f.name} className="flex items-center gap-2.5 cursor-pointer py-1">
                      <input type="checkbox" checked={Boolean(value)} onChange={(e) => setFormState((p) => ({ ...p, [f.name]: e.target.checked }))} className="w-4 h-4 accent-fg-orange" />
                      <span className="text-sm font-semibold">{f.label}</span>
                    </label>
                  );
                }
                return (
                  <div key={f.name}>
                    <label className="block text-xs font-bold uppercase tracking-wider text-fg-black mb-1.5">
                      {f.label}{f.required && <span className="text-fg-orange"> *</span>}
                    </label>
                    {f.type === "textarea" ? (
                      <textarea rows={3} required={f.required} value={String(value ?? "")} placeholder={f.placeholder} onChange={(e) => setFormState((p) => ({ ...p, [f.name]: e.target.value }))} className="w-full px-3 py-2 border border-fg-border rounded-md text-sm" />
                    ) : f.type === "json" ? (
                      <textarea rows={4} value={String(value ?? "")} placeholder={f.placeholder || "JSON array or object"} onChange={(e) => setFormState((p) => ({ ...p, [f.name]: e.target.value }))} className="w-full px-3 py-2 border border-fg-border rounded-md text-xs font-mono" />
                    ) : f.type === "select" ? (
                      <select required={f.required} value={String(value ?? "")} onChange={(e) => setFormState((p) => ({ ...p, [f.name]: e.target.value }))} className="w-full px-3 py-2 border border-fg-border rounded-md text-sm bg-white">
                        <option value="">Select...</option>
                        {f.options?.map((opt) => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                    ) : f.type === "image" ? (
                      <div className="space-y-2">
                        <div className="flex gap-2">
                          <input type="text" value={String(value ?? "")} placeholder="Image URL or upload file..." onChange={(e) => setFormState((p) => ({ ...p, [f.name]: e.target.value }))} className="flex-1 px-3 py-2 border border-fg-border rounded-md text-sm" />
                          <label className="fg-btn-secondary px-3 py-2 text-xs cursor-pointer">
                            <Upload className="w-3.5 h-3.5" />
                            {uploadingField === f.name ? "Uploading..." : "Upload"}
                            <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" className="hidden" onChange={(e) => { const file = e.target.files?.[0]; if (file) handleFileUpload(f.name, file); }} />
                          </label>
                        </div>
                        {Boolean(value) && (
                          <img src={resolveMediaUrl(String(value))} alt="Preview" className="h-20 w-auto rounded border border-fg-border object-contain bg-fg-grey p-1" />
                        )}
                      </div>
                    ) : f.type === "tags" ? (
                      <input type="text" value={Array.isArray(value) ? value.join(", ") : String(value ?? "")} placeholder={f.placeholder || "Comma-separated values"} onChange={(e) => setFormState((p) => ({ ...p, [f.name]: e.target.value }))} className="w-full px-3 py-2 border border-fg-border rounded-md text-sm" />
                    ) : (
                      <input type={f.type} required={f.required} value={String(value ?? "")} placeholder={f.placeholder} onChange={(e) => setFormState((p) => ({ ...p, [f.name]: f.type === "number" ? Number(e.target.value) : e.target.value }))} className="w-full px-3 py-2 border border-fg-border rounded-md text-sm" />
                    )}
                  </div>
                );
              })}

              <div className="pt-4 border-t border-fg-border flex justify-end gap-2">
                <button type="button" onClick={() => setModalOpen(false)} className="fg-btn-secondary px-4 py-2 text-xs">Cancel</button>
                <button type="submit" disabled={saving} className="fg-btn-primary px-5 py-2 text-xs">{saving ? "Saving..." : "Save Record"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
