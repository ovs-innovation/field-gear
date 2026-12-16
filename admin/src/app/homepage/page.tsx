"use client";

import React, { useEffect, useState } from "react";
import { Save, Upload } from "lucide-react";
import { AdminShell } from "@/layouts/AdminShell";
import { adminFetch, resolveMediaUrl } from "@/services/api";

interface SectionDoc {
  _id: string;
  key: string;
  title: string;
  subtitle?: string;
  badgeText?: string;
  quoteText?: string;
  ctaPrimaryLabel?: string;
  ctaPrimaryHref?: string;
  ctaSecondaryLabel?: string;
  ctaSecondaryHref?: string;
  imageUrl?: string;
  videoUrl?: string;
  items: Record<string, unknown>[];
  isVisible: boolean;
  sortOrder: number;
}

export default function AdminHomepagePage() {
  const [sections, setSections] = useState<SectionDoc[]>([]);
  const [selectedKey, setSelectedKey] = useState("hero");
  const [form, setForm] = useState<SectionDoc | null>(null);
  const [itemsJson, setItemsJson] = useState("[]");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    adminFetch("/api/admin/homepage")
      .then((r) => r.json())
      .then((d) => {
        const list: SectionDoc[] = d.items || [];
        setSections(list);
        if (list[0]) {
          setSelectedKey(list[0].key);
          setForm(list[0]);
          setItemsJson(JSON.stringify(list[0].items || [], null, 2));
        }
      })
      .catch(() => null);
  }, []);

  function selectSection(key: string) {
    setSelectedKey(key);
    const found = sections.find((s) => s.key === key) || null;
    setForm(found);
    setItemsJson(JSON.stringify(found?.items || [], null, 2));
    setMsg("");
  }

  async function uploadBanner(file: File) {
    if (!form) return;
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", "homepage");
    const res = await adminFetch("/api/admin/upload", { method: "POST", body: fd });
    const json = await res.json();
    if (res.ok && json.asset?.url) {
      setForm({ ...form, imageUrl: json.asset.url });
    }
  }

  async function saveSection(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    setMsg("");
    try {
      const parsedItems = JSON.parse(itemsJson);
      const res = await adminFetch(`/api/admin/homepage/${form.key}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title,
          subtitle: form.subtitle,
          badgeText: form.badgeText,
          quoteText: form.quoteText,
          ctaPrimaryLabel: form.ctaPrimaryLabel,
          ctaPrimaryHref: form.ctaPrimaryHref,
          ctaSecondaryLabel: form.ctaSecondaryLabel,
          ctaSecondaryHref: form.ctaSecondaryHref,
          imageUrl: form.imageUrl,
          videoUrl: form.videoUrl,
          items: parsedItems,
          isVisible: form.isVisible,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Update failed");
      setSections((prev) =>
        prev.map((s) => (s.key === form.key ? json.item : s))
      );
      setMsg("Homepage section saved and live.");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Invalid JSON or error.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminShell
      title="Homepage Management"
      subtitle="Edit all 12 homepage sections, statistics (Performance on the Turf), value cards, factory steps and comparison rows."
    >
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg border border-fg-border p-3 space-y-1 h-fit">
          <div className="text-xs font-bold uppercase text-fg-slate px-3 py-2">
            Homepage Sections
          </div>
          {sections.map((s) => (
            <button
              key={s.key}
              onClick={() => selectSection(s.key)}
              className={`w-full text-left px-3 py-2 rounded-md text-sm font-semibold flex items-center justify-between ${
                selectedKey === s.key
                  ? "bg-fg-orange text-white"
                  : "hover:bg-fg-grey text-fg-black"
              }`}
            >
              <span className="truncate">{s.key.replace(/_/g, " ")}</span>
              {!s.isVisible && (
                <span className="text-[10px] uppercase opacity-75">Hidden</span>
              )}
            </button>
          ))}
        </div>

        {form && (
          <form
            onSubmit={saveSection}
            className="lg:col-span-3 bg-white rounded-lg border border-fg-border p-6 space-y-4"
          >
            {msg && (
              <div className="p-3 rounded bg-fg-grey border border-fg-border text-sm font-semibold">
                {msg}
              </div>
            )}

            <div className="flex items-center justify-between border-b border-fg-border pb-3">
              <h2 className="font-heading text-lg font-black uppercase">
                Section: {form.key.replace(/_/g, " ")}
              </h2>
              <label className="flex items-center gap-2 text-sm font-bold">
                <input
                  type="checkbox"
                  checked={form.isVisible}
                  onChange={(e) =>
                    setForm({ ...form, isVisible: e.target.checked })
                  }
                  className="accent-fg-orange w-4 h-4"
                />
                Visible on Homepage
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase mb-1">
                  Section Heading
                </label>
                <input
                  value={form.title || ""}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3 py-2 border border-fg-border rounded-md text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">
                  Badge / Eyebrow Text
                </label>
                <input
                  value={form.badgeText || ""}
                  onChange={(e) =>
                    setForm({ ...form, badgeText: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-fg-border rounded-md text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase mb-1">
                Subtitle / Supporting Copy
              </label>
              <textarea
                rows={2}
                value={form.subtitle || ""}
                onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                className="w-full px-3 py-2 border border-fg-border rounded-md text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase mb-1">
                Editorial Quote (if applicable)
              </label>
              <textarea
                rows={2}
                value={form.quoteText || ""}
                onChange={(e) => setForm({ ...form, quoteText: e.target.value })}
                className="w-full px-3 py-2 border border-fg-border rounded-md text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase mb-1">
                  Primary CTA Label
                </label>
                <input
                  value={form.ctaPrimaryLabel || ""}
                  onChange={(e) =>
                    setForm({ ...form, ctaPrimaryLabel: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-fg-border rounded-md text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">
                  Primary CTA Link
                </label>
                <input
                  value={form.ctaPrimaryHref || ""}
                  onChange={(e) =>
                    setForm({ ...form, ctaPrimaryHref: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-fg-border rounded-md text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">
                  Secondary CTA Label
                </label>
                <input
                  value={form.ctaSecondaryLabel || ""}
                  onChange={(e) =>
                    setForm({ ...form, ctaSecondaryLabel: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-fg-border rounded-md text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">
                  Secondary CTA Link
                </label>
                <input
                  value={form.ctaSecondaryHref || ""}
                  onChange={(e) =>
                    setForm({ ...form, ctaSecondaryHref: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-fg-border rounded-md text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase mb-1">
                Section Feature Photograph
              </label>
              <div className="flex gap-2 items-center">
                {form.imageUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={resolveMediaUrl(form.imageUrl)}
                    alt={form.title || form.key}
                    className="w-14 h-10 object-cover rounded border border-fg-border shrink-0"
                  />
                )}
                <input
                  value={form.imageUrl || ""}
                  onChange={(e) =>
                    setForm({ ...form, imageUrl: e.target.value })
                  }
                  className="flex-1 px-3 py-2 border border-fg-border rounded-md text-sm"
                />
                <label className="fg-btn-secondary px-3 py-2 text-xs cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  Upload
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) uploadBanner(f);
                    }}
                  />
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase mb-1">
                Ambient Campaign Video URL (Optional WebM/MP4)
              </label>
              <input
                value={form.videoUrl || ""}
                onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
                placeholder="/media/videos/hero-campaign.webm"
                className="w-full px-3 py-2 border border-fg-border rounded-md text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase mb-1">
                Structured Items JSON (Stats, Value Cards, Factory Steps, Slides, Comparison Rows)
              </label>
              <textarea
                rows={10}
                value={itemsJson}
                onChange={(e) => setItemsJson(e.target.value)}
                className="w-full px-3 py-2 border border-fg-border rounded-md text-xs font-mono"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="fg-btn-primary px-6 py-2.5 text-xs"
              >
                <Save className="w-4 h-4" />
                {saving ? "Saving..." : "Save Homepage Section"}
              </button>
            </div>
          </form>
        )}
      </div>
    </AdminShell>
  );
}
