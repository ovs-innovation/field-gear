"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Check,
  Eye,
  EyeOff,
  Layers,
  Lock,
  Palette,
  Redo2,
  RotateCcw,
  Save,
  Shirt,
  Sparkles,
  Trash2,
  Type,
  Undo2,
  Unlock,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  KIT_FONTS,
  KIT_PATTERNS,
  KIT_SWATCHES,
  type GarmentSilhouette,
  type PublicProductDTO,
} from "@field-gear/shared";
import { FabricStage, type FabricStageHandle } from "@/components/FabricStage";
import { useKitDesignerStore } from "@/hooks/useKitDesignerStore";
import { apiFetch, resolveMediaUrl } from "@/services/api";

interface TemplateDTO {
  _id: string;
  name: string;
  slug: string;
  sport?: { _id: string; name: string };
  productType: string;
  garmentSilhouette: GarmentSilhouette;
  defaultColors: { body: string; sleeves: string; collar: string; trim: string; accent: string };
  thumbnailUrl?: string;
}

interface ElementAssetDTO {
  _id: string;
  name: string;
  type: string;
  category?: string;
  assetUrl?: string;
  svgCode?: string;
}

type LeftTab = "products" | "templates" | "colours" | "patterns" | "logos" | "text";

export function KitDesignerClient({
  templates,
  elements,
  customisableProducts,
  initialProductSlug,
}: {
  templates: TemplateDTO[];
  elements: ElementAssetDTO[];
  customisableProducts: PublicProductDTO[];
  initialProductSlug?: string;
}) {
  const router = useRouter();
  const stageRef = useRef<FabricStageHandle | null>(null);

  const {
    design,
    activeView,
    selectedElementId,
    zoom,
    historyPast,
    historyFuture,
    uploadedLogos,
    savedDesignCode,
    previewFrontDataUrl,
    previewBackDataUrl,
    setActiveView,
    setSelectedElementId,
    setZoom,
    applyTemplate,
    setZoneColor,
    setPattern,
    setTitle,
    addElement,
    updateElement,
    removeElement,
    moveElementLayer,
    undo,
    redo,
    resetDesign,
    addUploadedLogo,
    setSavedResult,
    setPreviewDataUrls,
  } = useKitDesignerStore();

  const [leftTab, setLeftTab] = useState<LeftTab>("colours");
  const [mobilePanel, setMobilePanel] = useState<"tools" | "inspector" | null>(null);
  const [teamNameInput, setTeamNameInput] = useState("VASTORA");
  const [playerNameInput, setPlayerNameInput] = useState("PLAYER NAME");
  const [playerNumberInput, setPlayerNumberInput] = useState("10");
  const [customTextInput, setCustomTextInput] = useState("EST. 2026");
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [saving, setSaving] = useState(false);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (initialProductSlug) {
      const prod = customisableProducts.find((p) => p.slug === initialProductSlug);
      if (prod) {
        const linkedTpl =
          templates.find((t) => t._id === prod.defaultTemplateId) || templates[0];
        if (linkedTpl) {
          applyTemplate({
            _id: linkedTpl._id,
            name: prod.name,
            sportName: prod.sport?.name || linkedTpl.sport?.name || "Cricket",
            garmentSilhouette: linkedTpl.garmentSilhouette,
            defaultColors: linkedTpl.defaultColors,
            productId: prod.id,
            productName: prod.name,
          });
          return;
        }
      }
    }
    if (!design.templateId && templates[0]) {
      applyTemplate({
        _id: templates[0]._id,
        name: templates[0].name,
        sportName: templates[0].sport?.name || "Cricket",
        garmentSilhouette: templates[0].garmentSilhouette,
        defaultColors: templates[0].defaultColors,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialProductSlug]);

  const viewElements = useMemo(
    () =>
      design.elements
        .filter((e) => e.view === activeView)
        .sort((a, b) => a.zIndex - b.zIndex),
    [design.elements, activeView]
  );

  const selectedElement = useMemo(
    () => design.elements.find((e) => e.id === selectedElementId) || null,
    [design.elements, selectedElementId]
  );

  async function handleLogoUpload(file: File, kind: "team-logo" | "sponsor-logo") {
    setUploadingLogo(true);
    setErrorMessage("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "customer-logos");
      const res = await apiFetch("/api/upload/logo", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Upload failed");

      const url = json.asset.url as string;
      const label = kind === "team-logo" ? "Club / Company Logo" : "Sponsor Logo";
      addUploadedLogo({ label, url, filename: json.asset.filename });

      addElement({
        id: `el-${Date.now()}`,
        kind,
        label,
        view: activeView,
        x: kind === "team-logo" ? 295 : 250,
        y: kind === "team-logo" ? 185 : 270,
        width: kind === "team-logo" ? 72 : 140,
        scaleX: 1,
        scaleY: 1,
        angle: 0,
        opacity: 1,
        visible: true,
        locked: false,
        zIndex: viewElements.length + 1,
        imageUrl: url,
      });
      setStatusMessage(`${label} uploaded and placed on ${activeView} view.`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Logo upload failed");
    } finally {
      setUploadingLogo(false);
    }
  }

  function addBuiltInGraphic(asset: ElementAssetDTO) {
    const url =
      asset.assetUrl ||
      (asset.svgCode ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(asset.svgCode)}` : "");
    if (!url) return;
    addElement({
      id: `el-${Date.now()}`,
      kind: "graphic",
      label: asset.name,
      view: activeView,
      x: 250,
      y: 220,
      width: 90,
      scaleX: 1,
      scaleY: 1,
      angle: 0,
      opacity: 1,
      visible: true,
      locked: false,
      zIndex: viewElements.length + 1,
      imageUrl: url,
    });
  }

  function addTextLayer(
    kind: "team-name" | "player-name" | "player-number" | "custom-text",
    textValue: string,
    targetView: "front" | "back" | "side",
    defaults: { y: number; fontSize: number; label: string }
  ) {
    if (!textValue.trim()) return;
    if (activeView !== targetView) setActiveView(targetView);
    addElement({
      id: `el-${Date.now()}`,
      kind,
      label: defaults.label,
      view: targetView,
      text: textValue.trim(),
      fontFamily: KIT_FONTS[0].value,
      fontSize: defaults.fontSize,
      fontWeight: "900",
      fill: "#FFFFFF",
      x: 250,
      y: defaults.y,
      scaleX: 1,
      scaleY: 1,
      angle: 0,
      opacity: 1,
      visible: true,
      locked: false,
      zIndex: design.elements.filter((e) => e.view === targetView).length + 1,
    });
  }

  async function saveDesignToBackend(): Promise<string | null> {
    if (!stageRef.current) return null;
    setSaving(true);
    setErrorMessage("");
    setStatusMessage("");
    try {
      const [frontPng, backPng] = await Promise.all([
        stageRef.current.captureViewPng("front"),
        stageRef.current.captureViewPng("back"),
      ]);
      setPreviewDataUrls(frontPng, backPng);

      let guestSessionId =
        typeof window !== "undefined" ? window.localStorage.getItem("fg_guest_session") : null;
      if (!guestSessionId && typeof window !== "undefined") {
        guestSessionId = `guest-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        window.localStorage.setItem("fg_guest_session", guestSessionId);
      }

      const res = await apiFetch("/api/designs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: design.title,
          templateId: design.templateId || undefined,
          productId: design.productId || undefined,
          sportName: design.sportName,
          guestSessionId,
          configuration: {
            renderEngine: "2d-canvas",
            garmentSilhouette: design.garmentSilhouette,
            zones: design.zones,
            pattern: design.pattern,
            elements: design.elements,
          },
          previewFrontDataUrl: frontPng,
          previewBackDataUrl: backPng,
          uploadedLogos,
        }),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save design.");

      setSavedResult(json.design._id, json.design.designCode);
      setStatusMessage(`Design saved (${json.design.designCode}).`);
      return String(json.design._id);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Could not save design.");
      return null;
    } finally {
      setSaving(false);
    }
  }

  async function openPreview() {
    if (!stageRef.current) return;
    const [frontPng, backPng] = await Promise.all([
      stageRef.current.captureViewPng("front"),
      stageRef.current.captureViewPng("back"),
    ]);
    setPreviewDataUrls(frontPng, backPng);
    setPreviewModalOpen(true);
  }

  async function continueTo(target: "team-builder" | "enquiry") {
    const id = await saveDesignToBackend();
    if (!id) return;
    router.push(
      target === "team-builder"
        ? `/team-builder?designId=${encodeURIComponent(id)}`
        : `/enquiry?designId=${encodeURIComponent(id)}`
    );
  }

  const renderToolContent = () => (
    <div className="space-y-4">
      {leftTab === "products" && (
        <div className="space-y-2.5">
          <div className="text-xs font-bold uppercase text-fg-slate">Select Base Product</div>
          {customisableProducts.map((p) => (
            <button
              key={p.id}
              onClick={() => {
                const tpl = templates.find((t) => t._id === p.defaultTemplateId) || templates[0];
                if (tpl) {
                  applyTemplate({
                    _id: tpl._id,
                    name: p.name,
                    sportName: p.sport?.name || "Cricket",
                    garmentSilhouette: tpl.garmentSilhouette,
                    defaultColors: tpl.defaultColors,
                    productId: p.id,
                    productName: p.name,
                  });
                }
              }}
              className={`w-full text-left p-2.5 rounded border text-xs transition-colors ${
                design.productId === p.id
                  ? "border-fg-orange bg-orange-50 font-bold"
                  : "border-fg-border bg-white hover:bg-fg-grey"
              }`}
            >
              <div className="font-bold text-fg-black">{p.name}</div>
              <div className="text-[11px] text-fg-slate">
                {p.sport?.name || "Multi-Sport"} • {p.productType}
              </div>
            </button>
          ))}
        </div>
      )}

      {leftTab === "templates" && (
        <div className="space-y-2.5">
          <div className="text-xs font-bold uppercase text-fg-slate">Garment Templates</div>
          <div className="grid grid-cols-2 gap-2">
            {templates.map((t) => (
              <button
                key={t._id}
                onClick={() =>
                  applyTemplate({
                    _id: t._id,
                    name: t.name,
                    sportName: t.sport?.name || "Cricket",
                    garmentSilhouette: t.garmentSilhouette,
                    defaultColors: t.defaultColors,
                  })
                }
                className={`p-2 rounded border text-left transition-colors ${
                  design.templateId === t._id
                    ? "border-fg-orange bg-orange-50"
                    : "border-fg-border bg-white hover:bg-fg-grey"
                }`}
              >
                {t.thumbnailUrl && (
                  <img
                    src={resolveMediaUrl(t.thumbnailUrl)}
                    alt={t.name}
                    className="w-full h-20 object-contain bg-fg-grey rounded mb-1.5"
                  />
                )}
                <div className="text-[11px] font-bold leading-tight">{t.name}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {leftTab === "colours" && (
        <div className="space-y-4">
          {(
            [
              { key: "body", label: "Body Colour" },
              { key: "sleeves", label: "Sleeves / Side Panels" },
              { key: "collar", label: "Collar / Neckline" },
              { key: "trim", label: "Cuffs & Hem Trim" },
              { key: "accent", label: "Gusset Accent" },
            ] as const
          ).map((zone) => (
            <div key={zone.key} className="space-y-1.5 pb-3 border-b border-fg-border last:border-none">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase">{zone.label}</span>
                <input
                  type="color"
                  value={design.zones[zone.key]}
                  onChange={(e) => setZoneColor(zone.key, e.target.value)}
                  className="w-7 h-6 rounded border border-fg-border cursor-pointer"
                  aria-label={zone.label}
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {KIT_SWATCHES.map((sw) => (
                  <button
                    key={sw.hex}
                    type="button"
                    title={sw.name}
                    onClick={() => setZoneColor(zone.key, sw.hex)}
                    className={`w-6 h-6 rounded-full border transition-transform ${
                      design.zones[zone.key].toUpperCase() === sw.hex
                        ? "ring-2 ring-fg-orange scale-110 border-fg-black"
                        : "border-fg-border"
                    }`}
                    style={{ backgroundColor: sw.hex }}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {leftTab === "patterns" && (
        <div className="space-y-4">
          <div>
            <div className="text-xs font-bold uppercase text-fg-slate mb-2">Sublimation Pattern</div>
            <div className="grid grid-cols-2 gap-2">
              {KIT_PATTERNS.map((pat) => (
                <button
                  key={pat.id}
                  onClick={() => setPattern({ id: pat.id, name: pat.name })}
                  className={`p-2.5 rounded border text-left text-xs ${
                    design.pattern.id === pat.id
                      ? "border-fg-orange bg-orange-50 font-bold"
                      : "border-fg-border bg-white hover:bg-fg-grey"
                  }`}
                >
                  <div className="font-bold">{pat.name}</div>
                  <div className="text-[10px] text-fg-slate mt-0.5">{pat.description}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-fg-border space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase">Pattern Colour</span>
              <input
                type="color"
                value={design.pattern.color}
                onChange={(e) => setPattern({ color: e.target.value })}
                className="w-8 h-6 rounded border border-fg-border"
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase block mb-1">
                Pattern Opacity ({Math.round(design.pattern.opacity * 100)}%)
              </label>
              <input
                type="range"
                min={0.05}
                max={1}
                step={0.05}
                value={design.pattern.opacity}
                onChange={(e) => setPattern({ opacity: Number(e.target.value) })}
                className="w-full accent-fg-orange"
              />
            </div>
          </div>
        </div>
      )}

      {leftTab === "logos" && (
        <div className="space-y-4">
          <div className="p-3 rounded-lg bg-fg-grey border border-fg-border space-y-2.5">
            <div className="text-xs font-bold uppercase">Upload Club / Company Logo</div>
            <p className="text-[11px] text-fg-slate">Accepted: PNG, JPG, WEBP, validated SVG (max 5 MB).</p>
            <label className="fg-btn-primary w-full py-2.5 text-xs cursor-pointer">
              <Upload className="w-4 h-4" />
              {uploadingLogo ? "Uploading..." : "Upload Team Logo"}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleLogoUpload(f, "team-logo");
                }}
              />
            </label>
          </div>

          <div className="p-3 rounded-lg bg-fg-grey border border-fg-border space-y-2.5">
            <div className="text-xs font-bold uppercase">Upload Sponsor Logo</div>
            <label className="fg-btn-secondary w-full py-2.5 text-xs cursor-pointer">
              <Upload className="w-4 h-4" />
              {uploadingLogo ? "Uploading..." : "Upload Sponsor Artwork"}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleLogoUpload(f, "sponsor-logo");
                }}
              />
            </label>
          </div>

          {elements.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-bold uppercase text-fg-slate">Kit Designer Assets &amp; Crests</div>
              <div className="grid grid-cols-2 gap-2">
                {elements.map((asset) => (
                  <button
                    key={asset._id}
                    onClick={() => addBuiltInGraphic(asset)}
                    className="p-2 border border-fg-border rounded bg-white hover:border-fg-orange text-center"
                  >
                    {asset.svgCode ? (
                      <div className="w-12 h-12 mx-auto flex items-center justify-center" dangerouslySetInnerHTML={{ __html: asset.svgCode }} />
                    ) : asset.assetUrl ? (
                      <img src={resolveMediaUrl(asset.assetUrl)} alt={asset.name} className="w-12 h-12 mx-auto object-contain" />
                    ) : null}
                    <div className="text-[10px] font-bold mt-1 truncate">{asset.name}</div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {leftTab === "text" && (
        <div className="space-y-4">
          <div className="p-3 rounded border border-fg-border space-y-2">
            <label className="text-xs font-bold uppercase block">Team / Company Name (Front Chest)</label>
            <input value={teamNameInput} onChange={(e) => setTeamNameInput(e.target.value)} className="w-full px-2.5 py-1.5 border border-fg-border rounded text-sm" />
            <button onClick={() => addTextLayer("team-name", teamNameInput, "front", { y: 215, fontSize: 28, label: `Team: ${teamNameInput}` })} className="fg-btn-primary w-full py-2 text-xs">
              Add Team Name
            </button>
          </div>
          <div className="p-3 rounded border border-fg-border space-y-2">
            <label className="text-xs font-bold uppercase block">Player Name (Back Shoulder)</label>
            <input value={playerNameInput} onChange={(e) => setPlayerNameInput(e.target.value)} className="w-full px-2.5 py-1.5 border border-fg-border rounded text-sm" />
            <button onClick={() => addTextLayer("player-name", playerNameInput, "back", { y: 165, fontSize: 26, label: `Name: ${playerNameInput}` })} className="fg-btn-secondary w-full py-2 text-xs">
              Add Player Name (Back)
            </button>
          </div>
          <div className="p-3 rounded border border-fg-border space-y-2">
            <label className="text-xs font-bold uppercase block">Player Number</label>
            <input value={playerNumberInput} onChange={(e) => setPlayerNumberInput(e.target.value)} maxLength={4} className="w-full px-2.5 py-1.5 border border-fg-border rounded text-sm" />
            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => addTextLayer("player-number", playerNumberInput, "back", { y: 300, fontSize: 108, label: `No. ${playerNumberInput} (Back)` })} className="fg-btn-primary py-2 text-[11px]">
                Add to Back
              </button>
              <button onClick={() => addTextLayer("player-number", playerNumberInput, "front", { y: 310, fontSize: 56, label: `No. ${playerNumberInput} (Front)` })} className="fg-btn-secondary py-2 text-[11px]">
                Add to Front
              </button>
            </div>
          </div>
          <div className="p-3 rounded border border-fg-border space-y-2">
            <label className="text-xs font-bold uppercase block">Custom Text / Motto</label>
            <input value={customTextInput} onChange={(e) => setCustomTextInput(e.target.value)} className="w-full px-2.5 py-1.5 border border-fg-border rounded text-sm" />
            <button onClick={() => addTextLayer("custom-text", customTextInput, activeView, { y: 410, fontSize: 20, label: `Text: ${customTextInput}` })} className="fg-btn-secondary w-full py-2 text-xs">
              Place on Current View
            </button>
          </div>
        </div>
      )}
    </div>
  );

  const renderInspectorContent = () => (
    <div className="space-y-5">
      {selectedElement ? (
        <div className="space-y-3 pb-4 border-b border-fg-border">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-fg-orange">Selected: {selectedElement.label}</span>
            <button onClick={() => removeElement(selectedElement.id)} className="p-1 text-red-600 hover:bg-red-50 rounded" title="Delete element">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
          {typeof selectedElement.text === "string" && (
            <>
              <div>
                <label className="block text-[11px] font-bold uppercase mb-1">Text Content</label>
                <input value={selectedElement.text} onChange={(e) => updateElement(selectedElement.id, { text: e.target.value })} className="w-full px-2.5 py-1.5 border border-fg-border rounded text-sm" />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase mb-1">Font Style</label>
                <select value={selectedElement.fontFamily || KIT_FONTS[0].value} onChange={(e) => updateElement(selectedElement.id, { fontFamily: e.target.value }, true)} className="w-full px-2.5 py-1.5 border border-fg-border rounded text-xs bg-white">
                  {KIT_FONTS.map((f) => (
                    <option key={f.name} value={f.value}>{f.name}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold uppercase mb-1">Font Size</label>
                  <input type="number" min={10} max={160} value={selectedElement.fontSize || 32} onChange={(e) => updateElement(selectedElement.id, { fontSize: Number(e.target.value) })} className="w-full px-2 py-1 border border-fg-border rounded text-xs" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase mb-1">Text Colour</label>
                  <input type="color" value={selectedElement.fill || "#FFFFFF"} onChange={(e) => updateElement(selectedElement.id, { fill: e.target.value }, true)} className="w-full h-7 rounded border border-fg-border" />
                </div>
              </div>
            </>
          )}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-bold uppercase mb-1">X Position</label>
              <input type="number" value={Math.round(selectedElement.x)} onChange={(e) => updateElement(selectedElement.id, { x: Number(e.target.value) })} className="w-full px-2 py-1 border border-fg-border rounded text-xs" />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase mb-1">Y Position</label>
              <input type="number" value={Math.round(selectedElement.y)} onChange={(e) => updateElement(selectedElement.id, { y: Number(e.target.value) })} className="w-full px-2 py-1 border border-fg-border rounded text-xs" />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase mb-1">Scale (%)</label>
              <input type="number" min={20} max={300} value={Math.round((selectedElement.scaleX || 1) * 100)} onChange={(e) => { const s = Number(e.target.value) / 100; updateElement(selectedElement.id, { scaleX: s, scaleY: s }); }} className="w-full px-2 py-1 border border-fg-border rounded text-xs" />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase mb-1">Rotation ({selectedElement.angle || 0}°)</label>
              <input type="number" min={-180} max={180} value={Math.round(selectedElement.angle || 0)} onChange={(e) => updateElement(selectedElement.id, { angle: Number(e.target.value) })} className="w-full px-2 py-1 border border-fg-border rounded text-xs" />
            </div>
          </div>
        </div>
      ) : (
        <div className="p-3 rounded bg-fg-grey border border-fg-border text-xs text-fg-slate">
          Click any logo, team name or player number on the kit canvas to move, resize, rotate or edit its style.
        </div>
      )}

      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold uppercase flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-fg-orange" />
            Layers ({activeView})
          </span>
          <span className="text-[11px] text-fg-slate">{viewElements.length} items</span>
        </div>

        {viewElements.length === 0 ? (
          <p className="text-xs text-fg-slate italic">No custom logos or text placed on the {activeView} view yet.</p>
        ) : (
          <div className="space-y-1.5">
            {[...viewElements].reverse().map((el) => (
              <div
                key={el.id}
                onClick={() => setSelectedElementId(el.id)}
                className={`p-2 rounded border text-xs flex items-center justify-between cursor-pointer ${
                  selectedElementId === el.id ? "border-fg-orange bg-orange-50" : "border-fg-border bg-white hover:bg-fg-grey"
                }`}
              >
                <span className="font-semibold truncate max-w-[120px]">{el.label}</span>
                <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                  <button onClick={() => moveElementLayer(el.id, "up")} title="Bring Forward" className="p-1 hover:bg-fg-grey rounded"><ArrowUp className="w-3 h-3" /></button>
                  <button onClick={() => moveElementLayer(el.id, "down")} title="Send Backward" className="p-1 hover:bg-fg-grey rounded"><ArrowDown className="w-3 h-3" /></button>
                  <button onClick={() => updateElement(el.id, { visible: !el.visible })} title="Toggle visibility" className="p-1 hover:bg-fg-grey rounded">
                    {el.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3 text-fg-slate" />}
                  </button>
                  <button onClick={() => updateElement(el.id, { locked: !el.locked })} title="Lock" className="p-1 hover:bg-fg-grey rounded">
                    {el.locked ? <Lock className="w-3 h-3 text-fg-orange" /> : <Unlock className="w-3 h-3" />}
                  </button>
                  <button onClick={() => removeElement(el.id)} title="Delete" className="p-1 text-red-600 hover:bg-red-50 rounded"><Trash2 className="w-3 h-3" /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="bg-[#EFEFEB] min-h-[calc(100vh-76px)] flex flex-col">
      <div className="bg-fg-black text-white border-b border-white/10 px-4 py-3">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="bg-fg-orange text-white text-[10px] font-bold uppercase tracking-[0.14em] px-3 py-1 rounded-full">
              Custom Studio 2D
            </span>
            <input
              value={design.title}
              onChange={(e) => setTitle(e.target.value)}
              className="bg-white/10 border border-white/20 rounded-[10px] px-3 py-1.5 text-sm font-bold text-white w-48 sm:w-64 focus:outline-none focus:border-fg-orange"
              aria-label="Design Name"
            />
            {savedDesignCode && (
              <span className="hidden md:inline-flex items-center gap-1 text-xs text-emerald-400 font-semibold">
                <Check className="w-3.5 h-3.5" />
                Saved {savedDesignCode}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 text-xs">
            {statusMessage && <span className="text-emerald-400 font-semibold hidden sm:inline">{statusMessage}</span>}
            {errorMessage && <span className="text-red-400 font-semibold">{errorMessage}</span>}
          </div>
        </div>
      </div>

      <div className="flex-1 max-w-[1440px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-4 p-2 sm:p-4">
        <aside className="hidden lg:flex lg:col-span-3 bg-white rounded-[18px] border border-fg-border shadow-sm overflow-hidden flex-col h-[calc(100vh-195px)] sticky top-[88px]">
          <div className="grid grid-cols-3 border-b border-fg-border bg-fg-grey/60 text-[10px] font-bold uppercase">
            {[
              { id: "products", label: "Products", icon: Shirt },
              { id: "templates", label: "Templates", icon: Sparkles },
              { id: "colours", label: "Colours", icon: Palette },
              { id: "patterns", label: "Patterns", icon: Layers },
              { id: "logos", label: "Logos", icon: Upload },
              { id: "text", label: "Names & #", icon: Type },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  onClick={() => setLeftTab(t.id as LeftTab)}
                  className={`py-3 px-1 flex flex-col items-center gap-1 border-b-2 transition-colors ${
                    leftTab === t.id ? "border-fg-orange bg-white text-fg-orange" : "border-transparent text-fg-slate hover:text-fg-black"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
          <div className="p-4 overflow-y-auto flex-1">{renderToolContent()}</div>
        </aside>

        <section className="lg:col-span-6 flex flex-col justify-between relative px-1 sm:px-3">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
            <div className="inline-flex rounded-full bg-white border border-fg-border p-1 shadow-sm">
              {(["front", "back", "side"] as const).map((view) => (
                <button
                  key={view}
                  onClick={() => setActiveView(view)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase transition-all ${
                    activeView === view ? "bg-fg-black text-white shadow-sm" : "text-fg-slate hover:text-fg-black"
                  }`}
                >
                  {view}
                </button>
              ))}
            </div>
            <div className="inline-flex items-center gap-1 bg-white border border-fg-border rounded-full p-1 shadow-sm">
              <button onClick={() => setZoom(zoom - 0.1)} className="p-1.5 hover:bg-fg-grey rounded-full" aria-label="Zoom out"><ZoomOut className="w-4 h-4" /></button>
              <span className="text-xs font-bold px-2">{Math.round(zoom * 100)}%</span>
              <button onClick={() => setZoom(zoom + 0.1)} className="p-1.5 hover:bg-fg-grey rounded-full" aria-label="Zoom in"><ZoomIn className="w-4 h-4" /></button>
            </div>
          </div>

          <FabricStage ref={stageRef} />

          <div className="lg:hidden grid grid-cols-2 gap-2.5 mt-2">
            <button onClick={() => setMobilePanel(mobilePanel === "tools" ? null : "tools")} className="fg-btn-secondary py-3 text-xs">
              <Palette className="w-4 h-4" />
              Colours, Logos &amp; Text
            </button>
            <button onClick={() => setMobilePanel(mobilePanel === "inspector" ? null : "inspector")} className="fg-btn-secondary py-3 text-xs">
              <Layers className="w-4 h-4" />
              Layers &amp; Edit
            </button>
          </div>
        </section>

        <aside className="hidden lg:flex lg:col-span-3 bg-white rounded-[18px] border border-fg-border shadow-sm overflow-hidden flex-col h-[calc(100vh-195px)] sticky top-[88px]">
          <div className="px-4 py-3.5 border-b border-fg-border font-heading text-xs font-black uppercase tracking-wider bg-fg-grey/40">
            Element Properties &amp; Layers
          </div>
          <div className="p-4 overflow-y-auto flex-1">{renderInspectorContent()}</div>
        </aside>
      </div>

      {mobilePanel && (
        <div className="lg:hidden fixed inset-x-0 bottom-16 z-40 bg-white border-t-2 border-fg-orange shadow-2xl max-h-[58vh] flex flex-col">
          <div className="px-4 py-2.5 border-b border-fg-border flex items-center justify-between bg-fg-grey">
            <div className="flex gap-2 overflow-x-auto text-[11px] font-bold uppercase">
              {mobilePanel === "tools"
                ? (["colours", "patterns", "logos", "text", "templates", "products"] as LeftTab[]).map((t) => (
                    <button key={t} onClick={() => setLeftTab(t)} className={`px-2.5 py-1 rounded ${leftTab === t ? "bg-fg-orange text-white" : "bg-white"}`}>
                      {t}
                    </button>
                  ))
                : <span>Element &amp; Layer Controls</span>}
            </div>
            <button onClick={() => setMobilePanel(null)} className="p-1"><X className="w-5 h-5" /></button>
          </div>
          <div className="p-4 overflow-y-auto">{mobilePanel === "tools" ? renderToolContent() : renderInspectorContent()}</div>
        </div>
      )}

      <div className="bg-white border-t border-fg-border px-4 py-3 sticky bottom-0 z-30">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button onClick={undo} disabled={historyPast.length === 0} className="fg-btn-secondary px-3 py-2 text-xs disabled:opacity-40"><Undo2 className="w-3.5 h-3.5" /><span className="hidden sm:inline">Undo</span></button>
            <button onClick={redo} disabled={historyFuture.length === 0} className="fg-btn-secondary px-3 py-2 text-xs disabled:opacity-40"><Redo2 className="w-3.5 h-3.5" /><span className="hidden sm:inline">Redo</span></button>
            <button onClick={resetDesign} className="fg-btn-secondary px-3 py-2 text-xs"><RotateCcw className="w-3.5 h-3.5" /><span className="hidden sm:inline">Reset</span></button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={openPreview} className="fg-btn-secondary px-3.5 py-2 text-xs"><Eye className="w-3.5 h-3.5" />Preview</button>
            <button onClick={() => void saveDesignToBackend()} disabled={saving} className="fg-btn-secondary px-3.5 py-2 text-xs border-fg-navy text-fg-navy">
              <Save className="w-3.5 h-3.5" />
              {saving ? "Saving..." : "Save Design"}
            </button>
            <button onClick={() => void continueTo("team-builder")} disabled={saving} className="fg-btn-secondary px-3.5 py-2 text-xs">Add Team Roster</button>
            <button onClick={() => void continueTo("enquiry")} disabled={saving} className="fg-btn-primary px-4 py-2 text-xs">
              Continue to Enquiry
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {previewModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[20px] max-w-3xl w-full overflow-hidden shadow-2xl">
            <div className="px-5 py-4 border-b border-fg-border flex items-center justify-between">
              <div>
                <h2 className="font-heading text-xl font-black uppercase">{design.title} — Custom Kit Preview</h2>
                <p className="text-xs text-fg-slate">Pattern: {design.pattern.name} • Sport: {design.sportName}</p>
              </div>
              <button onClick={() => setPreviewModalOpen(false)} className="p-1 rounded-full hover:bg-fg-grey"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-6 bg-fg-grey/70">
              <div className="bg-white rounded-[16px] border border-fg-border p-4 text-center">
                <div className="text-xs font-bold uppercase mb-2">Front View</div>
                {previewFrontDataUrl && <img src={previewFrontDataUrl} alt="Front preview" className="max-h-80 mx-auto object-contain" />}
              </div>
              <div className="bg-white rounded-[16px] border border-fg-border p-4 text-center">
                <div className="text-xs font-bold uppercase mb-2">Back View</div>
                {previewBackDataUrl && <img src={previewBackDataUrl} alt="Back preview" className="max-h-80 mx-auto object-contain" />}
              </div>
            </div>
            <div className="px-6 py-4 border-t border-fg-border flex justify-end gap-2">
              <button onClick={() => setPreviewModalOpen(false)} className="fg-btn-secondary px-4 py-2 text-xs">Keep Editing</button>
              <button onClick={() => { setPreviewModalOpen(false); void continueTo("enquiry"); }} className="fg-btn-primary px-5 py-2 text-xs">Save &amp; Continue to Enquiry</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
