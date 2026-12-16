"use client";

import React, { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { Canvas, FabricImage, IText, type FabricObject } from "fabric";
import type { ICanvasLayerSpec } from "@field-gear/shared";
import { buildInteractiveGarmentSvg } from "@/lib/garment-pattern-svg";
import { useKitDesignerStore } from "@/hooks/useKitDesignerStore";
import { resolveMediaUrl } from "@/services/api";

export interface FabricStageHandle {
  captureViewPng: (view: "front" | "back" | "side") => Promise<string>;
}

const LOGICAL_WIDTH = 500;
const LOGICAL_HEIGHT = 560;

async function renderElementsToCanvas(
  canvas: Canvas,
  elements: ICanvasLayerSpec[],
  selectedId: string | null,
  isInteractive: boolean
) {
  const sorted = [...elements]
    .filter((e) => e.visible !== false)
    .sort((a, b) => a.zIndex - b.zIndex);

  for (const el of sorted) {
    let fabricObj: FabricObject | null = null;

    if (
      el.kind === "team-name" ||
      el.kind === "player-name" ||
      el.kind === "player-number" ||
      el.kind === "custom-text"
    ) {
      fabricObj = new IText(el.text || "TEXT", {
        left: el.x,
        top: el.y,
        originX: "center",
        originY: "center",
        fontFamily: el.fontFamily || "Arial, sans-serif",
        fontSize: el.fontSize || 34,
        fontWeight: el.fontWeight || "900",
        fill: el.fill || "#FFFFFF",
        stroke: el.stroke || undefined,
        strokeWidth: el.strokeWidth || 0,
        scaleX: el.scaleX ?? 1,
        scaleY: el.scaleY ?? 1,
        angle: el.angle ?? 0,
        opacity: el.opacity ?? 1,
        selectable: isInteractive && !el.locked,
        evented: isInteractive && !el.locked,
        cornerColor: "#FF4B1F",
        cornerStyle: "circle",
        borderColor: "#FF4B1F",
        transparentCorners: false,
      });
    } else if (el.imageUrl) {
      try {
        const img = await FabricImage.fromURL(resolveMediaUrl(el.imageUrl), {
          crossOrigin: "anonymous",
        });
        const naturalW = img.width || 120;
        const targetW = el.width || 110;
        const baseScale = targetW / naturalW;
        img.set({
          left: el.x,
          top: el.y,
          originX: "center",
          originY: "center",
          scaleX: el.scaleX && el.scaleX !== 1 ? el.scaleX : baseScale,
          scaleY: el.scaleY && el.scaleY !== 1 ? el.scaleY : baseScale,
          angle: el.angle ?? 0,
          opacity: el.opacity ?? 1,
          selectable: isInteractive && !el.locked,
          evented: isInteractive && !el.locked,
          cornerColor: "#FF4B1F",
          cornerStyle: "circle",
          borderColor: "#FF4B1F",
          transparentCorners: false,
        });
        fabricObj = img;
      } catch {
        fabricObj = null;
      }
    }

    if (fabricObj) {
      (fabricObj as FabricObject & { fgLayerId?: string }).fgLayerId = el.id;
      canvas.add(fabricObj);
      if (isInteractive && el.id === selectedId) {
        canvas.setActiveObject(fabricObj);
      }
    }
  }
}

export const FabricStage = forwardRef<FabricStageHandle>(
  function FabricStage(_props, ref) {
    const canvasElRef = useRef<HTMLCanvasElement | null>(null);
    const fabricCanvasRef = useRef<Canvas | null>(null);
    const renderVersionRef = useRef(0);

    const design = useKitDesignerStore((s) => s.design);
    const activeView = useKitDesignerStore((s) => s.activeView);
    const selectedElementId = useKitDesignerStore((s) => s.selectedElementId);
    const zoom = useKitDesignerStore((s) => s.zoom);
    const setSelectedElementId = useKitDesignerStore((s) => s.setSelectedElementId);
    const updateElement = useKitDesignerStore((s) => s.updateElement);

    useImperativeHandle(ref, () => ({
      captureViewPng: async (view) => {
        const offCanvasEl = document.createElement("canvas");
        offCanvasEl.width = LOGICAL_WIDTH;
        offCanvasEl.height = LOGICAL_HEIGHT;
        const offCanvas = new Canvas(offCanvasEl, {
          width: LOGICAL_WIDTH,
          height: LOGICAL_HEIGHT,
          backgroundColor: "#F2F2F0",
          selection: false,
        });

        const svgStr = buildInteractiveGarmentSvg({
          silhouette: design.garmentSilhouette,
          view,
          zones: design.zones,
          pattern: design.pattern,
        });
        const svgDataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgStr)}`;
        const baseImg = await FabricImage.fromURL(svgDataUrl);
        baseImg.set({ left: 0, top: 0, selectable: false, evented: false });
        offCanvas.add(baseImg);

        const viewElements = design.elements.filter((e) => e.view === view);
        await renderElementsToCanvas(offCanvas, viewElements, null, false);
        offCanvas.renderAll();

        const png = offCanvas.toDataURL({ format: "png", multiplier: 2 });
        void offCanvas.dispose();
        return png;
      },
    }));

    useEffect(() => {
      if (!canvasElRef.current) return;
      const canvas = new Canvas(canvasElRef.current, {
        width: LOGICAL_WIDTH,
        height: LOGICAL_HEIGHT,
        preserveObjectStacking: true,
        selection: true,
        backgroundColor: "transparent",
      });
      fabricCanvasRef.current = canvas;

      const handleSelection = () => {
        const obj = canvas.getActiveObject() as
          | (FabricObject & { fgLayerId?: string })
          | undefined;
        setSelectedElementId(obj?.fgLayerId || null);
      };

      canvas.on("selection:created", handleSelection);
      canvas.on("selection:updated", handleSelection);
      canvas.on("selection:cleared", () => setSelectedElementId(null));

      canvas.on("object:modified", (evt) => {
        const target = evt.target as
          | (FabricObject & { fgLayerId?: string; text?: string })
          | undefined;
        if (!target?.fgLayerId) return;
        updateElement(
          target.fgLayerId,
          {
            x: Math.round(target.left ?? 250),
            y: Math.round(target.top ?? 250),
            scaleX: Number((target.scaleX ?? 1).toFixed(3)),
            scaleY: Number((target.scaleY ?? 1).toFixed(3)),
            angle: Math.round(target.angle ?? 0),
            ...(typeof target.text === "string" ? { text: target.text } : {}),
          },
          true
        );
      });

      return () => {
        void canvas.dispose();
        fabricCanvasRef.current = null;
      };
    }, [setSelectedElementId, updateElement]);

    useEffect(() => {
      const canvas = fabricCanvasRef.current;
      if (!canvas) return;
      const currentVersion = ++renderVersionRef.current;

      (async () => {
        const svgStr = buildInteractiveGarmentSvg({
          silhouette: design.garmentSilhouette,
          view: activeView,
          zones: design.zones,
          pattern: design.pattern,
        });
        const svgDataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgStr)}`;
        const baseImg = await FabricImage.fromURL(svgDataUrl);
        if (currentVersion !== renderVersionRef.current) return;

        canvas.clear();
        baseImg.set({
          left: 0,
          top: 0,
          selectable: false,
          evented: false,
          hasControls: false,
          hasBorders: false,
        });
        canvas.add(baseImg);

        const viewElements = design.elements.filter((e) => e.view === activeView);
        await renderElementsToCanvas(canvas, viewElements, selectedElementId, true);
        if (currentVersion !== renderVersionRef.current) return;
        canvas.renderAll();
      })();
    }, [
      design.garmentSilhouette,
      design.zones,
      design.pattern,
      design.elements,
      activeView,
      selectedElementId,
    ]);

    return (
      <div className="relative flex items-center justify-center w-full overflow-hidden py-3 sm:py-5">
        <div
          className="transition-transform duration-150 origin-center rounded-[24px] shadow-[0_20px_50px_-20px_rgba(11,11,12,0.18)] bg-[radial-gradient(circle_at_center,#FFFFFF_0%,#ECECE8_100%)] border border-fg-border/80 p-2 sm:p-4"
          style={{ transform: `scale(${zoom})`, maxWidth: "100%" }}
        >
          <div className="w-[300px] sm:w-[410px] md:w-[490px] aspect-[500/560] relative">
            <canvas ref={canvasElRef} className="!w-full !h-full touch-none" />
          </div>
        </div>
      </div>
    );
  }
);
