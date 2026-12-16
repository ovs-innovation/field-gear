"use client";

import { create } from "zustand";
import type { GarmentSilhouette, ICanvasLayerSpec } from "@field-gear/shared";

export interface TeamRosterRow {
  id: string;
  memberName: string;
  playerNumber: string;
  size: string;
  quantity: number;
}

export interface KitDesignSnapshot {
  templateId: string;
  productId?: string;
  productName?: string;
  sportName: string;
  title: string;
  garmentSilhouette: GarmentSilhouette;
  zones: {
    body: string;
    sleeves: string;
    collar: string;
    trim: string;
    accent: string;
  };
  pattern: {
    id: string;
    name: string;
    color: string;
    opacity: number;
  };
  elements: ICanvasLayerSpec[];
}

interface KitDesignerStore {
  design: KitDesignSnapshot;
  activeView: "front" | "back" | "side";
  selectedElementId: string | null;
  zoom: number;
  historyPast: KitDesignSnapshot[];
  historyFuture: KitDesignSnapshot[];
  uploadedLogos: { label: string; url: string; filename: string }[];
  savedDesignId: string | null;
  savedDesignCode: string | null;
  previewFrontDataUrl: string | null;
  previewBackDataUrl: string | null;
  teamMembers: TeamRosterRow[];

  setActiveView: (v: "front" | "back" | "side") => void;
  setSelectedElementId: (id: string | null) => void;
  setZoom: (z: number) => void;
  applyTemplate: (tpl: {
    _id: string;
    name: string;
    sportName?: string;
    garmentSilhouette: GarmentSilhouette;
    defaultColors: KitDesignSnapshot["zones"];
    productId?: string;
    productName?: string;
  }) => void;
  setZoneColor: (zone: keyof KitDesignSnapshot["zones"], hex: string) => void;
  setPattern: (patch: Partial<KitDesignSnapshot["pattern"]>) => void;
  setTitle: (title: string) => void;
  setSportName: (sport: string) => void;
  addElement: (el: ICanvasLayerSpec) => void;
  updateElement: (
    id: string,
    patch: Partial<ICanvasLayerSpec>,
    recordHistory?: boolean
  ) => void;
  removeElement: (id: string) => void;
  moveElementLayer: (
    id: string,
    direction: "up" | "down" | "front" | "back"
  ) => void;
  undo: () => void;
  redo: () => void;
  resetDesign: () => void;
  addUploadedLogo: (logo: { label: string; url: string; filename: string }) => void;
  setSavedResult: (id: string, code: string) => void;
  setPreviewDataUrls: (front: string | null, back: string | null) => void;
  setTeamMembers: (rows: TeamRosterRow[]) => void;
  addTeamMember: (row?: Partial<TeamRosterRow>) => void;
  updateTeamMember: (id: string, patch: Partial<TeamRosterRow>) => void;
  removeTeamMember: (id: string) => void;
  duplicateTeamMember: (id: string) => void;
  applyBulkSize: (size: string) => void;
}

const DEFAULT_SNAPSHOT: KitDesignSnapshot = {
  templateId: "",
  sportName: "Cricket",
  title: "Custom Team Kit",
  garmentSilhouette: "jersey-polo",
  zones: {
    body: "#0B1F3A",
    sleeves: "#FF4B1F",
    collar: "#FFFFFF",
    trim: "#FFFFFF",
    accent: "#FF4B1F",
  },
  pattern: {
    id: "solid",
    name: "Solid Clean",
    color: "#FFFFFF",
    opacity: 0.25,
  },
  elements: [],
};

function pushHistory(
  past: KitDesignSnapshot[],
  current: KitDesignSnapshot
): KitDesignSnapshot[] {
  return [...past.slice(-29), JSON.parse(JSON.stringify(current))];
}

export const useKitDesignerStore = create<KitDesignerStore>((set, get) => ({
  design: DEFAULT_SNAPSHOT,
  activeView: "front",
  selectedElementId: null,
  zoom: 1,
  historyPast: [],
  historyFuture: [],
  uploadedLogos: [],
  savedDesignId: null,
  savedDesignCode: null,
  previewFrontDataUrl: null,
  previewBackDataUrl: null,
  teamMembers: [
    { id: "row-1", memberName: "Player 1", playerNumber: "10", size: "L", quantity: 1 },
  ],

  setActiveView: (v) => set({ activeView: v, selectedElementId: null }),
  setSelectedElementId: (id) => set({ selectedElementId: id }),
  setZoom: (z) => set({ zoom: Math.min(1.8, Math.max(0.6, z)) }),

  applyTemplate: (tpl) => {
    const prev = get().design;
    set({
      historyPast: pushHistory(get().historyPast, prev),
      historyFuture: [],
      design: {
        ...prev,
        templateId: tpl._id,
        productId: tpl.productId ?? prev.productId,
        productName: tpl.productName ?? prev.productName,
        sportName: tpl.sportName || prev.sportName,
        title: tpl.name || prev.title,
        garmentSilhouette: tpl.garmentSilhouette,
        zones: { ...tpl.defaultColors },
      },
    });
  },

  setZoneColor: (zone, hex) => {
    const prev = get().design;
    set({
      historyPast: pushHistory(get().historyPast, prev),
      historyFuture: [],
      design: { ...prev, zones: { ...prev.zones, [zone]: hex } },
    });
  },

  setPattern: (patch) => {
    const prev = get().design;
    set({
      historyPast: pushHistory(get().historyPast, prev),
      historyFuture: [],
      design: { ...prev, pattern: { ...prev.pattern, ...patch } },
    });
  },

  setTitle: (title) => set((s) => ({ design: { ...s.design, title } })),
  setSportName: (sportName) => set((s) => ({ design: { ...s.design, sportName } })),

  addElement: (el) => {
    const prev = get().design;
    set({
      historyPast: pushHistory(get().historyPast, prev),
      historyFuture: [],
      selectedElementId: el.id,
      design: { ...prev, elements: [...prev.elements, el] },
    });
  },

  updateElement: (id, patch, recordHistory = false) => {
    const prev = get().design;
    set({
      historyPast: recordHistory ? pushHistory(get().historyPast, prev) : get().historyPast,
      historyFuture: recordHistory ? [] : get().historyFuture,
      design: {
        ...prev,
        elements: prev.elements.map((el) => (el.id === id ? { ...el, ...patch } : el)),
      },
    });
  },

  removeElement: (id) => {
    const prev = get().design;
    set({
      historyPast: pushHistory(get().historyPast, prev),
      historyFuture: [],
      selectedElementId: get().selectedElementId === id ? null : get().selectedElementId,
      design: { ...prev, elements: prev.elements.filter((e) => e.id !== id) },
    });
  },

  moveElementLayer: (id, direction) => {
    const prev = get().design;
    const viewEls = prev.elements
      .filter((e) => e.view === get().activeView)
      .sort((a, b) => a.zIndex - b.zIndex);
    const otherEls = prev.elements.filter((e) => e.view !== get().activeView);

    const idx = viewEls.findIndex((e) => e.id === id);
    if (idx === -1) return;

    const copy = [...viewEls];
    const [target] = copy.splice(idx, 1);

    if (direction === "front") copy.push(target);
    else if (direction === "back") copy.unshift(target);
    else if (direction === "up") copy.splice(Math.min(copy.length, idx + 1), 0, target);
    else if (direction === "down") copy.splice(Math.max(0, idx - 1), 0, target);

    const reindexed = copy.map((e, i) => ({ ...e, zIndex: i + 1 }));
    set({
      historyPast: pushHistory(get().historyPast, prev),
      historyFuture: [],
      design: { ...prev, elements: [...otherEls, ...reindexed] },
    });
  },

  undo: () => {
    const { historyPast, historyFuture, design } = get();
    if (historyPast.length === 0) return;
    const previous = historyPast[historyPast.length - 1];
    set({
      design: previous,
      historyPast: historyPast.slice(0, -1),
      historyFuture: [JSON.parse(JSON.stringify(design)), ...historyFuture],
      selectedElementId: null,
    });
  },

  redo: () => {
    const { historyPast, historyFuture, design } = get();
    if (historyFuture.length === 0) return;
    const next = historyFuture[0];
    set({
      design: next,
      historyPast: pushHistory(historyPast, design),
      historyFuture: historyFuture.slice(1),
      selectedElementId: null,
    });
  },

  resetDesign: () => {
    const prev = get().design;
    set({
      historyPast: pushHistory(get().historyPast, prev),
      historyFuture: [],
      selectedElementId: null,
      savedDesignId: null,
      savedDesignCode: null,
      design: {
        ...DEFAULT_SNAPSHOT,
        templateId: prev.templateId,
        garmentSilhouette: prev.garmentSilhouette,
        sportName: prev.sportName,
      },
    });
  },

  addUploadedLogo: (logo) => set((s) => ({ uploadedLogos: [...s.uploadedLogos, logo] })),
  setSavedResult: (id, code) => set({ savedDesignId: id, savedDesignCode: code }),
  setPreviewDataUrls: (front, back) => set({ previewFrontDataUrl: front, previewBackDataUrl: back }),

  setTeamMembers: (rows) => set({ teamMembers: rows }),
  addTeamMember: (row) =>
    set((s) => ({
      teamMembers: [
        ...s.teamMembers,
        {
          id: `row-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          memberName: row?.memberName ?? `Player ${s.teamMembers.length + 1}`,
          playerNumber: row?.playerNumber ?? "",
          size: row?.size ?? "L",
          quantity: row?.quantity ?? 1,
        },
      ],
    })),
  updateTeamMember: (id, patch) =>
    set((s) => ({
      teamMembers: s.teamMembers.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    })),
  removeTeamMember: (id) =>
    set((s) => ({
      teamMembers: s.teamMembers.filter((r) => r.id !== id),
    })),
  duplicateTeamMember: (id) =>
    set((s) => {
      const target = s.teamMembers.find((r) => r.id === id);
      if (!target) return s;
      return {
        teamMembers: [
          ...s.teamMembers,
          {
            ...target,
            id: `row-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            memberName: `${target.memberName} (Copy)`,
          },
        ],
      };
    }),
  applyBulkSize: (size) =>
    set((s) => ({
      teamMembers: s.teamMembers.map((r) => ({ ...r, size })),
    })),
}));
