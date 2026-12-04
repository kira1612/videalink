import React, { useState, useEffect, useRef, Suspense } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Html, useCursor, RoundedBox, Environment, Lightformer, ContactShadows, TransformControls, Text, Line } from '@react-three/drei';
import {
  Box as BoxIcon, Info, Edit3, Check, X, MousePointerClick, Cpu, Activity, Power,
  Move, Maximize, RotateCcw, PlusSquare, Trash2, Save, MousePointer2, Eraser, Copy,
  Camera, Trash, Maximize2, Minimize2, Layers, Eye, EyeOff, Square, CheckSquare,
  FolderPlus, FolderOpen, ChevronLeft, ChevronRight, ChevronDown, Hand, ZoomIn, ZoomOut,
  Undo2, Redo2, User, Download, Upload, Image as ImageIcon, Compass, Sparkles, Grid,
  Ruler, Lightbulb, Pin, Settings, Search, Lock, Unlock, Palette, Sun, MapPin, Type, DoorOpen,
  Home, Menu, HelpCircle, SlidersHorizontal, Armchair, Heart, LayoutGrid
} from 'lucide-react';
import { devicesApi, mqttApi, bucketsApi } from '../services/api';
import { getUserScopedKey } from '../utils/dashboardPrefs';
import Architectural2DView from '../components/Architectural2DView';
import FloorPlanTour from '../components/FloorPlanTour';
import Swal from 'sweetalert2';

/* ─────────────────────────────────────────────────────────────────────────
   Architectural Wall Material Presets (PBR Studio Look)
───────────────────────────────────────────────────────────────────────── */
export const WALL_MATERIALS = {
  matte_slate: {
    id: 'matte_slate',
    label: 'Architectural White',
    category: 'Netral',
    color: '#f2f4f7',
    hoverColor: '#ffffff',
    swatch: '#f2f4f7',
    roughness: 0.78,
    metalness: 0.02,
    opacity: 1,
    texKind: 'plaster',
  },
  warm_ivory: {
    id: 'warm_ivory',
    label: 'Warm Ivory',
    category: 'Netral',
    color: '#f3ece0',
    hoverColor: '#faf5ec',
    swatch: '#f0e6d6',
    roughness: 0.76,
    metalness: 0.02,
    opacity: 1,
    texKind: 'plaster',
  },
  concrete_white: {
    id: 'concrete_white',
    label: 'Soft Pearl Grey',
    category: 'Netral',
    color: '#dfe3e8',
    hoverColor: '#ebeef2',
    swatch: '#dfe3e8',
    roughness: 0.74,
    metalness: 0.03,
    opacity: 1,
    texKind: 'plaster',
  },
  raw_concrete: {
    id: 'raw_concrete',
    label: 'Beton Industrial',
    category: 'Netral',
    color: '#8b929c',
    hoverColor: '#9ca3ad',
    swatch: '#8b929c',
    roughness: 0.84,
    metalness: 0.05,
    opacity: 1,
    texKind: 'plaster',
  },
  dark_obsidian: {
    id: 'dark_obsidian',
    label: 'Charcoal Slate',
    category: 'Netral',
    color: '#334155',
    hoverColor: '#475569',
    swatch: '#334155',
    roughness: 0.62,
    metalness: 0.08,
    opacity: 1,
    texKind: 'plaster',
  },
  matte_black: {
    id: 'matte_black',
    label: 'Matte Obsidian',
    category: 'Netral',
    color: '#1e2430',
    hoverColor: '#2c3444',
    swatch: '#1e2430',
    roughness: 0.58,
    metalness: 0.1,
    opacity: 1,
    texKind: 'plaster',
  },
  warm_wood: {
    id: 'warm_wood',
    label: 'Warm Oak Panel',
    category: 'Kayu',
    color: '#d8b994',
    hoverColor: '#e4c7a3',
    swatch: '#b89068',
    roughness: 0.52,
    metalness: 0.04,
    opacity: 1,
    texKind: 'wood',
  },
  walnut_panel: {
    id: 'walnut_panel',
    label: 'Walnut Wood Slat',
    category: 'Kayu',
    color: '#78513c',
    hoverColor: '#8d6149',
    swatch: '#6b4936',
    roughness: 0.54,
    metalness: 0.04,
    opacity: 1,
    texKind: 'wood',
  },
  sandstone_beige: {
    id: 'sandstone_beige',
    label: 'Sandstone Beige',
    category: 'Aksen',
    color: '#d5c5b0',
    hoverColor: '#e2d4c2',
    swatch: '#d5c5b0',
    roughness: 0.78,
    metalness: 0.02,
    opacity: 1,
    texKind: 'plaster',
  },
  terracotta_clay: {
    id: 'terracotta_clay',
    label: 'Terracotta Clay',
    category: 'Aksen',
    color: '#b45f48',
    hoverColor: '#c76e56',
    swatch: '#b45f48',
    roughness: 0.72,
    metalness: 0.03,
    opacity: 1,
    texKind: 'plaster',
  },
  accent_espresso: {
    id: 'accent_espresso',
    label: 'Espresso Accent',
    category: 'Aksen',
    color: '#462c27',
    hoverColor: '#593933',
    swatch: '#3d2622',
    roughness: 0.64,
    metalness: 0.04,
    opacity: 1,
    texKind: 'plaster',
  },
  sage_green: {
    id: 'sage_green',
    label: 'Sage Botanical',
    category: 'Aksen',
    color: '#7b9485',
    hoverColor: '#8ea898',
    swatch: '#7b9485',
    roughness: 0.74,
    metalness: 0.02,
    opacity: 1,
    texKind: 'plaster',
  },
  nordic_navy: {
    id: 'nordic_navy',
    label: 'Nordic Navy',
    category: 'Aksen',
    color: '#233754',
    hoverColor: '#2e466a',
    swatch: '#233754',
    roughness: 0.65,
    metalness: 0.06,
    opacity: 1,
    texKind: 'plaster',
  },
  glass_frosted: {
    id: 'glass_frosted',
    label: 'Glass Partition',
    category: 'Kaca',
    color: '#cbd5e1',
    hoverColor: '#e2e8f0',
    swatch: '#94a3b8',
    roughness: 0.08,
    metalness: 0.22,
    opacity: 0.26,
    texKind: 'none',
  },
};

export const FLOOR_MATERIALS = {
  warm_oak: { id: 'warm_oak', label: 'Parket Kayu Oak', category: 'Kayu', color: '#cea87b', lineColor: '#8d6438', roughness: 0.52, kind: 'wood' },
  light_birch: { id: 'light_birch', label: 'Kayu Birch Terang', category: 'Kayu', color: '#e2ceb2', lineColor: '#b59974', roughness: 0.5, kind: 'wood' },
  honey_teak: { id: 'honey_teak', label: 'Kayu Jati Madu', category: 'Kayu', color: '#b97f4c', lineColor: '#7a4b24', roughness: 0.48, kind: 'wood' },
  dark_walnut: { id: 'dark_walnut', label: 'Walnut Gelap', category: 'Kayu', color: '#5d4031', lineColor: '#3a2419', roughness: 0.5, kind: 'wood' },
  smoked_ash: { id: 'smoked_ash', label: 'Ash Abu Asap', category: 'Kayu', color: '#9c9286', lineColor: '#6d655c', roughness: 0.54, kind: 'wood' },
  marble_cream: { id: 'marble_cream', label: 'Marmer Krem', category: 'Batu & Keramik', color: '#eeeae2', lineColor: '#cfc9be', roughness: 0.34, kind: 'tile' },
  carrara_white: { id: 'carrara_white', label: 'Marmer Carrara', category: 'Batu & Keramik', color: '#f4f6f8', lineColor: '#d0d7e2', roughness: 0.28, kind: 'tile' },
  slate_tile: { id: 'slate_tile', label: 'Granit Abu Muda', category: 'Batu & Keramik', color: '#cfd4dc', lineColor: '#9aa3b2', roughness: 0.44, kind: 'tile' },
  dark_granite: { id: 'dark_granite', label: 'Granit Nero', category: 'Batu & Keramik', color: '#2f3542', lineColor: '#1e222b', roughness: 0.38, kind: 'tile' },
  terracotta_tile: { id: 'terracotta_tile', label: 'Keramik Terakota', category: 'Batu & Keramik', color: '#b86b52', lineColor: '#8a4a36', roughness: 0.58, kind: 'tile' },
  polished_concrete: { id: 'polished_concrete', label: 'Beton Ekspos', category: 'Industrial', color: '#9aa1ab', lineColor: '#78808c', roughness: 0.62, kind: 'tile' },
  epoxy_lab: { id: 'epoxy_lab', label: 'Epoxy Lab / Server', category: 'Industrial', color: '#dce6f2', lineColor: '#b5c7dc', roughness: 0.24, kind: 'tile' },
};

/* ─────────────────────────────────────────────────────────────────────────
   Procedural PBR Texture Engine (High-Res 1024px Oak Parquet, Marble,
   Architectural Matte Plaster & Natural Timber — 0 External Asset Fetches)
   ───────────────────────────────────────────────────────────────────────── */
const _floorTexCache = {};
let _plasterTexCache = null;
let _woodGrainCache = null;

function makePrng(seedInit) {
  let seed = seedInit;
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

function configureTexture(canvas, srgb = true, repeat = [1, 1]) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function createTileableNoiseGrid(gridSize, rand) {
  const arr = new Float32Array(gridSize * gridSize);
  for (let i = 0; i < arr.length; i++) arr[i] = rand();
  return (u, v) => {
    const gx = ((u % 1) + 1) % 1 * gridSize;
    const gy = ((v % 1) + 1) % 1 * gridSize;
    const x0 = Math.floor(gx) % gridSize;
    const y0 = Math.floor(gy) % gridSize;
    const x1 = (x0 + 1) % gridSize;
    const y1 = (y0 + 1) % gridSize;
    const fx = gx - Math.floor(gx);
    const fy = gy - Math.floor(gy);
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);
    const a = arr[y0 * gridSize + x0];
    const b = arr[y0 * gridSize + x1];
    const c = arr[y1 * gridSize + x0];
    const d = arr[y1 * gridSize + x1];
    return (a * (1 - sx) + b * sx) * (1 - sy) + (c * (1 - sx) + d * sx) * sy;
  };
}

function getProceduralPlasterTextures() {
  if (typeof document === 'undefined') return null;
  if (_plasterTexCache) return _plasterTexCache;

  const size = 512;
  const colCanvas = document.createElement('canvas');
  const bumpCanvas = document.createElement('canvas');
  const roughCanvas = document.createElement('canvas');
  colCanvas.width = bumpCanvas.width = roughCanvas.width = size;
  colCanvas.height = bumpCanvas.height = roughCanvas.height = size;

  const cCtx = colCanvas.getContext('2d');
  const bCtx = bumpCanvas.getContext('2d');
  const rCtx = roughCanvas.getContext('2d');
  if (!cCtx || !bCtx || !rCtx) return null;

  const cImg = cCtx.createImageData(size, size);
  const bImg = bCtx.createImageData(size, size);
  const rImg = rCtx.createImageData(size, size);

  const rand = makePrng(9011);
  // 3-octave seamless fBm for realistic Venetian / skim-coat architectural gypsum plaster
  const nMacro = createTileableNoiseGrid(12, rand);
  const nMid = createTileableNoiseGrid(36, rand);
  const nFine = createTileableNoiseGrid(112, rand);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const u = x / size;
      const v = y / size;

      // Soft trowel clouds + fine mineral stucco grain
      const macro = nMacro(u, v);
      const mid = nMid(u + macro * 0.04, v - macro * 0.04);
      const fine = nFine(u, v);
      const micro = rand();
      const plasterHeight = macro * 0.44 + mid * 0.32 + fine * 0.18 + micro * 0.06;

      // High-key neutral mineral albedo so wall tint controls actual hue accurately
      const colVal = Math.round(237 + plasterHeight * 18);
      const bumpVal = Math.round(92 + plasterHeight * 72);
      const roughVal = Math.round(186 + (1 - (macro * 0.6 + mid * 0.4)) * 38);

      cImg.data[idx] = colVal;
      cImg.data[idx + 1] = colVal;
      cImg.data[idx + 2] = Math.max(0, colVal - 1);
      cImg.data[idx + 3] = 255;

      bImg.data[idx] = bumpVal;
      bImg.data[idx + 1] = bumpVal;
      bImg.data[idx + 2] = bumpVal;
      bImg.data[idx + 3] = 255;

      rImg.data[idx] = roughVal;
      rImg.data[idx + 1] = roughVal;
      rImg.data[idx + 2] = roughVal;
      rImg.data[idx + 3] = 255;
    }
  }

  cCtx.putImageData(cImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  _plasterTexCache = {
    map: configureTexture(colCanvas, true, [2, 1]),
    bumpMap: configureTexture(bumpCanvas, false, [2, 1]),
    roughnessMap: configureTexture(roughCanvas, false, [2, 1]),
  };
  return _plasterTexCache;
}

function getProceduralWoodGrainTextures() {
  if (typeof document === 'undefined') return null;
  if (_woodGrainCache) return _woodGrainCache;

  const size = 512;
  const colCanvas = document.createElement('canvas');
  const tintCanvas = document.createElement('canvas');
  const bumpCanvas = document.createElement('canvas');
  const roughCanvas = document.createElement('canvas');
  colCanvas.width = tintCanvas.width = bumpCanvas.width = roughCanvas.width = size;
  colCanvas.height = tintCanvas.height = bumpCanvas.height = roughCanvas.height = size;

  const cCtx = colCanvas.getContext('2d');
  const tCtx = tintCanvas.getContext('2d');
  const bCtx = bumpCanvas.getContext('2d');
  const rCtx = roughCanvas.getContext('2d');
  if (!cCtx || !tCtx || !bCtx || !rCtx) return null;

  const cImg = cCtx.createImageData(size, size);
  const tImg = tCtx.createImageData(size, size);
  const bImg = bCtx.createImageData(size, size);
  const rImg = rCtx.createImageData(size, size);

  const rand = makePrng(3137);
  const nWarp = createTileableNoiseGrid(12, rand);
  const nFiber = createTileableNoiseGrid(64, rand);
  const nPore = createTileableNoiseGrid(128, rand);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const u = x / size;
      const v = y / size;

      // Domain-warped natural oak growth rings + longitudinal wood fibers
      const warp = nWarp(u, v) * 0.24 + nFiber(u * 0.5, v * 0.25) * 0.08;
      const ringCoord = (u + warp) * 14 + Math.sin(v * Math.PI * 2) * 0.45;
      const ringFrac = ringCoord - Math.floor(ringCoord);
      // Asymmetric earlywood/latewood profile for natural timber look
      const ringBand = Math.pow(Math.sin(ringFrac * Math.PI), 0.65);

      const fineFiber = nFiber(u * 4, v * 0.6);
      const poreSample = nPore(u * 6, v * 1.4);
      const isPore = poreSample < 0.14 ? (0.14 - poreSample) * 2.4 : 0;
      const tone = Math.max(0, Math.min(1, ringBand * 0.62 + fineFiber * 0.28 + 0.12 - isPore));

      // Natural warm oak albedo
      const r = Math.round(142 + tone * 68);
      const g = Math.round(101 + tone * 54);
      const b = Math.round(64 + tone * 40);

      // High-key neutral tintable wood map (preserves wood grain for any user-selected door color)
      const tv = Math.round(196 + tone * 58);

      const bump = Math.round(98 + tone * 84 - isPore * 48);
      const rough = Math.round(118 + (1 - tone) * 46 + isPore * 52);

      cImg.data[idx] = r;
      cImg.data[idx + 1] = g;
      cImg.data[idx + 2] = b;
      cImg.data[idx + 3] = 255;

      tImg.data[idx] = tv;
      tImg.data[idx + 1] = tv;
      tImg.data[idx + 2] = tv;
      tImg.data[idx + 3] = 255;

      const bv = Math.max(0, Math.min(255, bump));
      bImg.data[idx] = bv;
      bImg.data[idx + 1] = bv;
      bImg.data[idx + 2] = bv;
      bImg.data[idx + 3] = 255;

      const rv = Math.max(0, Math.min(255, rough));
      rImg.data[idx] = rv;
      rImg.data[idx + 1] = rv;
      rImg.data[idx + 2] = rv;
      rImg.data[idx + 3] = 255;
    }
  }

  cCtx.putImageData(cImg, 0, 0);
  tCtx.putImageData(tImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  _woodGrainCache = {
    map: configureTexture(colCanvas, true),
    tintMap: configureTexture(tintCanvas, true),
    bumpMap: configureTexture(bumpCanvas, false),
    roughnessMap: configureTexture(roughCanvas, false),
  };
  return _woodGrainCache;
}

function hexToRgbTuple(hex, fallback = [204, 166, 122]) {
  if (typeof hex !== 'string') return fallback;
  const clean = hex.replace('#', '').trim();
  if (clean.length !== 6) return fallback;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  if ([r, g, b].some(Number.isNaN)) return fallback;
  return [r, g, b];
}

function getProceduralFloorTextures(presetId = 'warm_oak') {
  if (typeof document === 'undefined') return null;
  if (_floorTexCache[presetId]) return _floorTexCache[presetId];

  const mat = FLOOR_MATERIALS[presetId] || FLOOR_MATERIALS.warm_oak;
  const size = 1024;
  const colCanvas = document.createElement('canvas');
  const bumpCanvas = document.createElement('canvas');
  const roughCanvas = document.createElement('canvas');
  colCanvas.width = bumpCanvas.width = roughCanvas.width = size;
  colCanvas.height = bumpCanvas.height = roughCanvas.height = size;

  const cCtx = colCanvas.getContext('2d');
  const bCtx = bumpCanvas.getContext('2d');
  const rCtx = roughCanvas.getContext('2d');
  if (!cCtx || !bCtx || !rCtx) return null;

  const seedHash = String(presetId).split('').reduce((acc, ch) => ((acc * 31 + ch.charCodeAt(0)) % 99991), 1337);
  const baseRgb = hexToRgbTuple(mat.color, mat.kind === 'tile' ? [202, 208, 217] : [204, 166, 122]);
  const isDarkBase = (baseRgb[0] * 0.299 + baseRgb[1] * 0.587 + baseRgb[2] * 0.114) < 110;

  if (mat.kind === 'tile') {
    const isMarble = presetId === 'marble_cream' || presetId === 'carrara_white';
    const isConcrete = presetId === 'polished_concrete';
    const isEpoxy = presetId === 'epoxy_lab';
    const isTerracotta = presetId === 'terracotta_tile';
    const rand = makePrng(5113 + seedHash);
    const nCloud = createTileableNoiseGrid(isConcrete ? 12 : 18, rand);
    const nDetail = createTileableNoiseGrid(64, rand);

    const cImg = cCtx.createImageData(size, size);
    const bImg = bCtx.createImageData(size, size);
    const rImg = rCtx.createImageData(size, size);

    const tiles = isTerracotta ? 6 : isConcrete ? 2 : 4;
    const step = size / tiles;
    const tileDelta = [];
    for (let i = 0; i < tiles * tiles; i++) {
      tileDelta.push((rand() - 0.5) * (isEpoxy ? 3 : isTerracotta ? 16 : 9));
    }

    const baseRoughByte = Math.round(Math.max(40, Math.min(220, (mat.roughness ?? 0.42) * 235)));

    // Pixel-level mineral mottling + soft stone micro-relief + specular polish variation
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const idx = (y * size + x) * 4;
        const tc = Math.min(tiles - 1, Math.floor(x / step));
        const tr = Math.min(tiles - 1, Math.floor(y / step));
        const td = tileDelta[tr * tiles + tc];

        const u = x / size;
        const v = y / size;
        const cloud = nCloud(u + tc * 0.17, v + tr * 0.23);
        const det = nDetail(u, v);
        // Organic diagonal marble vein band using domain-warped sine ridge
        const veinWave = Math.sin((u * 3.2 + v * 2.1 + cloud * 1.45 + det * 0.25) * Math.PI * 2);
        const veinMask = (isEpoxy || isTerracotta) ? 0 : Math.pow(Math.max(0, 1 - Math.abs(veinWave) * 4.5), 2.4);

        const mottleScale = isEpoxy ? 4 : isConcrete ? 22 : isTerracotta ? 18 : 14;
        const mottle = (cloud - 0.5) * mottleScale + (det - 0.5) * (isEpoxy ? 2 : 6);
        const veinShift = isDarkBase ? veinMask * 26 : -veinMask * (isMarble ? 34 : 28);

        cImg.data[idx] = Math.max(0, Math.min(255, Math.round(baseRgb[0] + td + mottle + veinShift)));
        cImg.data[idx + 1] = Math.max(0, Math.min(255, Math.round(baseRgb[1] + td + mottle + veinShift)));
        cImg.data[idx + 2] = Math.max(0, Math.min(255, Math.round(baseRgb[2] + td + mottle + veinShift)));
        cImg.data[idx + 3] = 255;

        const bv = Math.max(0, Math.min(255, Math.round(176 + (det - 0.5) * (isEpoxy ? 4 : 18) - veinMask * 14)));
        bImg.data[idx] = bv; bImg.data[idx + 1] = bv; bImg.data[idx + 2] = bv; bImg.data[idx + 3] = 255;

        const rv = Math.max(0, Math.min(255, Math.round(baseRoughByte + (1 - cloud) * (isEpoxy ? 8 : 22) + veinMask * 28)));
        rImg.data[idx] = rv; rImg.data[idx + 1] = rv; rImg.data[idx + 2] = rv; rImg.data[idx + 3] = 255;
      }
    }

    cCtx.putImageData(cImg, 0, 0);
    bCtx.putImageData(bImg, 0, 0);
    rCtx.putImageData(rImg, 0, 0);

    // Delicate branching secondary mineral veins per tile (for marble, granite, concrete)
    if (!isEpoxy && !isTerracotta) {
      for (let r = 0; r < tiles; r++) {
        for (let c = 0; c < tiles; c++) {
          const tx = c * step;
          const ty = r * step;
          cCtx.save();
          cCtx.beginPath();
          cCtx.rect(tx + 2, ty + 2, step - 4, step - 4);
          cCtx.clip();
          for (let v = 0; v < 4; v++) {
            let vx = tx + rand() * step;
            let vy = ty + rand() * step;
            cCtx.strokeStyle = isDarkBase
              ? `rgba(210, 220, 235, ${0.09 + rand() * 0.11})`
              : isMarble
                ? `rgba(168, 155, 138, ${0.12 + rand() * 0.14})`
                : `rgba(98, 110, 126, ${0.14 + rand() * 0.14})`;
            cCtx.lineWidth = 0.8 + rand() * 1.8;
            cCtx.beginPath();
            cCtx.moveTo(vx, vy);
            for (let seg = 0; seg < 6; seg++) {
              const nx = vx + (rand() - 0.35) * 65;
              const ny = vy + (rand() - 0.35) * 65;
              cCtx.quadraticCurveTo((vx + nx) * 0.5 + (rand() - 0.5) * 18, (vy + ny) * 0.5, nx, ny);
              vx = nx; vy = ny;
            }
            cCtx.stroke();
          }
          cCtx.restore();
        }
      }
    }

    // Crisp recessed grout lines across color, bump, and roughness maps
    for (let i = 0; i <= tiles; i++) {
      const p = i * step;
      cCtx.strokeStyle = mat.lineColor;
      cCtx.lineWidth = 3.2;
      cCtx.beginPath(); cCtx.moveTo(p, 0); cCtx.lineTo(p, size); cCtx.stroke();
      cCtx.beginPath(); cCtx.moveTo(0, p); cCtx.lineTo(size, p); cCtx.stroke();

      bCtx.strokeStyle = 'rgb(36,36,36)';
      bCtx.lineWidth = 4;
      bCtx.beginPath(); bCtx.moveTo(p, 0); bCtx.lineTo(p, size); bCtx.stroke();
      bCtx.beginPath(); bCtx.moveTo(0, p); bCtx.lineTo(size, p); bCtx.stroke();

      rCtx.strokeStyle = 'rgb(232,232,232)';
      rCtx.lineWidth = 4;
      rCtx.beginPath(); rCtx.moveTo(p, 0); rCtx.lineTo(p, size); rCtx.stroke();
      rCtx.beginPath(); rCtx.moveTo(0, p); rCtx.lineTo(size, p); rCtx.stroke();
    }
  } else {
    // High-Res Seamless Hardwood Parquet dynamically tinted to mat.color (Oak, Birch, Teak, Walnut, Ash)
    const [baseR, baseG, baseB] = baseRgb;

    const cImg = cCtx.createImageData(size, size);
    const bImg = bCtx.createImageData(size, size);
    const rImg = rCtx.createImageData(size, size);

    const cols = 8;
    const rows = 4;
    const plankW = size / cols;
    const plankH = size / rows;
    const staggers = [0, 0.37, 0.72, 0.19, 0.54, 0.86, 0.28, 0.63];

    const rand = makePrng(4129 + seedHash);
    const nWarp = createTileableNoiseGrid(20, rand);
    const nFiber = createTileableNoiseGrid(96, rand);

    const plankTone = [];
    const plankWarmth = [];
    const plankPhase = [];
    const plankFreq = [];
    const plankRough = [];
    const plankKnotX = [];
    const plankKnotY = [];
    for (let c = 0; c < cols; c++) {
      plankTone[c] = [];
      plankWarmth[c] = [];
      plankPhase[c] = [];
      plankFreq[c] = [];
      plankRough[c] = [];
      plankKnotX[c] = [];
      plankKnotY[c] = [];
      for (let r = 0; r < rows + 2; r++) {
        plankTone[c][r] = (rand() - 0.5) * 30;
        plankWarmth[c][r] = (rand() - 0.5) * 10;
        plankPhase[c][r] = rand() * Math.PI * 2;
        plankFreq[c][r] = 22 + rand() * 20;
        plankRough[c][r] = 104 + rand() * 36; // realistic satin varnish 0.41 - 0.55
        plankKnotX[c][r] = rand() > 0.62 ? (0.2 + rand() * 0.6) : -10;
        plankKnotY[c][r] = 0.2 + rand() * 0.6;
      }
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const idx = (y * size + x) * 4;
        const c = Math.min(cols - 1, Math.floor(x / plankW));
        const lx = x - c * plankW;
        const staggerPx = staggers[c] * plankH;
        const sy = (y + staggerPx) % size;
        const rIdx = Math.floor(sy / plankH) % rows;
        const ly = sy - Math.floor(sy / plankH) * plankH;

        const u = lx / plankW;
        const v = ly / plankH;
        const distEdgeX = Math.min(lx, plankW - lx);
        const distEdgeY = Math.min(ly, plankH - ly);
        const distSeam = Math.min(distEdgeX, distEdgeY);

        // Domain-warped organic cathedral oak rings + subtle pin-knot deflection
        const ph = plankPhase[c][rIdx];
        const fq = plankFreq[c][rIdx];
        const kx = plankKnotX[c][rIdx];
        const ky = plankKnotY[c][rIdx];
        const dxk = (u - kx) * 1.1;
        const dyk = (v - ky) * 2.8;
        const knotDist = Math.sqrt(dxk * dxk + dyk * dyk);
        const knotPull = kx > 0 ? Math.exp(-knotDist * 7.5) * 1.4 : 0;
        const knotDark = kx > 0 ? Math.exp(-knotDist * 13.5) * 38 : 0;

        const fbmWarp = nWarp((x / size) * 2 + c * 0.31, (y / size) * 0.9 + rIdx * 0.27);
        const fineFib = nFiber((x / size) * 5.5, (y / size) * 1.1);

        const cathedral = Math.sin((u - 0.5) * (u - 0.5) * 18 + v * 6.5 + ph + fbmWarp * 2.2) * 0.5;
        const streak = Math.sin((u + fbmWarp * 0.16) * fq + cathedral * 2.9 + knotPull * 4.5);
        const grain = Math.max(0, Math.min(1, 0.5 + streak * 0.34 + (fineFib - 0.5) * 0.32));

        // Realistic V-groove chamfer + subtle edge darkening (AO)
        const chamfer = distSeam < 3.4 ? Math.pow((3.4 - distSeam) / 3.4, 1.35) : 0;
        const edgeAO = distSeam < 8 ? ((8 - distSeam) / 8) * 10 : 0;

        const toneShift = plankTone[c][rIdx];
        const warmShift = plankWarmth[c][rIdx];
        const grainShade = (grain - 0.5) * 28;

        const rr = baseR + toneShift + warmShift + grainShade - knotDark - chamfer * 68 - edgeAO;
        const gg = baseG + toneShift * 0.86 + warmShift * 0.4 + grainShade * 0.82 - knotDark * 0.85 - chamfer * 56 - edgeAO * 0.85;
        const bb = baseB + toneShift * 0.68 - warmShift * 0.3 + grainShade * 0.64 - knotDark * 0.65 - chamfer * 42 - edgeAO * 0.7;

        const bumpVal = 136 + grain * 48 - knotDark * 0.4 - chamfer * 108;
        const roughVal = plankRough[c][rIdx] + (1 - grain) * 26 + chamfer * 96;

        cImg.data[idx] = Math.max(0, Math.min(255, Math.round(rr)));
        cImg.data[idx + 1] = Math.max(0, Math.min(255, Math.round(gg)));
        cImg.data[idx + 2] = Math.max(0, Math.min(255, Math.round(bb)));
        cImg.data[idx + 3] = 255;

        const bv = Math.max(0, Math.min(255, Math.round(bumpVal)));
        bImg.data[idx] = bv;
        bImg.data[idx + 1] = bv;
        bImg.data[idx + 2] = bv;
        bImg.data[idx + 3] = 255;

        const rv = Math.max(0, Math.min(255, Math.round(roughVal)));
        rImg.data[idx] = rv;
        rImg.data[idx + 1] = rv;
        rImg.data[idx + 2] = rv;
        rImg.data[idx + 3] = 255;
      }
    }

    cCtx.putImageData(cImg, 0, 0);
    bCtx.putImageData(bImg, 0, 0);
    rCtx.putImageData(rImg, 0, 0);
  }

  const out = {
    map: configureTexture(colCanvas, true),
    bumpMap: configureTexture(bumpCanvas, false),
    roughnessMap: configureTexture(roughCanvas, false),
  };
  _floorTexCache[presetId] = out;
  return out;
}

function getWallDepthBias(wall) {
  const key = String(wall?.id ?? wall?.name ?? '0');
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = ((hash << 5) - hash + key.charCodeAt(i)) | 0;
  }
  // Deterministic slot in [-8..+8] so intersecting/coplanar walls never Z-fight
  return ((Math.abs(hash) % 17) - 8);
}

function getWallMatProps(wall, isSelected, hovered) {
  const isGlass = wall?.type === 'glass_wall' || wall?.materialPreset === 'glass_frosted';
  const presetKey = isGlass ? 'glass_frosted' : (wall?.materialPreset || 'matte_slate');
  const preset = WALL_MATERIALS[presetKey] || WALL_MATERIALS.matte_slate;
  const baseColor = wall?.customColor || preset.color;
  const hColor = wall?.customColor || preset.hoverColor;
  const baseOpacity = wall?.opacity !== undefined ? wall.opacity : preset.opacity;
  const isTransparent = baseOpacity < 0.99;

  const plasterTex = preset.texKind === 'plaster' ? getProceduralPlasterTextures() : null;
  const woodTex = preset.texKind === 'wood' ? getProceduralWoodGrainTextures() : null;

  const hasCustomWallColor = Boolean(wall?.customColor);
  const activeMap = isSelected || isGlass
    ? null
    : (woodTex ? (hasCustomWallColor ? woodTex.tintMap : woodTex.map) : (plasterTex?.map || null));
  const activeRoughMap = isGlass ? null : (woodTex?.roughnessMap || plasterTex?.roughnessMap || null);
  const zBias = isSelected ? -10 : getWallDepthBias(wall);

  return {
    color: isSelected ? '#3b82f6' : (hovered ? hColor : baseColor),
    map: activeMap,
    bumpMap: isGlass ? null : (woodTex?.bumpMap || plasterTex?.bumpMap || null),
    bumpScale: woodTex ? 0.018 : 0.012,
    roughnessMap: activeRoughMap,
    roughness: activeRoughMap ? 1 : preset.roughness,
    metalness: preset.metalness,
    transparent: isTransparent,
    opacity: baseOpacity,
    depthWrite: !isTransparent,
    polygonOffset: true,
    polygonOffsetFactor: zBias * 0.5,
    polygonOffsetUnits: zBias * 2,
  };
}

function getWallCapColor(wall, isSelected) {
  if (isSelected) return '#60a5fa';
  const custom = wall?.customColor;
  const presetKey = wall?.materialPreset || 'matte_slate';
  if (!custom && (presetKey === 'matte_slate' || presetKey === 'concrete_white')) {
    return '#ffffff';
  }
  const baseHex = custom || WALL_MATERIALS[presetKey]?.color || '#f1f3f5';
  const c = new THREE.Color(baseHex);
  c.lerp(new THREE.Color('#ffffff'), 0.22);
  return `#${c.getHexString()}`;
}

/* ─────────────────────────────────────────────────────────────────────────
   Theme Detection Hook (Light / Dark Mode reactive)
───────────────────────────────────────────────────────────────────────── */
function useIsLightMode() {
  const [isLight, setIsLight] = useState(() => {
    try {
      if (typeof document !== 'undefined') {
        return document.documentElement.getAttribute('data-mode') === 'light';
      }
      return false;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const update = () => {
      try {
        const light = document.documentElement.getAttribute('data-mode') === 'light';
        setIsLight(light);
      } catch { }
    };
    update();
    window.addEventListener('theme-updated', update);
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode'] });
    return () => {
      window.removeEventListener('theme-updated', update);
      observer.disconnect();
    };
  }, []);

  return isLight;
}

/* ─────────────────────────────────────────────────────────────────────────
   Third Person Avatar (Jelajah Mode)
───────────────────────────────────────────────────────────────────────── */
/* Shared 60fps Explore-Mode Avatar position (zero React re-renders; drives proximity auto-opening doors) */
const _exploreAvatarState = { active: false, x: 0.4, z: 1.35 };
const _doorTmpWorldPos = new THREE.Vector3();

function ThirdPersonAvatar({ orbitRef, walls, isExploreMode = false }) {
  const avatarRef = useRef();
  const pos = useRef([0.4, 0, 1.35]);
  const rot = useRef(Math.PI);
  const walkTime = useRef(0);
  const desiredCamDist = useRef(4.8);
  const currentCamDist = useRef(4.8);

  const legL = useRef();
  const legR = useRef();
  const armL = useRef();
  const armR = useRef();

  const keys = useRef({ w: false, a: false, s: false, d: false, shift: false });

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      const key = e.key.toLowerCase();
      if (['w', 'a', 's', 'd'].includes(key)) keys.current[key] = true;
      if (e.key === 'shift') keys.current.shift = true;
    };
    const handleKeyUp = (e) => {
      const key = e.key.toLowerCase();
      if (['w', 'a', 's', 'd'].includes(key)) keys.current[key] = false;
      if (e.key === 'shift') keys.current.shift = false;
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    if (orbitRef.current && isExploreMode) {
      orbitRef.current.maxPolarAngle = Math.PI / 2 - 0.12;
      orbitRef.current.minDistance = 0.85;
      orbitRef.current.maxDistance = 8;
    }

    const handleExploreWheel = (e) => {
      if (!isExploreMode) return;
      desiredCamDist.current = Math.max(1.8, Math.min(7.5, desiredCamDist.current + (e.deltaY > 0 ? 0.5 : -0.5)));
    };
    window.addEventListener('wheel', handleExploreWheel, { passive: true });

    return () => {
      _exploreAvatarState.active = false;
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('wheel', handleExploreWheel);
      if (orbitRef.current) {
        orbitRef.current.minDistance = 2;
        orbitRef.current.maxDistance = 200;
        orbitRef.current.maxPolarAngle = Math.PI / 2.1;
      }
    };
  }, [orbitRef, isExploreMode]);

  useFrame((state, rawDelta) => {
    if (!avatarRef.current) return;
    const delta = Math.min(rawDelta, 0.05);

    const speed = keys.current.shift ? 7 : 3.5;

    let moveX = 0;
    let moveZ = 0;

    if (keys.current.w) moveZ = -1;
    if (keys.current.s) moveZ = 1;
    if (keys.current.a) moveX = -1;
    if (keys.current.d) moveX = 1;

    if (moveX !== 0 || moveZ !== 0) {
      // Normalisasi arah agar tidak lebih cepat saat diagonal
      const length = Math.sqrt(moveX * moveX + moveZ * moveZ);
      moveX /= length;
      moveZ /= length;

      // Ambil arah kamera saat ini
      const cam = state.camera;
      const camAngle = Math.atan2(cam.position.x - pos.current[0], cam.position.z - pos.current[2]);

      // Arah gerak relatif terhadap kamera
      const moveAngle = camAngle + Math.atan2(moveX, moveZ);

      // Rotasi karakter secara halus ke arah gerak
      let rotDiff = moveAngle - rot.current;
      while (rotDiff > Math.PI) rotDiff -= Math.PI * 2;
      while (rotDiff < -Math.PI) rotDiff += Math.PI * 2;

      rot.current += rotDiff * 12 * delta;
      avatarRef.current.rotation.y = rot.current;

      const dx = Math.sin(moveAngle) * speed * delta;
      const dz = Math.cos(moveAngle) * speed * delta;

      // Collision Detection Akurat: Tembok padat memblokir, hanya celah pintu/bukaan yang bisa dilewati
      let nextX = pos.current[0] + dx;
      let nextZ = pos.current[2] + dz;
      const avatarRadius = 0.35;

      if (walls) {
        const toLocal = (px, pz, cx, cz, rotY) => {
          const distX = px - cx;
          const distZ = pz - cz;
          const cosR = Math.cos(rotY);
          const sinR = Math.sin(rotY);
          return {
            lx: distX * cosR - distZ * sinR,
            lz: distX * sinR + distZ * cosR,
          };
        };

        const checkSolidBox = (lx, lz, cxOff, czOff, w, d) =>
          Math.abs(lx - cxOff) < (w / 2 + avatarRadius) &&
          Math.abs(lz - czOff) < (d / 2 + avatarRadius);

        const checkItemCollision = (px, pz, item, cx, cy, cz, sx, sy, sz, rotY) => {
          const t = item.type || 'wall';
          if (item.hidden || t === 'text_label') return false;
          // Lewati balok plafon yang berada di atas kepala avatar (> 2m dari lantai)
          if (cy - sy / 2 > 2.0) return false;

          const { lx, lz } = toLocal(px, pz, cx, cz, rotY);

          // Pilar bulat
          if (t === 'cylinder_column') {
            const colR = Math.max(sx, sz) * 0.46;
            return Math.hypot(px - cx, pz - cz) < colR + avatarRadius;
          }

          // Dinding sudut L & jendela sudut
          if (t === 'wall_l_shape' || t === 'corner_window') {
            const legT = t === 'corner_window' ? 0.1 * Math.max(sx, sz) : 0.09 * Math.max(sx, sz);
            const hitNorth = checkSolidBox(lx, lz, 0, (-0.5 + 0.045) * sz, sx, legT);
            const hitWest = checkSolidBox(lx, lz, (-0.5 + 0.045) * sx, 0, legT, sz);
            return hitNorth || hitWest;
          }

          // Dinding bentuk U
          if (t === 'wall_u_shape') {
            const legT = 0.09 * Math.max(sx, sz);
            const hitBack = checkSolidBox(lx, lz, 0, (-0.5 + 0.045) * sz, sx, legT);
            const hitLeft = checkSolidBox(lx, lz, (-0.5 + 0.045) * sx, 0, legT, sz);
            const hitRight = checkSolidBox(lx, lz, (0.5 - 0.045) * sx, 0, legT, sz);
            return hitBack || hitLeft || hitRight;
          }

          // Pintu & bukaan yang bisa dilewati: hanya sisi dinding kiri & kanan yang memblokir
          const isPassableOpening =
            t === 'door_wall' ||
            t === 'door_wall_left' ||
            t === 'door_wall_right' ||
            t === 'door_wall_double' ||
            t === 'sliding_door' ||
            t === 'square_opening' ||
            t === 'arch_opening';

          if (isPassableOpening) {
            if (Math.abs(lz) >= sz / 2 + avatarRadius) return false;
            if (Math.abs(lx) >= sx / 2 + avatarRadius) return false;

            let gapMin = 0;
            let gapMax = 0;
            if (t === 'door_wall_double') {
              const openRatio = Math.min(4 / sx, 0.75);
              gapMin = (-openRatio / 2) * sx;
              gapMax = (openRatio / 2) * sx;
            } else if (t === 'sliding_door') {
              const openRatio = Math.min(3.4 / sx, 0.72);
              gapMin = (-openRatio / 2) * sx;
              gapMax = (openRatio / 2) * sx;
            } else if (t === 'square_opening') {
              const openRatio = Math.min(2.6 / sx, 0.62);
              gapMin = (-openRatio / 2) * sx;
              gapMax = (openRatio / 2) * sx;
            } else if (t === 'arch_opening') {
              const openRatio = Math.min(2.4 / sx, 0.56);
              gapMin = (-openRatio / 2) * sx;
              gapMax = (openRatio / 2) * sx;
            } else {
              const doorRatio = Math.min(2 / sx, 0.6);
              let centerRatio = 0;
              if (t === 'door_wall_left') centerRatio = -0.5 + doorRatio / 2 + 0.05;
              if (t === 'door_wall_right') centerRatio = 0.5 - doorRatio / 2 - 0.05;
              gapMin = (centerRatio - doorRatio / 2) * sx;
              gapMax = (centerRatio + doorRatio / 2) * sx;
            }

            // Avatar hanya boleh lewat jika benar-benar di dalam celah pintu
            const clearance = Math.min(avatarRadius * 0.7, (gapMax - gapMin) * 0.25);
            const inDoorGap = lx >= gapMin + clearance && lx <= gapMax - clearance;
            return !inDoorGap;
          }

          // Semua dinding padat lainnya (wall, glass_wall, window_wall, french_window, bay_window, dll.)
          return checkSolidBox(lx, lz, 0, 0, sx, sz);
        };

        const checkCollision = (px, pz) => {
          for (const w of walls) {
            if (w.hidden || w.type === 'text_label') continue;

            if (w.type === 'custom_group' && w.children) {
              const gx = w.position?.[0] || 0;
              const gy = w.position?.[1] || 0;
              const gz = w.position?.[2] || 0;
              const groupRot = w.rotation?.[1] || 0;
              const cosG = Math.cos(groupRot);
              const sinG = Math.sin(groupRot);
              const gsx = w.scale?.[0] || 1;
              const gsy = w.scale?.[1] || 1;
              const gsz = w.scale?.[2] || 1;

              for (const c of w.children) {
                if (c.hidden || c.type === 'text_label') continue;
                const clx = (c.position?.[0] || 0) * gsx;
                const cly = (c.position?.[1] || 0) * gsy;
                const clz = (c.position?.[2] || 0) * gsz;
                const cx = gx + clx * cosG + clz * sinG;
                const cy = gy + cly;
                const cz = gz - clx * sinG + clz * cosG;
                const rotY = groupRot + (c.rotation?.[1] || 0);
                const sx = gsx * (c.scale?.[0] || 1);
                const sy = gsy * (c.scale?.[1] || 1);
                const sz = gsz * (c.scale?.[2] || 1);
                if (checkItemCollision(px, pz, c, cx, cy, cz, sx, sy, sz, rotY)) return true;
              }
            } else {
              const cx = w.position?.[0] || 0;
              const cy = w.position?.[1] || 2;
              const cz = w.position?.[2] || 0;
              const sx = w.scale?.[0] || 1;
              const sy = w.scale?.[1] || 4;
              const sz = w.scale?.[2] || 1;
              const rotY = w.rotation?.[1] || 0;
              if (checkItemCollision(px, pz, w, cx, cy, cz, sx, sy, sz, rotY)) return true;
            }
          }
          return false;
        };

        // Cek titik tengah juga supaya tidak menembus tembok tipis saat bergerak cepat
        const midX = (pos.current[0] + nextX) / 2;
        const midZ = (pos.current[2] + nextZ) / 2;
        if (checkCollision(nextX, nextZ) || checkCollision(midX, midZ)) {
          // Sliding sepanjang dinding
          if (!checkCollision(nextX, pos.current[2]) && !checkCollision(midX, pos.current[2])) nextZ = pos.current[2];
          else if (!checkCollision(pos.current[0], nextZ) && !checkCollision(pos.current[0], midZ)) nextX = pos.current[0];
          else { nextX = pos.current[0]; nextZ = pos.current[2]; }
        }
      }

      pos.current[0] = nextX;
      pos.current[2] = nextZ;

      // Animasi Berjalan
      walkTime.current += delta * speed * 2.5;
      const walkAnim = Math.sin(walkTime.current);
      if (legL.current) legL.current.rotation.x = walkAnim * 0.6;
      if (legR.current) legR.current.rotation.x = -walkAnim * 0.6;
      if (armL.current) armL.current.rotation.x = -walkAnim * 0.6;
      if (armR.current) armR.current.rotation.x = walkAnim * 0.6;
    } else {
      // Kembali ke pose berdiri santai
      walkTime.current = 0;
      if (legL.current) legL.current.rotation.x *= 0.8;
      if (legR.current) legR.current.rotation.x *= 0.8;
      if (armL.current) armL.current.rotation.x *= 0.8;
      if (armR.current) armR.current.rotation.x *= 0.8;
    }

    avatarRef.current.position.x = pos.current[0];
    avatarRef.current.position.z = pos.current[2];

    // Broadcast live avatar coordinates for proximity auto-opening doors
    _exploreAvatarState.active = Boolean(isExploreMode);
    _exploreAvatarState.x = pos.current[0];
    _exploreAvatarState.z = pos.current[2];

    if (orbitRef.current && isExploreMode) {
      const target = orbitRef.current.target;
      const followAlpha = 1 - Math.exp(-12 * delta);
      target.x += (pos.current[0] - target.x) * followAlpha;
      target.z += (pos.current[2] - target.z) * followAlpha;
      target.y += (1.35 - target.y) * followAlpha;
      orbitRef.current.update();

      // ── Silky-Smooth Spring-Arm Camera Wall Collision (Binary-Refined, Zero Jitter) ──
      const cam = state.camera;
      const vx = cam.position.x - target.x;
      const vy = cam.position.y - target.y;
      const vz = cam.position.z - target.z;
      const rawDist = Math.hypot(vx, vy, vz) || 0.001;
      const dirX = vx / rawDist;
      const dirY = vy / rawDist;
      const dirZ = vz / rawDist;

      let maxSafeDist = desiredCamDist.current;

      if (walls && walls.length > 0) {
        const camPad = 0.24;
        const pointHitsWall = (px, py, pz) => {
          for (const w of walls) {
            if (!w || w.hidden || w.type === 'text_label' || w.type === 'furniture') continue;

            const testOne = (item, cx, cy, cz, sx, sy, sz, rotY) => {
              const t = item.type || 'wall';
              if (item.hidden || t === 'text_label' || t === 'furniture') return false;
              if (py < cy - sy / 2 - 0.1 || py > cy + sy / 2 + 0.1) return false;
              const dx = px - cx;
              const dz = pz - cz;
              const cosR = Math.cos(rotY);
              const sinR = Math.sin(rotY);
              const lx = dx * cosR - dz * sinR;
              const lz = dx * sinR + dz * cosR;

              if (t === 'wall_l_shape' || t === 'corner_window') {
                const legT = 0.1 * Math.max(sx, sz);
                const hitN = Math.abs(lx) < sx / 2 + camPad && Math.abs(lz - (-0.5 + 0.045) * sz) < legT / 2 + camPad;
                const hitW = Math.abs(lx - (-0.5 + 0.045) * sx) < legT / 2 + camPad && Math.abs(lz) < sz / 2 + camPad;
                return hitN || hitW;
              }
              if (t === 'wall_u_shape') {
                const legT = 0.1 * Math.max(sx, sz);
                const hitB = Math.abs(lx) < sx / 2 + camPad && Math.abs(lz - (-0.5 + 0.045) * sz) < legT / 2 + camPad;
                const hitL = Math.abs(lx - (-0.5 + 0.045) * sx) < legT / 2 + camPad && Math.abs(lz) < sz / 2 + camPad;
                const hitR = Math.abs(lx - (0.5 - 0.045) * sx) < legT / 2 + camPad && Math.abs(lz) < sz / 2 + camPad;
                return hitB || hitL || hitR;
              }

              const isPassable =
                t === 'door_wall' ||
                t === 'door_wall_left' ||
                t === 'door_wall_right' ||
                t === 'door_wall_double' ||
                t === 'sliding_door' ||
                t === 'square_opening' ||
                t === 'arch_opening';

              if (isPassable) {
                if (Math.abs(lz) >= sz / 2 + camPad || Math.abs(lx) >= sx / 2 + camPad) return false;
                let gapMin = 0, gapMax = 0;
                if (t === 'door_wall_double') {
                  const r = Math.min(4 / sx, 0.75);
                  gapMin = (-r / 2) * sx; gapMax = (r / 2) * sx;
                } else if (t === 'sliding_door') {
                  const r = Math.min(3.4 / sx, 0.72);
                  gapMin = (-r / 2) * sx; gapMax = (r / 2) * sx;
                } else if (t === 'square_opening') {
                  const r = Math.min(2.6 / sx, 0.62);
                  gapMin = (-r / 2) * sx; gapMax = (r / 2) * sx;
                } else if (t === 'arch_opening') {
                  const r = Math.min(2.4 / sx, 0.56);
                  gapMin = (-r / 2) * sx; gapMax = (r / 2) * sx;
                } else {
                  const dr = Math.min(2 / sx, 0.6);
                  let cr = 0;
                  if (t === 'door_wall_left') cr = -0.5 + dr / 2 + 0.05;
                  if (t === 'door_wall_right') cr = 0.5 - dr / 2 - 0.05;
                  gapMin = (cr - dr / 2) * sx; gapMax = (cr + dr / 2) * sx;
                }
                if (py > cy - sy / 2 + sy * 0.72) return true;
                return !(lx >= gapMin + 0.15 && lx <= gapMax - 0.15);
              }

              return Math.abs(lx) < sx / 2 + camPad && Math.abs(lz) < sz / 2 + camPad;
            };

            if (w.type === 'custom_group' && Array.isArray(w.children)) {
              const gx = w.position?.[0] || 0;
              const gy = w.position?.[1] || 0;
              const gz = w.position?.[2] || 0;
              const gRot = w.rotation?.[1] || 0;
              const cosG = Math.cos(gRot);
              const sinG = Math.sin(gRot);
              const gsx = w.scale?.[0] || 1;
              const gsy = w.scale?.[1] || 1;
              const gsz = w.scale?.[2] || 1;
              for (const c of w.children) {
                if (!c || c.hidden) continue;
                const clx = (c.position?.[0] || 0) * gsx;
                const cly = (c.position?.[1] || 0) * gsy;
                const clz = (c.position?.[2] || 0) * gsz;
                const cx = gx + clx * cosG + clz * sinG;
                const cy = gy + cly;
                const cz = gz - clx * sinG + clz * cosG;
                if (testOne(c, cx, cy, cz, gsx * (c.scale?.[0] || 1), gsy * (c.scale?.[1] || 1), gsz * (c.scale?.[2] || 1), gRot + (c.rotation?.[1] || 0))) {
                  return true;
                }
              }
            } else {
              if (testOne(w, w.position?.[0] || 0, w.position?.[1] || 2, w.position?.[2] || 0, w.scale?.[0] || 1, w.scale?.[1] || 4, w.scale?.[2] || 1, w.rotation?.[1] || 0)) {
                return true;
              }
            }
          }
          return false;
        };

        // Coarse ray-march + 5-step binary refinement for sub-centimeter precision (eliminates stepping jitter)
        const coarseStep = 0.25;
        let hitHigh = null;
        let hitLow = 0.55;
        for (let d = 0.55; d <= desiredCamDist.current; d += coarseStep) {
          if (pointHitsWall(target.x + dirX * d, target.y + dirY * d, target.z + dirZ * d)) {
            hitHigh = d;
            break;
          }
          hitLow = d;
        }
        if (hitHigh !== null) {
          for (let i = 0; i < 5; i++) {
            const mid = (hitLow + hitHigh) * 0.5;
            if (pointHitsWall(target.x + dirX * mid, target.y + dirY * mid, target.z + dirZ * mid)) {
              hitHigh = mid;
            } else {
              hitLow = mid;
            }
          }
          maxSafeDist = Math.max(0.85, hitLow - 0.18);
        }
      }

      // Frame-rate independent exponential smoothing (no overshoot, no OrbitControls fight)
      const rate = maxSafeDist < currentCamDist.current ? 14 : 4.5;
      const alpha = 1 - Math.exp(-rate * delta);
      currentCamDist.current += (maxSafeDist - currentCamDist.current) * alpha;

      if (Math.abs(currentCamDist.current - rawDist) > 0.002) {
        cam.position.set(
          target.x + dirX * currentCamDist.current,
          target.y + dirY * currentCamDist.current,
          target.z + dirZ * currentCamDist.current
        );
      }
      cam.lookAt(target);
    }
  });

  // HomeByMe Architectural Mannequin Avatar + White Floor Compass Pad with 4 Directional Arrows
  return (
    <group ref={avatarRef} position={[0.4, 0, 1.35]}>
      {/* ── HomeByMe Floor Navigation Pad (White Disc + Crosshairs + 4 Outer Arrow Triangles) ── */}
      <group position={[0, 0.03, 0]}>
        {/* Outer subtle shadow ring */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.005, 0]}>
          <circleGeometry args={[0.52, 40]} />
          <meshBasicMaterial color="#1e293b" transparent opacity={0.18} />
        </mesh>
        {/* Main white disc */}
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.48, 40]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        {/* Blue ring border */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
          <ringGeometry args={[0.43, 0.47, 40]} />
          <meshBasicMaterial color="#60a5fa" />
        </mesh>
        {/* Blue crosshairs inside disc */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]}>
          <planeGeometry args={[0.72, 0.045]} />
          <meshBasicMaterial color="#60a5fa" />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]}>
          <planeGeometry args={[0.045, 0.72]} />
          <meshBasicMaterial color="#60a5fa" />
        </mesh>

        {/* 4 Outer Directional Arrow Triangles (North, South, East, West) */}
        {[
          { pos: [0, 0.004, -0.78], rotZ: 0 },
          { pos: [0, 0.004, 0.78], rotZ: Math.PI },
          { pos: [0.78, 0.004, 0], rotZ: -Math.PI / 2 },
          { pos: [-0.78, 0.004, 0], rotZ: Math.PI / 2 },
        ].map((arr, idx) => (
          <group key={idx} position={arr.pos} rotation={[-Math.PI / 2, 0, arr.rotZ]}>
            {/* Dark outline triangle */}
            <mesh position={[0, 0, -0.001]}>
              <circleGeometry args={[0.25, 3]} />
              <meshBasicMaterial color="#334155" />
            </mesh>
            {/* Crisp white inner triangle */}
            <mesh>
              <circleGeometry args={[0.19, 3]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          </group>
        ))}
      </group>

      {/* ── Sculpted Human Figure (Periwinkle Sweater, Charcoal Trousers, White Head) ── */}
      {/* Left Leg */}
      <group ref={legL} position={[-0.12, 0.88, 0]}>
        <RoundedBox args={[0.18, 0.84, 0.19]} position={[0, -0.42, 0]} radius={0.08} smoothness={4} castShadow>
          <meshStandardMaterial color="#525866" roughness={0.6} />
        </RoundedBox>
        <RoundedBox args={[0.19, 0.1, 0.26]} position={[0, -0.82, 0.03]} radius={0.04} smoothness={4}>
          <meshStandardMaterial color="#f8fafc" roughness={0.4} />
        </RoundedBox>
      </group>
      {/* Right Leg */}
      <group ref={legR} position={[0.12, 0.88, 0]}>
        <RoundedBox args={[0.18, 0.84, 0.19]} position={[0, -0.42, 0]} radius={0.08} smoothness={4} castShadow>
          <meshStandardMaterial color="#525866" roughness={0.6} />
        </RoundedBox>
        <RoundedBox args={[0.19, 0.1, 0.26]} position={[0, -0.82, 0.03]} radius={0.04} smoothness={4}>
          <meshStandardMaterial color="#f8fafc" roughness={0.4} />
        </RoundedBox>
      </group>

      {/* Torso (Periwinkle Blue Top) */}
      <RoundedBox args={[0.46, 0.72, 0.24]} position={[0, 1.24, 0]} radius={0.11} smoothness={4} castShadow>
        <meshStandardMaterial color="#8397c7" roughness={0.5} />
      </RoundedBox>

      {/* Left Arm */}
      <group ref={armL} position={[-0.31, 1.52, 0]}>
        <RoundedBox args={[0.15, 0.64, 0.16]} position={[0, -0.28, 0]} radius={0.07} smoothness={4} castShadow>
          <meshStandardMaterial color="#8397c7" roughness={0.5} />
        </RoundedBox>
      </group>
      {/* Right Arm */}
      <group ref={armR} position={[0.31, 1.52, 0]}>
        <RoundedBox args={[0.15, 0.64, 0.16]} position={[0, -0.28, 0]} radius={0.07} smoothness={4} castShadow>
          <meshStandardMaterial color="#8397c7" roughness={0.5} />
        </RoundedBox>
      </group>

      {/* Neck & Sculpted White Mannequin Head */}
      <mesh position={[0, 1.65, 0]} castShadow>
        <cylinderGeometry args={[0.075, 0.085, 0.14, 20]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.35} />
      </mesh>
      <mesh position={[0, 1.84, 0]} scale={[0.88, 1.08, 0.94]} castShadow>
        <sphereGeometry args={[0.19, 32, 32]} />
        <meshStandardMaterial color="#ffffff" roughness={0.3} />
      </mesh>
    </group>
  );
}


/* ─────────────────────────────────────────────────────────────────────────
   Smart Device Node 
───────────────────────────────────────────────────────────────────────── */
const DEVICE_HUD_MODES = [
  { id: 'badge', label: 'Minimal', desc: 'Kartu kaca ringkas seperti referensi 3D' },
  { id: 'chart', label: 'Chart', desc: 'Grafik tren telemetri real-time' },
  { id: 'gauge', label: 'Gauge', desc: 'Indikator ring melingkar' },
  { id: 'metrics', label: 'Detail', desc: 'Semua metrik sensor' },
  { id: 'switch', label: 'Saklar', desc: 'Widget tombol ON/OFF perangkat' },
];

const DEVICE_HUD_MAX_RADIUS = 3.0; // Radius maksimum 3 meter dari titik perangkat

function clampDeviceHudOffset(offset) {
  const rawX = Number(offset?.[0]) || 0;
  const rawY = Number(offset?.[1]);
  const rawZ = Number(offset?.[2]) || 0;
  const dist = Math.hypot(rawX, rawZ);
  let x = rawX;
  let z = rawZ;
  if (dist > DEVICE_HUD_MAX_RADIUS && dist > 0.0001) {
    const scale = DEVICE_HUD_MAX_RADIUS / dist;
    x = rawX * scale;
    z = rawZ * scale;
  }
  const y = Number.isFinite(rawY) ? Math.max(0.4, Math.min(3.2, rawY)) : 1.35;
  return [
    Math.round(x * 100) / 100,
    Math.round(y * 100) / 100,
    Math.round(z * 100) / 100,
  ];
}

function createDeviceWidget(type = 'badge', existingCount = 0) {
  // Spread newly added widgets cleanly around the 3m circle so they never overlap
  const presetPositions = [
    [0, 1.35, 0],
    [2.1, 1.35, 0],
    [-2.1, 1.35, 0],
    [0, 1.35, 2.1],
    [0, 1.35, -2.1],
    [1.8, 1.35, 1.8],
    [-1.8, 1.35, -1.8],
  ];
  const rawPos = presetPositions[existingCount % presetPositions.length];
  const offset = clampDeviceHudOffset(rawPos);
  return {
    id: `w_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    type,
    title: '',
    field: '', // '' = otomatis (sensor pertama / semua di mode Detail)
    showName: true,
    showStatus: true,
    offset,
  };
}

function normalizeSingleDeviceWidget(w, idx = 0) {
  const validType = DEVICE_HUD_MODES.some((m) => m.id === w?.type) ? w.type : 'badge';
  return {
    id: w?.id || `w_init_${idx}`,
    type: validType,
    title: typeof w?.title === 'string' ? w.title : '',
    field: typeof w?.field === 'string' ? w.field : '',
    showName: w?.showName !== undefined ? Boolean(w.showName) : true,
    showStatus: w?.showStatus !== undefined ? Boolean(w.showStatus) : true,
    offset: clampDeviceHudOffset(w?.offset || [0, 1.35, 0]),
  };
}

const DEFAULT_DEVICE_HUD_CONFIG = {
  widgets: [
    {
      id: 'w_default',
      type: 'badge',
      title: '',
      field: '',
      showName: true,
      showStatus: true,
      offset: [0, 1.35, 0],
    },
  ],
};

function normalizeDeviceHudConfig(raw) {
  if (!raw) {
    return {
      widgets: DEFAULT_DEVICE_HUD_CONFIG.widgets.map((w, i) => normalizeSingleDeviceWidget(w, i)),
    };
  }
  if (typeof raw === 'string') {
    return {
      widgets: [normalizeSingleDeviceWidget({ id: 'w_default', type: raw }, 0)],
    };
  }
  if (Array.isArray(raw.widgets)) {
    return {
      widgets: raw.widgets.map((w, i) => normalizeSingleDeviceWidget(w, i)),
    };
  }
  // Migrate legacy single-widget v2 config
  const migrated = [
    normalizeSingleDeviceWidget({
      id: 'w_default',
      type: raw.displayMode || 'badge',
      title: '',
      field: Array.isArray(raw.selectedFields) && raw.selectedFields.length > 0 ? raw.selectedFields[0] : '',
      showName: raw.showName,
      showStatus: raw.showStatus,
      offset: raw.offset || [0, 1.35, 0],
    }, 0),
  ];
  if (raw.hasSwitchWidget) {
    migrated.push(normalizeSingleDeviceWidget({
      id: 'w_switch_migrated',
      type: 'switch',
      title: raw.switchLabel || 'Saklar',
      offset: [1.2, 1.1, 0.4],
    }, 1));
  }
  return { widgets: migrated };
}

function getDeviceAvailableMetrics(device, status) {
  const items = [];
  if (!device) return items;
  try {
    const popupWidgets = (device.data_buckets || []).flatMap((b) => {
      let wArr = b.widgets || [];
      if (typeof wArr === 'string') {
        try { wArr = JSON.parse(wArr); } catch { wArr = []; }
      }
      return Array.isArray(wArr) ? wArr : [];
    }).filter((w) => w?.config?.showIn3D === true || w?.config?.showIn3D === 'true' || w?.config?.showIn3D === 1);

    if (popupWidgets.length > 0) {
      for (const w of popupWidgets) {
        const key = String(w.field || w.title || '');
        if (!key) continue;
        const rawVal = device.resources?.[w.field];
        const numVal = rawVal !== undefined && rawVal !== null && rawVal !== '' ? parseFloat(rawVal) : NaN;
        const unit = w.unit || '';
        const displayValue = status && rawVal !== undefined && rawVal !== null && rawVal !== ''
          ? `${rawVal}${unit ? unit : ''}`
          : '-';
        items.push({
          key,
          label: w.title || w.field,
          rawNum: Number.isFinite(numVal) ? numVal : null,
          displayValue,
          unit,
        });
      }
      return items;
    }

    const resourceEntries = Object.entries(device.resources || {}).filter(
      ([k, v]) => v !== null && v !== undefined && v !== '' && typeof v !== 'object' && !k.startsWith('_')
    );
    for (const [key, val] of resourceEntries.slice(0, 8)) {
      const lk = key.toLowerCase();
      const unit = lk.includes('temp') || lk.includes('suhu') ? '°C'
        : lk.includes('hum') || lk.includes('lembab') ? '%'
          : lk.includes('volt') || lk.includes('tegangan') ? 'V'
            : lk.includes('watt') || lk.includes('power') || lk.includes('daya') ? 'W'
              : '';
      const numVal = parseFloat(val);
      items.push({
        key,
        label: key,
        rawNum: Number.isFinite(numVal) ? numVal : null,
        displayValue: status ? `${val}${unit}` : '-',
        unit,
      });
    }
  } catch {
    // ignore parse errors
  }
  return items;
}

const GLASS_HUD_STYLE = {
  background: 'rgba(30, 39, 56, 0.80)',
  backdropFilter: 'blur(14px)',
  WebkitBackdropFilter: 'blur(14px)',
  border: '1px solid rgba(255, 255, 255, 0.16)',
  boxShadow: '0 12px 32px rgba(2, 6, 23, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.12)',
};

function DeviceWidgetPositionPad({ offset, onChange, onReset }) {
  const padRef = useRef(null);
  const draggingRef = useRef(false);
  const [dx, dy, dz] = clampDeviceHudOffset(offset);
  const dist = Math.hypot(dx, dz);

  const updateFromPointer = (clientX, clientY) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const radiusPx = rect.width / 2 - 10;
    const nx = ((clientX - cx) / radiusPx) * DEVICE_HUD_MAX_RADIUS;
    const nz = ((clientY - cy) / radiusPx) * DEVICE_HUD_MAX_RADIUS;
    onChange(clampDeviceHudOffset([nx, dy, nz]));
  };

  const dotLeftPct = 50 + (dx / DEVICE_HUD_MAX_RADIUS) * 42;
  const dotTopPct = 50 + (dz / DEVICE_HUD_MAX_RADIUS) * 42;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-[0.07em]">
          Posisi Widget (Radius 3m)
        </span>
        <button
          type="button"
          onClick={onReset}
          className="px-1.5 py-0.5 rounded-md bg-slate-800/80 hover:bg-slate-700 text-[10px] font-medium text-slate-300 hover:text-white border border-slate-700/70 transition-colors cursor-pointer"
          title="Kembalikan widget ke atas perangkat"
        >
          Tengah
        </button>
      </div>

      <div className="flex items-center gap-3">
        {/* Interactive Circular 3m Radar Pad */}
        <div
          ref={padRef}
          onPointerDown={(e) => {
            e.stopPropagation();
            draggingRef.current = true;
            e.currentTarget.setPointerCapture?.(e.pointerId);
            updateFromPointer(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (!draggingRef.current) return;
            e.stopPropagation();
            updateFromPointer(e.clientX, e.clientY);
          }}
          onPointerUp={(e) => {
            draggingRef.current = false;
            e.currentTarget.releasePointerCapture?.(e.pointerId);
          }}
          className="relative w-24 h-24 rounded-full bg-slate-950/75 border border-cyan-500/35 shrink-0 cursor-crosshair select-none touch-none overflow-hidden"
          title="Klik atau seret titik biru untuk memindahkan widget dalam radius 3 meter"
        >
          {/* Concentric 1m, 2m, 3m rings + crosshair */}
          <div className="absolute inset-[18%] rounded-full border border-cyan-400/15 pointer-events-none" />
          <div className="absolute inset-[36%] rounded-full border border-cyan-400/15 pointer-events-none" />
          <div className="absolute left-1/2 top-0 bottom-0 w-px bg-white/10 -translate-x-1/2 pointer-events-none" />
          <div className="absolute top-1/2 left-0 right-0 h-px bg-white/10 -translate-y-1/2 pointer-events-none" />
          {/* Device center pin */}
          <div className="absolute left-1/2 top-1/2 w-2 h-2 rounded-full bg-slate-400 -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
          {/* Tether line from center to widget dot */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100">
            <line x1="50" y1="50" x2={dotLeftPct} y2={dotTopPct} stroke="rgba(56,189,248,0.65)" strokeWidth="1.5" strokeDasharray="3 2" />
          </svg>
          {/* Draggable widget position dot */}
          <div
            className="absolute w-3.5 h-3.5 rounded-full bg-sky-400 border-2 border-white shadow-[0_0_10px_rgba(56,189,248,0.9)] -translate-x-1/2 -translate-y-1/2 pointer-events-none"
            style={{ left: `${dotLeftPct}%`, top: `${dotTopPct}%` }}
          />
        </div>

        {/* Live Coordinates + Height Slider */}
        <div className="flex-1 min-w-0 space-y-2">
          <div className="grid grid-cols-2 gap-1 text-[10px] font-mono tabular-nums">
            <div className="px-1.5 py-1 rounded-md bg-slate-950/60 border border-slate-700/60 text-slate-300">
              X <span className="text-sky-300 font-semibold">{dx.toFixed(1)}m</span>
            </div>
            <div className="px-1.5 py-1 rounded-md bg-slate-950/60 border border-slate-700/60 text-slate-300">
              Z <span className="text-sky-300 font-semibold">{dz.toFixed(1)}m</span>
            </div>
          </div>
          <div className="text-[10px] text-slate-400 flex items-center justify-between font-mono">
            <span>Jarak</span>
            <span className={dist >= 2.9 ? 'text-amber-400 font-semibold' : 'text-cyan-300 font-semibold'}>
              {dist.toFixed(1)} / 3.0m
            </span>
          </div>
          <div className="space-y-0.5">
            <div className="flex items-center justify-between text-[10px] text-slate-400">
              <span>Tinggi (Y)</span>
              <span className="font-mono text-slate-200">{dy.toFixed(1)}m</span>
            </div>
            <input
              type="range"
              min="0.4"
              max="3.2"
              step="0.1"
              value={dy}
              onChange={(e) => onChange(clampDeviceHudOffset([dx, parseFloat(e.target.value), dz]))}
              className="w-full accent-sky-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function SmartDeviceNode({
  device,
  position,
  isEditMode,
  isSelected,
  onClick,
  onNodeClick,
  isCapturing,
  hudConfig = DEFAULT_DEVICE_HUD_CONFIG,
  onUpdateHudConfig = null,
  orbitRef = null,
  activeWidgetId = null,
  onSelectWidget = null,
  onRefreshDevices = null,
}) {
  const { camera, gl } = useThree();
  const [hovered, setHovered] = useState(false);
  const [draggingWidgetId, setDraggingWidgetId] = useState(null);
  const [sendingSwitch, setSendingSwitch] = useState(false);
  const [telemetryHistoryMap, setTelemetryHistoryMap] = useState({});
  useCursor(hovered || Boolean(draggingWidgetId));

  const cfg = React.useMemo(() => normalizeDeviceHudConfig(hudConfig), [hudConfig]);
  const widgets = cfg.widgets || [];
  const hasChartWidget = React.useMemo(() => widgets.some((w) => w.type === 'chart'), [widgets]);

  const status = device.status === 'online';
  const ripple1 = useRef();
  const ripple2 = useRef();
  const ripple3 = useRef();
  const nodeGroupRef = useRef();
  const widgetsRef = useRef(widgets);
  widgetsRef.current = widgets;

  const allMetrics = React.useMemo(() => getDeviceAvailableMetrics(device, status), [device, status]);

  // Pre-load real historical telemetry points from Data Buckets when a Chart widget is present
  useEffect(() => {
    if (!hasChartWidget || isCapturing) return;
    const buckets = Array.isArray(device?.data_buckets) ? device.data_buckets : [];
    const primaryBucketId = buckets[0]?.id;
    if (!primaryBucketId) return;

    let cancelled = false;
    bucketsApi.records(primaryBucketId).then((res) => {
      if (cancelled) return;
      const rawList = Array.isArray(res.data) ? res.data : (res.data?.data || res.data?.records || []);
      if (!Array.isArray(rawList) || rawList.length === 0) return;

      // Sort chronologically (oldest -> newest) and take last 14 numeric points per field
      const ordered = [...rawList].slice(-14);
      const seeded = {};
      for (const rec of ordered) {
        const payload = rec?.payload || rec?.data || rec?.values || rec;
        if (!payload || typeof payload !== 'object') continue;
        for (const [k, v] of Object.entries(payload)) {
          if (k === 'id' || k === 'bucket_id' || k === 'device_id' || k === 'created_at' || k === 'updated_at' || k === 'timestamp') continue;
          const num = parseFloat(v);
          if (!Number.isFinite(num)) continue;
          if (!seeded[k]) seeded[k] = [];
          seeded[k].push(num);
        }
      }
      if (Object.keys(seeded).length > 0) {
        setTelemetryHistoryMap((prev) => {
          const merged = { ...prev };
          for (const [k, arr] of Object.entries(seeded)) {
            if (!merged[k] || merged[k].length < 2) {
              merged[k] = arr.slice(-14);
            }
          }
          return merged;
        });
      }
    }).catch(() => { });

    return () => { cancelled = true; };
  }, [hasChartWidget, isCapturing, device?.id, device?.data_buckets?.[0]?.id]);

  // Record rolling live telemetry samples per sensor field for Chart widgets
  useEffect(() => {
    if (!status || allMetrics.length === 0) return;
    setTelemetryHistoryMap((prev) => {
      let changed = false;
      const next = { ...prev };
      for (const m of allMetrics) {
        if (m.rawNum === null || m.rawNum === undefined) continue;
        const arr = prev[m.key] || [];
        if (arr[arr.length - 1] !== m.rawNum || arr.length === 0) {
          const updated = [...arr, m.rawNum];
          next[m.key] = updated.length > 14 ? updated.slice(updated.length - 14) : updated;
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [status, allMetrics]);

  useFrame(({ clock }) => {
    if (status) {
      const t = clock.elapsedTime;
      const speed = 1.0;
      const maxScale = 4;

      const p1 = (t * speed) % maxScale;
      if (ripple1.current) {
        ripple1.current.scale.setScalar(1 + p1);
        ripple1.current.material.opacity = Math.max(0, 0.3 * (1 - (p1 / maxScale)));
      }
      const p2 = ((t * speed) + (maxScale / 3)) % maxScale;
      if (ripple2.current) {
        ripple2.current.scale.setScalar(1 + p2);
        ripple2.current.material.opacity = Math.max(0, 0.3 * (1 - (p2 / maxScale)));
      }
      const p3 = ((t * speed) + (maxScale / 3 * 2)) % maxScale;
      if (ripple3.current) {
        ripple3.current.scale.setScalar(1 + p3);
        ripple3.current.material.opacity = Math.max(0, 0.3 * (1 - (p3 / maxScale)));
      }
    }
  });

  const handleClick = (e) => {
    e.stopPropagation();
    if (isEditMode) {
      onClick();
    } else {
      onNodeClick && onNodeClick();
    }
  };

  const toggleSwitchWidget = async (e) => {
    e.stopPropagation();
    if (sendingSwitch) return;
    setSendingSwitch(true);
    const newStatus = status ? 'offline' : 'online';
    const topic = device.broker_config?.topic || `device/${device.id}/command`;
    try {
      await mqttApi.publish(topic, newStatus === 'online' ? 'ON' : 'OFF');
      if (onRefreshDevices) {
        onRefreshDevices();
        setTimeout(() => onRefreshDevices(), 1200);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSendingSwitch(false);
    }
  };

  const updateWidgetOffset = (widgetId, nextOffset) => {
    if (!onUpdateHudConfig) return;
    const clamped = clampDeviceHudOffset(nextOffset);
    const nextWidgets = widgetsRef.current.map((w) =>
      w.id === widgetId ? { ...w, offset: clamped } : w
    );
    onUpdateHudConfig(device.id, { widgets: nextWidgets });
  };

  // Direct HTML-card drag in 3D space (raycast onto horizontal plane at widget height, clamped <= 3m)
  const startHtmlCardDrag = (e, widget) => {
    if (!isEditMode || !onUpdateHudConfig || !nodeGroupRef.current || !gl?.domElement) return;
    e.stopPropagation();
    e.preventDefault();
    if (onClick) onClick();
    if (onSelectWidget) onSelectWidget(widget.id);

    const [wx, wy, wz] = widget.offset;
    const worldPos = new THREE.Vector3();
    nodeGroupRef.current.getWorldPosition(worldPos);
    const dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -(worldPos.y + wy));
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const hit = new THREE.Vector3();

    const intersectClient = (clientX, clientY) => {
      const rect = gl.domElement.getBoundingClientRect();
      ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      if (raycaster.ray.intersectPlane(dragPlane, hit)) {
        return nodeGroupRef.current.worldToLocal(hit.clone());
      }
      return null;
    };

    const startLocal = intersectClient(e.clientX, e.clientY);
    const grabOffsetX = startLocal ? startLocal.x - wx : 0;
    const grabOffsetZ = startLocal ? startLocal.z - wz : 0;

    setDraggingWidgetId(widget.id);
    if (orbitRef?.current) orbitRef.current.enabled = false;

    const onMove = (ev) => {
      const curLocal = intersectClient(ev.clientX, ev.clientY);
      if (!curLocal) return;
      updateWidgetOffset(widget.id, [curLocal.x - grabOffsetX, wy, curLocal.z - grabOffsetZ]);
    };

    const onUp = () => {
      setDraggingWidgetId(null);
      if (orbitRef?.current) orbitRef.current.enabled = true;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  return (
    <group ref={nodeGroupRef} position={position}>
      {/* 3D Concentric Cyan Sonar Rings on Floor + Subtle Pulse Sphere */}
      {status && (
        <group position={[0, -0.35, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
            <ringGeometry args={[0.36, 0.42, 40]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.55} side={2} depthWrite={false} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
            <ringGeometry args={[0.68, 0.73, 40]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.32} side={2} depthWrite={false} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
            <ringGeometry args={[1.05, 1.09, 40]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.18} side={2} depthWrite={false} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
            <circleGeometry args={[1.08, 40]} />
            <meshBasicMaterial color="#0ea5e9" transparent opacity={0.10} side={2} depthWrite={false} />
          </mesh>
          <mesh ref={ripple1} position={[0, 0.25, 0]}>
            <sphereGeometry args={[0.18, 24, 24]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={0} depthWrite={false} side={2} />
          </mesh>
          <mesh ref={ripple2} position={[0, 0.25, 0]}>
            <sphereGeometry args={[0.18, 24, 24]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={0} depthWrite={false} side={2} />
          </mesh>
          <mesh ref={ripple3} position={[0, 0.25, 0]}>
            <sphereGeometry args={[0.18, 24, 24]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={0} depthWrite={false} side={2} />
          </mesh>
        </group>
      )}

      {/* 3-Meter Widget Placement Boundary Circle (Visible when device is selected or widget dragged in Edit Mode) */}
      {(isSelected || Boolean(draggingWidgetId)) && isEditMode && !isCapturing && (
        <group position={[0, -0.32, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
            <ringGeometry args={[DEVICE_HUD_MAX_RADIUS - 0.04, DEVICE_HUD_MAX_RADIUS + 0.02, 72]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.75} side={2} depthWrite={false} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]}>
            <circleGeometry args={[DEVICE_HUD_MAX_RADIUS, 72]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.07} side={2} depthWrite={false} />
          </mesh>
          <Html position={[DEVICE_HUD_MAX_RADIUS, 0.08, 0]} center zIndexRange={[15, 0]} style={{ pointerEvents: 'none' }}>
            <div className="px-2 py-0.5 rounded-full bg-slate-900/90 border border-sky-400/50 text-[9.5px] font-mono font-semibold text-sky-300 whitespace-nowrap shadow-md">
              Area Widget 3m
            </div>
          </Html>
        </group>
      )}

      {/* Main 3D Device Puck */}
      <mesh
        onClick={handleClick}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
        castShadow={!isCapturing}
        scale={isCapturing ? [2.5, 0.1, 2.5] : [1, 0.45, 1]}
      >
        {isCapturing ? <cylinderGeometry args={[0.3, 0.3, 0.1, 32]} /> : <cylinderGeometry args={[0.24, 0.28, 0.28, 32]} />}
        {isCapturing ? (
          <meshBasicMaterial color={status ? '#0ea5e9' : '#475569'} />
        ) : (
          <meshStandardMaterial
            color={isSelected ? '#f59e0b' : (status ? '#38bdf8' : '#475569')}
            emissive={isSelected ? '#f59e0b' : (status ? '#0ea5e9' : '#000000')}
            emissiveIntensity={status || isSelected ? 1.8 : 0}
            roughness={0.2}
            metalness={0.75}
          />
        )}
      </mesh>

      <Text
        position={[0, 0.1, 1.2]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.8}
        color="#000000"
        anchorX="center"
        anchorY="middle"
        fontWeight="bold"
        visible={isCapturing}
      >
        {device.name}
      </Text>

      {status && !isCapturing && <pointLight position={[0, 1.6, 0]} intensity={1.4} color="#38bdf8" distance={6} castShadow />}

      {isSelected && (
        <mesh position={[0, -0.32, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.45, 0.52, 32]} />
          <meshBasicMaterial color="#f59e0b" side={2} />
        </mesh>
      )}

      {/* ── MULTI-WIDGET FROSTED GLASS CARDS (Directly Draggable inside 3m Radius) ── */}
      {!isCapturing && widgets.map((widget) => {
        const [wx, wy, wz] = widget.offset;
        const dist = Math.hypot(wx, wz);
        const isWidgetActive = isSelected && (activeWidgetId === widget.id || (!activeWidgetId && widgets[0]?.id === widget.id));
        const isDraggingThis = draggingWidgetId === widget.id;

        const targetMetric = widget.field
          ? (allMetrics.find((m) => m.key === widget.field) || null)
          : (allMetrics[0] || null);
        const secondaryMetric = allMetrics.find((m) => m.key !== targetMetric?.key) || null;
        const widgetMetrics = widget.field
          ? allMetrics.filter((m) => m.key === widget.field)
          : allMetrics;

        const isTempMetric = Boolean(
          targetMetric && (targetMetric.label.toLowerCase().includes('temp') || targetMetric.label.toLowerCase().includes('suhu') || targetMetric.unit.includes('C'))
        );

        const cardTitle = widget.title?.trim() || (widget.type === 'switch' ? 'Saklar' : device.name);
        const primaryValueText = targetMetric
          ? (status ? targetMetric.displayValue : '-')
          : (widget.showStatus ? (status ? 'Online' : 'Offline') : '');

        // Sparkline points for Chart widget
        const hist = targetMetric ? (telemetryHistoryMap[targetMetric.key] || []) : [];
        const pts = hist.length >= 2
          ? hist
          : (status && targetMetric?.rawNum !== null && targetMetric?.rawNum !== undefined
            ? [targetMetric.rawNum * 0.96, targetMetric.rawNum * 0.99, targetMetric.rawNum * 0.97, targetMetric.rawNum * 1.01, targetMetric.rawNum]
            : [42, 46, 44, 52, 49, 55, 51]);
        const minV = Math.min(...pts);
        const maxV = Math.max(...pts);
        const spanV = Math.max(0.01, maxV - minV);
        const coords = pts.map((val, i) => {
          const x = pts.length === 1 ? 156 : (i / (pts.length - 1)) * 156;
          const y = 38 - 5 - ((val - minV) / spanV) * 28;
          return [Number(x.toFixed(1)), Number(y.toFixed(1))];
        });
        const lineD = coords.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0]} ${p[1]}`).join(' ');
        const areaD = `${lineD} L156 38 L0 38 Z`;
        const lastPt = coords[coords.length - 1];

        // Gauge percentage for Gauge widget
        let gaugePct = 0;
        if (status && targetMetric?.rawNum !== null && targetMetric?.rawNum !== undefined) {
          const u = (targetMetric.unit || '').toLowerCase();
          const val = targetMetric.rawNum;
          gaugePct = u.includes('%')
            ? Math.max(0, Math.min(100, val))
            : u.includes('c')
              ? Math.max(0, Math.min(100, ((val - 10) / 40) * 100))
              : Math.max(8, Math.min(100, val));
        }

        const borderColor = isDraggingThis
          ? 'rgba(245, 158, 11, 0.92)'
          : isWidgetActive
            ? 'rgba(56, 189, 248, 0.85)'
            : 'rgba(255, 255, 255, 0.16)';

        const canInteract = isEditMode || widget.type === 'switch';

        return (
          <React.Fragment key={widget.id}>
            {/* Subtle 3D Tether Line from Device Node to Offset Widget */}
            {(dist > 0.15 || (isSelected && isEditMode)) && (
              <Line
                points={[[0, 0.14, 0], [wx, Math.max(0.25, wy - 0.12), wz]]}
                color={isDraggingThis ? '#f59e0b' : (isWidgetActive ? '#38bdf8' : '#94a3b8')}
                lineWidth={isWidgetActive || isDraggingThis ? 1.6 : 1.05}
                dashed
                dashSize={0.14}
                gapSize={0.09}
                transparent
                opacity={isWidgetActive || isDraggingThis ? 0.9 : 0.42}
              />
            )}

            <Html
              position={[wx, wy, wz]}
              distanceFactor={13}
              zIndexRange={isDraggingThis ? [60, 40] : [25, 0]}
              pointerEvents={canInteract ? 'auto' : 'none'}
              style={{ pointerEvents: canInteract ? 'auto' : 'none' }}
            >
              <div
                onPointerDown={(e) => {
                  if (isEditMode) {
                    startHtmlCardDrag(e, widget);
                  }
                }}
                className={`flex flex-col items-center select-none ${isEditMode
                  ? (isDraggingThis ? 'cursor-grabbing scale-[1.03]' : 'cursor-grab hover:scale-[1.02]')
                  : ''
                  } transition-transform duration-100`}
                style={{ transform: 'translate(-50%, -100%)', width: 'max-content', touchAction: 'none' }}
                title={isEditMode ? 'Seret widget untuk mengatur posisi (maks radius 3m)' : undefined}
              >
                {/* 1. Minimal Badge Widget */}
                {widget.type === 'badge' && (
                  <div
                    className="rounded-2xl px-3.5 py-2 min-w-[114px] text-left transition-all"
                    style={{ ...GLASS_HUD_STYLE, borderColor }}
                  >
                    {widget.showName && (
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[12.5px] font-semibold text-white tracking-tight leading-snug whitespace-nowrap">
                          {cardTitle}
                        </span>
                        {isEditMode && <Move size={10} className="text-sky-300/80 shrink-0" />}
                      </div>
                    )}
                    {(widget.showStatus || targetMetric) && (
                      <div className="flex items-center gap-1.5 mt-0.5 whitespace-nowrap">
                        {widget.showStatus && (
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{
                              backgroundColor: !status ? '#94a3b8' : (isTempMetric ? '#fb7185' : '#38bdf8'),
                              boxShadow: status ? (isTempMetric ? '0 0 8px rgba(251,113,133,0.85)' : '0 0 8px rgba(56,189,248,0.85)') : 'none',
                            }}
                          />
                        )}
                        {primaryValueText && (
                          <span className="text-[11.5px] font-medium text-slate-200 font-mono tabular-nums">
                            {primaryValueText}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* 2. Chart Sparkline Widget */}
                {widget.type === 'chart' && (
                  <div
                    className="rounded-2xl px-3.5 py-2.5 w-[186px] text-left transition-all"
                    style={{ ...GLASS_HUD_STYLE, borderColor }}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className="flex items-center gap-1.5 min-w-0">
                        {widget.showStatus && (
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{
                              backgroundColor: status ? '#38bdf8' : '#94a3b8',
                              boxShadow: status ? '0 0 7px rgba(56,189,248,0.85)' : 'none',
                            }}
                          />
                        )}
                        {widget.showName && (
                          <span className="text-[11.5px] font-semibold text-white truncate">{cardTitle}</span>
                        )}
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        {primaryValueText && (
                          <span className="text-[11px] font-semibold font-mono text-sky-300 tabular-nums">
                            {primaryValueText}
                          </span>
                        )}
                        {isEditMode && <Move size={10} className="text-sky-300/80" />}
                      </div>
                    </div>
                    <svg viewBox="0 0 156 38" className="w-full h-9 overflow-visible">
                      <defs>
                        <linearGradient id={`grad-${device.id}-${widget.id}`} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={status ? '#38bdf8' : '#94a3b8'} stopOpacity="0.38" />
                          <stop offset="100%" stopColor={status ? '#38bdf8' : '#94a3b8'} stopOpacity="0.02" />
                        </linearGradient>
                      </defs>
                      <path d={areaD} fill={`url(#grad-${device.id}-${widget.id})`} />
                      <path
                        d={lineD}
                        fill="none"
                        stroke={status ? '#38bdf8' : '#94a3b8'}
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      {lastPt && (
                        <circle
                          cx={lastPt[0]}
                          cy={lastPt[1]}
                          r="2.6"
                          fill={status ? '#e0f2fe' : '#cbd5e1'}
                          stroke={status ? '#38bdf8' : '#64748b'}
                          strokeWidth="1.4"
                        />
                      )}
                    </svg>
                    <div className="flex items-center justify-between text-[9.5px] text-slate-300/90 mt-1 pt-1 border-t border-white/10">
                      <span className="truncate">{targetMetric?.label || 'Telemetri'}</span>
                      <span className="font-mono text-slate-200 truncate">
                        {secondaryMetric && !widget.field ? `${secondaryMetric.label} ${secondaryMetric.displayValue}` : (widget.showStatus ? (status ? 'Live' : 'Offline') : '')}
                      </span>
                    </div>
                  </div>
                )}

                {/* 3. Radial Ring Gauge Widget */}
                {widget.type === 'gauge' && (() => {
                  const r = 16;
                  const circ = 2 * Math.PI * r;
                  const dashOffset = circ * (1 - gaugePct / 100);
                  return (
                    <div
                      className="rounded-2xl px-3 py-2 min-w-[154px] text-left transition-all"
                      style={{ ...GLASS_HUD_STYLE, borderColor }}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="relative w-10 h-10 shrink-0 flex items-center justify-center">
                          <svg viewBox="0 0 40 40" className="w-10 h-10 -rotate-90">
                            <circle cx="20" cy="20" r={r} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="3.5" />
                            <circle
                              cx="20"
                              cy="20"
                              r={r}
                              fill="none"
                              stroke={status ? (isTempMetric ? '#fb7185' : '#38bdf8') : '#64748b'}
                              strokeWidth="3.5"
                              strokeLinecap="round"
                              strokeDasharray={circ}
                              strokeDashoffset={dashOffset}
                            />
                          </svg>
                          <span className="absolute text-[9.5px] font-bold font-mono text-white tabular-nums">
                            {status && targetMetric?.rawNum !== null && targetMetric?.rawNum !== undefined
                              ? Math.round(targetMetric.rawNum)
                              : '—'}
                          </span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            {widget.showName && (
                              <div className="text-[12px] font-semibold text-white truncate leading-tight">{cardTitle}</div>
                            )}
                            {isEditMode && <Move size={10} className="text-sky-300/80 shrink-0" />}
                          </div>
                          {primaryValueText && (
                            <div className="text-[11px] font-mono text-sky-300 mt-0.5 truncate">{primaryValueText}</div>
                          )}
                          <div className="text-[9.5px] text-slate-300/80 truncate">
                            {targetMetric?.label || (widget.showStatus ? (status ? 'Online' : 'Offline') : '')}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* 4. Multi-Sensor Detail Widget */}
                {widget.type === 'metrics' && (
                  <div
                    className="rounded-2xl px-3 py-2.5 min-w-[178px] text-left transition-all"
                    style={{ ...GLASS_HUD_STYLE, borderColor }}
                  >
                    {(widget.showName || widget.showStatus) && (
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <div className="flex items-center gap-1.5 min-w-0">
                          {widget.showStatus && (
                            <span
                              className="w-2 h-2 rounded-full shrink-0"
                              style={{
                                backgroundColor: status ? '#34d399' : '#94a3b8',
                                boxShadow: status ? '0 0 7px rgba(52,211,153,0.85)' : 'none',
                              }}
                            />
                          )}
                          {widget.showName && (
                            <span className="text-[12px] font-semibold text-white truncate">{cardTitle}</span>
                          )}
                        </div>
                        {isEditMode ? (
                          <Move size={10} className="text-sky-300/80 shrink-0" />
                        ) : (
                          widget.showStatus && <span className="text-[9.5px] font-medium text-slate-300">{status ? 'Online' : 'Offline'}</span>
                        )}
                      </div>
                    )}
                    {widgetMetrics.length > 0 ? (
                      <div className={`grid gap-1.5 ${widgetMetrics.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
                        {widgetMetrics.slice(0, 6).map((m) => (
                          <div key={m.key} className="rounded-xl px-2 py-1 bg-white/[0.06] border border-white/[0.08]">
                            <div className="text-[9px] font-semibold text-slate-300/85 uppercase tracking-wider truncate">{m.label}</div>
                            <div className="text-[11.5px] font-bold font-mono text-sky-300 tabular-nums truncate">{m.displayValue}</div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-[10.5px] text-slate-300/85">Belum ada data sensor</div>
                    )}
                  </div>
                )}

                {/* 5. Dedicated Switch Widget (ONLY place with ON/OFF control!) */}
                {widget.type === 'switch' && (
                  <div
                    className="rounded-2xl px-3 py-2 min-w-[136px] text-left transition-all"
                    style={{ ...GLASS_HUD_STYLE, borderColor }}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-[11.5px] font-semibold text-white truncate">{cardTitle}</span>
                      {isEditMode && <Move size={10} className="text-sky-300/80 shrink-0" />}
                    </div>
                    <button
                      type="button"
                      disabled={sendingSwitch}
                      onClick={(e) => {
                        if (!isEditMode) toggleSwitchWidget(e);
                      }}
                      className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl border text-[11px] font-semibold transition-all ${isEditMode ? 'pointer-events-none opacity-90' : (sendingSwitch ? 'opacity-60 cursor-wait' : 'cursor-pointer')
                        } ${status
                          ? 'bg-emerald-500/25 border-emerald-400/50 text-emerald-100 hover:bg-emerald-500/35'
                          : 'bg-white/[0.08] border-white/15 text-slate-200 hover:bg-white/[0.15]'
                        }`}
                    >
                      <span className="flex items-center gap-1.5">
                        <Power size={12} /> {sendingSwitch ? 'Mengirim...' : (status ? 'Aktif' : 'Mati')}
                      </span>
                      <span className={`px-1.5 py-0.5 rounded-md text-[9.5px] font-mono ${status ? 'bg-emerald-400/30 text-white' : 'bg-white/10 text-slate-300'}`}>
                        {status ? 'ON' : 'OFF'}
                      </span>
                    </button>
                  </div>
                )}

                {/* Subtle vertical stem only when widget is directly centered above device */}
                {dist <= 0.15 && (
                  <div
                    className="w-px h-3.5 pointer-events-none"
                    style={{ background: 'linear-gradient(to bottom, rgba(255,255,255,0.42), rgba(255,255,255,0.03))' }}
                  />
                )}
              </div>
            </Html>
          </React.Fragment>
        );
      })}
    </group>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
   Wall Block Component (Supports Standard Wall, Glass Partition & HomeByMe Automatic Front-Wall Cutaway)
───────────────────────────────────────────────────────────────────────── */
const WallBlock = React.forwardRef(({ wall, isSelected, onClick, isCapturing = false }, ref) => {
  const groupRef = useRef();
  const matRef = useRef();
  const capMatRef = useRef();
  const [hovered, setHovered] = useState(false);
  useCursor(hovered);

  const matProps = isCapturing
    ? { color: isSelected ? '#3b82f6' : '#4b5563', roughness: 0.92, metalness: 0.05, transparent: false, opacity: 1, depthWrite: true }
    : getWallMatProps(wall, isSelected, hovered);
  const isGlass = wall?.type === 'glass_wall' || wall?.materialPreset === 'glass_frosted';
  const capColor = getWallCapColor(wall, isSelected);
  const isOpaque = (matProps.opacity ?? 1) >= 0.99;

  const setCombinedRef = (node) => {
    groupRef.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) ref.current = node;
  };

  return (
    <group
      ref={setCombinedRef}
      position={wall.position}
      rotation={wall.rotation}
      scale={wall.scale}
      onClick={(e) => { e.stopPropagation(); onClick && onClick(e); }}
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true); }}
      onPointerOut={() => setHovered(false)}
    >
      <RoundedBox
        args={[1, 1, 1]}
        radius={0.014}
        receiveShadow={!isCapturing}
        castShadow={!isGlass && !isCapturing}
      >
        <meshStandardMaterial ref={matRef} {...matProps} />
      </RoundedBox>
      {/* Crisp architectural cutaway wall-top cap */}
      {!isGlass && !isCapturing && (
        <mesh position={[0, 0.502 + getWallDepthBias(wall) * 0.00025, 0]} receiveShadow>
          <boxGeometry args={[1.003, 0.018, 1.015]} />
          <meshStandardMaterial
            ref={capMatRef}
            color={capColor}
            roughness={0.42}
            transparent={!isOpaque}
            opacity={matProps.opacity}
            polygonOffset
            polygonOffsetFactor={matProps.polygonOffsetFactor}
            polygonOffsetUnits={matProps.polygonOffsetUnits}
          />
        </mesh>
      )}
      {/* Subtle architectural baseboard skirting along floor */}
      {!isGlass && !isCapturing && isOpaque && (
        <mesh position={[0, -0.478 + getWallDepthBias(wall) * 0.00015, 0]} receiveShadow>
          <boxGeometry args={[1.002, 0.042, 1.06]} />
          <meshStandardMaterial
            color="#f8fafc"
            roughness={0.48}
            metalness={0.02}
            polygonOffset
            polygonOffsetFactor={matProps.polygonOffsetFactor}
            polygonOffsetUnits={matProps.polygonOffsetUnits}
          />
        </mesh>
      )}
    </group>
  );
});

/* ─────────────────────────────────────────────────────────────────────────
   3D Interior Furniture & Architectural Props Block (HomeByMe Style)
   Supports modular single items & full suites so users can build from scratch:
   - Single items: queen_bed, foot_bench, nightstand, pendant_lamp, wall_art,
     wardrobe, vanity_table, wall_mirror, accent_chair, area_rug, curtain_drape,
     sofa_only, coffee_table, tv_console, indoor_plant
   - Suites: bed_suite, vanity_desk, sofa_suite
───────────────────────────────────────────────────────────────────────── */
const FurnitureBlock = React.forwardRef(({ wall, isSelected, onClick }, ref) => {
  const [hovered, setHovered] = useState(false);
  useCursor(hovered);
  const fType = wall.furnitureType || 'queen_bed';
  const selOutline = isSelected ? '#3b82f6' : null;
  const customTint = wall.customColor || null;

  return (
    <group
      ref={ref}
      position={wall.position}
      rotation={wall.rotation || [0, 0, 0]}
      scale={wall.scale || [1, 1, 1]}
      onClick={(e) => { e.stopPropagation(); onClick && onClick(e); }}
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true); }}
      onPointerOut={() => setHovered(false)}
    >
      {/* A. MODULAR QUEEN BED (Kasur Queen + Headboard + Bantal) */}
      {fType === 'queen_bed' && (
        <group>
          <RoundedBox args={[2.5, 1.55, 0.22]} position={[0, 0.78, -1.45]} radius={0.05} castShadow receiveShadow>
            <meshStandardMaterial color={selOutline || customTint || '#b5a392'} roughness={0.65} />
          </RoundedBox>
          <RoundedBox args={[2.36, 0.52, 2.75]} position={[0, 0.36, 0]} radius={0.08} castShadow receiveShadow>
            <meshStandardMaterial color="#f8fafc" roughness={0.5} />
          </RoundedBox>
          <RoundedBox args={[2.46, 0.22, 2.85]} position={[0, 0.11, 0.02]} radius={0.04} castShadow receiveShadow>
            <meshStandardMaterial color={customTint || '#9e8e7e'} roughness={0.6} />
          </RoundedBox>
          <RoundedBox args={[1.0, 0.24, 0.45]} position={[-0.56, 0.72, -1.08]} rotation={[0.25, 0, 0]} radius={0.06} castShadow>
            <meshStandardMaterial color={customTint || '#4e302c'} roughness={0.6} />
          </RoundedBox>
          <RoundedBox args={[1.0, 0.24, 0.45]} position={[0.56, 0.72, -1.08]} rotation={[0.25, 0, 0]} radius={0.06} castShadow>
            <meshStandardMaterial color={customTint || '#4e302c'} roughness={0.6} />
          </RoundedBox>
        </group>
      )}

      {/* B. MODULAR FOOT BENCH (Bench Kaki Kasur) */}
      {fType === 'foot_bench' && (
        <RoundedBox args={[2.05, 0.48, 0.72]} position={[0, 0.26, 0]} radius={0.1} castShadow receiveShadow>
          <meshStandardMaterial color={selOutline || customTint || '#d9c6bc'} roughness={0.55} />
        </RoundedBox>
      )}

      {/* C. MODULAR NIGHTSTAND (Meja Nakas Samping) */}
      {fType === 'nightstand' && (
        <group>
          <RoundedBox args={[0.95, 0.56, 0.68]} position={[0, 0.28, 0]} radius={0.03} castShadow receiveShadow>
            <meshStandardMaterial color={selOutline || customTint || '#5c636e'} roughness={0.45} />
          </RoundedBox>
          <RoundedBox args={[0.82, 0.18, 0.03]} position={[0, 0.36, 0.34]} radius={0.01}>
            <meshStandardMaterial color="#475569" roughness={0.4} />
          </RoundedBox>
        </group>
      )}

      {/* D. MODULAR HANGING PENDANT LAMP (Lampu Gantung Plafon) */}
      {fType === 'pendant_lamp' && (
        <group>
          <mesh position={[0, 2.75, 0]}>
            <cylinderGeometry args={[0.015, 0.015, 1.9, 12]} />
            <meshStandardMaterial color="#78716c" />
          </mesh>
          <mesh position={[0, 1.75, 0]} castShadow>
            <cylinderGeometry args={[0.18, 0.32, 0.28, 24]} />
            <meshStandardMaterial color={selOutline || customTint || '#fffbeb'} emissive="#fef3c7" emissiveIntensity={0.45} roughness={0.3} />
          </mesh>
        </group>
      )}

      {/* E. MODULAR FRAMED WALL ART (Lukisan Dinding Frame) */}
      {fType === 'wall_art' && (
        <group position={[0, 2.1, 0]}>
          <RoundedBox args={[1.95, 0.95, 0.05]} radius={0.01} castShadow>
            <meshStandardMaterial color={selOutline || '#ffffff'} roughness={0.3} />
          </RoundedBox>
          <mesh position={[0, 0.04, 0.03]}>
            <planeGeometry args={[1.76, 0.76]} />
            <meshStandardMaterial color={customTint || '#cbd5e1'} roughness={0.5} />
          </mesh>
          <mesh position={[0, -0.14, 0.035]}>
            <planeGeometry args={[1.76, 0.34]} />
            <meshStandardMaterial color="#475569" roughness={0.6} />
          </mesh>
        </group>
      )}

      {/* F. MODULAR VANITY CONSOLE TABLE (Meja Konsol Rias / Kerja) */}
      {fType === 'vanity_table' && (
        <RoundedBox args={[0.85, 0.2, 1.75]} position={[0, 0.85, 0]} radius={0.03} castShadow receiveShadow>
          <meshStandardMaterial color={selOutline || customTint || '#8c837a'} roughness={0.5} />
        </RoundedBox>
      )}

      {/* G. MODULAR ILLUMINATED WALL MIRROR (Cermin Rias Dinding Berlampu) */}
      {fType === 'wall_mirror' && (
        <group position={[0, 1.95, 0]}>
          <RoundedBox args={[0.05, 1.65, 1.35]} radius={0.01} castShadow>
            <meshStandardMaterial color={selOutline || customTint || '#94a3b8'} metalness={0.3} roughness={0.2} />
          </RoundedBox>
          <mesh position={[-0.03, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
            <planeGeometry args={[1.22, 1.52]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.65} roughness={0.12} />
          </mesh>
          {[-0.5, 0.5].map((lz, idx) => (
            <mesh key={idx} position={[-0.04, 0, lz]}>
              <sphereGeometry args={[0.045, 12, 12]} />
              <meshStandardMaterial color="#fffbeb" emissive="#fef3c7" emissiveIntensity={0.7} />
            </mesh>
          ))}
        </group>
      )}

      {/* H. MODULAR ACCENT CHAIR (Kursi Rias / Kursi Kerja) */}
      {fType === 'accent_chair' && (
        <group>
          <RoundedBox args={[0.58, 0.08, 0.58]} position={[0, 0.48, 0]} radius={0.02} castShadow>
            <meshStandardMaterial color={selOutline || customTint || '#5c473e'} roughness={0.6} />
          </RoundedBox>
          <RoundedBox args={[0.08, 0.45, 0.58]} position={[-0.25, 0.72, 0]} radius={0.02} castShadow>
            <meshStandardMaterial color={selOutline || customTint || '#5c473e'} roughness={0.6} />
          </RoundedBox>
          {[[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]].map(([lx, lz], i) => (
            <mesh key={i} position={[lx, 0.24, lz]} castShadow>
              <cylinderGeometry args={[0.03, 0.025, 0.48, 12]} />
              <meshStandardMaterial color="#44332b" />
            </mesh>
          ))}
        </group>
      )}

      {/* I. MODULAR 3-SEATER SOFA (Sofa 3-Dudukan) */}
      {fType === 'sofa_only' && (
        <group>
          <RoundedBox args={[2.6, 0.42, 1.05]} position={[0, 0.24, 0]} radius={0.08} castShadow receiveShadow>
            <meshStandardMaterial color={selOutline || customTint || '#cbd5e1'} roughness={0.6} />
          </RoundedBox>
          <RoundedBox args={[2.6, 0.48, 0.24]} position={[0, 0.65, -0.4]} radius={0.08} castShadow>
            <meshStandardMaterial color={customTint || '#94a3b8'} roughness={0.6} />
          </RoundedBox>
          <RoundedBox args={[0.22, 0.36, 1.02]} position={[-1.22, 0.46, 0]} radius={0.05} castShadow>
            <meshStandardMaterial color={customTint || '#94a3b8'} roughness={0.6} />
          </RoundedBox>
          <RoundedBox args={[0.22, 0.36, 1.02]} position={[1.22, 0.46, 0]} radius={0.05} castShadow>
            <meshStandardMaterial color={customTint || '#94a3b8'} roughness={0.6} />
          </RoundedBox>
        </group>
      )}

      {/* J. MODULAR COFFEE TABLE (Meja Kopi Kayu) */}
      {fType === 'coffee_table' && (
        <RoundedBox args={[1.35, 0.36, 0.78]} position={[0, 0.18, 0]} radius={0.04} castShadow receiveShadow>
          <meshStandardMaterial color={selOutline || customTint || '#b89068'} roughness={0.45} />
        </RoundedBox>
      )}

      {/* K. MODULAR TV & MEDIA CONSOLE (Meja TV & Smart TV) */}
      {fType === 'tv_console' && (
        <group>
          <RoundedBox args={[2.4, 0.48, 0.55]} position={[0, 0.24, 0]} radius={0.03} castShadow receiveShadow>
            <meshStandardMaterial color={selOutline || customTint || '#6b5344'} roughness={0.5} />
          </RoundedBox>
          <RoundedBox args={[1.85, 1.05, 0.06]} position={[0, 1.18, -0.05]} radius={0.02} castShadow>
            <meshStandardMaterial color="#1e293b" roughness={0.25} metalness={0.4} />
          </RoundedBox>
        </group>
      )}

      {/* L. MODULAR INDOOR PLANT (Tanaman Hias Pot Putih) */}
      {fType === 'indoor_plant' && (
        <group>
          <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.26, 0.2, 0.56, 20]} />
            <meshStandardMaterial color={selOutline || '#f8fafc'} roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.85, 0]} castShadow>
            <sphereGeometry args={[0.46, 16, 16]} />
            <meshStandardMaterial color={customTint || '#4d7c5b'} roughness={0.65} />
          </mesh>
          <mesh position={[0.18, 1.18, 0.12]} castShadow>
            <sphereGeometry args={[0.32, 14, 14]} />
            <meshStandardMaterial color={customTint || '#5c8d6a'} roughness={0.65} />
          </mesh>
        </group>
      )}

      {/* 1. MASTER BED SUITE (Bed + Tufted Headboard + Pillows + Foot Bench + Nightstands + Pendant Lamps + Framed Wall Art) */}
      {fType === 'bed_suite' && (
        <group>
          {/* Upholstered Bed Frame & Headboard */}
          <RoundedBox args={[2.5, 1.55, 0.22]} position={[0, 0.78, -1.55]} radius={0.05} castShadow receiveShadow>
            <meshStandardMaterial color={selOutline || customTint || '#b5a392'} roughness={0.65} />
          </RoundedBox>
          {/* Mattress & Crisp White Duvet */}
          <RoundedBox args={[2.36, 0.52, 2.75]} position={[0, 0.36, -0.1]} radius={0.08} castShadow receiveShadow>
            <meshStandardMaterial color="#f8fafc" roughness={0.5} />
          </RoundedBox>
          {/* Bed Base */}
          <RoundedBox args={[2.46, 0.22, 2.85]} position={[0, 0.11, -0.08]} radius={0.04} castShadow receiveShadow>
            <meshStandardMaterial color="#9e8e7e" roughness={0.6} />
          </RoundedBox>
          {/* Back White Sheet Fold & 2 Espresso Throw Pillows */}
          <RoundedBox args={[1.0, 0.24, 0.45]} position={[-0.56, 0.72, -1.18]} rotation={[0.25, 0, 0]} radius={0.06} castShadow>
            <meshStandardMaterial color="#4e302c" roughness={0.6} />
          </RoundedBox>
          <RoundedBox args={[1.0, 0.24, 0.45]} position={[0.56, 0.72, -1.18]} rotation={[0.25, 0, 0]} radius={0.06} castShadow>
            <meshStandardMaterial color="#4e302c" roughness={0.6} />
          </RoundedBox>
          {/* Upholstered Blush-Beige Foot Bench */}
          <RoundedBox args={[2.05, 0.48, 0.72]} position={[0, 0.26, 1.68]} radius={0.1} castShadow receiveShadow>
            <meshStandardMaterial color="#d9c6bc" roughness={0.55} />
          </RoundedBox>
          {/* Left & Right Charcoal Nightstands */}
          <RoundedBox args={[1.05, 0.56, 0.72]} position={[-1.82, 0.28, -1.28]} radius={0.03} castShadow receiveShadow>
            <meshStandardMaterial color="#5c636e" roughness={0.45} />
          </RoundedBox>
          <RoundedBox args={[1.05, 0.56, 0.72]} position={[1.82, 0.28, -1.28]} radius={0.03} castShadow receiveShadow>
            <meshStandardMaterial color="#5c636e" roughness={0.45} />
          </RoundedBox>
          {/* Left & Right Hanging Pendant Lamps */}
          {[-1.75, 1.75].map((lx, i) => (
            <group key={i} position={[lx, 0, -1.18]}>
              <mesh position={[0, 2.75, 0]}>
                <cylinderGeometry args={[0.015, 0.015, 1.9, 12]} />
                <meshStandardMaterial color="#78716c" />
              </mesh>
              <mesh position={[0, 1.75, 0]} castShadow>
                <cylinderGeometry args={[0.18, 0.3, 0.28, 24]} />
                <meshStandardMaterial color="#fffbeb" emissive="#fef3c7" emissiveIntensity={0.45} roughness={0.3} />
              </mesh>
            </group>
          ))}
          {/* Framed Landscape Picture above Bed */}
          <group position={[0, 2.35, -1.62]}>
            <RoundedBox args={[1.95, 0.95, 0.05]} radius={0.01}>
              <meshStandardMaterial color="#ffffff" roughness={0.3} />
            </RoundedBox>
            <mesh position={[0, 0.04, 0.03]}>
              <planeGeometry args={[1.76, 0.76]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.5} />
            </mesh>
            <mesh position={[0, -0.14, 0.035]}>
              <planeGeometry args={[1.76, 0.34]} />
              <meshStandardMaterial color="#475569" roughness={0.6} />
            </mesh>
          </group>
        </group>
      )}

      {/* 2. FLOOR-TO-CEILING WARDROBE CABINET */}
      {fType === 'wardrobe' && (
        <group>
          <RoundedBox args={[1.25, 3.3, 3.2]} position={[0, 1.65, 0]} radius={0.03} castShadow receiveShadow>
            <meshStandardMaterial color={selOutline || customTint || '#79716b'} roughness={0.55} />
          </RoundedBox>
          {/* Door seam line */}
          <mesh position={[-0.63, 1.65, 0]}>
            <boxGeometry args={[0.01, 3.2, 0.03]} />
            <meshStandardMaterial color="#44403c" />
          </mesh>
        </group>
      )}

      {/* 3. VANITY DESK + CHAIR + FRAMED MIRROR */}
      {fType === 'vanity_desk' && (
        <group>
          {/* Floating Console Shelf */}
          <RoundedBox args={[0.85, 0.2, 1.75]} position={[0, 0.85, 0]} radius={0.03} castShadow receiveShadow>
            <meshStandardMaterial color={selOutline || customTint || '#8c837a'} roughness={0.5} />
          </RoundedBox>
          {/* Chair under desk */}
          <group position={[-0.35, 0, -0.1]}>
            <RoundedBox args={[0.58, 0.08, 0.58]} position={[0, 0.48, 0]} radius={0.02} castShadow>
              <meshStandardMaterial color="#5c473e" roughness={0.6} />
            </RoundedBox>
            <RoundedBox args={[0.08, 0.45, 0.58]} position={[-0.25, 0.72, 0]} radius={0.02} castShadow>
              <meshStandardMaterial color="#5c473e" roughness={0.6} />
            </RoundedBox>
            {[[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]].map(([lx, lz], i) => (
              <mesh key={i} position={[lx, 0.24, lz]} castShadow>
                <cylinderGeometry args={[0.03, 0.025, 0.48, 12]} />
                <meshStandardMaterial color="#44332b" />
              </mesh>
            ))}
          </group>
          {/* Wall Mirror */}
          <group position={[0.38, 1.95, 0]}>
            <RoundedBox args={[0.05, 1.65, 1.35]} radius={0.01}>
              <meshStandardMaterial color="#94a3b8" metalness={0.3} roughness={0.2} />
            </RoundedBox>
            <mesh position={[-0.03, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
              <planeGeometry args={[1.22, 1.52]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.65} roughness={0.12} />
            </mesh>
          </group>
        </group>
      )}

      {/* 4. TEXTURED CREAM AREA RUG */}
      {fType === 'area_rug' && (
        <RoundedBox args={[4.4, 0.03, 3.8]} position={[0, 0.02, 0]} radius={0.01} receiveShadow>
          <meshStandardMaterial color={selOutline || customTint || '#dcd9d2'} roughness={0.85} />
        </RoundedBox>
      )}

      {/* 5. PLEATED FULL-HEIGHT WINDOW CURTAINS */}
      {fType === 'curtain_drape' && (
        <group>
          {Array.from({ length: 12 }).map((_, i) => (
            <mesh key={i} position={[0, 1.75, -2.2 + i * 0.4]} castShadow receiveShadow>
              <cylinderGeometry args={[0.14, 0.16, 3.5, 16]} />
              <meshStandardMaterial color={selOutline || customTint || '#eae6df'} roughness={0.75} />
            </mesh>
          ))}
        </group>
      )}

      {/* 6. LIVING ROOM SOFA + COFFEE TABLE */}
      {fType === 'sofa_suite' && (
        <group>
          <RoundedBox args={[2.6, 0.42, 1.05]} position={[0, 0.24, 0]} radius={0.08} castShadow receiveShadow>
            <meshStandardMaterial color={selOutline || customTint || '#cbd5e1'} roughness={0.6} />
          </RoundedBox>
          <RoundedBox args={[2.6, 0.48, 0.24]} position={[0, 0.65, -0.4]} radius={0.08} castShadow>
            <meshStandardMaterial color="#94a3b8" roughness={0.6} />
          </RoundedBox>
          <RoundedBox args={[1.3, 0.34, 0.75]} position={[0, 0.17, 1.25]} radius={0.04} castShadow receiveShadow>
            <meshStandardMaterial color="#b89068" roughness={0.45} />
          </RoundedBox>
        </group>
      )}
    </group>
  );
});

/* ─────────────────────────────────────────────────────────────────────────
   Text Label Block Component
───────────────────────────────────────────────────────────────────────── */
const TextLabelBlock = React.forwardRef(({ wall, isSelected, onClick, isCapturing }, ref) => {
  const [hovered, setHovered] = useState(false);
  const isLightMode = useIsLightMode();
  useCursor(hovered);

  const labelText = ((wall.text && !wall.text.includes('undefined')) ? wall.text.replace(/^Ruangan:\s*/i, '') : 'RUANGAN').toUpperCase();
  const calculatedFontSize = wall.fontSize || Math.min(1.15, Math.max(0.68, 9.5 / (labelText.length || 7)));

  const isAlreadyFlat = Math.abs((wall.rotation?.[0] || 0) + Math.PI / 2) < 0.2;
  const resolvedColor =
    wall.customColor ||
    wall.color ||
    WALL_MATERIALS[wall.materialPreset]?.swatch ||
    (isLightMode ? '#1e293b' : '#cbd5e1');

  return (
    <group
      ref={ref}
      position={wall.position}
      rotation={wall.rotation}
      scale={wall.scale}
      onClick={(e) => { e.stopPropagation(); onClick && onClick(e); }}
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true); }}
      onPointerOut={() => setHovered(false)}
    >
      <Text
        position={[0, isCapturing ? 0.25 : 0.04, 0]}
        rotation={isAlreadyFlat ? [0, 0, 0] : [-Math.PI / 2, 0, 0]}
        font={wall.fontFamily || undefined}
        fontSize={calculatedFontSize}
        maxWidth={5.2}
        lineHeight={1.15}
        textAlign="center"
        color={isCapturing ? '#000000' : resolvedColor}
        outlineWidth={isCapturing ? 0 : (isSelected ? 0.035 : (hovered ? 0.02 : 0))}
        outlineColor={isSelected ? '#38bdf8' : '#60a5fa'}
        anchorX="center"
        anchorY="middle"
        fontStyle={wall.italic ? 'italic' : 'normal'}
        fontWeight={wall.bold || isCapturing ? 'bold' : '800'}
        fillOpacity={isCapturing ? 1 : (isSelected || hovered ? 0.95 : (wall.opacity !== undefined ? wall.opacity : (isLightMode ? 0.82 : 0.78)))}
      >
        {labelText}
      </Text>
    </group>
  );
});

/* ─────────────────────────────────────────────────────────────────────────
   Room Group Block (4 Walls as 1 Object)
───────────────────────────────────────────────────────────────────────── */
const RoomGroupBlock = React.forwardRef(({ wall, isSelected, onClick, isCapturing = false }, ref) => {
  const [hovered, setHovered] = useState(false);
  const isLightMode = useIsLightMode();
  useCursor(hovered);

  const matProps = isCapturing
    ? { color: isSelected ? '#3b82f6' : '#4b5563', roughness: 0.92, metalness: 0.05, transparent: false, opacity: 1, depthWrite: true }
    : getWallMatProps(wall, isSelected, hovered, isLightMode);

  return (
    <group
      ref={ref}
      position={wall.position}
      rotation={wall.rotation}
      scale={wall.scale}
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true); }}
      onPointerOut={() => setHovered(false)}
    >
      {/* North Wall */}
      <RoundedBox position={[0, 0, -0.475]} args={[1, 1, 0.05]} radius={0.01} receiveShadow castShadow>
        <meshStandardMaterial {...matProps} />
      </RoundedBox>

      {/* South Wall */}
      <RoundedBox position={[0, 0, 0.475]} args={[1, 1, 0.05]} radius={0.01} receiveShadow castShadow>
        <meshStandardMaterial {...matProps} />
      </RoundedBox>

      {/* East Wall */}
      <RoundedBox position={[0.475, 0, 0]} args={[0.05, 1, 0.9]} radius={0.01} receiveShadow castShadow>
        <meshStandardMaterial {...matProps} />
      </RoundedBox>

      {/* West Wall */}
      <RoundedBox position={[-0.475, 0, 0]} args={[0.05, 1, 0.9]} radius={0.01} receiveShadow castShadow>
        <meshStandardMaterial {...matProps} />
      </RoundedBox>
    </group>
  );
});

/* ─────────────────────────────────────────────────────────────────────────
   Custom Group Block (User manually grouped walls)
───────────────────────────────────────────────────────────────────────── */
const CustomGroupBlock = React.forwardRef(({ wall, isSelected, onClick, selectedObj, selectedForGroup = [], editMode, activeTab, setSelectedObj, isCapturing }, ref) => {
  const [hovered, setHovered] = useState(false);
  useCursor(hovered);

  // True if a specific child is selected (not the group itself)
  const anyChildSelected = wall.children?.some(c => selectedObj?.id === c.id || selectedForGroup.includes(c.id));
  // Group highlight only when group selected AND no specific child is picked
  const groupHighlight = (isSelected || hovered) && !anyChildSelected;

  const handleChildClick = (e, child) => {
    e.stopPropagation();
    if (editMode) {
      if (isSelected) {
        // Jika grup sudah terpilih, klik lagi akan memilih anak spesifik di dalamnya
        setSelectedObj({ type: 'wall', id: child.id });
      } else {
        // Jika belum, klik salah satu anak akan memilih seluruh grup
        onClick && onClick();
      }
    }
  };

  // Per-group custom floor bounds & procedural PBR texture (when user sets floorColor / floorPreset on a group)
  const groupFloorBounds = React.useMemo(() => {
    if ((!wall.floorColor && !wall.floorPreset) || !Array.isArray(wall.children) || wall.children.length === 0) {
      return null;
    }
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    wall.children.forEach((c) => {
      if (!c || c.hidden || c.type === 'text_label' || c.type === 'furniture') return;
      const cx = c.position?.[0] || 0;
      const cz = c.position?.[2] || 0;
      const sx = c.scale?.[0] || 1;
      const sz = c.scale?.[2] || 0.35;
      const rot = c.rotation?.[1] || 0;
      const cosR = Math.abs(Math.cos(rot));
      const sinR = Math.abs(Math.sin(rot));
      const hx = (sx * cosR + sz * sinR) / 2;
      const hz = (sx * sinR + sz * cosR) / 2;
      minX = Math.min(minX, cx - hx);
      maxX = Math.max(maxX, cx + hx);
      minZ = Math.min(minZ, cz - hz);
      maxZ = Math.max(maxZ, cz + hz);
    });
    if (!Number.isFinite(minX)) return null;
    const width = Math.max(0.5, maxX - minX - 0.08);
    const depth = Math.max(0.5, maxZ - minZ - 0.08);
    return { cx: (minX + maxX) / 2, cz: (minZ + maxZ) / 2, width, depth };
  }, [wall.floorColor, wall.floorPreset, wall.children]);

  const groupFloorMaps = React.useMemo(() => {
    if (!groupFloorBounds || !wall.floorPreset || wall.floorColor) return null;
    const baseMaps = getProceduralFloorTextures(wall.floorPreset);
    if (!baseMaps?.map) return null;
    const rx = Math.max(1, groupFloorBounds.width / 3.4);
    const rz = Math.max(1, groupFloorBounds.depth / 3.4);
    const cloneCfg = (tex) => {
      if (!tex) return null;
      const c = tex.clone();
      c.wrapS = THREE.RepeatWrapping;
      c.wrapT = THREE.RepeatWrapping;
      c.repeat.set(rx, rz);
      c.needsUpdate = true;
      return c;
    };
    return {
      map: cloneCfg(baseMaps.map),
      bumpMap: cloneCfg(baseMaps.bumpMap),
      roughnessMap: cloneCfg(baseMaps.roughnessMap),
    };
  }, [wall.floorPreset, wall.floorColor, groupFloorBounds?.width, groupFloorBounds?.depth]);

  useEffect(() => {
    return () => {
      if (groupFloorMaps?.map) groupFloorMaps.map.dispose();
      if (groupFloorMaps?.bumpMap) groupFloorMaps.bumpMap.dispose();
      if (groupFloorMaps?.roughnessMap) groupFloorMaps.roughnessMap.dispose();
    };
  }, [groupFloorMaps]);

  const groupFloorLocalY = (0.068 - (wall.position?.[1] || 0)) / (wall.scale?.[1] || 1);
  const groupFloorMat = wall.floorPreset ? FLOOR_MATERIALS[wall.floorPreset] : null;

  return (
    <group
      ref={ref}
      position={wall.position}
      rotation={wall.rotation}
      scale={wall.scale}
      onClick={(e) => {
        e.stopPropagation();
        if (editMode) onClick && onClick();
      }}
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true); }}
      onPointerOut={() => setHovered(false)}
    >
      {/* Per-Group Custom Colored / Textured Floor Area */}
      {groupFloorBounds && !isCapturing && (
        <mesh
          position={[groupFloorBounds.cx, groupFloorLocalY, groupFloorBounds.cz]}
          receiveShadow
          onClick={(e) => {
            e.stopPropagation();
            if (editMode) onClick && onClick();
          }}
        >
          <boxGeometry args={[groupFloorBounds.width, 0.022 / (wall.scale?.[1] || 1), groupFloorBounds.depth]} />
          <meshStandardMaterial
            key={`${wall.floorPreset || 'custom'}-${wall.floorColor || ''}-${Boolean(groupFloorMaps)}`}
            map={groupFloorMaps?.map || null}
            bumpMap={groupFloorMaps?.bumpMap || null}
            bumpScale={groupFloorMaps ? 0.016 : 0}
            roughnessMap={groupFloorMaps?.roughnessMap || null}
            color={wall.floorColor || (groupFloorMaps ? '#ffffff' : (groupFloorMat?.color || '#cea87b'))}
            roughness={groupFloorMaps ? 1 : (groupFloorMat?.roughness ?? 0.52)}
            metalness={0.04}
            polygonOffset
            polygonOffsetFactor={-2}
            polygonOffsetUnits={-4}
          />
        </mesh>
      )}

      {wall.children.map((child, idx) => {
        const isChildSelected = selectedObj?.id === child.id || selectedForGroup.includes(child.id);
        // Skip hidden children and selected child (selected is rendered by ChildInGroupTransform)
        if (child.hidden || isChildSelected) return null;

        const childWithInheritedMaterial = {
          ...child,
          materialPreset: child.materialPreset || wall.materialPreset,
          customColor: child.customColor || wall.customColor,
          doorColor: child.doorColor || wall.doorColor,
          frameColor: child.frameColor || wall.frameColor,
        };

        if (child.type === 'furniture') {
          return <FurnitureBlock key={child.id || idx} wall={childWithInheritedMaterial} isSelected={groupHighlight} onClick={(e) => handleChildClick(e, child)} />;
        }
        if (isArchSpecialType(child.type)) {
          return <DoorWallBlock key={child.id || idx} wall={childWithInheritedMaterial} isSelected={groupHighlight} onClick={(e) => handleChildClick(e, child)} isCapturing={isCapturing} />;
        }
        return <WallBlock key={child.id || idx} wall={childWithInheritedMaterial} isSelected={groupHighlight} onClick={(e) => handleChildClick(e, child)} isCapturing={isCapturing} />;
      })}
    </group>
  );
});

/* ─────────────────────────────────────────────────────────────────────────
   Wall Resize Handles (one-sided length resize, with meter label)
   Drag the left/right handle: the opposite end stays anchored.
───────────────────────────────────────────────────────────────────────── */
function WallResizeHandles({ object, wall = null, allWalls = [], snapEnabled = true, orbitRef, onCommit, onAlignmentGuidesChange = null }) {
  const leftRef = useRef();
  const rightRef = useRef();
  const labelRef = useRef();
  const drag = useRef(null);
  const [active, setActive] = useState(null);
  const [hover, setHover] = useState(null);
  useCursor(!!hover || !!active, 'ew-resize');

  const axis = useRef(new THREE.Vector3());
  const tmp = useRef(new THREE.Vector3());

  useFrame(() => {
    if (!object) return;
    const isZMajor = object.scale.z > object.scale.x * 1.05;
    axis.current.set(isZMajor ? 0 : 1, 0, isZMajor ? 1 : 0).applyQuaternion(object.quaternion).normalize();
    const wallLen = isZMajor ? object.scale.z : object.scale.x;
    const half = wallLen / 2;
    if (leftRef.current) leftRef.current.position.copy(object.position).addScaledVector(axis.current, -half);
    if (rightRef.current) rightRef.current.position.copy(object.position).addScaledVector(axis.current, half);
    if (labelRef.current) {
      labelRef.current.position.copy(object.position);
      labelRef.current.position.y += object.scale.y / 2 + 0.6;
      const el = labelRef.current.userData.el;
      if (el) el.textContent = `${wallLen.toFixed(2)} m`;
    }
  });

  const onDown = (side) => (e) => {
    e.stopPropagation();
    e.target.setPointerCapture?.(e.pointerId);
    if (orbitRef?.current) orbitRef.current.enabled = false;
    window.dispatchEvent(new CustomEvent('floorplan-transform-start'));
    const isZMajor = object.scale.z > object.scale.x * 1.05;
    const u = new THREE.Vector3(isZMajor ? 0 : 1, 0, isZMajor ? 1 : 0).applyQuaternion(object.quaternion).normalize();
    const wallLen = isZMajor ? object.scale.z : object.scale.x;
    const anchor = object.position.clone().addScaledVector(u, -side * wallLen / 2);
    drag.current = { side, anchor, u, y: object.position.y, isZMajor };
    setActive(side);
  };

  const onMove = (e) => {
    const d = drag.current;
    if (!d) return;
    e.stopPropagation();
    const parent = object.parent;
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const worldY = parent ? tmp.current.set(0, d.y, 0).applyMatrix4(parent.matrixWorld).y : d.y;
    plane.constant = -worldY;
    const hit = new THREE.Vector3();
    if (!e.ray.intersectPlane(plane, hit)) return;
    if (parent) parent.worldToLocal(hit);
    let len = hit.sub(d.anchor).dot(d.u) * d.side;
    len = Math.max(0.1, snapEnabled ? Math.round(len * 20) / 20 : len);

    // Check alignment & endpoint snap for the moving wall endpoint
    const guides = [];
    const snapPoints = [];
    if (allWalls && allWalls.length > 0) {
      const others = flattenStructuralWalls(allWalls).filter((s) => !wall || s.id !== wall.id);
      const endX = d.anchor.x + d.u.x * (d.side * len);
      const endZ = d.anchor.z + d.u.z * (d.side * len);
      const isHoriz = Math.abs(d.u.x) >= Math.abs(d.u.z);
      const alignDist = snapEnabled ? 0.42 : 0.22;

      let bestAlign = null;
      for (const other of others) {
        if (isHoriz) {
          const halfT = other.thick / 2;
          const xCandidates = Math.abs(other.dirX) < 0.25
            ? [other.cx + halfT, other.cx - halfT, other.cx]
            : [other.ax, other.bx, other.cx];
          for (const ox of xCandidates) {
            const diff = Math.abs(endX - ox);
            if (diff <= alignDist && (!bestAlign || diff < bestAlign.diff)) {
              const targetLen = ((ox - d.anchor.x) / (d.u.x * d.side));
              if (targetLen >= 0.2) {
                bestAlign = {
                  diff,
                  targetLen,
                  guide: {
                    axis: 'x',
                    points: [[ox, 0.12, Math.min(endZ, other.az, other.bz) - 1.5], [ox, 0.12, Math.max(endZ, other.az, other.bz) + 1.5]],
                    color: '#0ea5e9',
                  },
                };
              }
            }
          }
        } else {
          const halfT = other.thick / 2;
          const zCandidates = Math.abs(other.dirZ) < 0.25
            ? [other.cz + halfT, other.cz - halfT, other.cz]
            : [other.az, other.bz, other.cz];
          for (const oz of zCandidates) {
            const diff = Math.abs(endZ - oz);
            if (diff <= alignDist && (!bestAlign || diff < bestAlign.diff)) {
              const targetLen = ((oz - d.anchor.z) / (d.u.z * d.side));
              if (targetLen >= 0.2) {
                bestAlign = {
                  diff,
                  targetLen,
                  guide: {
                    axis: 'z',
                    points: [[Math.min(endX, other.ax, other.bx) - 1.5, 0.12, oz], [Math.max(endX, other.ax, other.bx) + 1.5, 0.12, oz]],
                    color: '#ec4899',
                  },
                };
              }
            }
          }
        }
      }

      if (bestAlign) {
        len = bestAlign.targetLen;
        guides.push(bestAlign.guide);
      }

      // Check direct endpoint connection highlight (subtle ring, no text)
      const finalEndX = d.anchor.x + d.u.x * (d.side * len);
      const finalEndZ = d.anchor.z + d.u.z * (d.side * len);
      for (const other of others) {
        const proj = projectPointToSegment2D(finalEndX, finalEndZ, other);
        if (proj.dist <= 0.35) {
          snapPoints.push([proj.x, proj.z]);
          break;
        }
      }
    }

    if (onAlignmentGuidesChange) {
      onAlignmentGuidesChange(guides.length > 0 || snapPoints.length > 0 ? { guides, snapPoints } : null);
    }

    if (d.isZMajor) {
      object.scale.z = len;
    } else {
      object.scale.x = len;
    }
    object.position.copy(d.anchor).addScaledVector(d.u, d.side * len / 2);
    object.position.y = d.y;
    object.updateMatrixWorld(true);
  };

  const onUp = (e) => {
    if (!drag.current) return;
    e.stopPropagation();
    e.target.releasePointerCapture?.(e.pointerId);
    drag.current = null;
    setActive(null);
    if (orbitRef?.current) orbitRef.current.enabled = true;
    if (onAlignmentGuidesChange) onAlignmentGuidesChange(null);
    onCommit?.();
  };

  const handle = (side, ref) => (
    <mesh
      ref={ref}
      onPointerDown={onDown(side)}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onClick={(e) => e.stopPropagation()}
      onPointerOver={(e) => { e.stopPropagation(); setHover(side); }}
      onPointerOut={() => setHover(null)}
      renderOrder={999}
    >
      <sphereGeometry args={[active === side || hover === side ? 0.28 : 0.2, 24, 24]} />
      <meshBasicMaterial color={active === side ? '#f59e0b' : '#38bdf8'} depthTest={false} transparent opacity={0.95} />
    </mesh>
  );

  return (
    <>
      {handle(-1, leftRef)}
      {handle(1, rightRef)}
      <group ref={(g) => { labelRef.current = g; }}>
        <Html center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
          <div
            ref={(el) => { if (el && labelRef.current) labelRef.current.userData.el = el; }}
            style={{
              padding: '4px 10px', borderRadius: 999, fontSize: 12, fontWeight: 600,
              color: '#fff', background: 'rgba(15,23,42,0.85)', border: '1px solid rgba(56,189,248,0.6)',
              backdropFilter: 'blur(6px)', whiteSpace: 'nowrap', fontFamily: 'Inter, sans-serif',
            }}
          >
            {object ? `${Math.max(object.scale.x, object.scale.z).toFixed(2)} m` : ''}
          </div>
        </Html>
      </group>
    </>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
   Window Position Drag Handle
   Lets the user drag a window opening directly along its host wall.
───────────────────────────────────────────────────────────────────────── */
const WINDOW_DRAG_TYPES = new Set(['window_wall', 'french_window', 'bay_window']);

function getWindowLocalWidth(wall, count) {
  const safeCount = Math.max(1, Math.min(4, Math.round(count) || 1));
  const wallW = wall?.scale?.[0] || 1;
  const edgeMargin = 0.02;
  const maxPerWin = Math.max(0.08, (1 - 2 * edgeMargin) / safeCount);
  if (typeof wall?.windowWidth === 'number' && Number.isFinite(wall.windowWidth) && wall.windowWidth > 0) {
    return Math.max(0.08, Math.min(wall.windowWidth / wallW, maxPerWin));
  }
  if (safeCount === 1) {
    if (wall?.type === 'french_window') return Math.min(4.8 / wallW, 0.8);
    if (wall?.type === 'bay_window') return 0.62;
    return Math.min(4.2 / wallW, 0.72);
  }
  const baseWorldW = wall?.type === 'french_window' ? 3.4 : wall?.type === 'bay_window' ? wallW * 0.38 : 3.0;
  const targetWorldW = safeCount >= 3 ? Math.min(baseWorldW, 2.3) : baseWorldW;
  return Math.max(0.08, Math.min(targetWorldW / wallW, maxPerWin));
}

function buildEvenWindowOffsets(wall, count) {
  const safeCount = Math.max(1, Math.min(4, Math.round(count) || 1));
  if (safeCount === 1) return [0];
  const winLocalW = getWindowLocalWidth(wall, safeCount);
  const gap = Math.max(0, (1 - safeCount * winLocalW) / (safeCount + 1));
  return Array.from({ length: safeCount }, (_, i) => -0.5 + gap * (i + 1) + winLocalW * (i + 0.5));
}

function buildMergedWindowOffsets(wall, count) {
  const safeCount = Math.max(1, Math.min(4, Math.round(count) || 1));
  if (safeCount === 1) return [0];
  const winLocalW = getWindowLocalWidth(wall, safeCount);
  const totalSpan = safeCount * winLocalW;
  const start = -totalSpan / 2;
  return Array.from({ length: safeCount }, (_, i) => start + winLocalW * (i + 0.5));
}

function getWallWindowsLayout(wall) {
  const edgeMargin = 0.02;
  const minGap = 0; // Allow adjacent windows to touch & merge seamlessly with zero pillar

  const rawOffsets =
    Array.isArray(wall?.windowOffsets) && wall.windowOffsets.length > 0
      ? wall.windowOffsets.slice(0, 4).map((v) => (typeof v === 'number' && Number.isFinite(v) ? v : 0))
      : [typeof wall?.windowOffset === 'number' && Number.isFinite(wall.windowOffset) ? wall.windowOffset : 0];

  const count = rawOffsets.length;
  const winLocalW = getWindowLocalWidth(wall, count);

  const minBound = -0.5 + edgeMargin + winLocalW / 2;
  const maxBound = 0.5 - edgeMargin - winLocalW / 2;

  const positions = rawOffsets.map((o) => Math.max(minBound, Math.min(maxBound, o)));
  for (let i = 1; i < count; i++) {
    positions[i] = Math.max(positions[i], positions[i - 1] + winLocalW + minGap);
  }
  for (let i = count - 2; i >= 0; i--) {
    positions[i] = Math.min(positions[i], positions[i + 1] - winLocalW - minGap);
  }
  for (let i = 0; i < count; i++) {
    positions[i] = Math.max(minBound, Math.min(maxBound, positions[i]));
  }

  const windows = positions.map((centerX, idx) => {
    const leftEdge = centerX - winLocalW / 2;
    const rightEdge = centerX + winLocalW / 2;
    const minOffset = idx === 0 ? minBound : positions[idx - 1] + winLocalW + minGap;
    const maxOffset = idx === count - 1 ? maxBound : positions[idx + 1] - winLocalW - minGap;
    return {
      index: idx,
      centerX,
      winW: winLocalW,
      leftEdge,
      rightEdge,
      minOffset: Math.min(centerX, minOffset),
      maxOffset: Math.max(centerX, maxOffset),
      leftW: Math.max(0, 0.5 + leftEdge),
      rightW: Math.max(0, 0.5 - rightEdge),
    };
  });

  const solidSegments = [];
  let cursor = -0.5;
  for (const win of windows) {
    const segW = win.leftEdge - cursor;
    if (segW > 0.012) {
      solidSegments.push({ start: cursor, end: win.leftEdge, width: segW, center: (cursor + win.leftEdge) / 2 });
    }
    cursor = Math.max(cursor, win.rightEdge);
  }
  const tailW = 0.5 - cursor;
  if (tailW > 0.012) {
    solidSegments.push({ start: cursor, end: 0.5, width: tailW, center: (cursor + 0.5) / 2 });
  }

  // Merge adjacent touching windows into a single unified architectural frame span
  const mergedWindows = [];
  for (const win of windows) {
    const prev = mergedWindows[mergedWindows.length - 1];
    if (prev && win.leftEdge - prev.rightEdge <= 0.012) {
      prev.rightEdge = Math.max(prev.rightEdge, win.rightEdge);
      prev.winW = prev.rightEdge - prev.leftEdge;
      prev.centerX = (prev.leftEdge + prev.rightEdge) / 2;
      prev.mergedCount += 1;
    } else {
      mergedWindows.push({
        index: win.index,
        centerX: win.centerX,
        winW: win.winW,
        leftEdge: win.leftEdge,
        rightEdge: win.rightEdge,
        mergedCount: 1,
      });
    }
  }

  return { count, winLocalW, windows, mergedWindows, solidSegments };
}

function getWindowLayout(wall) {
  const { winLocalW, windows } = getWallWindowsLayout(wall);
  const first = windows[0] || { centerX: 0, maxOffset: 0, leftW: 0, rightW: 0 };
  return {
    winLocalW,
    maxOffset: Math.max(0, first.maxOffset),
    centerX: first.centerX,
    leftW: first.leftW,
    rightW: first.rightW,
  };
}

function WindowPositionHandle({ object, wall, windowIndex = 0, totalWindows = 1, orbitRef, onPreview, onCommit }) {
  const { camera, gl } = useThree();
  const handleRef = useRef();
  const cleanupRef = useRef(null);
  const [active, setActive] = useState(false);
  const [hover, setHover] = useState(false);
  useCursor(hover || active, active ? 'grabbing' : 'grab');

  const axis = useRef(new THREE.Vector3());

  const fullLayout = getWallWindowsLayout(wall);
  const winInfo = fullLayout.windows[windowIndex];
  const wallW = object?.scale?.x || wall?.scale?.[0] || 1;
  const leftMeters = Math.max(0, (winInfo?.leftW || 0) * wallW);
  const rightMeters = Math.max(0, (winInfo?.rightW || 0) * wallW);

  useEffect(() => {
    return () => {
      cleanupRef.current?.();
    };
  }, []);

  useFrame(() => {
    if (!object || !handleRef.current) return;
    const currentWin = getWallWindowsLayout(wall).windows[windowIndex];
    if (!currentWin) return;
    axis.current.set(1, 0, 0).applyQuaternion(object.quaternion).normalize();
    handleRef.current.position
      .copy(object.position)
      .addScaledVector(axis.current, currentWin.centerX * object.scale.x);
    handleRef.current.position.y = object.position.y + object.scale.y / 2 + 0.32;
    handleRef.current.quaternion.copy(object.quaternion);
  });

  const startDrag = (clientX, clientY) => {
    if (!object) return;
    const currentLayout = getWallWindowsLayout(wall);
    const currentWin = currentLayout.windows[windowIndex];
    if (!currentWin) return;
    cleanupRef.current?.();
    if (orbitRef?.current) orbitRef.current.enabled = false;

    const wallWorldPos = new THREE.Vector3();
    const wallWorldQuat = new THREE.Quaternion();
    object.getWorldPosition(wallWorldPos);
    object.getWorldQuaternion(wallWorldQuat);
    const uWorld = new THREE.Vector3(1, 0, 0).applyQuaternion(wallWorldQuat).normalize();

    const rect = gl.domElement.getBoundingClientRect();
    const p0 = wallWorldPos.clone().project(camera);
    const p1 = wallWorldPos.clone().add(uWorld).project(camera);
    const sx = (p1.x - p0.x) * (rect.width / 2);
    const sy = -(p1.y - p0.y) * (rect.height / 2);
    const lenSq = sx * sx + sy * sy;

    const wallScaleX = object.scale.x || wall?.scale?.[0] || 1;
    const startOffsets = currentLayout.windows.map((w) => w.centerX);
    const startOffset = currentWin.centerX;
    let lastOffsets = [...startOffsets];

    setActive(true);

    const onWindowMove = (ev) => {
      if (lenSq < 1) return;
      const dx = ev.clientX - clientX;
      const dy = ev.clientY - clientY;
      const deltaMeters = (dx * sx + dy * sy) / lenSq;
      const startWorldOffset = startOffset * wallScaleX;
      const snappedWorldOffset = Math.round((startWorldOffset + deltaMeters) * 20) / 20; // snap 5 cm
      let nextOffset = Math.max(currentWin.minOffset, Math.min(currentWin.maxOffset, snappedWorldOffset / wallScaleX));
      // Magnetic snap to adjacent window so they merge seamlessly (gap = 0)
      const mergeSnapThreshold = Math.min(0.025, 0.15 / wallScaleX);
      if (windowIndex > 0 && nextOffset - currentWin.minOffset < mergeSnapThreshold) {
        nextOffset = currentWin.minOffset;
      } else if (windowIndex < totalWindows - 1 && currentWin.maxOffset - nextOffset < mergeSnapThreshold) {
        nextOffset = currentWin.maxOffset;
      }
      lastOffsets = startOffsets.map((o, idx) => (idx === windowIndex ? nextOffset : o));
      onPreview?.(lastOffsets);
    };

    const stopListeners = () => {
      window.removeEventListener('pointermove', onWindowMove);
      window.removeEventListener('pointerup', onWindowUp);
      window.removeEventListener('pointercancel', onWindowCancel);
      cleanupRef.current = null;
      setActive(false);
      if (orbitRef?.current) orbitRef.current.enabled = true;
    };

    const onWindowUp = () => {
      stopListeners();
      onCommit?.(lastOffsets);
    };

    const onWindowCancel = () => {
      stopListeners();
      onPreview?.(null);
    };

    cleanupRef.current = () => {
      window.removeEventListener('pointermove', onWindowMove);
      window.removeEventListener('pointerup', onWindowUp);
      window.removeEventListener('pointercancel', onWindowCancel);
      if (orbitRef?.current) orbitRef.current.enabled = true;
    };

    window.addEventListener('pointermove', onWindowMove);
    window.addEventListener('pointerup', onWindowUp);
    window.addEventListener('pointercancel', onWindowCancel);
  };

  if (!winInfo || (winInfo.maxOffset - winInfo.minOffset) < 0.01) return null;

  return (
    <group ref={handleRef}>
      <mesh
        onPointerDown={(e) => {
          e.stopPropagation();
          startDrag(e.clientX, e.clientY);
        }}
        onDoubleClick={(e) => {
          e.stopPropagation();
          onCommit?.(buildEvenWindowOffsets(wall, totalWindows));
        }}
        onPointerOver={(e) => { e.stopPropagation(); setHover(true); }}
        onPointerOut={() => setHover(false)}
        renderOrder={1000}
      >
        <boxGeometry args={[active || hover ? 0.56 : 0.44, active || hover ? 0.26 : 0.2, active || hover ? 0.26 : 0.2]} />
        <meshBasicMaterial
          color={active ? '#f59e0b' : (hover ? '#7dd3fc' : '#0ea5e9')}
          depthTest={false}
          transparent
          opacity={0.95}
        />
      </mesh>
      <Html center position={[0, 0.34, 0]} zIndexRange={[25, 0]}>
        <div
          onPointerDown={(e) => {
            e.stopPropagation();
            e.preventDefault();
            startDrag(e.clientX, e.clientY);
          }}
          onDoubleClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
            onCommit?.(buildEvenWindowOffsets(wall, totalWindows));
          }}
          onPointerEnter={() => setHover(true)}
          onPointerLeave={() => setHover(false)}
          style={{
            padding: '5px 11px',
            borderRadius: 999,
            fontSize: 11,
            fontWeight: 600,
            color: '#f8fafc',
            background: active ? 'rgba(245,158,11,0.95)' : (hover ? 'rgba(14,165,233,0.95)' : 'rgba(15,23,42,0.9)'),
            border: active ? '1px solid rgba(253,224,71,0.9)' : '1px solid rgba(56,189,248,0.75)',
            backdropFilter: 'blur(6px)',
            whiteSpace: 'nowrap',
            fontFamily: 'Inter, sans-serif',
            boxShadow: '0 4px 14px rgba(0,0,0,0.38)',
            cursor: active ? 'grabbing' : 'grab',
            userSelect: 'none',
            touchAction: 'none',
          }}
          title="Drag kiri/kanan untuk geser jendela (double-click untuk ratakan)"
        >
          {active
            ? `Kiri ${leftMeters.toFixed(2)}m • Kanan ${rightMeters.toFixed(2)}m`
            : (totalWindows > 1 ? `↔ Jendela ${windowIndex + 1}` : '↔ Geser Jendela')}
        </div>
      </Html>
    </group>
  );
}

function WindowPositionHandles({ object, wall, orbitRef, onPreview, onCommit }) {
  const { count } = getWallWindowsLayout(wall);
  return (
    <>
      {Array.from({ length: count }, (_, idx) => (
        <WindowPositionHandle
          key={`win-handle-${idx}`}
          object={object}
          wall={wall}
          windowIndex={idx}
          totalWindows={count}
          orbitRef={orbitRef}
          onPreview={onPreview}
          onCommit={onCommit}
        />
      ))}
    </>
  );
}

/* drei's TransformControls does not support `onDraggingChanged`; map it to mouseDown/mouseUp. */
function DragTransformControls({ onDraggingChanged, ...props }) {
  return (
    <TransformControls
      {...props}
      onMouseDown={() => {
        window.dispatchEvent(new CustomEvent('floorplan-transform-start'));
        onDraggingChanged?.({ value: true });
      }}
      onMouseUp={() => onDraggingChanged?.({ value: false })}
    />
  );
}

/* ─────────────────────────────────────────────────────────────────────────
   Child In Group Transform
   Renders a group child at scene-root level so TransformControls
   gets the correct world-space position (no nested coordinate offset).
───────────────────────────────────────────────────────────────────────── */
function ChildInGroupTransform({ child, parentGroup, transformMode, setWalls, orbitRef, selectedForGroup = [], selectedObj }) {
  const wallRef = useRef();

  useEffect(() => {
    if (!window.iotWallRefs) window.iotWallRefs = {};
    window.iotWallRefs[child.id] = wallRef.current;
    return () => { if (window.iotWallRefs) delete window.iotWallRefs[child.id]; };
  }, [child.id]);

  const dragStartData = useRef(null);
  const isDragging = useRef(false);

  useFrame(() => {
    if (!isDragging.current || !dragStartData.current || !wallRef.current) return;

    const { GizmoInitialPos, GizmoInitialRot, GizmoInitialScale, initialPositions } = dragStartData.current;
    const t = wallRef.current;

    const dx = t.position.x - GizmoInitialPos.x;
    const dy = t.position.y - GizmoInitialPos.y;
    const dz = t.position.z - GizmoInitialPos.z;

    const drx = t.rotation.x - GizmoInitialRot.x;
    const dry = t.rotation.y - GizmoInitialRot.y;
    const drz = t.rotation.z - GizmoInitialRot.z;

    const dsx = t.scale.x - GizmoInitialScale.x;
    const dsy = t.scale.y - GizmoInitialScale.y;
    const dsz = t.scale.z - GizmoInitialScale.z;

    if (window.iotWallRefs) {
      selectedForGroup.forEach(id => {
        if (id === child.id) return;
        const mesh = window.iotWallRefs[id];
        const init = initialPositions[id];
        if (mesh && init) {
          mesh.position.set(init.position.x + dx, init.position.y + dy, init.position.z + dz);
          mesh.rotation.set(init.rotation.x + drx, init.rotation.y + dry, init.rotation.z + drz);
          mesh.scale.set(init.scale.x + dsx, init.scale.y + dsy, init.scale.z + dsz);
          mesh.updateMatrixWorld(true);
        }
      });
    }
  });

  // World position (within RoomLayout group) = parentGroup.pos + child.local pos
  const gx = parentGroup.position?.[0] || 0;
  const gy = parentGroup.position?.[1] || 0;
  const gz = parentGroup.position?.[2] || 0;
  const worldPos = [
    gx + (child.position?.[0] || 0),
    gy + (child.position?.[1] || 0),
    gz + (child.position?.[2] || 0),
  ];

  const handleMouseUp = () => {
    if (!wallRef.current) return;
    const t = wallRef.current;

    // New local pos
    const newLocalX = t.position.x - gx;
    const newLocalY = t.position.y - gy;
    const newLocalZ = t.position.z - gz;

    const dx = newLocalX - (child.position?.[0] || 0);
    const dy = newLocalY - (child.position?.[1] || 0);
    const dz = newLocalZ - (child.position?.[2] || 0);

    const drx = t.rotation.x - (child.rotation?.[0] || 0);
    const dry = t.rotation.y - (child.rotation?.[1] || 0);
    const drz = t.rotation.z - (child.rotation?.[2] || 0);

    const dsx = t.scale.x - (child.scale?.[0] || 1);
    const dsy = t.scale.y - (child.scale?.[1] || 1);
    const dsz = t.scale.z - (child.scale?.[2] || 1);

    const isGroupDrag = selectedForGroup.includes(child.id);

    setWalls(prev => prev.map(w => {
      // Top-level grouped match
      if (isGroupDrag && selectedForGroup.includes(w.id)) {
        return {
          ...w,
          position: [w.position[0] + dx, w.position[1] + dy, w.position[2] + dz],
          rotation: [w.rotation[0] + drx, w.rotation[1] + dry, w.rotation[2] + drz],
          scale: [w.scale[0] + dsx, w.scale[1] + dsy, w.scale[2] + dsz],
        };
      }

      if (w.type === 'custom_group' && w.children) {
        let changed = false;
        const newChildren = w.children.map(c => {
          if (c.id === child.id) {
            changed = true;
            return {
              ...c,
              position: [newLocalX, newLocalY, newLocalZ],
              rotation: [t.rotation.x, t.rotation.y, t.rotation.z],
              scale: [t.scale.x, t.scale.y, t.scale.z],
            };
          }
          if (isGroupDrag && selectedForGroup.includes(c.id)) {
            changed = true;
            return {
              ...c,
              position: [(c.position?.[0] || 0) + dx, (c.position?.[1] || 0) + dy, (c.position?.[2] || 0) + dz],
              rotation: [(c.rotation?.[0] || 0) + drx, (c.rotation?.[1] || 0) + dry, (c.rotation?.[2] || 0) + drz],
              scale: [(c.scale?.[0] || 1) + dsx, (c.scale?.[1] || 1) + dsy, (c.scale?.[2] || 1) + dsz],
            };
          }
          return c;
        });
        if (changed) return { ...w, children: newChildren };
      }
      return w;
    }));
  };

  // Sync when parent group or child data changes
  useEffect(() => {
    if (wallRef.current) {
      wallRef.current.position.set(...worldPos);
      if (child.rotation) wallRef.current.rotation.set(...child.rotation);
      if (child.scale) wallRef.current.scale.set(...child.scale);
      wallRef.current.updateMatrixWorld(true);
    }
  }, [child.position, child.rotation, child.scale, parentGroup.position]);

  const [liveWindowOffsets, setLiveWindowOffsets] = useState(null);
  const wallData = {
    ...child,
    position: worldPos,
    ...(liveWindowOffsets !== null ? { windowOffsets: liveWindowOffsets, windowOffset: liveWindowOffsets[0] || 0 } : {}),
  };

  const commitWindowOffsets = (nextOffsets) => {
    setLiveWindowOffsets(null);
    setWalls((prev) =>
      prev.map((w) => {
        if (w.id === parentGroup.id && w.children) {
          return {
            ...w,
            children: w.children.map((c) =>
              c.id === child.id
                ? { ...c, windowOffsets: nextOffsets, windowOffset: nextOffsets?.[0] || 0 }
                : c
            ),
          };
        }
        return w;
      })
    );
  };

  const isSelectedGroup = selectedForGroup.includes(child.id);

  // Limit gizmo rendering to strictly 1 object, and ONLY if <= 1 item selected in group
  let primaryId = selectedObj?.id;
  if (!primaryId && selectedForGroup.length === 1) primaryId = selectedForGroup[0];
  const showGizmo = (isSelectedGroup || selectedObj?.id === child.id) && selectedForGroup.length <= 1 && primaryId === child.id;

  return (
    <>
      {child.type === 'furniture' ? (
        <FurnitureBlock ref={wallRef} wall={wallData} isSelected={true} onClick={() => { }} />
      ) : isArchSpecialType(child.type) ? (
        <DoorWallBlock ref={wallRef} wall={wallData} isSelected={true} onClick={() => { }} />
      ) : (
        <WallBlock ref={wallRef} wall={wallData} isSelected={true} onClick={() => { }} />
      )}
      {!child.locked && showGizmo && wallRef.current && WINDOW_DRAG_TYPES.has(child.type) && (
        <WindowPositionHandles
          object={wallRef.current}
          wall={wallData}
          orbitRef={orbitRef}
          onPreview={setLiveWindowOffsets}
          onCommit={commitWindowOffsets}
        />
      )}
      {showGizmo && transformMode !== 'select' && transformMode !== 'camera' && wallRef.current && (
        <DragTransformControls
          object={wallRef.current}
          mode={transformMode}
          showY={transformMode === 'rotate'}
          showX={transformMode !== 'rotate'}
          showZ={transformMode !== 'rotate'}
          onDraggingChanged={(e) => {
            if (orbitRef.current) orbitRef.current.enabled = !e.value;
            isDragging.current = e.value;
            if (e.value) {
              const initialPositions = {};
              if (window.iotWallRefs) {
                selectedForGroup.forEach(id => {
                  const mesh = window.iotWallRefs[id];
                  if (mesh) {
                    initialPositions[id] = {
                      position: mesh.position.clone(),
                      rotation: mesh.rotation.clone(),
                      scale: mesh.scale.clone()
                    };
                  }
                });
              }
              dragStartData.current = {
                GizmoInitialPos: wallRef.current.position.clone(),
                GizmoInitialRot: wallRef.current.rotation.clone(),
                GizmoInitialScale: wallRef.current.scale.clone(),
                initialPositions
              };
            } else {
              dragStartData.current = null;
              lastGuideSigRef.current = '';
              if (onAlignmentGuidesChange) onAlignmentGuidesChange(null);
              handleMouseUp();
            }
          }}
        />
      )}
    </>
  );
}

const ARCH_SPECIAL_TYPES = new Set([
  'door_wall',
  'door_wall_left',
  'door_wall_right',
  'door_wall_double',
  'sliding_door',
  'window_wall',
  'french_window',
  'bay_window',
  'corner_window',
  'square_opening',
  'arch_opening',
  'cylinder_column',
  'wall_l_shape',
  'wall_u_shape',
  'stair_block',
]);

const isArchSpecialType = (type) => Boolean(type && (type.startsWith('door_wall') || ARCH_SPECIAL_TYPES.has(type)));

function buildDoorArcPoints(hingeX, hingeZ, rx, rz, startAngle, endAngle, y = 0.48, segments = 24) {
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const t = startAngle + (endAngle - startAngle) * (i / segments);
    pts.push([hingeX + rx * Math.cos(t), y, hingeZ + rz * Math.sin(t)]);
  }
  return pts;
}

function BlueprintWindowSymbol({ centerX, winW }) {
  return (
    <group position={[centerX, 0.46, 0]}>
      {/* White glass cavity */}
      <mesh>
        <boxGeometry args={[winW, 0.06, 0.96]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      {/* Crisp dark charcoal architectural window frame edges */}
      <mesh position={[0, 0.036, 0.46]}>
        <boxGeometry args={[winW, 0.02, 0.14]} />
        <meshBasicMaterial color="#1e293b" />
      </mesh>
      <mesh position={[0, 0.036, -0.46]}>
        <boxGeometry args={[winW, 0.02, 0.14]} />
        <meshBasicMaterial color="#1e293b" />
      </mesh>
      {/* Center glass sash line */}
      <mesh position={[0, 0.036, 0]}>
        <boxGeometry args={[winW, 0.02, 0.1]} />
        <meshBasicMaterial color="#64748b" />
      </mesh>
    </group>
  );
}

export const DOOR_STYLES = [
  { id: 'wood', label: 'Kayu Solid', desc: 'Daun pintu kayu oak solid penuh' },
  { id: 'wood_glass', label: 'Kayu + Kaca', desc: 'Pintu kayu dengan kaca tembus pandang di tengah' },
  { id: 'wood_grid', label: 'Kayu + Grid', desc: 'Pintu kayu dengan kaca tengah bermotif sekat kotak' },
  { id: 'glass', label: 'Kaca Penuh', desc: 'Pintu kaca transparan penuh berbingkai hitam tipis' },
  { id: 'white', label: 'Putih Minimalis', desc: 'Pintu interior putih bersih minimalis' },
];

const DOOR_COLOR_PRESETS = [
  { id: 'oak', label: 'Oak Natural', color: '#c49a6c' },
  { id: 'teak', label: 'Jati Hangat', color: '#8f5b34' },
  { id: 'walnut', label: 'Dark Walnut', color: '#543827' },
  { id: 'espresso', label: 'Espresso', color: '#2f211a' },
  { id: 'white', label: 'Putih Matte', color: '#f8fafc' },
  { id: 'cream', label: 'Krem Hangat', color: '#e8dfd1' },
  { id: 'sage', label: 'Hijau Sage', color: '#5f7367' },
  { id: 'charcoal', label: 'Charcoal', color: '#262b33' },
];

const FRAME_COLOR_PRESETS = [
  { id: 'black', label: 'Hitam Matte', color: '#242830' },
  { id: 'white', label: 'Putih Bersih', color: '#f8fafc' },
  { id: 'silver', label: 'Aluminium Silver', color: '#94a3b8' },
  { id: 'bronze', label: 'Bronze Gelap', color: '#4a3b32' },
  { id: 'oak', label: 'Kayu Oak', color: '#a87d51' },
  { id: 'champagne', label: 'Champagne Gold', color: '#b89f78' },
  { id: 'graphite', label: 'Abu Grafit', color: '#475569' },
];

function shadeHexColor(hex, towardHex, amount) {
  try {
    const c = new THREE.Color(hex);
    c.lerp(new THREE.Color(towardHex), amount);
    return `#${c.getHexString()}`;
  } catch {
    return hex;
  }
}

function InspectorColorPicker({ label, value, fallbackValue = '#242830', presets = [], onChange, onReset, isCustom = false, title = 'Pilih warna bebas' }) {
  const effectiveHex = value || fallbackValue;
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-[0.07em]">
          {label}
        </span>
        <div className="flex items-center gap-1.5">
          {isCustom && onReset && (
            <button
              type="button"
              onClick={onReset}
              className="px-1.5 py-0.5 rounded-md bg-slate-800/80 hover:bg-slate-700 text-[10px] font-medium text-slate-300 hover:text-white border border-slate-700/70 transition-colors cursor-pointer"
              title="Kembalikan warna default"
            >
              Reset
            </button>
          )}
          <label
            className="inline-flex items-center gap-1.5 px-1.5 py-0.5 rounded-md bg-slate-950/60 hover:bg-slate-800 border border-slate-700/70 cursor-pointer transition-colors"
            title={title}
          >
            <span
              className="w-3 h-3 rounded-full border border-white/25 shrink-0"
              style={{ backgroundColor: effectiveHex }}
            />
            <span className="text-[10px] font-mono uppercase text-slate-300 tracking-tight">
              {String(effectiveHex).slice(0, 7)}
            </span>
            <input
              type="color"
              value={effectiveHex}
              onChange={(e) => onChange(e.target.value)}
              className="sr-only"
            />
          </label>
        </div>
      </div>
      <div className="flex items-center gap-1.5 flex-wrap">
        {presets.map((preset) => {
          const swatchCol = preset.color || preset.swatch;
          const isAct = value
            ? value.toLowerCase() === swatchCol.toLowerCase()
            : (!isCustom && effectiveHex.toLowerCase() === swatchCol.toLowerCase());
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onChange(swatchCol, preset)}
              className={`relative w-6 h-6 rounded-full transition-all duration-150 cursor-pointer flex items-center justify-center ${isAct
                ? 'ring-2 ring-blue-400 ring-offset-2 ring-offset-slate-900 scale-105'
                : 'ring-1 ring-inset ring-white/20 hover:scale-110'
                }`}
              style={{ backgroundColor: swatchCol }}
              title={preset.label}
            >
              {isAct && (
                <span className="w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_4px_rgba(0,0,0,0.85)]" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function DoorLeaf3D({ position = [0, 0, 0], leafW, leafH, wallW = 1, doorStyle = 'wood', doorColor = null, frameColor = null, handleSide = 1, finalOpacity = 1 }) {
  const handleX = handleSide * (leafW * 0.37);
  const handleBarW = Math.max(0.007, 0.095 / wallW);
  const woodTex = React.useMemo(
    () => (doorStyle !== 'glass' && doorStyle !== 'white' ? getProceduralWoodGrainTextures() : null),
    [doorStyle]
  );

  // 1. Full Transparent Glass Door (Slim Frame + Clear Glass + Vertical Stainless Pull Handle)
  if (doorStyle === 'glass') {
    const stileW = Math.max(0.006, Math.min(leafW * 0.1, 0.055 / wallW));
    const railH = Math.max(0.025, leafH * 0.045);
    const innerW = Math.max(0.01, leafW - stileW * 2);
    const innerH = Math.max(0.05, leafH - railH * 2);
    const pullW = Math.max(0.005, 0.032 / wallW);
    const glassFrameCol = doorColor || frameColor || '#242830';
    return (
      <group position={position}>
        {/* Top & bottom slim rails */}
        <mesh position={[0, leafH / 2 - railH / 2, 0]} castShadow>
          <boxGeometry args={[leafW, railH, 0.22]} />
          <meshStandardMaterial color={glassFrameCol} roughness={0.38} metalness={0.48} />
        </mesh>
        <mesh position={[0, -leafH / 2 + railH / 2, 0]} castShadow>
          <boxGeometry args={[leafW, railH, 0.22]} />
          <meshStandardMaterial color={glassFrameCol} roughness={0.38} metalness={0.48} />
        </mesh>
        {/* Left & right slim stiles */}
        <mesh position={[-leafW / 2 + stileW / 2, 0, 0]} castShadow>
          <boxGeometry args={[stileW, leafH, 0.22]} />
          <meshStandardMaterial color={glassFrameCol} roughness={0.38} metalness={0.48} />
        </mesh>
        <mesh position={[leafW / 2 - stileW / 2, 0, 0]} castShadow>
          <boxGeometry args={[stileW, leafH, 0.22]} />
          <meshStandardMaterial color={glassFrameCol} roughness={0.38} metalness={0.48} />
        </mesh>
        {/* See-through tempered glass leaf */}
        <mesh>
          <boxGeometry args={[innerW, innerH, 0.09]} />
          <meshStandardMaterial
            color="#dbeafe"
            transparent
            opacity={0.25 * finalOpacity}
            roughness={0.05}
            metalness={0.28}
            depthWrite={false}
          />
        </mesh>
        {/* Vertical brushed stainless pull bar handle (both sides) */}
        <mesh position={[handleSide * (leafW * 0.34), -0.02, 0]}>
          <boxGeometry args={[pullW, leafH * 0.26, 0.36]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.22} metalness={0.85} />
        </mesh>
      </group>
    );
  }

  // 2. Wooden Door with Center Vision Glass ('wood_glass' or 'wood_grid')
  if (doorStyle === 'wood_glass' || doorStyle === 'wood_grid') {
    const stileW = Math.max(0.012, leafW * 0.21);
    const topRailH = leafH * 0.14;
    const botRailH = leafH * 0.25;
    const innerW = Math.max(0.02, leafW - stileW * 2);
    const glassH = Math.max(0.08, leafH - topRailH - botRailH);
    const glassCenterY = (botRailH - topRailH) / 2;
    const beadT = Math.max(0.004, 0.022 / wallW);
    const hasCustomDoorCol = Boolean(doorColor);
    const woodMainCol = hasCustomDoorCol ? doorColor : (woodTex ? '#ebd9c3' : '#9e7650');
    const woodPanelCol = hasCustomDoorCol ? shadeHexColor(doorColor, '#ffffff', 0.1) : (woodTex ? '#f5e7d5' : '#ab835c');
    const beadCol = frameColor || (hasCustomDoorCol ? shadeHexColor(doorColor, '#000000', 0.28) : '#5c3e24');
    const woodMap = woodTex ? (hasCustomDoorCol ? woodTex.tintMap : woodTex.map) : null;
    const woodRoughMap = woodTex?.roughnessMap || null;

    return (
      <group position={position}>
        {/* Left & right solid wood stiles */}
        <mesh position={[-leafW / 2 + stileW / 2, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[stileW, leafH, 0.2]} />
          <meshStandardMaterial
            color={woodMainCol}
            map={woodMap}
            bumpMap={woodTex?.bumpMap || null}
            bumpScale={woodTex ? 0.014 : 0}
            roughnessMap={woodRoughMap}
            roughness={woodRoughMap ? 1 : 0.52}
            metalness={0.04}
          />
        </mesh>
        <mesh position={[leafW / 2 - stileW / 2, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[stileW, leafH, 0.2]} />
          <meshStandardMaterial
            color={woodMainCol}
            map={woodMap}
            bumpMap={woodTex?.bumpMap || null}
            bumpScale={woodTex ? 0.014 : 0}
            roughnessMap={woodRoughMap}
            roughness={woodRoughMap ? 1 : 0.52}
            metalness={0.04}
          />
        </mesh>
        {/* Top header rail & bottom kick rail */}
        <mesh position={[0, leafH / 2 - topRailH / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[innerW + 0.002, topRailH, 0.2]} />
          <meshStandardMaterial
            color={woodMainCol}
            map={woodMap}
            bumpMap={woodTex?.bumpMap || null}
            bumpScale={woodTex ? 0.014 : 0}
            roughnessMap={woodRoughMap}
            roughness={woodRoughMap ? 1 : 0.52}
            metalness={0.04}
          />
        </mesh>
        <mesh position={[0, -leafH / 2 + botRailH / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[innerW + 0.002, botRailH, 0.2]} />
          <meshStandardMaterial
            color={woodMainCol}
            map={woodMap}
            bumpMap={woodTex?.bumpMap || null}
            bumpScale={woodTex ? 0.014 : 0}
            roughnessMap={woodRoughMap}
            roughness={woodRoughMap ? 1 : 0.52}
            metalness={0.04}
          />
        </mesh>
        {/* Subtle recessed wood kick-panel detail on bottom rail */}
        <mesh position={[0, -leafH / 2 + botRailH / 2, 0]}>
          <boxGeometry args={[innerW * 0.84, botRailH * 0.64, 0.22]} />
          <meshStandardMaterial
            color={woodPanelCol}
            map={woodMap}
            bumpMap={woodTex?.bumpMap || null}
            bumpScale={woodTex ? 0.011 : 0}
            roughnessMap={woodRoughMap}
            roughness={woodRoughMap ? 1 : 0.5}
            metalness={0.04}
          />
        </mesh>
        {/* Inner glazing bead framing the center glass */}
        <mesh position={[0, glassCenterY + glassH / 2 - 0.008, 0]}>
          <boxGeometry args={[innerW, 0.016, 0.23]} />
          <meshStandardMaterial color={beadCol} roughness={0.48} />
        </mesh>
        <mesh position={[0, glassCenterY - glassH / 2 + 0.008, 0]}>
          <boxGeometry args={[innerW, 0.016, 0.23]} />
          <meshStandardMaterial color={beadCol} roughness={0.48} />
        </mesh>
        {/* Optional French Cross-Grid Mullions */}
        {doorStyle === 'wood_grid' && (
          <>
            <mesh position={[0, glassCenterY, 0]}>
              <boxGeometry args={[beadT, glassH, 0.16]} />
              <meshStandardMaterial color={beadCol} roughness={0.48} />
            </mesh>
            {[-glassH / 6, glassH / 6].map((gy, gi) => (
              <mesh key={gi} position={[0, glassCenterY + gy, 0]}>
                <boxGeometry args={[innerW, 0.014, 0.16]} />
                <meshStandardMaterial color={beadCol} roughness={0.48} />
              </mesh>
            ))}
          </>
        )}
        {/* True See-Through Center Vision Glass Pane (look into / out of room) */}
        <mesh position={[0, glassCenterY, 0]}>
          <boxGeometry args={[innerW, glassH, 0.08]} />
          <meshStandardMaterial
            color="#dbeafe"
            transparent
            opacity={0.24 * finalOpacity}
            roughness={0.06}
            metalness={0.28}
            depthWrite={false}
          />
        </mesh>
        {/* Brushed Steel Lever Handle mounted on solid wood lock stile */}
        <mesh position={[handleSide * (leafW / 2 - stileW * 0.52), -0.05, 0]}>
          <boxGeometry args={[handleBarW, 0.022, 0.38]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.25} metalness={0.78} />
        </mesh>
      </group>
    );
  }

  // 3. Flush Minimalist White Door ('white') or Solid Natural Oak Wood Door ('wood')
  const isWhite = doorStyle === 'white';
  const hasCustomDoorCol = Boolean(doorColor);
  const mainCol = isWhite
    ? (doorColor || '#f8fafc')
    : (hasCustomDoorCol ? doorColor : (woodTex ? '#ebd9c3' : '#9e7650'));
  const panelCol = isWhite
    ? (doorColor ? shadeHexColor(doorColor, '#000000', 0.06) : '#edf1f6')
    : (hasCustomDoorCol ? shadeHexColor(doorColor, '#ffffff', 0.1) : (woodTex ? '#f5e7d5' : '#a9815a'));
  const woodMap = !isWhite && woodTex ? (hasCustomDoorCol ? woodTex.tintMap : woodTex.map) : null;
  const woodRoughMap = !isWhite ? (woodTex?.roughnessMap || null) : null;

  return (
    <group position={position}>
      <RoundedBox args={[leafW, leafH, 0.2]} radius={0.004} castShadow receiveShadow>
        <meshStandardMaterial
          color={mainCol}
          map={woodMap}
          bumpMap={isWhite ? null : (woodTex?.bumpMap || null)}
          bumpScale={!isWhite && woodTex ? 0.014 : 0}
          roughnessMap={woodRoughMap}
          roughness={woodRoughMap ? 1 : (isWhite ? 0.46 : 0.52)}
          metalness={0.03}
        />
      </RoundedBox>
      <mesh>
        <boxGeometry args={[leafW * 0.72, leafH * 0.82, 0.22]} />
        <meshStandardMaterial
          color={panelCol}
          map={woodMap}
          bumpMap={isWhite ? null : (woodTex?.bumpMap || null)}
          bumpScale={!isWhite && woodTex ? 0.011 : 0}
          roughnessMap={woodRoughMap}
          roughness={woodRoughMap ? 1 : (isWhite ? 0.44 : 0.5)}
          metalness={0.03}
        />
      </mesh>
      <mesh position={[handleX, -0.04, 0]}>
        <boxGeometry args={[handleBarW, 0.022, 0.38]} />
        <meshStandardMaterial color={isWhite ? '#94a3b8' : '#cbd5e1'} roughness={0.25} metalness={0.78} />
      </mesh>
    </group>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
   Door, Window & Architectural Structure 3D Block
───────────────────────────────────────────────────────────────────────── */
/* ─────────────────────────────────────────────────────────────────────────
   Proximity Auto-Opening Swing Door Pivot (World-Space True 1:1 Rotation)
   Swings smoothly open (~86°) when Explore-Mode Avatar approaches within 2.6m
───────────────────────────────────────────────────────────────────────── */
function AutoDoorPivot({
  hingeX = 0,
  leafOffsetX = 0,
  wallW = 1,
  wallD = 0.35,
  swingDir = 1,
  children,
}) {
  const pivotRef = useRef();
  const angleRef = useRef(0);

  useFrame((_, rawDelta) => {
    if (!pivotRef.current) return;
    const delta = Math.min(rawDelta, 0.05);
    let targetAngle = 0;

    if (_exploreAvatarState.active) {
      pivotRef.current.getWorldPosition(_doorTmpWorldPos);
      const dist = Math.hypot(
        _exploreAvatarState.x - _doorTmpWorldPos.x,
        _exploreAvatarState.z - _doorTmpWorldPos.z
      );
      if (dist < 2.65) {
        targetAngle = swingDir * (Math.PI * 0.47);
      }
    }

    angleRef.current += (targetAngle - angleRef.current) * Math.min(1, delta * 8.5);
    pivotRef.current.rotation.y = angleRef.current;
  });

  const safeW = Math.max(0.05, wallW);
  const safeD = Math.max(0.05, wallD);

  return (
    <group position={[hingeX, 0, 0]} scale={[1 / safeW, 1, 1 / safeD]}>
      <group ref={pivotRef}>
        <group position={[leafOffsetX * safeW, 0, 0]} scale={[safeW, 1, safeD]}>
          {children}
        </group>
      </group>
    </group>
  );
}

/* Proximity Auto-Opening Sliding Door Leaves */
function AutoSlidingDoorLeaves({ openW, panelW, panelH, lintelH, wallW, winFrameColor, isCapturing, finalOpacity }) {
  const leftRef = useRef();
  const rightRef = useRef();
  const slideRef = useRef(0);

  useFrame((_, rawDelta) => {
    if (!leftRef.current || !rightRef.current) return;
    const delta = Math.min(rawDelta, 0.05);
    let targetSlide = 0;

    if (_exploreAvatarState.active && !isCapturing) {
      leftRef.current.getWorldPosition(_doorTmpWorldPos);
      const dist = Math.hypot(
        _exploreAvatarState.x - _doorTmpWorldPos.x,
        _exploreAvatarState.z - _doorTmpWorldPos.z
      );
      if (dist < 2.8) {
        targetSlide = openW * 0.34;
      }
    }

    slideRef.current += (targetSlide - slideRef.current) * Math.min(1, delta * 8);
    leftRef.current.position.x = -openW * 0.22 - slideRef.current;
    rightRef.current.position.x = openW * 0.22 + slideRef.current;
  });

  return (
    <>
      <group ref={leftRef} position={[-openW * 0.22, -lintelH / 2, 0.14]}>
        <mesh>
          <boxGeometry args={[panelW, panelH, 0.1]} />
          <meshStandardMaterial color={isCapturing ? '#0284c7' : '#cbd5e1'} transparent={!isCapturing} opacity={isCapturing ? 1 : 0.28 * finalOpacity} roughness={0.07} metalness={0.28} />
        </mesh>
        <mesh position={[panelW / 2, 0, 0]} castShadow>
          <boxGeometry args={[Math.max(0.008, 0.05 / wallW), panelH, 0.22]} />
          <meshStandardMaterial color={winFrameColor} roughness={0.42} metalness={0.45} />
        </mesh>
      </group>
      <group ref={rightRef} position={[openW * 0.22, -lintelH / 2, -0.14]}>
        <mesh>
          <boxGeometry args={[panelW, panelH, 0.1]} />
          <meshStandardMaterial color={isCapturing ? '#0284c7' : '#cbd5e1'} transparent={!isCapturing} opacity={isCapturing ? 1 : 0.28 * finalOpacity} roughness={0.07} metalness={0.28} />
        </mesh>
        <mesh position={[-panelW / 2, 0, 0]} castShadow>
          <boxGeometry args={[Math.max(0.008, 0.05 / wallW), panelH, 0.22]} />
          <meshStandardMaterial color={winFrameColor} roughness={0.42} metalness={0.45} />
        </mesh>
      </group>
    </>
  );
}

// --- Fixed door dimensions in world space (shared by DoorWallBlock & Property Inspector) ---
const DOOR_WORLD_W = 2;   // fixed door width (world units)
const DOOR_WORLD_H = 0.7; // lintel height ratio

const DoorWallBlock = React.forwardRef(({ wall, isSelected, selectedPart = null, onClick, isCapturing }, ref) => {
  const [hovered, setHovered] = useState(false);
  const localGroupRef = useRef();
  useCursor(hovered);

  const rawMatProps = isCapturing
    ? { color: isSelected ? '#3b82f6' : '#4b5563', roughness: 0.92, metalness: 0.05, opacity: 1, transparent: false }
    : getWallMatProps(wall, isSelected, hovered);
  const finalOpacity = rawMatProps.opacity ?? 1;
  const isTransparent = rawMatProps.transparent || finalOpacity < 0.99;
  const capColor = getWallCapColor(wall, isSelected);
  const matProps = {
    ...rawMatProps,
    transparent: isTransparent,
    opacity: finalOpacity,
    depthWrite: !isTransparent,
  };

  const setRefs = (el) => {
    localGroupRef.current = el;
    if (typeof ref === 'function') ref(el);
    else if (ref) ref.current = el;
  };

  // --- Fixed door dimensions in world space (uses module-level DOOR_WORLD_W / DOOR_WORLD_H) ---
  const wallW = wall.scale?.[0] || 1;
  const wallH = wall.scale?.[1] || 1;
  const winFrameColor = wall.frameColor || '#242830';

  if (wall.type === 'window_wall') {
    const { mergedWindows, solidSegments } = getWallWindowsLayout(wall);
    const sillH = 0.28;
    const lintelH = 0.22;
    const glassH = 1 - sillH - lintelH;

    return (
      <group
        ref={setRefs}
        position={wall.position}
        rotation={wall.rotation}
        scale={wall.scale}
        onClick={(e) => { e.stopPropagation(); onClick && onClick(e); }}
        onPointerOver={(e) => { e.stopPropagation(); setHovered(true); }}
        onPointerOut={() => setHovered(false)}
      >
        {solidSegments.map((seg, i) => (
          <React.Fragment key={`solid-${i}`}>
            <RoundedBox position={[seg.center, 0, 0]} args={[seg.width, 1, 1]} radius={0.01} receiveShadow castShadow>
              <meshStandardMaterial {...matProps} />
            </RoundedBox>
            {!isCapturing && !isTransparent && (
              <mesh position={[seg.center, -0.478, 0]} receiveShadow>
                <boxGeometry args={[seg.width, 0.042, 1.06]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.48} />
              </mesh>
            )}
          </React.Fragment>
        ))}
        {mergedWindows.map((win) => {
          const frameThickX = Math.max(0.01, 0.065 / wallW);
          const frameThickY = 0.032;
          const frameDepth = 0.42;
          const winCenterY = (sillH - lintelH) / 2;
          const worldWinW = win.winW * wallW;
          const mullionCount = win.mergedCount > 1 ? (win.mergedCount - 1) : (worldWinW >= 2.8 ? 2 : 1);
          const mullionThickX = win.mergedCount > 1 ? frameThickX * 0.72 : frameThickX * 0.9;
          return (
            <React.Fragment key={`win-${win.index}`}>
              {/* Bottom wall apron + white interior/exterior sill ledge */}
              {!isCapturing && (
                <>
                  <RoundedBox position={[win.centerX, -0.5 + sillH / 2, 0]} args={[win.winW, sillH, 1]} radius={0.01} receiveShadow castShadow>
                    <meshStandardMaterial {...matProps} />
                  </RoundedBox>
                  {!isTransparent && (
                    <>
                      <mesh position={[win.centerX, -0.478, 0]} receiveShadow>
                        <boxGeometry args={[win.winW, 0.042, 1.06]} />
                        <meshStandardMaterial color="#f8fafc" roughness={0.48} />
                      </mesh>
                      <mesh position={[win.centerX, -0.5 + sillH + 0.008, 0]} receiveShadow>
                        <boxGeometry args={[win.winW + 0.004, 0.02, 1.06]} />
                        <meshStandardMaterial color="#ffffff" roughness={0.38} />
                      </mesh>
                    </>
                  )}
                </>
              )}
              {/* Top lintel */}
              {!isCapturing && (
                <RoundedBox position={[win.centerX, 0.5 - lintelH / 2, 0]} args={[win.winW, lintelH, 1]} radius={0.01} receiveShadow castShadow>
                  <meshStandardMaterial {...matProps} />
                </RoundedBox>
              )}
              {/* Matte Charcoal-Black Aluminum Window Frame + Mullions + Reflective Architectural Glass */}
              {isCapturing ? (
                <BlueprintWindowSymbol centerX={win.centerX} winW={win.winW} />
              ) : (
                <group position={[win.centerX, winCenterY, 0]}>
                  {/* Top & bottom frame rails */}
                  <mesh position={[0, glassH / 2 - frameThickY / 2, 0]} castShadow receiveShadow>
                    <boxGeometry args={[win.winW, frameThickY, frameDepth]} />
                    <meshStandardMaterial color={winFrameColor} roughness={0.42} metalness={0.45} />
                  </mesh>
                  <mesh position={[0, -glassH / 2 + frameThickY / 2, 0]} castShadow receiveShadow>
                    <boxGeometry args={[win.winW, frameThickY, frameDepth]} />
                    <meshStandardMaterial color={winFrameColor} roughness={0.42} metalness={0.45} />
                  </mesh>
                  {/* Left & right jambs */}
                  <mesh position={[-win.winW / 2 + frameThickX / 2, 0, 0]} castShadow receiveShadow>
                    <boxGeometry args={[frameThickX, glassH, frameDepth]} />
                    <meshStandardMaterial color={winFrameColor} roughness={0.42} metalness={0.45} />
                  </mesh>
                  <mesh position={[win.winW / 2 - frameThickX / 2, 0, 0]} castShadow receiveShadow>
                    <boxGeometry args={[frameThickX, glassH, frameDepth]} />
                    <meshStandardMaterial color={winFrameColor} roughness={0.42} metalness={0.45} />
                  </mesh>
                  {/* Vertical mullion bar(s) */}
                  {Array.from({ length: mullionCount }).map((_, mi) => {
                    const mx = -win.winW / 2 + ((mi + 1) / (mullionCount + 1)) * win.winW;
                    return (
                      <mesh key={mi} position={[mx, 0, 0]} castShadow receiveShadow>
                        <boxGeometry args={[mullionThickX, glassH, frameDepth * 0.92]} />
                        <meshStandardMaterial color={winFrameColor} roughness={0.42} metalness={0.45} />
                      </mesh>
                    );
                  })}
                  {/* Clear reflective architectural glass pane */}
                  <mesh>
                    <boxGeometry args={[Math.max(0.01, win.winW - frameThickX * 1.5), Math.max(0.01, glassH - frameThickY * 1.5), 0.1]} />
                    <meshStandardMaterial color="#cbd5e1" transparent opacity={0.28 * finalOpacity} roughness={0.07} metalness={0.28} />
                  </mesh>
                </group>
              )}
            </React.Fragment>
          );
        })}
        {/* Crisp Architectural Top Trim */}
        {!isCapturing && (
          <mesh position={[0, 0.502 + getWallDepthBias(wall) * 0.00025, 0]} receiveShadow>
            <boxGeometry args={[1.003, 0.018, 1.015]} />
            <meshStandardMaterial
              color={capColor}
              roughness={0.42}
              transparent={isTransparent}
              opacity={Math.min(1, finalOpacity + 0.15)}
              polygonOffset
              polygonOffsetFactor={matProps.polygonOffsetFactor}
              polygonOffsetUnits={matProps.polygonOffsetUnits}
            />
          </mesh>
        )}
      </group>
    );
  }

  // Sliding Glass Door (Pintu Geser)
  if (wall.type === 'sliding_door') {
    const openW = Math.min(3.4 / wallW, 0.72);
    const sideW = (1 - openW) / 2;
    const lintelH = 0.16;
    const panelH = 1 - lintelH;
    const panelW = openW * 0.54;

    return (
      <group
        ref={setRefs}
        position={wall.position}
        rotation={wall.rotation}
        scale={wall.scale}
        onClick={(e) => { e.stopPropagation(); onClick && onClick(e); }}
        onPointerOver={(e) => { e.stopPropagation(); setHovered(true); }}
        onPointerOut={() => setHovered(false)}
      >
        {sideW > 0.01 && (
          <>
            <RoundedBox position={[-0.5 + sideW / 2, 0, 0]} args={[sideW, 1, 1]} radius={0.01} receiveShadow castShadow>
              <meshStandardMaterial {...matProps} />
            </RoundedBox>
            {!isCapturing && !isTransparent && (
              <mesh position={[-0.5 + sideW / 2, -0.478, 0]} receiveShadow>
                <boxGeometry args={[sideW, 0.042, 1.06]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.48} />
              </mesh>
            )}
          </>
        )}
        {sideW > 0.01 && (
          <>
            <RoundedBox position={[0.5 - sideW / 2, 0, 0]} args={[sideW, 1, 1]} radius={0.01} receiveShadow castShadow>
              <meshStandardMaterial {...matProps} />
            </RoundedBox>
            {!isCapturing && !isTransparent && (
              <mesh position={[0.5 - sideW / 2, -0.478, 0]} receiveShadow>
                <boxGeometry args={[sideW, 0.042, 1.06]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.48} />
              </mesh>
            )}
          </>
        )}
        {!isCapturing && (
          <RoundedBox position={[0, 0.5 - lintelH / 2, 0]} args={[openW, lintelH, 1]} radius={0.01} receiveShadow castShadow>
            <meshStandardMaterial {...matProps} />
          </RoundedBox>
        )}
        {!isCapturing && (
          <mesh position={[0, 0.502, 0]}>
            <boxGeometry args={[1.002, 0.02, 1.015]} />
            <meshStandardMaterial color={capColor} roughness={0.42} transparent={isTransparent} opacity={Math.min(1, finalOpacity + 0.15)} />
          </mesh>
        )}
        <>
          {/* Outer Track & Jambs */}
          {!isCapturing && (
            <>
              <mesh position={[0, 0.5 - lintelH - 0.015, 0]} castShadow>
                <boxGeometry args={[openW, 0.03, 0.52]} />
                <meshStandardMaterial color={winFrameColor} roughness={0.42} metalness={0.45} />
              </mesh>
              <mesh position={[-openW / 2 + Math.max(0.008, 0.055 / wallW) / 2, -lintelH / 2, 0]} castShadow>
                <boxGeometry args={[Math.max(0.008, 0.055 / wallW), panelH, 0.52]} />
                <meshStandardMaterial color={winFrameColor} roughness={0.42} metalness={0.45} />
              </mesh>
              <mesh position={[openW / 2 - Math.max(0.008, 0.055 / wallW) / 2, -lintelH / 2, 0]} castShadow>
                <boxGeometry args={[Math.max(0.008, 0.055 / wallW), panelH, 0.52]} />
                <meshStandardMaterial color={winFrameColor} roughness={0.42} metalness={0.45} />
              </mesh>
            </>
          )}
          {/* Auto-Opening Sliding Glass Leaves */}
          <AutoSlidingDoorLeaves
            openW={openW}
            panelW={panelW}
            panelH={panelH}
            lintelH={lintelH}
            wallW={wallW}
            winFrameColor={winFrameColor}
            isCapturing={isCapturing}
            finalOpacity={finalOpacity}
          />
        </>
      </group>
    );
  }

  // French Window (Floor-to-ceiling tall panoramic glass with vertical mullions)
  if (wall.type === 'french_window') {
    const { mergedWindows, solidSegments } = getWallWindowsLayout(wall);
    const sillH = 0.05;
    const lintelH = 0.12;
    const glassH = 1 - sillH - lintelH;

    return (
      <group
        ref={setRefs}
        position={wall.position}
        rotation={wall.rotation}
        scale={wall.scale}
        onClick={(e) => { e.stopPropagation(); onClick && onClick(e); }}
        onPointerOver={(e) => { e.stopPropagation(); setHovered(true); }}
        onPointerOut={() => setHovered(false)}
      >
        {solidSegments.map((seg, i) => (
          <RoundedBox key={`solid-${i}`} position={[seg.center, 0, 0]} args={[seg.width, 1, 1]} radius={0.01} receiveShadow castShadow>
            <meshStandardMaterial {...matProps} />
          </RoundedBox>
        ))}
        {mergedWindows.map((win) => {
          const fwMullionCount = win.mergedCount > 1 ? win.mergedCount : 2;
          return (
            <React.Fragment key={`fw-${win.index}`}>
              {!isCapturing && (
                <RoundedBox position={[win.centerX, -0.5 + sillH / 2, 0]} args={[win.winW, sillH, 1]} radius={0.005} receiveShadow castShadow>
                  <meshStandardMaterial {...matProps} />
                </RoundedBox>
              )}
              {!isCapturing && (
                <RoundedBox position={[win.centerX, 0.5 - lintelH / 2, 0]} args={[win.winW, lintelH, 1]} radius={0.01} receiveShadow castShadow>
                  <meshStandardMaterial {...matProps} />
                </RoundedBox>
              )}
              {isCapturing ? (
                <BlueprintWindowSymbol centerX={win.centerX} winW={win.winW} />
              ) : (
                <group position={[win.centerX, (sillH - lintelH) / 2, 0]}>
                  {/* Floor-to-Ceiling Unified Frame & Evenly Spaced Mullions */}
                  <mesh position={[0, glassH / 2 - 0.016, 0]} castShadow>
                    <boxGeometry args={[win.winW, 0.032, 0.44]} />
                    <meshStandardMaterial color={winFrameColor} roughness={0.42} metalness={0.45} />
                  </mesh>
                  <mesh position={[0, -glassH / 2 + 0.016, 0]} castShadow>
                    <boxGeometry args={[win.winW, 0.032, 0.44]} />
                    <meshStandardMaterial color={winFrameColor} roughness={0.42} metalness={0.45} />
                  </mesh>
                  <mesh position={[-win.winW / 2 + Math.max(0.01, 0.06 / wallW) / 2, 0, 0]} castShadow>
                    <boxGeometry args={[Math.max(0.01, 0.06 / wallW), glassH, 0.44]} />
                    <meshStandardMaterial color={winFrameColor} roughness={0.42} metalness={0.45} />
                  </mesh>
                  <mesh position={[win.winW / 2 - Math.max(0.01, 0.06 / wallW) / 2, 0, 0]} castShadow>
                    <boxGeometry args={[Math.max(0.01, 0.06 / wallW), glassH, 0.44]} />
                    <meshStandardMaterial color={winFrameColor} roughness={0.42} metalness={0.45} />
                  </mesh>
                  {Array.from({ length: fwMullionCount }).map((_, idx) => {
                    const mx = -win.winW / 2 + ((idx + 1) / (fwMullionCount + 1)) * win.winW;
                    return (
                      <mesh key={idx} position={[mx, 0, 0]} castShadow>
                        <boxGeometry args={[Math.max(0.008, 0.048 / wallW), glassH, 0.4]} />
                        <meshStandardMaterial color={winFrameColor} roughness={0.42} metalness={0.45} />
                      </mesh>
                    );
                  })}
                  <mesh>
                    <boxGeometry args={[win.winW, glassH, 0.1]} />
                    <meshStandardMaterial color="#cbd5e1" transparent opacity={0.28 * finalOpacity} roughness={0.07} metalness={0.28} />
                  </mesh>
                </group>
              )}
            </React.Fragment>
          );
        })}
        {!isCapturing && (
          <mesh position={[0, 0.502, 0]}>
            <boxGeometry args={[1.002, 0.02, 1.015]} />
            <meshStandardMaterial color={capColor} roughness={0.42} transparent={isTransparent} opacity={Math.min(1, finalOpacity + 0.15)} />
          </mesh>
        )}
      </group>
    );
  }

  // Bay Window (Protruding 3-sided window alcove)
  if (wall.type === 'bay_window') {
    const { mergedWindows, solidSegments } = getWallWindowsLayout(wall);
    const sillH = 0.28;
    const lintelH = 0.2;
    const glassH = 1 - sillH - lintelH;
    const depth = 2.4;

    return (
      <group
        ref={setRefs}
        position={wall.position}
        rotation={wall.rotation}
        scale={wall.scale}
        onClick={(e) => { e.stopPropagation(); onClick && onClick(e); }}
        onPointerOver={(e) => { e.stopPropagation(); setHovered(true); }}
        onPointerOut={() => setHovered(false)}
      >
        {solidSegments.map((seg, i) => (
          <RoundedBox key={`solid-${i}`} position={[seg.center, 0, 0]} args={[seg.width, 1, 1]} radius={0.01} receiveShadow castShadow>
            <meshStandardMaterial {...matProps} />
          </RoundedBox>
        ))}
        {mergedWindows.map((win) => {
          const innerPosts = win.mergedCount > 1 ? win.mergedCount - 1 : 1;
          return (
            <React.Fragment key={`bay-${win.index}`}>
              {/* Protruding bottom bay seat / sill */}
              <RoundedBox position={[win.centerX, -0.5 + sillH / 2, depth / 2]} args={[win.winW, sillH, depth + 0.6]} radius={0.01} receiveShadow castShadow>
                <meshStandardMaterial {...matProps} />
              </RoundedBox>
              {/* Protruding top bay soffit */}
              {!isCapturing && (
                <RoundedBox position={[win.centerX, 0.5 - lintelH / 2, depth / 2]} args={[win.winW + 0.04, lintelH, depth + 0.6]} radius={0.01} receiveShadow castShadow>
                  <meshStandardMaterial {...matProps} />
                </RoundedBox>
              )}
              {/* Front + left + right glass panes & unified architectural frame posts */}
              {!isCapturing && (
                <>
                  <mesh position={[win.centerX, (sillH - lintelH) / 2, depth]}>
                    <boxGeometry args={[win.winW, glassH, 0.22]} />
                    <meshStandardMaterial color="#bae6fd" transparent opacity={0.28 * finalOpacity} roughness={0.08} metalness={0.24} />
                  </mesh>
                  <mesh position={[win.centerX - win.winW / 2, (sillH - lintelH) / 2, depth / 2]}>
                    <boxGeometry args={[0.025, glassH, depth]} />
                    <meshStandardMaterial color="#bae6fd" transparent opacity={0.28 * finalOpacity} roughness={0.08} metalness={0.24} />
                  </mesh>
                  <mesh position={[win.centerX + win.winW / 2, (sillH - lintelH) / 2, depth / 2]}>
                    <boxGeometry args={[0.025, glassH, depth]} />
                    <meshStandardMaterial color="#bae6fd" transparent opacity={0.28 * finalOpacity} roughness={0.08} metalness={0.24} />
                  </mesh>
                  {/* Bay window outer corner posts */}
                  {[-win.winW / 2, win.winW / 2].map((bx, bi) => (
                    <mesh key={`corner-${bi}`} position={[win.centerX + bx, (sillH - lintelH) / 2, depth]} castShadow>
                      <boxGeometry args={[Math.max(0.01, 0.055 / wallW), glassH, 0.28]} />
                      <meshStandardMaterial color={winFrameColor} roughness={0.42} metalness={0.45} />
                    </mesh>
                  ))}
                  {/* Bay window evenly spaced inner mullions */}
                  {Array.from({ length: innerPosts }).map((_, pi) => {
                    const bx = -win.winW / 2 + ((pi + 1) / (innerPosts + 1)) * win.winW;
                    return (
                      <mesh key={`post-${pi}`} position={[win.centerX + bx, (sillH - lintelH) / 2, depth]} castShadow>
                        <boxGeometry args={[Math.max(0.008, 0.045 / wallW), glassH, 0.26]} />
                        <meshStandardMaterial color={winFrameColor} roughness={0.42} metalness={0.45} />
                      </mesh>
                    );
                  })}
                  {/* Bay window top & bottom front frame rails */}
                  <mesh position={[win.centerX, (sillH - lintelH) / 2 + glassH / 2 - 0.015, depth]} castShadow>
                    <boxGeometry args={[win.winW, 0.03, 0.28]} />
                    <meshStandardMaterial color={winFrameColor} roughness={0.42} metalness={0.45} />
                  </mesh>
                  <mesh position={[win.centerX, (sillH - lintelH) / 2 - glassH / 2 + 0.015, depth]} castShadow>
                    <boxGeometry args={[win.winW, 0.03, 0.28]} />
                    <meshStandardMaterial color={winFrameColor} roughness={0.42} metalness={0.45} />
                  </mesh>
                </>
              )}
            </React.Fragment>
          );
        })}
      </group>
    );
  }

  // Corner Window (L-shaped wrap-around glass corner)
  if (wall.type === 'corner_window') {
    const sillH = 0.26;
    const lintelH = 0.18;
    const glassH = 1 - sillH - lintelH;
    const legT = 0.1;

    return (
      <group
        ref={setRefs}
        position={wall.position}
        rotation={wall.rotation}
        scale={wall.scale}
        onClick={(e) => { e.stopPropagation(); onClick && onClick(e); }}
        onPointerOver={(e) => { e.stopPropagation(); setHovered(true); }}
        onPointerOut={() => setHovered(false)}
      >
        {/* Corner slim pillar */}
        <RoundedBox position={[-0.45, 0, -0.45]} args={[legT, 1, legT]} radius={0.01} castShadow receiveShadow>
          <meshStandardMaterial color={winFrameColor} roughness={0.4} metalness={0.42} />
        </RoundedBox>
        {/* End jambs */}
        <RoundedBox position={[0.45, 0, -0.45]} args={[0.12, 1, legT]} radius={0.01} castShadow receiveShadow>
          <meshStandardMaterial {...matProps} />
        </RoundedBox>
        <RoundedBox position={[-0.45, 0, 0.45]} args={[legT, 1, 0.12]} radius={0.01} castShadow receiveShadow>
          <meshStandardMaterial {...matProps} />
        </RoundedBox>
        {/* X-leg sill & lintel */}
        <RoundedBox position={[0, -0.5 + sillH / 2, -0.45]} args={[0.92, sillH, legT]} radius={0.01} castShadow receiveShadow>
          <meshStandardMaterial {...matProps} />
        </RoundedBox>
        <RoundedBox position={[0, 0.5 - lintelH / 2, -0.45]} args={[0.92, lintelH, legT]} radius={0.01} castShadow receiveShadow>
          <meshStandardMaterial {...matProps} />
        </RoundedBox>
        {/* Z-leg sill & lintel */}
        <RoundedBox position={[-0.45, -0.5 + sillH / 2, 0]} args={[legT, sillH, 0.92]} radius={0.01} castShadow receiveShadow>
          <meshStandardMaterial {...matProps} />
        </RoundedBox>
        <RoundedBox position={[-0.45, 0.5 - lintelH / 2, 0]} args={[legT, lintelH, 0.92]} radius={0.01} castShadow receiveShadow>
          <meshStandardMaterial {...matProps} />
        </RoundedBox>
        {/* Wrap-around corner glass */}
        {!isCapturing && (
          <>
            <mesh position={[0, (sillH - lintelH) / 2, -0.45]}>
              <boxGeometry args={[0.84, glassH, 0.04]} />
              <meshStandardMaterial color="#bae6fd" transparent opacity={0.3 * finalOpacity} roughness={0.12} metalness={0.18} />
            </mesh>
            <mesh position={[-0.45, (sillH - lintelH) / 2, 0]}>
              <boxGeometry args={[0.04, glassH, 0.84]} />
              <meshStandardMaterial color="#bae6fd" transparent opacity={0.3 * finalOpacity} roughness={0.12} metalness={0.18} />
            </mesh>
          </>
        )}
      </group>
    );
  }

  // Square Wall Opening (Bukaan Kotak tanpa daun pintu)
  if (wall.type === 'square_opening') {
    const openW = Math.min(2.6 / wallW, 0.62);
    const sideW = (1 - openW) / 2;
    const lintelH = 0.22;

    return (
      <group
        ref={setRefs}
        position={wall.position}
        rotation={wall.rotation}
        scale={wall.scale}
        onClick={(e) => { e.stopPropagation(); onClick && onClick(e); }}
        onPointerOver={(e) => { e.stopPropagation(); setHovered(true); }}
        onPointerOut={() => setHovered(false)}
      >
        <RoundedBox position={[-0.5 + sideW / 2, 0, 0]} args={[sideW, 1, 1]} radius={0.01} receiveShadow castShadow>
          <meshStandardMaterial {...matProps} />
        </RoundedBox>
        <RoundedBox position={[0.5 - sideW / 2, 0, 0]} args={[sideW, 1, 1]} radius={0.01} receiveShadow castShadow>
          <meshStandardMaterial {...matProps} />
        </RoundedBox>
        {!isCapturing && (
          <RoundedBox position={[0, 0.5 - lintelH / 2, 0]} args={[openW, lintelH, 1]} radius={0.01} receiveShadow castShadow>
            <meshStandardMaterial {...matProps} />
          </RoundedBox>
        )}
        <mesh position={[0, 0.502, 0]}>
          <boxGeometry args={[1.002, 0.02, 1.015]} />
          <meshStandardMaterial color={capColor} roughness={0.42} transparent={isTransparent} opacity={Math.min(1, finalOpacity + 0.15)} />
        </mesh>
      </group>
    );
  }

  // Arched Wall Opening (Bukaan Lengkung Arsitektural)
  if (wall.type === 'arch_opening') {
    const openW = Math.min(2.4 / wallW, 0.56);
    const sideW = (1 - openW) / 2;
    const lintelH = 0.14;
    const archH = 0.24;
    const steps = 6;

    return (
      <group
        ref={setRefs}
        position={wall.position}
        rotation={wall.rotation}
        scale={wall.scale}
        onClick={(e) => { e.stopPropagation(); onClick && onClick(e); }}
        onPointerOver={(e) => { e.stopPropagation(); setHovered(true); }}
        onPointerOut={() => setHovered(false)}
      >
        <RoundedBox position={[-0.5 + sideW / 2, 0, 0]} args={[sideW, 1, 1]} radius={0.01} receiveShadow castShadow>
          <meshStandardMaterial {...matProps} />
        </RoundedBox>
        <RoundedBox position={[0.5 - sideW / 2, 0, 0]} args={[sideW, 1, 1]} radius={0.01} receiveShadow castShadow>
          <meshStandardMaterial {...matProps} />
        </RoundedBox>
        {!isCapturing && (
          <>
            <RoundedBox position={[0, 0.5 - lintelH / 2, 0]} args={[openW, lintelH, 1]} radius={0.01} receiveShadow castShadow>
              <meshStandardMaterial {...matProps} />
            </RoundedBox>
            {/* Stepped curved spandrels forming the archway */}
            {Array.from({ length: steps }).map((_, i) => {
              const t = (i + 0.5) / steps;
              const yOff = 0.5 - lintelH - t * archH;
              const sliceH = archH / steps + 0.008;
              const halfGap = (openW / 2) * Math.sqrt(Math.max(0, 1 - (1 - t) * (1 - t)));
              const spandrelW = Math.max(0.01, openW / 2 - halfGap);
              return (
                <React.Fragment key={i}>
                  <mesh position={[-openW / 2 + spandrelW / 2, yOff, 0]} castShadow receiveShadow>
                    <boxGeometry args={[spandrelW, sliceH, 1]} />
                    <meshStandardMaterial {...matProps} />
                  </mesh>
                  <mesh position={[openW / 2 - spandrelW / 2, yOff, 0]} castShadow receiveShadow>
                    <boxGeometry args={[spandrelW, sliceH, 1]} />
                    <meshStandardMaterial {...matProps} />
                  </mesh>
                </React.Fragment>
              );
            })}
          </>
        )}
        <mesh position={[0, 0.502, 0]}>
          <boxGeometry args={[1.002, 0.02, 1.015]} />
          <meshStandardMaterial color={capColor} roughness={0.42} transparent={isTransparent} opacity={Math.min(1, finalOpacity + 0.15)} />
        </mesh>
      </group>
    );
  }

  // Cylinder Column (Pilar Bulat)
  if (wall.type === 'cylinder_column') {
    return (
      <group
        ref={setRefs}
        position={wall.position}
        rotation={wall.rotation}
        scale={wall.scale}
        onClick={(e) => { e.stopPropagation(); onClick && onClick(e); }}
        onPointerOver={(e) => { e.stopPropagation(); setHovered(true); }}
        onPointerOut={() => setHovered(false)}
      >
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.46, 0.46, 1, 32]} />
          <meshStandardMaterial {...matProps} />
        </mesh>
        {/* Top capital & base plinth rings */}
        <mesh position={[0, 0.485, 0]} receiveShadow>
          <cylinderGeometry args={[0.52, 0.52, 0.03, 32]} />
          <meshStandardMaterial color="#ffffff" roughness={0.35} />
        </mesh>
        <mesh position={[0, -0.485, 0]} receiveShadow>
          <cylinderGeometry args={[0.52, 0.52, 0.03, 32]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.45} />
        </mesh>
      </group>
    );
  }

  // L-Shape Corner Wall (Dinding Sudut L)
  if (wall.type === 'wall_l_shape') {
    const t = 0.09;
    return (
      <group
        ref={setRefs}
        position={wall.position}
        rotation={wall.rotation}
        scale={wall.scale}
        onClick={(e) => { e.stopPropagation(); onClick && onClick(e); }}
        onPointerOver={(e) => { e.stopPropagation(); setHovered(true); }}
        onPointerOut={() => setHovered(false)}
      >
        <RoundedBox position={[0, 0, -0.5 + t / 2]} args={[1, 1, t]} radius={0.01} castShadow receiveShadow>
          <meshStandardMaterial {...matProps} />
        </RoundedBox>
        <RoundedBox position={[-0.5 + t / 2, 0, 0]} args={[t, 1, 1]} radius={0.01} castShadow receiveShadow>
          <meshStandardMaterial {...matProps} />
        </RoundedBox>
        <mesh position={[0, 0.502, -0.5 + t / 2]}>
          <boxGeometry args={[1.004, 0.02, t + 0.01]} />
          <meshStandardMaterial color={capColor} roughness={0.42} transparent={isTransparent} opacity={Math.min(1, finalOpacity + 0.15)} />
        </mesh>
        <mesh position={[-0.5 + t / 2, 0.502, 0]}>
          <boxGeometry args={[t + 0.01, 0.02, 1.004]} />
          <meshStandardMaterial color={capColor} roughness={0.42} transparent={isTransparent} opacity={Math.min(1, finalOpacity + 0.15)} />
        </mesh>
      </group>
    );
  }

  // U-Shape Alcove Wall (Dinding Bentuk U)
  if (wall.type === 'wall_u_shape') {
    const t = 0.09;
    return (
      <group
        ref={setRefs}
        position={wall.position}
        rotation={wall.rotation}
        scale={wall.scale}
        onClick={(e) => { e.stopPropagation(); onClick && onClick(e); }}
        onPointerOver={(e) => { e.stopPropagation(); setHovered(true); }}
        onPointerOut={() => setHovered(false)}
      >
        <RoundedBox position={[0, 0, -0.5 + t / 2]} args={[1, 1, t]} radius={0.01} castShadow receiveShadow>
          <meshStandardMaterial {...matProps} />
        </RoundedBox>
        <RoundedBox position={[-0.5 + t / 2, 0, 0]} args={[t, 1, 1]} radius={0.01} castShadow receiveShadow>
          <meshStandardMaterial {...matProps} />
        </RoundedBox>
        <RoundedBox position={[0.5 - t / 2, 0, 0]} args={[t, 1, 1]} radius={0.01} castShadow receiveShadow>
          <meshStandardMaterial {...matProps} />
        </RoundedBox>
        <mesh position={[0, 0.502, -0.5 + t / 2]}>
          <boxGeometry args={[1.004, 0.02, t + 0.01]} />
          <meshStandardMaterial color={capColor} roughness={0.42} transparent={isTransparent} opacity={Math.min(1, finalOpacity + 0.15)} />
        </mesh>
        <mesh position={[-0.5 + t / 2, 0.502, 0]}>
          <boxGeometry args={[t + 0.01, 0.02, 1.004]} />
          <meshStandardMaterial color={capColor} roughness={0.42} transparent={isTransparent} opacity={Math.min(1, finalOpacity + 0.15)} />
        </mesh>
        <mesh position={[0.5 - t / 2, 0.502, 0]}>
          <boxGeometry args={[t + 0.01, 0.02, 1.004]} />
          <meshStandardMaterial color={capColor} roughness={0.42} transparent={isTransparent} opacity={Math.min(1, finalOpacity + 0.15)} />
        </mesh>
      </group>
    );
  }

  // Architectural Staircase Block (Tangga 3D)
  if (wall.type === 'stair_block') {
    const stepCount = 7;
    return (
      <group
        ref={setRefs}
        position={wall.position}
        rotation={wall.rotation}
        scale={wall.scale}
        onClick={(e) => { e.stopPropagation(); onClick && onClick(e); }}
        onPointerOver={(e) => { e.stopPropagation(); setHovered(true); }}
        onPointerOut={() => setHovered(false)}
      >
        {Array.from({ length: stepCount }).map((_, idx) => {
          const stepH = (idx + 1) / stepCount;
          const stepD = 1 / stepCount;
          const zPos = 0.5 - (idx + 0.5) * stepD;
          return (
            <RoundedBox
              key={idx}
              position={[0, -0.5 + stepH / 2, zPos]}
              args={[1, stepH, stepD]}
              radius={0.008}
              castShadow
              receiveShadow
            >
              <meshStandardMaterial {...matProps} />
            </RoundedBox>
          );
        })}
      </group>
    );
  }

  // Convert fixed world-space door width to local 0-1 ratio
  const doorLocalW = Math.min(DOOR_WORLD_W / wallW, 0.6); // cap at 60% of wall
  const topLocalH = DOOR_WORLD_H / wallH;                  // lintel height in local ratio

  // Helper to render a solid side-wall span [spanStart..spanEnd] with optional embedded window(s)
  const renderDoorSideSpan = (spanStart, spanEnd, countInSpan, keyPrefix) => {
    const spanW = spanEnd - spanStart;
    if (spanW <= 0.01) return null;
    const spanCenter = (spanStart + spanEnd) / 2;
    const spanWorldW = spanW * wallW;

    // Render plain solid wall if no window requested in this span or span is too narrow (< 0.85m)
    if (!wall.hasWindow || countInSpan <= 0 || spanWorldW < 0.85) {
      return (
        <React.Fragment key={`${keyPrefix}-solid`}>
          <RoundedBox position={[spanCenter, 0, 0]} args={[spanW, 1, 1]} radius={0.01} receiveShadow castShadow>
            <meshStandardMaterial {...matProps} />
          </RoundedBox>
          {!isCapturing && !isTransparent && (
            <mesh position={[spanCenter, -0.478, 0]} receiveShadow>
              <boxGeometry args={[spanW, 0.042, 1.06]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.48} />
            </mesh>
          )}
        </React.Fragment>
      );
    }

    const sillH = 0.28;
    const lintelH = 0.22;
    const glassH = 1 - sillH - lintelH;
    const padLocal = Math.min(spanW * 0.14, 0.35 / wallW);
    const usableW = Math.max(0.05, spanW - padLocal * 2);
    const desiredWinMeters = Number(wall.windowWidth) > 0 ? Number(wall.windowWidth) : 1.6;
    const mergeWins = Boolean(wall.mergeDoorWindows) && countInSpan > 1;
    const gapLocal = mergeWins ? 0 : Math.min(usableW * 0.12, 0.3 / wallW);
    const maxPerWinLocal = Math.max(0.04, (usableW - gapLocal * (countInSpan - 1)) / countInSpan);
    const winLocalW = Math.min(maxPerWinLocal, Math.max(0.45 / wallW, desiredWinMeters / wallW));

    const totalOccupied = mergeWins
      ? Math.min(usableW, winLocalW * countInSpan)
      : (winLocalW * countInSpan + gapLocal * (countInSpan - 1));
    const maxShift = Math.max(0, (usableW - totalOccupied) / 2);
    const rawWinShift = typeof wall.doorWindowOffset === 'number' && Number.isFinite(wall.doorWindowOffset)
      ? Math.max(-1, Math.min(1, wall.doorWindowOffset))
      : 0;
    const shiftX = rawWinShift * maxShift;

    const winSpans = [];
    if (mergeWins) {
      const totalW = totalOccupied;
      const cX = spanCenter + shiftX;
      winSpans.push({
        index: 0,
        centerX: cX,
        winW: totalW,
        leftEdge: cX - totalW / 2,
        rightEdge: cX + totalW / 2,
        mergedCount: countInSpan,
      });
    } else {
      const startX = spanCenter + shiftX - totalOccupied / 2;
      for (let i = 0; i < countInSpan; i++) {
        const leftEdge = startX + i * (winLocalW + gapLocal);
        const rightEdge = leftEdge + winLocalW;
        winSpans.push({
          index: i,
          centerX: (leftEdge + rightEdge) / 2,
          winW: winLocalW,
          leftEdge,
          rightEdge,
          mergedCount: 1,
        });
      }
    }

    const solidParts = [];
    let cur = spanStart;
    for (const ws of winSpans) {
      if (ws.leftEdge - cur > 0.008) {
        solidParts.push({ center: (cur + ws.leftEdge) / 2, width: ws.leftEdge - cur });
      }
      cur = Math.max(cur, ws.rightEdge);
    }
    if (spanEnd - cur > 0.008) {
      solidParts.push({ center: (cur + spanEnd) / 2, width: spanEnd - cur });
    }

    const sideWinFrameCol = wall.windowFrameColor || wall.frameColor || '#242830';
    const frameThickX = Math.max(0.01, 0.065 / wallW);
    const frameThickY = 0.032;
    const frameDepth = 0.42;
    const winCenterY = (sillH - lintelH) / 2;

    return (
      <React.Fragment key={`${keyPrefix}-with-win`}>
        {solidParts.map((seg, si) => (
          <React.Fragment key={`${keyPrefix}-seg-${si}`}>
            <RoundedBox position={[seg.center, 0, 0]} args={[seg.width, 1, 1]} radius={0.01} receiveShadow castShadow>
              <meshStandardMaterial {...matProps} />
            </RoundedBox>
            {!isCapturing && !isTransparent && (
              <mesh position={[seg.center, -0.478, 0]} receiveShadow>
                <boxGeometry args={[seg.width, 0.042, 1.06]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.48} />
              </mesh>
            )}
          </React.Fragment>
        ))}
        {winSpans.map((win) => {
          const worldWinW = win.winW * wallW;
          const mullionCount = win.mergedCount > 1 ? (win.mergedCount - 1) : (worldWinW >= 2.8 ? 2 : 1);
          const mullionThickX = win.mergedCount > 1 ? frameThickX * 0.72 : frameThickX * 0.9;
          return (
            <React.Fragment key={`${keyPrefix}-win-${win.index}`}>
              {!isCapturing && (
                <>
                  <RoundedBox position={[win.centerX, -0.5 + sillH / 2, 0]} args={[win.winW, sillH, 1]} radius={0.01} receiveShadow castShadow>
                    <meshStandardMaterial {...matProps} />
                  </RoundedBox>
                  {!isTransparent && (
                    <>
                      <mesh position={[win.centerX, -0.478, 0]} receiveShadow>
                        <boxGeometry args={[win.winW, 0.042, 1.06]} />
                        <meshStandardMaterial color="#f8fafc" roughness={0.48} />
                      </mesh>
                      <mesh position={[win.centerX, -0.5 + sillH + 0.008, 0]} receiveShadow>
                        <boxGeometry args={[win.winW + 0.004, 0.02, 1.06]} />
                        <meshStandardMaterial color="#ffffff" roughness={0.38} />
                      </mesh>
                    </>
                  )}
                  <RoundedBox position={[win.centerX, 0.5 - lintelH / 2, 0]} args={[win.winW, lintelH, 1]} radius={0.01} receiveShadow castShadow>
                    <meshStandardMaterial {...matProps} />
                  </RoundedBox>
                </>
              )}
              {isCapturing ? (
                <BlueprintWindowSymbol centerX={win.centerX} winW={win.winW} />
              ) : (
                <group
                  position={[win.centerX, winCenterY, 0]}
                  onClick={(e) => {
                    e.stopPropagation();
                    onClick && onClick(e, 'window');
                  }}
                >
                  {(() => {
                    const isWinFocused = isSelected && selectedPart === 'window';
                    const winFrameMat = {
                      color: isWinFocused ? '#38bdf8' : sideWinFrameCol,
                      emissive: isWinFocused ? '#0284c7' : '#000000',
                      emissiveIntensity: isWinFocused ? 0.35 : 0,
                      roughness: 0.42,
                      metalness: 0.45,
                    };
                    return (
                      <>
                        <mesh position={[0, glassH / 2 - frameThickY / 2, 0]} castShadow receiveShadow>
                          <boxGeometry args={[win.winW, frameThickY, frameDepth]} />
                          <meshStandardMaterial {...winFrameMat} />
                        </mesh>
                        <mesh position={[0, -glassH / 2 + frameThickY / 2, 0]} castShadow receiveShadow>
                          <boxGeometry args={[win.winW, frameThickY, frameDepth]} />
                          <meshStandardMaterial {...winFrameMat} />
                        </mesh>
                        <mesh position={[-win.winW / 2 + frameThickX / 2, 0, 0]} castShadow receiveShadow>
                          <boxGeometry args={[frameThickX, glassH, frameDepth]} />
                          <meshStandardMaterial {...winFrameMat} />
                        </mesh>
                        <mesh position={[win.winW / 2 - frameThickX / 2, 0, 0]} castShadow receiveShadow>
                          <boxGeometry args={[frameThickX, glassH, frameDepth]} />
                          <meshStandardMaterial {...winFrameMat} />
                        </mesh>
                        {Array.from({ length: mullionCount }).map((_, mi) => {
                          const mx = -win.winW / 2 + ((mi + 1) / (mullionCount + 1)) * win.winW;
                          return (
                            <mesh key={mi} position={[mx, 0, 0]} castShadow receiveShadow>
                              <boxGeometry args={[mullionThickX, glassH, frameDepth * 0.92]} />
                              <meshStandardMaterial {...winFrameMat} />
                            </mesh>
                          );
                        })}
                        <mesh>
                          <boxGeometry args={[Math.max(0.01, win.winW - frameThickX * 1.5), Math.max(0.01, glassH - frameThickY * 1.5), 0.1]} />
                          <meshStandardMaterial
                            color={isWinFocused ? '#7dd3fc' : '#cbd5e1'}
                            transparent
                            opacity={(isWinFocused ? 0.42 : 0.28) * finalOpacity}
                            roughness={0.07}
                            metalness={0.28}
                          />
                        </mesh>
                      </>
                    );
                  })()}
                </group>
              )}
            </React.Fragment>
          );
        })}
      </React.Fragment>
    );
  };

  // Helper to resolve left/right window counts around a door given doorWindowSide
  const resolveSideWindowCounts = (totalWinCnt, leftW, rightW, doorCenterX, fallbackType) => {
    if (!wall.hasWindow || totalWinCnt <= 0) return { leftWinCnt: 0, rightWinCnt: 0 };
    const leftOk = leftW * wallW >= 0.85;
    const rightOk = rightW * wallW >= 0.85;
    const sidePref = wall.doorWindowSide || 'auto';
    if (sidePref === 'left' && leftOk) return { leftWinCnt: totalWinCnt, rightWinCnt: 0 };
    if (sidePref === 'right' && rightOk) return { leftWinCnt: 0, rightWinCnt: totalWinCnt };
    if (fallbackType === 'door_wall_left' && rightOk) return { leftWinCnt: 0, rightWinCnt: totalWinCnt };
    if (fallbackType === 'door_wall_right' && leftOk) return { leftWinCnt: totalWinCnt, rightWinCnt: 0 };
    if (doorCenterX < -0.08 && rightOk) return { leftWinCnt: 0, rightWinCnt: totalWinCnt };
    if (doorCenterX > 0.08 && leftOk) return { leftWinCnt: totalWinCnt, rightWinCnt: 0 };
    if (totalWinCnt >= 2 && leftOk && rightOk) {
      const l = Math.floor(totalWinCnt / 2);
      return { leftWinCnt: l, rightWinCnt: totalWinCnt - l };
    }
    if (rightOk && (!leftOk || rightW >= leftW)) return { leftWinCnt: 0, rightWinCnt: totalWinCnt };
    if (leftOk) return { leftWinCnt: totalWinCnt, rightWinCnt: 0 };
    return { leftWinCnt: 0, rightWinCnt: 0 };
  };

  const isDoorFocused = isSelected && selectedPart === 'door';

  if (wall.type === 'door_wall_double') {
    // Double door = 1 wide opening (2x single door width), freely positionable via doorOffset
    const doubleDoorLocalW = Math.min((DOOR_WORLD_W * 2) / wallW, 0.75); // 2x width, cap 75%
    const minDoorCenter = -0.5 + doubleDoorLocalW / 2 + 0.03;
    const maxDoorCenter = 0.5 - doubleDoorLocalW / 2 - 0.03;
    const doorCenterX = typeof wall.doorOffset === 'number' && Number.isFinite(wall.doorOffset)
      ? Math.max(minDoorCenter, Math.min(maxDoorCenter, wall.doorOffset))
      : 0;
    const leftW = Math.max(0, doorCenterX - (-0.5) - doubleDoorLocalW / 2);
    const rightW = Math.max(0, 0.5 - (doorCenterX + doubleDoorLocalW / 2));
    const totalWinCnt = wall.hasWindow ? Math.max(1, Math.min(3, wall.doorWindowCount || 2)) : 0;
    const { leftWinCnt, rightWinCnt } = resolveSideWindowCounts(totalWinCnt, leftW, rightW, doorCenterX, 'door_wall_double');

    return (
      <group
        ref={setRefs}
        position={wall.position}
        rotation={wall.rotation}
        scale={wall.scale}
        onClick={(e) => { e.stopPropagation(); onClick && onClick(e, 'wall'); }}
        onPointerOver={(e) => { e.stopPropagation(); setHovered(true); }}
        onPointerOut={() => setHovered(false)}
      >
        {/* Left side wall (with optional window) */}
        {renderDoorSideSpan(-0.5, -0.5 + leftW, leftWinCnt, 'dbl-left')}
        {/* Right side wall (with optional window) */}
        {renderDoorSideSpan(0.5 - rightW, 0.5, rightWinCnt, 'dbl-right')}
        {/* Lintel above double door */}
        {!isCapturing && (
          <RoundedBox position={[doorCenterX, 0.5 - topLocalH / 2, 0]} args={[doubleDoorLocalW, topLocalH, 1]} radius={0.01} receiveShadow castShadow>
            <meshStandardMaterial {...matProps} />
          </RoundedBox>
        )}
        {/* Crisp Architectural Top Trim */}
        {!isCapturing && (
          <mesh position={[0, 0.502 + getWallDepthBias(wall) * 0.00025, 0]} receiveShadow>
            <boxGeometry args={[1.003, 0.018, 1.015]} />
            <meshStandardMaterial
              color={capColor}
              roughness={0.42}
              transparent={isTransparent}
              opacity={Math.min(1, finalOpacity + 0.15)}
              polygonOffset
              polygonOffsetFactor={matProps.polygonOffsetFactor}
              polygonOffsetUnits={matProps.polygonOffsetUnits}
            />
          </mesh>
        )}
        {/* 3D Double Door Assembly (Supports Wood, Wood+Glass, Wood+Grid, Full Glass & White) */}
        {!isCapturing && (() => {
          const doorH = Math.max(0.2, 1 - topLocalH);
          const doorCenterY = -0.5 + doorH / 2;
          const jambW = Math.max(0.008, 0.06 / wallW);
          const leafW = Math.max(0.02, (doubleDoorLocalW - jambW * 2 - 0.004) / 2);
          const dStyle = wall.doorStyle || 'wood';
          const casingColor = isDoorFocused ? '#38bdf8' : (wall.frameColor || (dStyle === 'glass' ? '#242830' : '#f1f5f9'));
          const casingEmissive = isDoorFocused ? '#0284c7' : '#000000';
          const casingEmissiveInt = isDoorFocused ? 0.35 : 0;
          return (
            <group
              position={[doorCenterX, doorCenterY, 0]}
              onClick={(e) => {
                e.stopPropagation();
                onClick && onClick(e, 'door');
              }}
            >
              <mesh position={[-doubleDoorLocalW / 2 + jambW / 2, 0, 0]} castShadow receiveShadow>
                <boxGeometry args={[jambW, doorH, 1.08]} />
                <meshStandardMaterial color={casingColor} emissive={casingEmissive} emissiveIntensity={casingEmissiveInt} roughness={0.45} />
              </mesh>
              <mesh position={[doubleDoorLocalW / 2 - jambW / 2, 0, 0]} castShadow receiveShadow>
                <boxGeometry args={[jambW, doorH, 1.08]} />
                <meshStandardMaterial color={casingColor} emissive={casingEmissive} emissiveIntensity={casingEmissiveInt} roughness={0.45} />
              </mesh>
              <mesh position={[0, doorH / 2 - 0.015, 0]} castShadow receiveShadow>
                <boxGeometry args={[doubleDoorLocalW + jambW * 0.6, 0.03, 1.08]} />
                <meshStandardMaterial color={casingColor} emissive={casingEmissive} emissiveIntensity={casingEmissiveInt} roughness={0.45} />
              </mesh>
              <AutoDoorPivot
                hingeX={-leafW - 0.001}
                leafOffsetX={leafW / 2}
                wallW={wallW}
                wallD={wall.scale?.[2] || 0.35}
                swingDir={1}
              >
                <DoorLeaf3D
                  position={[0, 0, 0]}
                  leafW={leafW}
                  leafH={doorH - 0.02}
                  wallW={wallW}
                  doorStyle={dStyle}
                  doorColor={wall.doorColor}
                  frameColor={wall.frameColor}
                  handleSide={1}
                  finalOpacity={finalOpacity}
                />
              </AutoDoorPivot>
              <AutoDoorPivot
                hingeX={leafW + 0.001}
                leafOffsetX={-leafW / 2}
                wallW={wallW}
                wallD={wall.scale?.[2] || 0.35}
                swingDir={-1}
              >
                <DoorLeaf3D
                  position={[0, 0, 0]}
                  leafW={leafW}
                  leafH={doorH - 0.02}
                  wallW={wallW}
                  doorStyle={dStyle}
                  doorColor={wall.doorColor}
                  frameColor={wall.frameColor}
                  handleSide={-1}
                  finalOpacity={finalOpacity}
                />
              </AutoDoorPivot>
            </group>
          );
        })()}
        {/* 2D Blueprint Double-Door Leaves + 90° Swing Arcs (HomeByMe Architectural Style) */}
        {isCapturing && (() => {
          const wallD = Math.max(0.1, wall.scale?.[2] || 0.35);
          const halfW = doubleDoorLocalW / 2;
          const leafLocalX = Math.max(0.008, 0.08 / wallW);
          const leafLocalZ = (halfW * wallW) / wallD;
          const leftArc = buildDoorArcPoints(doorCenterX - halfW, 0.5, halfW, leafLocalZ, 0, Math.PI / 2, 0.49, 22);
          const rightArc = buildDoorArcPoints(doorCenterX + halfW, 0.5, halfW, leafLocalZ, Math.PI / 2, Math.PI, 0.49, 22);
          return (
            <>
              {/* Warm wooden threshold sill */}
              <mesh position={[doorCenterX, 0.44, 0]}>
                <boxGeometry args={[doubleDoorLocalW, 0.04, 0.96]} />
                <meshBasicMaterial color="#e5d4b7" />
              </mesh>
              <mesh position={[doorCenterX - halfW + leafLocalX / 2, 0.49, 0.5 + leafLocalZ / 2]}>
                <boxGeometry args={[leafLocalX, 0.05, leafLocalZ]} />
                <meshBasicMaterial color="#1e293b" />
              </mesh>
              <mesh position={[doorCenterX + halfW - leafLocalX / 2, 0.49, 0.5 + leafLocalZ / 2]}>
                <boxGeometry args={[leafLocalX, 0.05, leafLocalZ]} />
                <meshBasicMaterial color="#1e293b" />
              </mesh>
              <Line points={leftArc} color="#334155" lineWidth={1.6} />
              <Line points={rightArc} color="#334155" lineWidth={1.6} />
            </>
          );
        })()}
      </group>
    );
  }

  // --- Single door variants (supports free doorOffset + independent window side/offset) ---
  const minDoorCenter = -0.5 + doorLocalW / 2 + 0.03;
  const maxDoorCenter = 0.5 - doorLocalW / 2 - 0.03;
  let doorCenterX = 0; // center (door_wall)
  if (wall.type === 'door_wall_left') doorCenterX = -0.5 + doorLocalW / 2 + 0.05;
  if (wall.type === 'door_wall_right') doorCenterX = 0.5 - doorLocalW / 2 - 0.05;
  if (typeof wall.doorOffset === 'number' && Number.isFinite(wall.doorOffset)) {
    doorCenterX = Math.max(minDoorCenter, Math.min(maxDoorCenter, wall.doorOffset));
  }

  const leftW = Math.max(0, doorCenterX - (-0.5) - doorLocalW / 2);
  const rightW = Math.max(0, 0.5 - (doorCenterX + doorLocalW / 2));
  const singleWinTotal = wall.hasWindow ? Math.max(1, Math.min(3, wall.doorWindowCount || 1)) : 0;
  const { leftWinCnt: singleLeftWinCnt, rightWinCnt: singleRightWinCnt } = resolveSideWindowCounts(
    singleWinTotal,
    leftW,
    rightW,
    doorCenterX,
    typeof wall.doorOffset === 'number' ? 'custom' : wall.type
  );

  return (
    <group
      ref={setRefs}
      position={wall.position}
      rotation={wall.rotation}
      scale={wall.scale}
      onClick={(e) => { e.stopPropagation(); onClick && onClick(e, 'wall'); }}
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true); }}
      onPointerOut={() => setHovered(false)}
    >
      {renderDoorSideSpan(-0.5, -0.5 + leftW, singleLeftWinCnt, 'sgl-left')}
      {renderDoorSideSpan(0.5 - rightW, 0.5, singleRightWinCnt, 'sgl-right')}
      {/* Lintel above door */}
      {!isCapturing && (
        <RoundedBox position={[doorCenterX, 0.5 - topLocalH / 2, 0]} args={[doorLocalW, topLocalH, 1]} radius={0.01} receiveShadow castShadow>
          <meshStandardMaterial {...matProps} />
        </RoundedBox>
      )}
      {/* Crisp Architectural Top Trim */}
      {!isCapturing && (
        <mesh position={[0, 0.502 + getWallDepthBias(wall) * 0.00025, 0]} receiveShadow>
          <boxGeometry args={[1.003, 0.018, 1.015]} />
          <meshStandardMaterial
            color={capColor}
            roughness={0.42}
            transparent={isTransparent}
            opacity={Math.min(1, finalOpacity + 0.15)}
            polygonOffset
            polygonOffsetFactor={matProps.polygonOffsetFactor}
            polygonOffsetUnits={matProps.polygonOffsetUnits}
          />
        </mesh>
      )}
      {/* 3D Architectural Single Door (Supports Wood, Wood+Glass, Wood+Grid, Full Glass & White) */}
      {!isCapturing && (() => {
        const doorH = Math.max(0.2, 1 - topLocalH);
        const doorCenterY = -0.5 + doorH / 2;
        const jambW = Math.max(0.008, 0.065 / wallW);
        const leafW = Math.max(0.02, doorLocalW - jambW * 2);
        const dStyle = wall.doorStyle || 'wood';
        const casingColor = isDoorFocused ? '#38bdf8' : (wall.frameColor || (dStyle === 'glass' ? '#242830' : '#e5e7eb'));
        const casingEmissive = isDoorFocused ? '#0284c7' : '#000000';
        const casingEmissiveInt = isDoorFocused ? 0.35 : 0;
        return (
          <group
            position={[doorCenterX, doorCenterY, 0]}
            onClick={(e) => {
              e.stopPropagation();
              onClick && onClick(e, 'door');
            }}
          >
            <mesh position={[-doorLocalW / 2 + jambW / 2, 0, 0]} castShadow receiveShadow>
              <boxGeometry args={[jambW, doorH, 1.08]} />
              <meshStandardMaterial color={casingColor} emissive={casingEmissive} emissiveIntensity={casingEmissiveInt} roughness={0.45} />
            </mesh>
            <mesh position={[doorLocalW / 2 - jambW / 2, 0, 0]} castShadow receiveShadow>
              <boxGeometry args={[jambW, doorH, 1.08]} />
              <meshStandardMaterial color={casingColor} emissive={casingEmissive} emissiveIntensity={casingEmissiveInt} roughness={0.45} />
            </mesh>
            <mesh position={[0, doorH / 2 - 0.015, 0]} castShadow receiveShadow>
              <boxGeometry args={[doorLocalW + jambW * 0.5, 0.03, 1.08]} />
              <meshStandardMaterial color={casingColor} emissive={casingEmissive} emissiveIntensity={casingEmissiveInt} roughness={0.45} />
            </mesh>
            <AutoDoorPivot
              hingeX={wall.type === 'door_wall_right' ? leafW / 2 : -leafW / 2}
              leafOffsetX={wall.type === 'door_wall_right' ? -leafW / 2 : leafW / 2}
              wallW={wallW}
              wallD={wall.scale?.[2] || 0.35}
              swingDir={wall.type === 'door_wall_right' ? -1 : 1}
            >
              <DoorLeaf3D
                position={[0, 0, 0]}
                leafW={leafW}
                leafH={doorH - 0.02}
                wallW={wallW}
                doorStyle={dStyle}
                doorColor={wall.doorColor}
                frameColor={wall.frameColor}
                handleSide={wall.type === 'door_wall_right' ? -1 : 1}
                finalOpacity={finalOpacity}
              />
            </AutoDoorPivot>
          </group>
        );
      })()}
      {/* 2D Blueprint Single-Door Leaf + 90° Swing Arc (HomeByMe Architectural Style) */}
      {isCapturing && (() => {
        const wallD = Math.max(0.1, wall.scale?.[2] || 0.35);
        const hingeX = doorCenterX - doorLocalW / 2;
        const leafLocalX = Math.max(0.008, 0.08 / wallW);
        const leafLocalZ = (doorLocalW * wallW) / wallD;
        const arcPts = buildDoorArcPoints(hingeX, 0.5, doorLocalW, leafLocalZ, 0, Math.PI / 2, 0.49, 24);
        return (
          <>
            {/* Warm wooden threshold sill */}
            <mesh position={[doorCenterX, 0.44, 0]}>
              <boxGeometry args={[doorLocalW, 0.04, 0.96]} />
              <meshBasicMaterial color="#e5d4b7" />
            </mesh>
            <mesh position={[hingeX + leafLocalX / 2, 0.49, 0.5 + leafLocalZ / 2]}>
              <boxGeometry args={[leafLocalX, 0.05, leafLocalZ]} />
              <meshBasicMaterial color="#1e293b" />
            </mesh>
            <Line points={arcPts} color="#334155" lineWidth={1.6} />
          </>
        );
      })()}
    </group>
  );
});

/* ─────────────────────────────────────────────────────────────────────────
   Architectural Wall Alignment Guides, Magnetic Endpoint Snap & Seamless Corner Joints
───────────────────────────────────────────────────────────────────────── */
const NON_STRUCTURAL_WALL_TYPES = new Set(['room', 'custom_group', 'furniture', 'text_label']);

function isStructuralWallItem(w) {
  if (!w || w.hidden) return false;
  return !NON_STRUCTURAL_WALL_TYPES.has(w.type);
}

function getWallSegment2D(wall, posOverride = null, rotOverride = null, scaleOverride = null) {
  const px = posOverride ? posOverride[0] : (wall.position?.[0] || 0);
  const py = posOverride ? posOverride[1] : (wall.position?.[1] || 2);
  const pz = posOverride ? posOverride[2] : (wall.position?.[2] || 0);
  const rawRy = rotOverride ? rotOverride[1] : (wall.rotation?.[1] || 0);
  const rawX = Math.abs(scaleOverride ? scaleOverride[0] : (wall.scale?.[0] || 1));
  const h = Math.abs(scaleOverride ? scaleOverride[1] : (wall.scale?.[1] || 4));
  const rawZ = Math.abs(scaleOverride ? scaleOverride[2] : (wall.scale?.[2] || 0.35));

  // Support both canonical X-aligned walls (scale[0] >= scale[2]) and legacy Z-aligned walls (scale[2] > scale[0], e.g. [0.35, 4, 8.65])
  const isZMajor = rawZ > rawX * 1.05;
  const len = isZMajor ? rawZ : rawX;
  const thick = isZMajor ? rawX : rawZ;
  const ry = isZMajor ? rawRy - Math.PI / 2 : rawRy;

  const dirX = Math.cos(ry);
  const dirZ = -Math.sin(ry);
  const halfL = len / 2;

  return {
    id: wall.id,
    cx: px,
    cy: py,
    cz: pz,
    ry,
    len,
    h,
    thick,
    dirX,
    dirZ,
    ax: px - dirX * halfL,
    az: pz - dirZ * halfL,
    bx: px + dirX * halfL,
    bz: pz + dirZ * halfL,
    wall,
  };
}

function flattenStructuralWalls(wallsList) {
  const out = [];
  for (const w of wallsList || []) {
    if (!w || w.hidden) continue;
    if (w.type === 'custom_group' && Array.isArray(w.children)) {
      const gx = w.position?.[0] || 0;
      const gy = w.position?.[1] || 0;
      const gz = w.position?.[2] || 0;
      const gry = w.rotation?.[1] || 0;
      const cosR = Math.cos(gry);
      const sinR = Math.sin(gry);
      for (const c of w.children) {
        if (!isStructuralWallItem(c)) continue;
        const lx = c.position?.[0] || 0;
        const ly = c.position?.[1] || 0;
        const lz = c.position?.[2] || 0;
        const wx = gx + lx * cosR + lz * sinR;
        const wz = gz - lx * sinR + lz * cosR;
        const wry = gry + (c.rotation?.[1] || 0);
        out.push(getWallSegment2D(c, [wx, gy + ly, wz], [0, wry, 0], c.scale));
      }
    } else if (isStructuralWallItem(w)) {
      out.push(getWallSegment2D(w));
    }
  }
  return out;
}

function projectPointToSegment2D(px, pz, seg) {
  const vx = seg.bx - seg.ax;
  const vz = seg.bz - seg.az;
  const lenSq = vx * vx + vz * vz;
  if (lenSq < 1e-6) return { x: seg.ax, z: seg.az, t: 0, dist: Math.hypot(px - seg.ax, pz - seg.az) };
  const t = Math.max(0, Math.min(1, ((px - seg.ax) * vx + (pz - seg.az) * vz) / lenSq));
  const qx = seg.ax + t * vx;
  const qz = seg.az + t * vz;
  return { x: qx, z: qz, t, dist: Math.hypot(px - qx, pz - qz) };
}

function computeWallSnapAndGuides(activeWall, candidatePos, candidateRot, candidateScale, allWalls, snapEnabled = true) {
  const guides = [];
  const snapPoints = [];
  let snappedX = candidatePos[0];
  let snappedZ = candidatePos[2];

  if (!isStructuralWallItem(activeWall)) {
    return { x: snappedX, z: snappedZ, guides, snapPoints };
  }

  const others = flattenStructuralWalls(allWalls).filter((s) => s.id !== activeWall.id);
  if (others.length === 0) {
    return { x: snappedX, z: snappedZ, guides, snapPoints };
  }

  const cur = getWallSegment2D(activeWall, [snappedX, candidatePos[1], snappedZ], candidateRot, candidateScale);
  const ENDPOINT_SNAP_DIST = snapEnabled ? 0.55 : 0.30;
  const TJUNCTION_SNAP_DIST = snapEnabled ? 0.45 : 0.24;
  const ALIGN_DIST = snapEnabled ? 0.42 : 0.22;

  // 1. Magnetic Endpoint-to-Endpoint Snap (L-corner / Inline Seamless Join)
  let bestEndSnap = null;
  const curEnds = [
    { x: cur.ax, z: cur.az },
    { x: cur.bx, z: cur.bz },
  ];

  for (const other of others) {
    const otherEnds = [
      { x: other.ax, z: other.az },
      { x: other.bx, z: other.bz },
    ];
    for (const ce of curEnds) {
      for (const oe of otherEnds) {
        const d = Math.hypot(ce.x - oe.x, ce.z - oe.z);
        if (d <= ENDPOINT_SNAP_DIST && (!bestEndSnap || d < bestEndSnap.dist)) {
          bestEndSnap = {
            dist: d,
            dx: oe.x - ce.x,
            dz: oe.z - ce.z,
            point: [oe.x, oe.z],
          };
        }
      }
      // Also check T-junction snap onto other wall's centerline
      const proj = projectPointToSegment2D(ce.x, ce.z, other);
      if (proj.t > 0.04 && proj.t < 0.96 && proj.dist <= TJUNCTION_SNAP_DIST) {
        const weightedDist = proj.dist + 0.05; // slightly prefer exact corner endpoint
        if (!bestEndSnap || weightedDist < bestEndSnap.dist) {
          bestEndSnap = {
            dist: weightedDist,
            dx: proj.x - ce.x,
            dz: proj.z - ce.z,
            point: [proj.x, proj.z],
          };
        }
      }
    }
  }

  if (bestEndSnap) {
    snappedX += bestEndSnap.dx;
    snappedZ += bestEndSnap.dz;
    snapPoints.push(bestEndSnap.point);
  }

  // Recompute after endpoint snap to check crisp X / Z alignment guides
  const post = getWallSegment2D(activeWall, [snappedX, candidatePos[1], snappedZ], candidateRot, candidateScale);
  const postXs = [post.cx, post.ax, post.bx];
  const postZs = [post.cz, post.az, post.bz];

  let bestAlignX = null;
  let bestAlignZ = null;

  for (const other of others) {
    const otherXs = [other.cx, other.ax, other.bx];
    const otherZs = [other.cz, other.az, other.bz];

    for (const px of postXs) {
      for (const ox of otherXs) {
        const diff = Math.abs(px - ox);
        if (diff <= ALIGN_DIST && (!bestAlignX || diff < bestAlignX.diff)) {
          bestAlignX = {
            diff,
            dx: ox - px,
            x: ox,
            minZ: Math.min(post.az, post.bz, other.az, other.bz) - 1.8,
            maxZ: Math.max(post.az, post.bz, other.az, other.bz) + 1.8,
          };
        }
      }
    }

    for (const pz of postZs) {
      for (const oz of otherZs) {
        const diff = Math.abs(pz - oz);
        if (diff <= ALIGN_DIST && (!bestAlignZ || diff < bestAlignZ.diff)) {
          bestAlignZ = {
            diff,
            dz: oz - pz,
            z: oz,
            minX: Math.min(post.ax, post.bx, other.ax, other.bx) - 1.8,
            maxX: Math.max(post.ax, post.bx, other.ax, other.bx) + 1.8,
          };
        }
      }
    }
  }

  if (bestAlignX) {
    if (!bestEndSnap) snappedX += bestAlignX.dx;
    guides.push({
      axis: 'x',
      points: [[bestAlignX.x, 0.12, bestAlignX.minZ], [bestAlignX.x, 0.12, bestAlignX.maxZ]],
      color: '#0ea5e9',
    });
  }
  if (bestAlignZ) {
    if (!bestEndSnap) snappedZ += bestAlignZ.dz;
    guides.push({
      axis: 'z',
      points: [[bestAlignZ.minX, 0.12, bestAlignZ.z], [bestAlignZ.maxX, 0.12, bestAlignZ.z]],
      color: '#ec4899',
    });
  }

  return { x: snappedX, z: snappedZ, guides, snapPoints };
}

function WallAlignmentGuidesOverlay({ guideState }) {
  if (!guideState) return null;
  const { guides = [], snapPoints = [] } = guideState;
  if (guides.length === 0 && snapPoints.length === 0) return null;

  return (
    <group>
      {guides.map((g, i) => (
        <React.Fragment key={`guide-${i}`}>
          {/* Floor-level crisp dashed CAD alignment line */}
          <Line
            points={g.points}
            color={g.color}
            lineWidth={2.6}
            dashed
            dashSize={0.35}
            gapSize={0.2}
            transparent
            opacity={0.95}
          />
          {/* Top-wall-level alignment guide rail for clear 3D alignment reading */}
          <Line
            points={g.points.map(([x, , z]) => [x, 4.06, z])}
            color={g.color}
            lineWidth={1.8}
            dashed
            dashSize={0.35}
            gapSize={0.22}
            transparent
            opacity={0.75}
          />
        </React.Fragment>
      ))}
      {snapPoints.map(([sx, sz], idx) => (
        <group key={`snap-${idx}`} position={[sx, 0.1, sz]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.2, 0.3, 32]} />
            <meshBasicMaterial color="#10b981" side={2} transparent opacity={0.9} depthWrite={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* Seamless Corner & T-Junction Architectural Fillers so connected walls look 100% solid & gap-free */
function WallCornerJoints({ walls, isCapturing = false }) {
  const joints = React.useMemo(() => {
    const segs = flattenStructuralWalls(walls).filter(
      (s) => s.wall?.type !== 'glass_wall' && s.wall?.materialPreset !== 'glass_frosted'
    );
    if (segs.length < 2) return [];

    const found = [];
    const addJoint = (x, z, wallA, wallB) => {
      // Deduplicate joints within 0.25m of an already-added corner filler
      for (const existing of found) {
        if (Math.hypot(existing.x - x, existing.z - z) < 0.25) return;
      }
      const h = Math.max(wallA.h, wallB.h);
      const thick = Math.min(Math.max(wallA.thick, wallB.thick), 1.0);
      const cy = wallA.cy;
      found.push({
        key: `${Math.round(x * 20)}_${Math.round(z * 20)}`,
        x,
        cy,
        z,
        h,
        thick,
        refWall: wallA.wall,
      });
    };

    for (let i = 0; i < segs.length; i++) {
      const a = segs[i];
      const aEnds = [[a.ax, a.az], [a.bx, a.bz]];
      for (let j = i + 1; j < segs.length; j++) {
        const b = segs[j];
        const bEnds = [[b.ax, b.az], [b.bx, b.bz]];

        // Check endpoint-to-endpoint L-corners / inline joins using exact centerline intersection
        let matched = false;
        const det = a.dirX * b.dirZ - a.dirZ * b.dirX;
        for (const [ax, az] of aEnds) {
          for (const [bx, bz] of bEnds) {
            const dist = Math.hypot(ax - bx, az - bz);
            if (dist <= Math.max(a.thick, b.thick) * 1.15) {
              let jx = (ax + bx) / 2;
              let jz = (az + bz) / 2;
              // If walls are non-parallel (L-corner), snap joint to exact centerline intersection
              if (Math.abs(det) > 0.25) {
                const tA = ((b.cx - a.cx) * b.dirZ - (b.cz - a.cz) * b.dirX) / det;
                const ix = a.cx + tA * a.dirX;
                const iz = a.cz + tA * a.dirZ;
                if (Math.hypot(ix - jx, iz - jz) <= Math.max(a.thick, b.thick) * 1.25) {
                  jx = ix;
                  jz = iz;
                }
              }
              addJoint(jx, jz, a, b);
              matched = true;
            }
          }
        }
        if (matched) continue;

        // Check T-junctions (endpoint of A touching body of B, or B touching A)
        for (const [ax, az] of aEnds) {
          const proj = projectPointToSegment2D(ax, az, b);
          if (proj.t > 0.02 && proj.t < 0.98 && proj.dist <= Math.max(a.thick, b.thick) * 1.05) {
            addJoint(proj.x, proj.z, a, b);
          }
        }
        for (const [bx, bz] of bEnds) {
          const proj = projectPointToSegment2D(bx, bz, a);
          if (proj.t > 0.02 && proj.t < 0.98 && proj.dist <= Math.max(a.thick, b.thick) * 1.05) {
            addJoint(proj.x, proj.z, b, a);
          }
        }
      }
    }
    return found;
  }, [walls]);

  if (joints.length === 0) return null;

  return (
    <group>
      {joints.map((j) => {
        const matProps = isCapturing
          ? { color: '#4b5563', roughness: 0.92, metalness: 0.05 }
          : getWallMatProps(j.refWall, false, false);
        const capColor = getWallCapColor(j.refWall, false);
        const isOpaque = (matProps.opacity ?? 1) >= 0.99;
        return (
          <group key={j.key} position={[j.x, j.cy, j.z]}>
            {/* Solid flush corner column matching exact wall thickness & height */}
            <mesh castShadow={!isCapturing} receiveShadow>
              <boxGeometry args={[j.thick, j.h - 0.002, j.thick]} />
              <meshStandardMaterial {...matProps} polygonOffset polygonOffsetFactor={1} polygonOffsetUnits={2} />
            </mesh>
            {/* Matching architectural top cap trim (exact same height as WallBlock/DoorWallBlock) */}
            {!isCapturing && (
              <mesh position={[0, j.h * 0.502, 0]} receiveShadow>
                <boxGeometry args={[j.thick * 1.015, j.h * 0.018, j.thick * 1.015]} />
                <meshStandardMaterial color={capColor} roughness={0.42} polygonOffset polygonOffsetFactor={1} polygonOffsetUnits={2} />
              </mesh>
            )}
            {/* Matching bottom baseboard plinth */}
            {!isCapturing && isOpaque && (
              <mesh position={[0, -j.h * 0.478, 0]} receiveShadow>
                <boxGeometry args={[j.thick * 1.06, j.h * 0.042, j.thick * 1.06]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.48} polygonOffset polygonOffsetFactor={1} polygonOffsetUnits={2} />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
   Wall Block Wrapper With TransformControls
───────────────────────────────────────────────────────────────────────── */
function WallBlockWithTransform({ wall, allWalls = [], isSelected, selectedObj, selectedForGroup = [], editMode, activeTab, setSelectedObj, transformMode, setWalls, orbitRef, isCapturing, snapEnabled = true, onAlignmentGuidesChange = null }) {
  const wallRef = useRef();

  useEffect(() => {
    if (!window.iotWallRefs) window.iotWallRefs = {};
    window.iotWallRefs[wall.id] = wallRef.current;
    return () => { if (window.iotWallRefs) delete window.iotWallRefs[wall.id]; };
  }, [wall.id]);

  const dragStartData = useRef(null);
  const isDragging = useRef(false);
  const lastGuideSigRef = useRef('');

  useFrame(() => {
    if (!isDragging.current || !dragStartData.current || !wallRef.current) return;

    const { GizmoInitialPos, GizmoInitialRot, GizmoInitialScale, initialPositions } = dragStartData.current;
    const t = wallRef.current;

    // Magnetic wall endpoint snap + CAD alignment guide lines when translating a single wall
    if (transformMode === 'translate' && selectedForGroup.length <= 1 && isStructuralWallItem(wall)) {
      const snapRes = computeWallSnapAndGuides(
        wall,
        [t.position.x, t.position.y, t.position.z],
        [t.rotation.x, t.rotation.y, t.rotation.z],
        [t.scale.x, t.scale.y, t.scale.z],
        allWalls,
        snapEnabled
      );
      if (Math.abs(snapRes.x - t.position.x) > 1e-4 || Math.abs(snapRes.z - t.position.z) > 1e-4) {
        t.position.x = snapRes.x;
        t.position.z = snapRes.z;
      }
      if (onAlignmentGuidesChange) {
        const sig = JSON.stringify({ g: snapRes.guides, s: snapRes.snapPoints });
        if (sig !== lastGuideSigRef.current) {
          lastGuideSigRef.current = sig;
          onAlignmentGuidesChange(
            snapRes.guides.length > 0 || snapRes.snapPoints.length > 0
              ? { guides: snapRes.guides, snapPoints: snapRes.snapPoints }
              : null
          );
        }
      }
    }

    const dx = t.position.x - GizmoInitialPos.x;
    const dy = t.position.y - GizmoInitialPos.y;
    const dz = t.position.z - GizmoInitialPos.z;

    const drx = t.rotation.x - GizmoInitialRot.x;
    const dry = t.rotation.y - GizmoInitialRot.y;
    const drz = t.rotation.z - GizmoInitialRot.z;

    const dsx = t.scale.x - GizmoInitialScale.x;
    const dsy = t.scale.y - GizmoInitialScale.y;
    const dsz = t.scale.z - GizmoInitialScale.z;

    if (window.iotWallRefs) {
      selectedForGroup.forEach(id => {
        if (id === wall.id) return;
        const mesh = window.iotWallRefs[id];
        const init = initialPositions[id];
        if (mesh && init) {
          mesh.position.set(init.position.x + dx, init.position.y + dy, init.position.z + dz);
          mesh.rotation.set(init.rotation.x + drx, init.rotation.y + dry, init.rotation.z + drz);
          mesh.scale.set(init.scale.x + dsx, init.scale.y + dsy, init.scale.z + dsz);
          mesh.updateMatrixWorld(true);
        }
      });
    }
  });

  const handleMouseUp = (e) => {
    if (!wallRef.current) return;
    const t = wallRef.current;

    // Calculate deltas
    const dx = t.position.x - wall.position[0];
    const dy = t.position.y - wall.position[1];
    const dz = t.position.z - wall.position[2];

    const drx = t.rotation.x - wall.rotation[0];
    const dry = t.rotation.y - wall.rotation[1];
    const drz = t.rotation.z - wall.rotation[2];

    const dsx = t.scale.x - wall.scale[0];
    const dsy = t.scale.y - wall.scale[1];
    const dsz = t.scale.z - wall.scale[2];

    const isGroupDrag = selectedForGroup.includes(wall.id);

    setWalls(prev => prev.map(w => {
      // Top-level exact match
      if (w.id === wall.id) {
        return {
          ...w,
          position: [t.position.x, t.position.y, t.position.z],
          rotation: [t.rotation.x, t.rotation.y, t.rotation.z],
          scale: [t.scale.x, t.scale.y, t.scale.z],
        };
      }

      // Top-level grouped match
      if (isGroupDrag && selectedForGroup.includes(w.id)) {
        return {
          ...w,
          position: [w.position[0] + dx, w.position[1] + dy, w.position[2] + dz],
          rotation: [w.rotation[0] + drx, w.rotation[1] + dry, w.rotation[2] + drz],
          scale: [w.scale[0] + dsx, w.scale[1] + dsy, w.scale[2] + dsz],
        };
      }

      // Check children
      if (w.type === 'custom_group' && w.children) {
        let changed = false;
        const newChildren = w.children.map(c => {
          if (c.id === wall.id) {
            // This shouldn't happen for WallBlockWithTransform, but just in case
            changed = true;
            return {
              ...c,
              position: [t.position.x, t.position.y, t.position.z],
              rotation: [t.rotation.x, t.rotation.y, t.rotation.z],
              scale: [t.scale.x, t.scale.y, t.scale.z],
            };
          }
          if (isGroupDrag && selectedForGroup.includes(c.id)) {
            changed = true;
            return {
              ...c,
              position: [c.position[0] + dx, c.position[1] + dy, c.position[2] + dz],
              rotation: [c.rotation[0] + drx, c.rotation[1] + dry, c.rotation[2] + drz],
              scale: [c.scale[0] + dsx, c.scale[1] + dsy, c.scale[2] + dsz],
            };
          }
          return c;
        });
        if (changed) return { ...w, children: newChildren };
      }

      return w;
    }));
  };

  // Sync external state (Properties Panel) to the 3D object directly
  useEffect(() => {
    if (wallRef.current) {
      wallRef.current.position.set(...wall.position);
      wallRef.current.rotation.set(...wall.rotation);
      wallRef.current.scale.set(...wall.scale);
    }
  }, [wall.position, wall.rotation, wall.scale]);

  // Limit gizmo rendering to strictly 1 object, and ONLY if <= 1 item selected in group
  let primaryId = selectedObj?.id;
  if (!primaryId && selectedForGroup.length === 1) primaryId = selectedForGroup[0];
  const showGizmo = isSelected && selectedForGroup.length <= 1 && primaryId === wall.id;

  const [liveWindowOffsets, setLiveWindowOffsets] = useState(null);
  const effectiveWall =
    liveWindowOffsets !== null
      ? { ...wall, windowOffsets: liveWindowOffsets, windowOffset: liveWindowOffsets[0] || 0 }
      : wall;

  const commitWindowOffsets = (nextOffsets) => {
    setLiveWindowOffsets(null);
    setWalls((prev) =>
      prev.map((w) =>
        w.id === wall.id
          ? { ...w, windowOffsets: nextOffsets, windowOffset: nextOffsets?.[0] || 0 }
          : w
      )
    );
  };

  return (
    <>
      {wall.type === 'room' ? (
        <RoomGroupBlock
          ref={wallRef}
          wall={wall}
          isSelected={isSelected}
          onClick={() => { if (editMode) setSelectedObj({ type: 'wall', id: wall.id }) }}
          isCapturing={isCapturing}
        />
      ) : wall.type === 'custom_group' ? (
        <>
          <CustomGroupBlock
            ref={wallRef}
            wall={wall}
            isSelected={isSelected}
            selectedObj={selectedObj}
            selectedForGroup={selectedForGroup}
            editMode={editMode}
            activeTab={activeTab}
            setSelectedObj={setSelectedObj}
            onClick={() => { if (editMode) setSelectedObj({ type: 'wall', id: wall.id }) }}
            isCapturing={isCapturing}
          />
          {wall.children && wall.children.map(child => {
            if (selectedObj?.id === child.id || selectedForGroup.includes(child.id)) {
              return (
                <ChildInGroupTransform
                  key={`child-transform-${child.id}`}
                  child={child}
                  parentGroup={wall}
                  transformMode={transformMode}
                  setWalls={setWalls}
                  orbitRef={orbitRef}
                  selectedForGroup={selectedForGroup}
                  selectedObj={selectedObj}
                />
              );
            }
            return null;
          })}
        </>
      ) : isArchSpecialType(wall.type) ? (
        <DoorWallBlock
          ref={wallRef}
          wall={effectiveWall}
          isSelected={isSelected}
          selectedPart={isSelected ? (selectedObj?.part || null) : null}
          onClick={(_e, part) => {
            if (editMode) {
              setSelectedObj({ type: 'wall', id: wall.id, ...(part ? { part } : {}) });
            }
          }}
          isCapturing={isCapturing}
        />
      ) : wall.type === 'furniture' ? (
        <FurnitureBlock
          ref={wallRef}
          wall={wall}
          isSelected={isSelected}
          onClick={() => { if (editMode) setSelectedObj({ type: 'wall', id: wall.id }) }}
        />
      ) : wall.type === 'text_label' ? (
        <TextLabelBlock
          ref={wallRef}
          wall={wall}
          isSelected={isSelected}
          onClick={() => { if (editMode) setSelectedObj({ type: 'wall', id: wall.id }) }}
          isCapturing={isCapturing}
        />
      ) : (
        <WallBlock
          ref={wallRef}
          wall={wall}
          isSelected={isSelected}
          onClick={() => { if (editMode) setSelectedObj({ type: 'wall', id: wall.id }) }}
          isCapturing={isCapturing}
        />
      )}
      {!wall.locked && showGizmo && wallRef.current && WINDOW_DRAG_TYPES.has(wall.type) && (
        <WindowPositionHandles
          object={wallRef.current}
          wall={effectiveWall}
          orbitRef={orbitRef}
          onPreview={setLiveWindowOffsets}
          onCommit={commitWindowOffsets}
        />
      )}
      {!wall.locked && showGizmo && transformMode === 'scale' && wallRef.current && !['room', 'custom_group', 'text_label', 'furniture'].includes(wall.type) && (
        <WallResizeHandles
          object={wallRef.current}
          wall={wall}
          allWalls={allWalls}
          snapEnabled={snapEnabled}
          orbitRef={orbitRef}
          onCommit={handleMouseUp}
          onAlignmentGuidesChange={onAlignmentGuidesChange}
        />
      )}
      {!wall.locked && showGizmo && transformMode !== 'select' && transformMode !== 'camera' && wallRef.current && !(transformMode === 'scale' && !['room', 'custom_group', 'text_label', 'furniture'].includes(wall.type)) && (
        <DragTransformControls
          object={wallRef.current}
          mode={transformMode}
          translationSnap={0.25}
          rotationSnap={Math.PI / 12}
          scaleSnap={0.25}
          showY={transformMode === 'rotate' ? true : false}
          showX={transformMode !== 'rotate'}
          showZ={transformMode !== 'rotate'}
          onDraggingChanged={(e) => {
            if (orbitRef.current) orbitRef.current.enabled = !e.value;
            isDragging.current = e.value;
            if (e.value) {
              const initialPositions = {};
              if (window.iotWallRefs) {
                selectedForGroup.forEach(id => {
                  const mesh = window.iotWallRefs[id];
                  if (mesh) {
                    initialPositions[id] = {
                      position: mesh.position.clone(),
                      rotation: mesh.rotation.clone(),
                      scale: mesh.scale.clone()
                    };
                  }
                });
              }
              dragStartData.current = {
                GizmoInitialPos: wallRef.current.position.clone(),
                GizmoInitialRot: wallRef.current.rotation.clone(),
                GizmoInitialScale: wallRef.current.scale.clone(),
                initialPositions
              };
            } else {
              dragStartData.current = null;
              lastGuideSigRef.current = '';
              if (onAlignmentGuidesChange) onAlignmentGuidesChange(null);
              handleMouseUp();
            }
          }}
        />
      )}
    </>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
   Device Node With Transform
───────────────────────────────────────────────────────────────────────── */
function DeviceNodeWithTransform({ dev, isSelected, editMode, activeTab, setSelectedObj, transformMode, orbitRef, onPlaceDevice, isCapturing, hudConfig = DEFAULT_DEVICE_HUD_CONFIG, onUpdateHudConfig = null, activeWidgetId = null, onSelectWidget = null, onRefreshDevices = null }) {
  const devRef = useRef();

  const handleMouseUp = () => {
    if (!devRef.current) return;
    const t = devRef.current;
    onPlaceDevice(
      dev.id,
      [t.position.x, t.position.y, t.position.z],
      [t.rotation.x, t.rotation.y, t.rotation.z],
      [t.scale.x, t.scale.y, t.scale.z]
    );
  };

  useEffect(() => {
    if (devRef.current && dev.broker_config) {
      if (dev.broker_config.position) devRef.current.position.set(...dev.broker_config.position);
      if (dev.broker_config.rotation) devRef.current.rotation.set(...dev.broker_config.rotation);
      if (dev.broker_config.scale) devRef.current.scale.set(...dev.broker_config.scale);
    }
  }, [dev.broker_config]);

  return (
    <>
      <group
        ref={devRef}
        position={dev.broker_config?.position}
        rotation={dev.broker_config?.rotation || [0, 0, 0]}
        scale={dev.broker_config?.scale || [1, 1, 1]}
      >
        <SmartDeviceNode
          device={dev}
          position={[0, 0, 0]}
          isEditMode={editMode}
          isSelected={isSelected}
          onClick={() => { if (editMode) setSelectedObj({ type: 'device', id: dev.id }) }}
          isCapturing={isCapturing}
          hudConfig={hudConfig}
          onUpdateHudConfig={onUpdateHudConfig}
          orbitRef={orbitRef}
          activeWidgetId={activeWidgetId}
          onSelectWidget={onSelectWidget}
          onRefreshDevices={onRefreshDevices}
        />
      </group>
      {isSelected && transformMode !== 'select' && transformMode !== 'camera' && devRef.current && (
        <TransformControls
          object={devRef.current}
          mode={transformMode}
          showY={transformMode === 'rotate'}
          showX={transformMode !== 'rotate'}
          showZ={transformMode !== 'rotate'}
          onMouseUp={handleMouseUp}
          onDraggingChanged={(e) => {
            if (orbitRef.current) orbitRef.current.enabled = !e.value;
          }}
        />
      )}
    </>
  );
}

function MultiSelectGizmo({ selectedForGroup, walls, transformMode, setWalls, orbitRef }) {
  const dummyRef = useRef();
  const [centerPos, setCenterPos] = useState(null);

  useEffect(() => {
    if (selectedForGroup.length < 2) {
      setCenterPos(null);
      return;
    }

    let cx = 0, cy = 0, cz = 0;
    let count = 0;

    if (window.iotWallRefs) {
      selectedForGroup.forEach(id => {
        const mesh = window.iotWallRefs[id];
        if (mesh) {
          const pos = new THREE.Vector3();
          mesh.getWorldPosition(pos);
          cx += pos.x;
          cy += pos.y;
          cz += pos.z;
          count++;
        }
      });
    }

    if (count > 0) {
      setCenterPos([cx / count, cy / count, cz / count]);
    }
  }, [selectedForGroup, walls]);

  const dragStartData = useRef(null);
  const isDragging = useRef(false);

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useFrame(() => {
    if (!isDragging.current || !dragStartData.current || !dummyRef.current) return;

    const { GizmoInitialPos, GizmoInitialRot, GizmoInitialScale, initialPositions } = dragStartData.current;
    const t = dummyRef.current;

    const dx = t.position.x - GizmoInitialPos.x;
    const dy = t.position.y - GizmoInitialPos.y;
    const dz = t.position.z - GizmoInitialPos.z;

    const drx = t.rotation.x - GizmoInitialRot.x;
    const dry = t.rotation.y - GizmoInitialRot.y;
    const drz = t.rotation.z - GizmoInitialRot.z;

    const dsx = t.scale.x - GizmoInitialScale.x;
    const dsy = t.scale.y - GizmoInitialScale.y;
    const dsz = t.scale.z - GizmoInitialScale.z;

    if (window.iotWallRefs) {
      selectedForGroup.forEach(id => {
        const mesh = window.iotWallRefs[id];
        const init = initialPositions[id];
        if (mesh && init) {
          mesh.position.set(init.position.x + dx, init.position.y + dy, init.position.z + dz);
          mesh.rotation.set(init.rotation.x + drx, init.rotation.y + dry, init.rotation.z + drz);
          mesh.scale.set(init.scale.x + dsx, init.scale.y + dsy, init.scale.z + dsz);
          mesh.updateMatrixWorld(true);
        }
      });
    }
  });

  if (!centerPos || selectedForGroup.length < 2) return null;

  return (
    <>
      <group ref={dummyRef} position={centerPos} />
      {mounted && dummyRef.current && transformMode !== 'select' && transformMode !== 'camera' && (
        <DragTransformControls
          object={dummyRef.current}
          mode={transformMode}
          showY={transformMode === 'rotate' ? true : false}
          showX={transformMode !== 'rotate'}
          showZ={transformMode !== 'rotate'}
          onDraggingChanged={(e) => {
            if (orbitRef.current) orbitRef.current.enabled = !e.value;
            isDragging.current = e.value;
            if (e.value) {
              const initialPositions = {};
              if (window.iotWallRefs) {
                selectedForGroup.forEach(id => {
                  const mesh = window.iotWallRefs[id];
                  if (mesh) {
                    initialPositions[id] = {
                      position: mesh.position.clone(),
                      rotation: mesh.rotation.clone(),
                      scale: mesh.scale.clone()
                    };
                  }
                });
              }
              dragStartData.current = {
                GizmoInitialPos: dummyRef.current.position.clone(),
                GizmoInitialRot: dummyRef.current.rotation.clone(),
                GizmoInitialScale: dummyRef.current.scale.clone(),
                initialPositions
              };
            } else {
              if (!dragStartData.current) return;
              const { GizmoInitialPos, GizmoInitialRot, GizmoInitialScale } = dragStartData.current;
              const t = dummyRef.current;

              const dx = t.position.x - GizmoInitialPos.x;
              const dy = t.position.y - GizmoInitialPos.y;
              const dz = t.position.z - GizmoInitialPos.z;

              const drx = t.rotation.x - GizmoInitialRot.x;
              const dry = t.rotation.y - GizmoInitialRot.y;
              const drz = t.rotation.z - GizmoInitialRot.z;

              const dsx = t.scale.x - GizmoInitialScale.x;
              const dsy = t.scale.y - GizmoInitialScale.y;
              const dsz = t.scale.z - GizmoInitialScale.z;

              setWalls(prev => prev.map(w => {
                let changed = false;
                let newW = { ...w };

                if (selectedForGroup.includes(w.id)) {
                  newW.position = [w.position[0] + dx, w.position[1] + dy, w.position[2] + dz];
                  newW.rotation = [w.rotation[0] + drx, w.rotation[1] + dry, w.rotation[2] + drz];
                  newW.scale = [w.scale[0] + dsx, w.scale[1] + dsy, w.scale[2] + dsz];
                  changed = true;
                }

                if (w.type === 'custom_group' && w.children) {
                  let childChanged = false;
                  const newChildren = w.children.map(c => {
                    if (selectedForGroup.includes(c.id)) {
                      childChanged = true;
                      return {
                        ...c,
                        position: [(c.position?.[0] || 0) + dx, (c.position?.[1] || 0) + dy, (c.position?.[2] || 0) + dz],
                        rotation: [(c.rotation?.[0] || 0) + drx, (c.rotation?.[1] || 0) + dry, (c.rotation?.[2] || 0) + drz],
                        scale: [(c.scale?.[0] || 1) + dsx, (c.scale?.[1] || 1) + dsy, (c.scale?.[2] || 1) + dsz],
                      };
                    }
                    return c;
                  });
                  if (childChanged) {
                    newW.children = newChildren;
                    changed = true;
                  }
                }

                return changed ? newW : w;
              }));

              dragStartData.current = null;
            }
          }}
        />
      )}
    </>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
   Top-down Camera Controller for Sidebar Widget Preview
───────────────────────────────────────────────────────────────────────── */
function TopDownCameraController({ isSidebarPreview, walls, orbitRef }) {
  const { camera, invalidate } = useThree();

  useEffect(() => {
    if (!isSidebarPreview) return;

    let minX = -5, maxX = 5, minZ = -5, maxZ = 5;
    let found = false;

    if (Array.isArray(walls) && walls.length > 0) {
      walls.forEach((w) => {
        if (w.position) {
          const px = w.position[0] || 0;
          const pz = w.position[2] || 0;
          const sx = (w.scale?.[0] || 1) / 2;
          const sz = (w.scale?.[2] || 1) / 2;
          if (!found) {
            minX = px - sx; maxX = px + sx;
            minZ = pz - sz; maxZ = pz + sz;
            found = true;
          } else {
            minX = Math.min(minX, px - sx); maxX = Math.max(maxX, px + sx);
            minZ = Math.min(minZ, pz - sz); maxZ = Math.max(maxZ, pz + sz);
          }
        }
        if (w.type === 'custom_group' && Array.isArray(w.children)) {
          w.children.forEach((c) => {
            if (c.position) {
              const px = (w.position?.[0] || 0) + (c.position[0] || 0);
              const pz = (w.position?.[2] || 0) + (c.position[2] || 0);
              const sx = (c.scale?.[0] || 1) / 2;
              const sz = (c.scale?.[2] || 1) / 2;
              if (!found) {
                minX = px - sx; maxX = px + sx;
                minZ = pz - sz; maxZ = pz + sz;
                found = true;
              } else {
                minX = Math.min(minX, px - sx); maxX = Math.max(maxX, px + sx);
                minZ = Math.min(minZ, pz - sz); maxZ = Math.max(maxZ, pz + sz);
              }
            }
          });
        }
      });
    }

    const centerX = (minX + maxX) / 2;
    const centerZ = (minZ + maxZ) / 2;
    const spanX = Math.max(12, maxX - minX);
    const spanZ = Math.max(12, maxZ - minZ);
    const maxSpan = Math.max(spanX, spanZ);

    // Framing isometric top-down view so entire room is visible without awkward cuts
    const targetY = Math.max(20, maxSpan * 1.4);
    const targetX = centerX + targetY * 0.45;
    const targetZ = centerZ + targetY * 0.55;

    camera.position.set(targetX, targetY, targetZ);
    camera.lookAt(centerX, 0, centerZ);
    camera.updateProjectionMatrix();

    if (orbitRef?.current) {
      orbitRef.current.target.set(centerX, 0, centerZ);
      orbitRef.current.update();
    }
    invalidate();
  }, [isSidebarPreview, walls, camera, orbitRef, invalidate]);

  return null;
}

/* ─────────────────────────────────────────────────────────────────────────
   3D Architectural Dimension Ruler Lines (Penggaris CAD)
   Computes the outer bounding box of all visible walls and draws cyan
   dimension lines with perpendicular end-ticks & meter labels (e.g. 10.0 m, 8.5 m)
───────────────────────────────────────────────────────────────────────── */
function RoomDimensionRuler({ walls, visible, isBlueprint = false }) {
  const bounds = React.useMemo(() => {
    if (!visible || !Array.isArray(walls) || walls.length === 0) return null;
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    let found = false;

    const addBox = (px, pz, sx, sz, rotY = 0) => {
      const cos = Math.abs(Math.cos(rotY));
      const sin = Math.abs(Math.sin(rotY));
      const halfW = (sx * cos + sz * sin) / 2;
      const halfD = (sx * sin + sz * cos) / 2;
      minX = Math.min(minX, px - halfW);
      maxX = Math.max(maxX, px + halfW);
      minZ = Math.min(minZ, pz - halfD);
      maxZ = Math.max(maxZ, pz + halfD);
      found = true;
    };

    walls.forEach((w) => {
      if (w.hidden || w.type === 'text_label') return;
      if (w.type === 'custom_group' && Array.isArray(w.children)) {
        const gx = w.position?.[0] || 0;
        const gz = w.position?.[2] || 0;
        const gsx = w.scale?.[0] || 1;
        const gsz = w.scale?.[2] || 1;
        const gRot = w.rotation?.[1] || 0;
        w.children.forEach((c) => {
          if (c.hidden || c.type === 'text_label') return;
          addBox(
            gx + (c.position?.[0] || 0) * gsx,
            gz + (c.position?.[2] || 0) * gsz,
            (c.scale?.[0] || 1) * gsx,
            (c.scale?.[2] || 1) * gsz,
            gRot + (c.rotation?.[1] || 0)
          );
        });
      } else if (w.position && w.scale) {
        addBox(w.position[0], w.position[2], w.scale[0] || 1, w.scale[2] || 1, w.rotation?.[1] || 0);
      }
    });

    if (!found) return null;
    const widthM = Math.max(1, maxX - minX);
    const depthM = Math.max(1, maxZ - minZ);
    return { minX, maxX, minZ, maxZ, widthM, depthM };
  }, [walls, visible]);

  if (!bounds) return null;

  const { minX, maxX, minZ, maxZ, widthM, depthM } = bounds;
  const offset = 1.35;
  const tick = 0.35;
  const y = 0.06;

  // Left vertical dimension line (along Z axis at X = minX - offset)
  const leftX = minX - offset;
  // Front horizontal dimension line (along X axis at Z = maxZ + offset)
  const frontZ = maxZ + offset;

  const lineColor = isBlueprint ? '#1e293b' : '#38bdf8';
  const textColor = isBlueprint ? '#0f172a' : '#7dd3fc';

  return (
    <group>
      {/* Left Z-Depth Dimension Line */}
      <Line
        points={[[leftX, y, minZ], [leftX, y, maxZ]]}
        color={lineColor}
        lineWidth={1.5}
        transparent
        opacity={isBlueprint ? 0.9 : 0.85}
      />
      {/* End Ticks for Left Line */}
      <Line
        points={[[leftX - tick, y, minZ], [leftX + tick * 1.4, y, minZ]]}
        color={lineColor}
        lineWidth={1.5}
        transparent
        opacity={isBlueprint ? 0.9 : 0.85}
      />
      <Line
        points={[[leftX - tick, y, maxZ], [leftX + tick * 1.4, y, maxZ]]}
        color={lineColor}
        lineWidth={1.5}
        transparent
        opacity={isBlueprint ? 0.9 : 0.85}
      />
      {/* Depth Label (e.g. 10.0 m) */}
      <Text
        position={[leftX - 0.85, y + 0.04, (minZ + maxZ) / 2]}
        rotation={[-Math.PI / 2, 0, isBlueprint ? Math.PI / 2 : -Math.PI / 6]}
        fontSize={0.58}
        color={textColor}
        anchorX="center"
        anchorY="middle"
        fontWeight="bold"
      >
        {`${depthM.toFixed(1)} m`}
      </Text>

      {/* Front X-Width Dimension Line */}
      <Line
        points={[[minX, y, frontZ], [maxX, y, frontZ]]}
        color={lineColor}
        lineWidth={1.5}
        transparent
        opacity={isBlueprint ? 0.9 : 0.85}
      />
      {/* End Ticks for Front Line */}
      <Line
        points={[[minX, y, frontZ - tick * 1.4], [minX, y, frontZ + tick]]}
        color={lineColor}
        lineWidth={1.5}
        transparent
        opacity={isBlueprint ? 0.9 : 0.85}
      />
      <Line
        points={[[maxX, y, frontZ - tick * 1.4], [maxX, y, frontZ + tick]]}
        color={lineColor}
        lineWidth={1.5}
        transparent
        opacity={isBlueprint ? 0.9 : 0.85}
      />
      {/* Width Label (e.g. 8.5 m / 10.0 m) */}
      <Text
        position={[(minX + maxX) / 2, y + 0.04, frontZ + 0.72]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.58}
        color={textColor}
        anchorX="center"
        anchorY="middle"
        fontWeight="bold"
      >
        {`${widthM.toFixed(1)} m`}
      </Text>
    </group>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
   3D Center CAD Axis & Rotation Ring Gizmo
───────────────────────────────────────────────────────────────────────── */
function RoomCenterAxisGizmo({ visible, position = [0, 2.2, 0] }) {
  if (!visible) return null;
  const len = 2.2;
  return (
    <group position={position}>
      {/* Horizontal Cyan Rotation Ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.42, 1.5, 48]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.85} side={2} depthTest={false} />
      </mesh>
      {/* X Axis (Red/Coral) */}
      <Line points={[[0, 0, 0], [len, 0, 0]]} color="#f43f5e" lineWidth={2.5} depthTest={false} />
      <mesh position={[len, 0, 0]} rotation={[0, 0, -Math.PI / 2]} renderOrder={999}>
        <coneGeometry args={[0.14, 0.36, 16]} />
        <meshBasicMaterial color="#f43f5e" depthTest={false} />
      </mesh>
      {/* Y Axis (Emerald Green) */}
      <Line points={[[0, 0, 0], [0, len, 0]]} color="#22c55e" lineWidth={2.5} depthTest={false} />
      <mesh position={[0, len, 0]} renderOrder={999}>
        <coneGeometry args={[0.14, 0.36, 16]} />
        <meshBasicMaterial color="#22c55e" depthTest={false} />
      </mesh>
      {/* Z Axis (Cobalt Blue) */}
      <Line points={[[0, 0, 0], [-len, 0, 0]]} color="#3b82f6" lineWidth={2.5} depthTest={false} />
      <mesh position={[-len, 0, 0]} rotation={[0, 0, Math.PI / 2]} renderOrder={999}>
        <coneGeometry args={[0.14, 0.36, 16]} />
        <meshBasicMaterial color="#3b82f6" depthTest={false} />
      </mesh>
    </group>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
   Interior Hardwood / Tile Floor Slab (HomeByMe Dollhouse Interior Floor)
───────────────────────────────────────────────────────────────────────── */
function RoomInteriorFloor({ walls, floorPreset = 'warm_oak', onClick }) {
  const bounds = React.useMemo(() => {
    if (!Array.isArray(walls) || walls.length === 0) return null;
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    let found = false;

    const addBox = (px, pz, sx, sz, rotY = 0) => {
      const cos = Math.abs(Math.cos(rotY));
      const sin = Math.abs(Math.sin(rotY));
      const halfW = (sx * cos + sz * sin) / 2;
      const halfD = (sx * sin + sz * cos) / 2;
      minX = Math.min(minX, px - halfW);
      maxX = Math.max(maxX, px + halfW);
      minZ = Math.min(minZ, pz - halfD);
      maxZ = Math.max(maxZ, pz + halfD);
      found = true;
    };

    walls.forEach((w) => {
      if (w.hidden || w.type === 'text_label' || w.type === 'furniture') return;
      if (w.type === 'custom_group' && Array.isArray(w.children)) {
        const gx = w.position?.[0] || 0;
        const gz = w.position?.[2] || 0;
        const gsx = w.scale?.[0] || 1;
        const gsz = w.scale?.[2] || 1;
        const gRot = w.rotation?.[1] || 0;
        w.children.forEach((c) => {
          if (c.hidden || c.type === 'text_label' || c.type === 'furniture') return;
          addBox(
            gx + (c.position?.[0] || 0) * gsx,
            gz + (c.position?.[2] || 0) * gsz,
            (c.scale?.[0] || 1) * gsx,
            (c.scale?.[2] || 1) * gsz,
            gRot + (c.rotation?.[1] || 0)
          );
        });
      } else if (w.position && w.scale) {
        addBox(w.position[0], w.position[2], w.scale[0] || 1, w.scale[2] || 1, w.rotation?.[1] || 0);
      }
    });

    if (!found) return null;
    const width = Math.max(2, maxX - minX - 0.18);
    const depth = Math.max(2, maxZ - minZ - 0.18);
    const cx = (minX + maxX) / 2;
    const cz = (minZ + maxZ) / 2;
    return { cx, cz, width, depth, minX, maxX, minZ, maxZ };
  }, [walls]);

  const floorMaps = React.useMemo(() => {
    if (!bounds) return null;
    const baseMaps = getProceduralFloorTextures(floorPreset);
    if (!baseMaps?.map) return null;
    const rx = Math.max(1, bounds.width / 3.4);
    const rz = Math.max(1, bounds.depth / 3.4);
    const cloneConfigured = (tex) => {
      if (!tex) return null;
      const cloned = tex.clone();
      cloned.wrapS = THREE.RepeatWrapping;
      cloned.wrapT = THREE.RepeatWrapping;
      cloned.repeat.set(rx, rz);
      cloned.needsUpdate = true;
      return cloned;
    };
    return {
      map: cloneConfigured(baseMaps.map),
      bumpMap: cloneConfigured(baseMaps.bumpMap),
      roughnessMap: cloneConfigured(baseMaps.roughnessMap),
    };
  }, [floorPreset, bounds?.width, bounds?.depth]);

  useEffect(() => {
    return () => {
      if (floorMaps?.map) floorMaps.map.dispose();
      if (floorMaps?.bumpMap) floorMaps.bumpMap.dispose();
      if (floorMaps?.roughnessMap) floorMaps.roughnessMap.dispose();
    };
  }, [floorMaps]);

  if (!bounds) return null;
  const mat = FLOOR_MATERIALS[floorPreset] || FLOOR_MATERIALS.warm_oak;

  return (
    <group position={[bounds.cx, 0.02, bounds.cz]}>
      {/* Architectural White Cutaway Slab Base Plinth */}
      <mesh position={[0, -0.042, 0]} receiveShadow>
        <boxGeometry args={[bounds.width + 0.3, 0.11, bounds.depth + 0.3]} />
        <meshStandardMaterial color="#eef2f6" roughness={0.62} metalness={0.02} />
      </mesh>
      {/* Main Textured Hardwood / Porcelain Interior Floor */}
      <mesh position={[0, 0.024, 0]} receiveShadow onClick={onClick}>
        <boxGeometry args={[bounds.width, 0.032, bounds.depth]} />
        <meshStandardMaterial
          key={`${floorPreset}-${Boolean(floorMaps)}`}
          map={floorMaps?.map || null}
          bumpMap={floorMaps?.bumpMap || null}
          bumpScale={floorMaps ? 0.018 : 0}
          roughnessMap={floorMaps?.roughnessMap || null}
          color={floorMaps ? '#ffffff' : mat.color}
          roughness={floorMaps ? 1 : (mat.roughness ?? 0.56)}
          metalness={0.04}
        />
      </mesh>
    </group>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
   Room Layout Environment
───────────────────────────────────────────────────────────────────────── */
function RoomLayout({
  devices, editMode, activeTab,
  walls, setWalls,
  selectedObj, setSelectedObj,
  selectedForGroup = [],
  transformMode,
  onPlaceDevice,
  orbitRef,
  hiddenDevices = [],
  roomName = '',
  isExploreMode = false,
  showAvatar = true,
  floorPreset = 'warm_oak',
  drawWallMode = false,
  onDrawWallSegment = null,
  isCapturing = false,
  isSidebarPreview = false,
  showRuler = false,
  snapEnabled = true,
  cameraViewMode = 'orbit',
  deviceHudConfigs = {},
  onUpdateDeviceHudConfig = null,
  activeDeviceWidgetId = null,
  onSelectDeviceWidget = null,
  onRefreshDevices = null,
}) {
  const isLightMode = useIsLightMode();
  const [drawStartPoint, setDrawStartPoint] = useState(null);
  const [drawHoverPoint, setDrawHoverPoint] = useState(null);
  const [alignmentGuideState, setAlignmentGuideState] = useState(null);

  useEffect(() => {
    if (!drawWallMode) {
      setDrawStartPoint(null);
      setDrawHoverPoint(null);
    }
  }, [drawWallMode]);

  // Detect if selected object is a child inside a group
  const selectedGroupChild = React.useMemo(() => {
    if (!selectedObj) return null;
    for (const w of walls) {
      if (w.type === 'custom_group' && w.children) {
        const child = w.children.find(c => c.id === selectedObj.id);
        if (child) return { child, parentGroup: w };
      }
    }
    return null;
  }, [selectedObj, walls]);

  // Dynamic floor size calculation
  const floorSize = React.useMemo(() => {
    let max = 50; // Memperbesar default alas (setidaknya 100x100 grid)
    walls.forEach(w => {
      if (w.type === 'custom_group' && w.children) {
        w.children.forEach(child => {
          if (child.position && child.scale) {
            const scaleX = Math.max((w.scale?.[0] || 1) * child.scale[0], (w.scale?.[2] || 1) * child.scale[2]);
            const scaleZ = scaleX;
            const posX = (w.position?.[0] || 0) + (child.position[0] * (w.scale?.[0] || 1));
            const posZ = (w.position?.[2] || 0) + (child.position[2] * (w.scale?.[2] || 1));
            max = Math.max(max, Math.abs(posX) + (scaleX / 2));
            max = Math.max(max, Math.abs(posZ) + (scaleZ / 2));
          }
        });
      } else if (w.position && w.scale) {
        const longestSide = Math.max(w.scale[0], w.scale[2]);
        max = Math.max(max, Math.abs(w.position[0]) + (longestSide / 2));
        max = Math.max(max, Math.abs(w.position[2]) + (longestSide / 2));
      }
    });
    // Add 15 units padding, then round to nearest 20 for cleaner grid lines
    return Math.ceil((max + 15) / 10) * 20;
  }, [walls]);

  // Listener untuk Reset Camera dari Luar Canvas dan Keyboard Panning
  useEffect(() => {
    const handleReset = () => {
      if (orbitRef.current) {
        const cam = orbitRef.current.object;
        let minX = -8, maxX = 8, minZ = -8, maxZ = 8;
        let found = false;
        const addPt = (x, z, sx, sz) => {
          if (!found) {
            minX = x - sx; maxX = x + sx; minZ = z - sz; maxZ = z + sz; found = true;
          } else {
            minX = Math.min(minX, x - sx); maxX = Math.max(maxX, x + sx);
            minZ = Math.min(minZ, z - sz); maxZ = Math.max(maxZ, z + sz);
          }
        };
        (walls || []).forEach((w) => {
          if (w.hidden || !w.position) return;
          const r = Math.max(w.scale?.[0] || 1, w.scale?.[2] || 1) / 2;
          addPt(w.position[0] || 0, w.position[2] || 0, r, r);
        });
        const cx = (minX + maxX) / 2;
        const cz = (minZ + maxZ) / 2;
        const span = Math.max(14, maxX - minX + 8, maxZ - minZ + 8);
        const targetFov = 5; // Near-orthographic flat 2D view (zero 3D wall parallax)
        const dist = (span / 2) / Math.tan((targetFov / 2) * (Math.PI / 180));
        cam.fov = targetFov;
        cam.far = Math.max(3000, dist + 1500);
        cam.position.set(cx, dist, cz + 0.001);
        cam.updateProjectionMatrix();
        orbitRef.current.maxDistance = Math.max(1200, dist * 2.5);
        orbitRef.current.target.set(cx, 0, cz);
        orbitRef.current.update();
      }
    };

    const handleOrbitView = () => {
      if (orbitRef.current) {
        const cam = orbitRef.current.object;
        cam.fov = 40;
        cam.far = 1000;
        cam.position.set(14, 19, 15);
        cam.updateProjectionMatrix();
        orbitRef.current.maxDistance = 200;
        orbitRef.current.target.set(0, 0, 0);
        orbitRef.current.update();
      }
    };

    const handleZoomIn = () => {
      if (orbitRef.current) {
        const cam = orbitRef.current.object;
        const target = orbitRef.current.target;
        cam.position.lerp(target, 0.2);
        orbitRef.current.update();
      }
    };

    const handleZoomOut = () => {
      if (orbitRef.current) {
        const cam = orbitRef.current.object;
        const target = orbitRef.current.target;
        const distance = cam.position.distanceTo(target);
        if (distance < orbitRef.current.maxDistance) {
          cam.position.lerp(target, -0.2);
          orbitRef.current.update();
        }
      }
    };

    window.addEventListener('reset-camera', handleReset);
    window.addEventListener('orbit-camera', handleOrbitView);
    window.addEventListener('zoom-in', handleZoomIn);
    window.addEventListener('zoom-out', handleZoomOut);

    return () => {
      window.removeEventListener('reset-camera', handleReset);
      window.removeEventListener('orbit-camera', handleOrbitView);
      window.removeEventListener('zoom-in', handleZoomIn);
      window.removeEventListener('zoom-out', handleZoomOut);
    };
  }, []);

  // Smooth 60fps Camera-Relative Keyboard Panning (Arrow Keys & WASD when not exploring with Avatar)
  const panKeysRef = useRef(new Set());
  const panForwardVec = useRef(new THREE.Vector3());
  const panRightVec = useRef(new THREE.Vector3());
  const panDeltaVec = useRef(new THREE.Vector3());

  useEffect(() => {
    if (isSidebarPreview) return;

    const isPanKey = (key) =>
      ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd', 'W', 'A', 'S', 'D'].includes(key);

    const onKeyDown = (e) => {
      const tag = e.target?.tagName;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag) || e.target?.isContentEditable) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (!isPanKey(e.key)) return;
      // Let ThirdPersonAvatar handle WASD/Arrows in Explore Mode
      if (isExploreMode) return;
      // Let wall-nudge handler move selected wall when Arrow keys are pressed on a selected wall
      const isArrow = e.key.startsWith('Arrow');
      if (isArrow && editMode && selectedObj && selectedObj.type === 'wall' && transformMode !== 'camera') {
        return;
      }

      e.preventDefault();
      panKeysRef.current.add(e.key.length === 1 ? e.key.toLowerCase() : e.key);
      if (e.shiftKey) panKeysRef.current.add('Shift');
    };

    const onKeyUp = (e) => {
      panKeysRef.current.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key);
      if (!e.shiftKey) panKeysRef.current.delete('Shift');
    };

    const onBlur = () => {
      panKeysRef.current.clear();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      panKeysRef.current.clear();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [isSidebarPreview, isExploreMode, editMode, selectedObj, transformMode]);

  useFrame((_, delta) => {
    if (isSidebarPreview || isExploreMode || panKeysRef.current.size === 0) return;
    const ctrl = orbitRef?.current;
    if (!ctrl || !ctrl.object) return;

    const keys = panKeysRef.current;
    let moveFwd = 0;
    let moveRight = 0;
    if (keys.has('ArrowUp') || keys.has('w')) moveFwd += 1;
    if (keys.has('ArrowDown') || keys.has('s')) moveFwd -= 1;
    if (keys.has('ArrowRight') || keys.has('d')) moveRight += 1;
    if (keys.has('ArrowLeft') || keys.has('a')) moveRight -= 1;
    if (moveFwd === 0 && moveRight === 0) return;

    const cam = ctrl.object;
    const target = ctrl.target;
    const dt = Math.min(delta, 0.05);
    const camDist = cam.position.distanceTo(target);
    const speed = Math.max(7, camDist * 0.72) * (keys.has('Shift') ? 2.1 : 1);

    // Compute camera-relative horizontal forward & right axes on XZ plane
    const fwd = panForwardVec.current;
    const right = panRightVec.current;
    if (cameraViewMode === 'top2d') {
      fwd.set(0, 0, -1);
      right.set(1, 0, 0);
    } else {
      cam.getWorldDirection(fwd);
      fwd.y = 0;
      if (fwd.lengthSq() < 1e-4) fwd.set(0, 0, -1);
      else fwd.normalize();
      right.set(-fwd.z, 0, fwd.x).normalize();
    }

    const move = panDeltaVec.current;
    move.set(0, 0, 0).addScaledVector(fwd, moveFwd).addScaledVector(right, moveRight);
    if (move.lengthSq() > 0) {
      move.normalize().multiplyScalar(speed * dt);
      cam.position.add(move);
      target.add(move);
      ctrl.update();
    }
  });

  // Keyboard Movement & Camera Follow
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ignore if typing in inputs
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;

      // Only if edit mode is on, a wall is selected, and we're not panning the camera
      if (editMode && selectedObj && selectedObj.type === 'wall' && transformMode !== 'camera') {
        let dx = 0;
        let dz = 0;
        const step = e.shiftKey ? 1 : (snapEnabled ? 0.25 : 0.1);

        if (e.key === 'ArrowUp') dz = -step;
        else if (e.key === 'ArrowDown') dz = step;
        else if (e.key === 'ArrowLeft') dx = -step;
        else if (e.key === 'ArrowRight') dx = step;

        if (dx !== 0 || dz !== 0) {
          e.preventDefault();

          setWalls(prev => {
            let updatedWorldPos = null;

            const newWalls = prev.map(w => {
              if (w.id === selectedObj.id) {
                if (w.locked) return w;
                const newPos = [w.position[0] + dx, w.position[1], w.position[2] + dz];
                updatedWorldPos = newPos;
                return { ...w, position: newPos };
              }
              if (w.type === 'custom_group' && w.children) {
                let changed = false;
                const newChildren = w.children.map(c => {
                  if (c.id === selectedObj.id) {
                    if (c.locked) return c;
                    changed = true;
                    const newPos = [c.position[0] + dx, c.position[1], c.position[2] + dz];
                    updatedWorldPos = [w.position[0] + newPos[0], w.position[1] + newPos[1], w.position[2] + newPos[2]];
                    return { ...c, position: newPos };
                  }
                  return c;
                });
                if (changed) return { ...w, children: newChildren };
              }
              return w;
            });

            if (updatedWorldPos && orbitRef.current) {
              const cam = orbitRef.current.object;
              const target = orbitRef.current.target;

              target.x += dx;
              target.z += dz;
              cam.position.x += dx;
              cam.position.z += dz;
              orbitRef.current.update();
            }

            return newWalls;
          });
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [editMode, selectedObj, transformMode, snapEnabled]);

  const resolveDrawPointWithSnap = (rawX, rawZ) => {
    let sx = snapEnabled ? Math.round(rawX * 4) / 4 : rawX;
    let sz = snapEnabled ? Math.round(rawZ * 4) / 4 : rawZ;
    const guides = [];
    const snapPoints = [];
    const segs = flattenStructuralWalls(walls);
    const snapDist = snapEnabled ? 0.55 : 0.28;
    const alignDist = snapEnabled ? 0.32 : 0.16;

    // 1. Snap to existing wall endpoints or start point
    let bestEnd = null;
    for (const seg of segs) {
      for (const [ex, ez] of [[seg.ax, seg.az], [seg.bx, seg.bz]]) {
        const d = Math.hypot(rawX - ex, rawZ - ez);
        if (d <= snapDist && (!bestEnd || d < bestEnd.d)) {
          bestEnd = { d, x: ex, z: ez };
        }
      }
    }
    if (bestEnd) {
      sx = bestEnd.x;
      sz = bestEnd.z;
      snapPoints.push([sx, sz]);
    } else {
      // 2. Align X/Z to drawStartPoint or existing wall endpoints
      let bestX = null;
      let bestZ = null;
      const candidates = [];
      if (drawStartPoint) candidates.push({ x: drawStartPoint[0], z: drawStartPoint[1] });
      for (const seg of segs) {
        candidates.push({ x: seg.ax, z: seg.az }, { x: seg.bx, z: seg.bz });
      }
      for (const c of candidates) {
        const dx = Math.abs(rawX - c.x);
        if (dx <= alignDist && (!bestX || dx < bestX.d)) {
          bestX = { d: dx, x: c.x, minZ: Math.min(rawZ, c.z) - 1.5, maxZ: Math.max(rawZ, c.z) + 1.5 };
        }
        const dz = Math.abs(rawZ - c.z);
        if (dz <= alignDist && (!bestZ || dz < bestZ.d)) {
          bestZ = { d: dz, z: c.z, minX: Math.min(rawX, c.x) - 1.5, maxX: Math.max(rawX, c.x) + 1.5 };
        }
      }
      if (bestX) {
        sx = bestX.x;
        guides.push({ axis: 'x', points: [[bestX.x, 0.08, bestX.minZ], [bestX.x, 0.08, bestX.maxZ]], color: '#38bdf8' });
      }
      if (bestZ) {
        sz = bestZ.z;
        guides.push({ axis: 'z', points: [[bestZ.minX, 0.08, bestZ.z], [bestZ.maxX, 0.08, bestZ.z]], color: '#f472b6' });
      }
    }
    return { sx, sz, guides, snapPoints };
  };

  const handleFloorClick = (e) => {
    if (!editMode) return;
    e.stopPropagation();
    const { sx, sz } = drawWallMode
      ? resolveDrawPointWithSnap(e.point.x, e.point.z)
      : { sx: snapEnabled ? Math.round(e.point.x * 4) / 4 : e.point.x, sz: snapEnabled ? Math.round(e.point.z * 4) / 4 : e.point.z };

    // Interactive Point-to-Point Wall Drawing Mode (Klik Titik A -> Klik Titik B)
    if (drawWallMode && onDrawWallSegment) {
      if (!drawStartPoint) {
        setDrawStartPoint([sx, sz]);
        setDrawHoverPoint([sx, sz]);
      } else {
        const [x1, z1] = drawStartPoint;
        const dist = Math.hypot(sx - x1, sz - z1);
        if (dist >= 0.4) {
          onDrawWallSegment([x1, z1], [sx, sz]);
          // Chain to next point so user can draw connected perimeter walls continuously
          setDrawStartPoint([sx, sz]);
          setDrawHoverPoint([sx, sz]);
          setAlignmentGuideState(null);
        }
      }
      return;
    }

    if (activeTab === 'devices' && selectedObj?.type === 'device_spawn') {
      onPlaceDevice(selectedObj.id, [sx, 0.5, sz]);
    } else if (activeTab === 'walls') {
      setSelectedObj(null); // Deselect if clicking floor
    }
  };

  const handleFloorPointerMove = (e) => {
    if (!drawWallMode) return;
    const { sx, sz, guides, snapPoints } = resolveDrawPointWithSnap(e.point.x, e.point.z);
    if (drawStartPoint) {
      setDrawHoverPoint([sx, sz]);
    }
    setAlignmentGuideState(
      guides.length > 0 || snapPoints.length > 0 ? { guides, snapPoints } : null
    );
  };

  const previewWallData = React.useMemo(() => {
    if (!drawWallMode || !drawStartPoint || !drawHoverPoint) return null;
    const [x1, z1] = drawStartPoint;
    const [x2, z2] = drawHoverPoint;
    const len = Math.hypot(x2 - x1, z2 - z1);
    if (len < 0.2) return null;
    const midX = (x1 + x2) / 2;
    const midZ = (z1 + z2) / 2;
    const angle = -Math.atan2(z2 - z1, x2 - x1);
    return { midX, midZ, len, angle, x1, z1, x2, z2 };
  }, [drawWallMode, drawStartPoint, drawHoverPoint]);

  const isBlueprint = isCapturing || (cameraViewMode === 'top2d' && !isExploreMode);

  return (
    <>
      <TopDownCameraController
        isSidebarPreview={isSidebarPreview}
        walls={walls}
        orbitRef={orbitRef}
      />

      <OrbitControls
        ref={orbitRef}
        makeDefault
        enabled={!isSidebarPreview}
        minPolarAngle={cameraViewMode === 'top2d' ? 0 : Math.PI / 8}
        maxPolarAngle={cameraViewMode === 'top2d' ? 0.01 : Math.PI / 2.1}
        minDistance={2}
        maxDistance={cameraViewMode === 'top2d' ? 2000 : 200}
        enablePan={!isSidebarPreview}
        enableZoom={!isSidebarPreview}
        enableRotate={!isSidebarPreview && cameraViewMode !== 'top2d'}
        keyPanSpeed={20}
        screenSpacePanning={cameraViewMode === 'top2d'}
      />

      <group position={[0, -1, 0]}>
        {/* Avatar 3D hanya muncul saat Mode Jelajah aktif */}
        {isExploreMode && !isCapturing && !isSidebarPreview && (
          <ThirdPersonAvatar orbitRef={orbitRef} walls={walls} isExploreMode={isExploreMode} />
        )}

        {/* Lantai Studio Arsitektur HomeByMe (Clean Light Architectural Grid) */}
        {!isCapturing && (
          <RoundedBox
            args={[floorSize, 0.2, floorSize]}
            radius={0.05}
            smoothness={4}
            position={[0, -0.1, 0]}
            receiveShadow={!isBlueprint}
            onClick={handleFloorClick}
            onPointerMove={handleFloorPointerMove}
            onContextMenu={(e) => {
              if (drawWallMode) {
                e.stopPropagation();
                setDrawStartPoint(null);
                setDrawHoverPoint(null);
              }
            }}
            onPointerOver={() => {
              if (editMode && (drawWallMode || (activeTab === 'devices' && selectedObj?.type === 'device_spawn'))) {
                document.body.style.cursor = 'crosshair';
              }
            }}
            onPointerOut={() => { document.body.style.cursor = 'auto'; }}
          >
            <meshStandardMaterial
              color={isBlueprint ? (isLightMode ? '#ffffff' : '#080c18') : (isLightMode ? '#f1f5f9' : '#060811')}
              roughness={isBlueprint ? 1 : (isLightMode ? 0.78 : 0.92)}
              metalness={isBlueprint ? 0 : 0.02}
            />
          </RoundedBox>
        )}

        {/* Architectural Tile Grid (Subtle in 3D Studio, Prominent in Draw/Blueprint/Light Mode) */}
        {!isCapturing && (
          <React.Fragment key={`${isLightMode ? 'light' : 'dark'}-${drawWallMode || isBlueprint ? 'edit' : 'studio'}`}>
            <gridHelper
              args={[
                floorSize,
                floorSize,
                isLightMode ? '#dcdfe6' : ((drawWallMode || isBlueprint) ? '#1e293b' : '#0e1424'),
                isLightMode ? '#e5e7eb' : ((drawWallMode || isBlueprint) ? '#151e30' : '#0a0f1c')
              ]}
              position={[0, 0.005, 0]}
            />
            <gridHelper
              args={[
                floorSize,
                Math.round(floorSize / 4),
                isLightMode ? '#cbd0d9' : ((drawWallMode || isBlueprint) ? '#334155' : '#131b2e'),
                isLightMode ? '#dcdfe6' : ((drawWallMode || isBlueprint) ? '#1e293b' : '#0d1322')
              ]}
              position={[0, 0.009, 0]}
            />
          </React.Fragment>
        )}

        {/* Warm Oak Hardwood Interior Floor inside Room Footprint (HomeByMe Colored 2D & 3D look) */}
        <RoomInteriorFloor walls={walls} floorPreset={floorPreset} onClick={handleFloorClick} />

        {/* Live Point-to-Point Wall Drawing Preview (Gambar Dinding Manual) */}
        {drawWallMode && drawStartPoint && (
          <group>
            <mesh position={[drawStartPoint[0], 0.1, drawStartPoint[1]]}>
              <sphereGeometry args={[0.18, 16, 16]} />
              <meshBasicMaterial color="#2563eb" />
            </mesh>
            {previewWallData && (
              <>
                <mesh
                  position={[previewWallData.midX, 2, previewWallData.midZ]}
                  rotation={[0, previewWallData.angle, 0]}
                >
                  <boxGeometry args={[previewWallData.len, 4, 0.32]} />
                  <meshStandardMaterial color="#3b82f6" transparent opacity={0.42} />
                </mesh>
                <Html position={[previewWallData.midX, 4.35, previewWallData.midZ]} center>
                  <div className="px-2.5 py-1 rounded-full bg-blue-600 text-white text-xs font-bold font-mono tabular-nums shadow-lg whitespace-nowrap pointer-events-none">
                    {previewWallData.len.toFixed(2)} m
                  </div>
                </Html>
              </>
            )}
          </group>
        )}

        {/* 3D Architectural Dimension Ruler Lines (Auto-shown in 2D blueprint view & export) */}
        {!isSidebarPreview && (
          <RoomDimensionRuler walls={walls} visible={isBlueprint || showRuler} isBlueprint={isBlueprint} />
        )}

        {/* Smart CAD Alignment Guide Lines & Magnetic Snap Indicators (Visible while dragging/aligning walls) */}
        {editMode && !isBlueprint && !isSidebarPreview && (
          <WallAlignmentGuidesOverlay guideState={alignmentGuideState} />
        )}

        {/* Seamless Architectural Corner & T-Junction Connectors (Eliminates corner notches/gaps) */}
        <WallCornerJoints walls={walls} isCapturing={isBlueprint} />

        {/* Tembok (Walls) */}
        {walls.map((wall) => {
          if (wall.hidden) return null;

          // If a child of this group is selected, pass selectedObj down so group knows to skip it
          const isSelected = editMode && ((selectedObj?.type === 'wall' && selectedObj?.id === wall.id) || selectedForGroup.includes(wall.id));

          return (
            <WallBlockWithTransform
              key={wall.id}
              wall={wall}
              allWalls={walls}
              isSelected={isSelected}
              selectedObj={selectedObj}
              selectedForGroup={selectedForGroup}
              editMode={editMode}
              activeTab={activeTab}
              setSelectedObj={setSelectedObj}
              transformMode={transformMode}
              setWalls={setWalls}
              orbitRef={orbitRef}
              isCapturing={isBlueprint}
              snapEnabled={snapEnabled}
              onAlignmentGuidesChange={setAlignmentGuideState}
            />
          );
        })}

        {/* Perangkat (Devices) */}
        {devices.map((dev) => {
          if (hiddenDevices.includes(dev.id)) return null;
          const pos = dev.broker_config?.position;
          if (!pos) return null;

          const isSelected = editMode && selectedObj?.type === 'device' && selectedObj?.id === dev.id;

          return (
            <DeviceNodeWithTransform
              key={dev.id}
              dev={dev}
              isSelected={isSelected}
              editMode={editMode}
              activeTab={activeTab}
              setSelectedObj={setSelectedObj}
              transformMode={transformMode}
              orbitRef={orbitRef}
              onPlaceDevice={onPlaceDevice}
              isCapturing={isCapturing}
              hudConfig={deviceHudConfigs[dev.id] || DEFAULT_DEVICE_HUD_CONFIG}
              onUpdateHudConfig={onUpdateDeviceHudConfig}
              activeWidgetId={isSelected ? activeDeviceWidgetId : null}
              onSelectWidget={onSelectDeviceWidget}
              onRefreshDevices={onRefreshDevices}
            />
          );
        })}
      </group>
      {editMode && (
        <MultiSelectGizmo
          selectedForGroup={selectedForGroup}
          walls={walls}
          transformMode={transformMode}
          setWalls={setWalls}
          orbitRef={orbitRef}
        />
      )}
    </>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
   Default Blank / Plain Room (Polosan) for New Rooms & Full HomeByMe Suite Preset
───────────────────────────────────────────────────────────────────────── */
function createBlankRoomDefault() {
  // 4 dinding individual polosan (tidak digrup agar tiap sisi dinding bisa langsung diklik, dicat, digeser, atau diubah jadi pintu/jendela)
  return [
    { id: 'wall_north', name: 'Dinding Utara', type: 'wall', materialPreset: 'matte_slate', position: [0, 2, -4.5], scale: [9.35, 4, 0.35], rotation: [0, 0, 0] },
    { id: 'wall_south', name: 'Dinding Selatan (Pintu)', type: 'door_wall', materialPreset: 'matte_slate', position: [0, 2, 4.5], scale: [9.35, 4, 0.35], rotation: [0, 0, 0] },
    { id: 'wall_west', name: 'Dinding Barat', type: 'wall', materialPreset: 'matte_slate', position: [-4.5, 2, 0], scale: [9.0, 4, 0.35], rotation: [0, Math.PI / 2, 0] },
    { id: 'wall_east', name: 'Dinding Timur', type: 'wall', materialPreset: 'matte_slate', position: [4.5, 2, 0], scale: [9.0, 4, 0.35], rotation: [0, Math.PI / 2, 0] },
  ];
}

/* Normalize legacy Z-major walls (e.g. scale [0.35, 4, 8.65], rotY 0) to canonical X-major [length, height, thickness] */
function normalizeWallOrientation(wall) {
  if (!wall || typeof wall !== 'object') return wall;
  if (wall.type === 'custom_group' && Array.isArray(wall.children)) {
    return { ...wall, children: wall.children.map(normalizeWallOrientation) };
  }
  const t = wall.type || 'wall';
  if (t !== 'wall' && t !== 'glass_wall') return wall;
  const sx = Number(wall.scale?.[0] || 0);
  const sy = Number(wall.scale?.[1] || 4);
  const sz = Number(wall.scale?.[2] || 0);
  if (sz > sx * 1.05 && sx > 0) {
    const rx = Number(wall.rotation?.[0] || 0);
    const ry = Number(wall.rotation?.[1] || 0);
    const rz = Number(wall.rotation?.[2] || 0);
    return {
      ...wall,
      scale: [sz, sy, sx],
      rotation: [rx, ry + Math.PI / 2, rz],
    };
  }
  return wall;
}

function normalizeWallListOrientation(list) {
  return Array.isArray(list) ? list.map(normalizeWallOrientation) : [];
}

function createFloorPlanTemplate(templateId) {
  const ts = Date.now();
  const w = (suffix, name, type, position, scale, rotation = [0, 0, 0], materialPreset = 'matte_slate') =>
    normalizeWallOrientation({
      id: `${templateId}_${suffix}_${ts}`,
      name,
      type,
      materialPreset,
      position,
      scale,
      rotation,
    });

  if (templateId === 'tpl_studio') {
    return [
      w('n', 'Dinding Utara (Jendela)', 'window_wall', [0, 2, -4.2], [10.35, 4, 0.35]),
      w('s', 'Dinding Selatan (Pintu)', 'door_wall', [0, 2, 4.2], [10.35, 4, 0.35]),
      w('w', 'Dinding Barat', 'wall', [-5, 2, 0], [0.35, 4, 8.05]),
      w('e', 'Dinding Timur (Jendela)', 'window_wall', [5, 2, 0], [8.05, 4, 0.35], [0, Math.PI / 2, 0]),
    ];
  }

  if (templateId === 'tpl_l_room') {
    return [
      w('n1', 'Dinding Utara Kiri', 'window_wall', [-2.5, 2, -5], [5.35, 4, 0.35]),
      w('e1', 'Dinding Dalam Tengah', 'wall', [0, 2, -2.5], [0.35, 4, 5]),
      w('n2', 'Dinding Sayap Kanan (Jendela)', 'window_wall', [2.6, 2, 0], [5.2, 4, 0.35]),
      w('e2', 'Dinding Timur', 'wall', [5, 2, 2.5], [0.35, 4, 5]),
      w('s', 'Dinding Selatan (Pintu)', 'door_wall_left', [0, 2, 5], [10.35, 4, 0.35]),
      w('w', 'Dinding Barat', 'wall', [-5, 2, 0], [0.35, 4, 10]),
    ];
  }

  if (templateId === 'tpl_two_zone') {
    return [
      w('n', 'Dinding Utara (Jendela)', 'window_wall', [0, 2, -4], [12.35, 4, 0.35]),
      w('s', 'Dinding Selatan (Pintu)', 'door_wall_left', [0, 2, 4], [12.35, 4, 0.35]),
      w('w', 'Dinding Barat', 'wall', [-6, 2, 0], [0.35, 4, 7.65]),
      w('e', 'Dinding Timur (Jendela)', 'window_wall', [6, 2, 0], [7.65, 4, 0.35], [0, Math.PI / 2, 0]),
      w('mid', 'Sekat Tengah (Pintu)', 'door_wall', [0, 2, 0], [7.65, 4, 0.32], [0, Math.PI / 2, 0]),
    ];
  }

  if (templateId === 'tpl_office_4') {
    return [
      // Perimeter 14 x 10
      w('n', 'Dinding Utara (Jendela)', 'french_window', [0, 2, -5], [14.35, 4, 0.35]),
      w('s', 'Dinding Selatan (Pintu Ganda)', 'door_wall_double', [0, 2, 5], [14.35, 4, 0.35]),
      w('w', 'Dinding Barat', 'wall', [-7, 2, 0], [0.35, 4, 9.65]),
      w('e', 'Dinding Timur', 'wall', [7, 2, 0], [0.35, 4, 9.65]),
      // 2 Glass Offices (North Wing)
      w('g1', 'Partisi Kaca Utara Kiri', 'glass_wall', [-3.5, 2, -1.2], [6.65, 4, 0.22], [0, 0, 0], 'glass_frosted'),
      w('g2', 'Partisi Kaca Utara Kanan', 'glass_wall', [3.5, 2, -1.2], [6.65, 4, 0.22], [0, 0, 0], 'glass_frosted'),
      w('div_n', 'Sekat Ruang Utara', 'wall', [0, 2, -3.1], [0.3, 4, 3.6]),
      // 2 Rooms (South Wing)
      w('s1', 'Sekat Ruang Selatan Kiri', 'door_wall', [-4.2, 2, 1.4], [5.2, 4, 0.28]),
      w('s2', 'Sekat Ruang Selatan Kanan', 'door_wall', [4.2, 2, 1.4], [5.2, 4, 0.28]),
      w('div_sl', 'Pembatas Koridor Kiri', 'wall', [-1.7, 2, 3.2], [0.28, 4, 3.4]),
      w('div_sr', 'Pembatas Koridor Kanan', 'wall', [1.7, 2, 3.2], [0.28, 4, 3.4]),
    ];
  }

  if (templateId === 'tpl_house_3br') {
    return [
      // Perimeter 14 x 10
      w('n', 'Dinding Utara (Jendela)', 'window_wall', [0, 2, -5], [14.35, 4, 0.35]),
      w('s', 'Dinding Selatan (Pintu Utama)', 'door_wall', [0, 2, 5], [14.35, 4, 0.35]),
      w('w', 'Dinding Barat', 'window_wall', [-7, 2, 0], [9.65, 4, 0.35], [0, Math.PI / 2, 0]),
      w('e', 'Dinding Timur', 'window_wall', [7, 2, 0], [9.65, 4, 0.35], [0, Math.PI / 2, 0]),
      // 2 Bedrooms on West Side
      w('br_spine', 'Dinding Kamar Kiri (Pintu)', 'door_wall_left', [-2.2, 2, 0], [9.65, 4, 0.3], [0, Math.PI / 2, 0]),
      w('br_mid', 'Sekat Antar Kamar', 'wall', [-4.6, 2, 0], [4.5, 4, 0.3]),
      // 1 Room on North-East Corner
      w('ne_w', 'Dinding Ruang Kanan (Pintu)', 'door_wall', [2.2, 2, -2.5], [4.7, 4, 0.3], [0, Math.PI / 2, 0]),
      w('ne_s', 'Sekat Ruang Kanan', 'wall', [4.6, 2, -0.2], [4.6, 4, 0.3]),
      // Arch Opening into Living Center
      w('arch', 'Bukaan Lengkung Tengah', 'arch_opening', [0, 2, -0.2], [4.4, 4, 0.3]),
    ];
  }

  if (templateId === 'tpl_iot_lab') {
    return [
      // Perimeter 12 x 9
      w('n', 'Dinding Server Utara', 'wall', [0, 2, -4.5], [12.35, 4, 0.35], [0, 0, 0], 'dark_obsidian'),
      w('s', 'Dinding Selatan (Pintu Ganda)', 'door_wall_double', [0, 2, 4.5], [12.35, 4, 0.35]),
      w('w', 'Dinding Barat (Jendela)', 'window_wall', [-6, 2, 0], [8.65, 4, 0.35], [0, Math.PI / 2, 0]),
      w('e', 'Dinding Timur (Jendela)', 'window_wall', [6, 2, 0], [8.65, 4, 0.35], [0, Math.PI / 2, 0]),
      // Server Zone Glass Partition + Sliding Door
      w('srv_glass_l', 'Partisi Kaca Server Kiri', 'glass_wall', [-3.6, 2, -1.0], [4.4, 4, 0.22], [0, 0, 0], 'glass_frosted'),
      w('srv_door', 'Pintu Geser Ruang Server', 'sliding_door', [0, 2, -1.0], [3.2, 4, 0.28]),
      w('srv_glass_r', 'Partisi Kaca Server Kanan', 'glass_wall', [3.6, 2, -1.0], [4.4, 4, 0.22], [0, 0, 0], 'glass_frosted'),
    ];
  }

  if (templateId === 'tpl_warehouse') {
    return [
      // Gudang IoT 16 x 10
      w('n', 'Dinding Gudang Utara', 'wall', [0, 2, -5], [16.35, 4, 0.35], [0, 0, 0], 'concrete_white'),
      w('s', 'Pintu Bongkar Muat (Ganda)', 'door_wall_double', [0, 2, 5], [16.35, 4, 0.35], [0, 0, 0], 'concrete_white'),
      w('w', 'Dinding Gudang Barat', 'window_wall', [-8, 2, 0], [9.65, 4, 0.35], [0, Math.PI / 2, 0], 'concrete_white'),
      w('e', 'Dinding Gudang Timur', 'window_wall', [8, 2, 0], [9.65, 4, 0.35], [0, Math.PI / 2, 0], 'concrete_white'),
      // Ruang Kontrol Kaca di pojok kanan atas
      w('ctrl_w', 'Partisi Kaca Kontrol', 'glass_wall', [3.2, 2, -2.5], [4.7, 4, 0.22], [0, Math.PI / 2, 0], 'glass_frosted'),
      w('ctrl_s', 'Pintu Ruang Kontrol', 'door_wall', [5.6, 2, -0.2], [4.6, 4, 0.28]),
    ];
  }

  if (templateId === 'tpl_greenhouse') {
    return [
      // Smart Greenhouse 14 x 8 (dinding kaca penuh sekeliling + pintu geser)
      w('n', 'Kaca Utara Greenhouse', 'french_window', [0, 2, -4], [14.35, 4, 0.3]),
      w('s', 'Pintu Geser Greenhouse', 'sliding_door', [0, 2, 4], [14.35, 4, 0.3]),
      w('w', 'Kaca Barat Greenhouse', 'french_window', [-7, 2, 0], [7.65, 4, 0.3], [0, Math.PI / 2, 0]),
      w('e', 'Kaca Timur Greenhouse', 'french_window', [7, 2, 0], [7.65, 4, 0.3], [0, Math.PI / 2, 0]),
      // Sekat rendah pembagi zona tanam
      w('bed1', 'Sekat Zona Tanam 1', 'wall', [-2.2, 0.75, 0], [0.25, 1.5, 4.6], [0, 0, 0], 'warm_wood'),
      w('bed2', 'Sekat Zona Tanam 2', 'wall', [2.2, 0.75, 0], [0.25, 1.5, 4.6], [0, 0, 0], 'warm_wood'),
    ];
  }

  if (templateId === 'tpl_cafe_shop') {
    return [
      // Kafe / Toko 12 x 9 (fasad kaca depan, counter sekat rendah, ruang belakang)
      w('n', 'Dinding Belakang', 'wall', [0, 2, -4.5], [12.35, 4, 0.35], [0, 0, 0], 'accent_espresso'),
      w('s', 'Fasad Kaca & Pintu Masuk', 'sliding_door', [0, 2, 4.5], [12.35, 4, 0.32]),
      w('w', 'Dinding Kiri (Jendela)', 'french_window', [-6, 2, 0], [8.65, 4, 0.35], [0, Math.PI / 2, 0]),
      w('e', 'Dinding Kanan', 'wall', [6, 2, 0], [0.35, 4, 8.65], [0, 0, 0], 'warm_wood'),
      // Ruang Dapur / Gudang Belakang
      w('back', 'Sekat Ruang Belakang', 'door_wall_left', [0, 2, -1.6], [11.65, 4, 0.3]),
      // Meja Counter Sekat Rendah
      w('counter', 'Sekat Counter Kasir', 'wall', [1.8, 0.75, 0.8], [5.2, 1.5, 0.32], [0, 0, 0], 'warm_wood'),
    ];
  }

  if (templateId === 'tpl_apartment') {
    return [
      // Apartemen Studio 12 x 9 (balkon geser, bay window, kamar tidur + kamar mandi)
      w('n', 'Pintu Balkon Geser', 'sliding_door', [0, 2, -4.5], [12.35, 4, 0.35]),
      w('s', 'Pintu Masuk Apartemen', 'door_wall_right', [0, 2, 4.5], [12.35, 4, 0.35]),
      w('w', 'Jendela Teluk Barat', 'bay_window', [-6, 2, 0], [8.65, 4, 0.35], [0, Math.PI / 2, 0]),
      w('e', 'Dinding Timur', 'wall', [6, 2, 0], [0.35, 4, 8.65]),
      // Kamar Tidur (kiri atas) dengan bukaan kotak
      w('bed_div', 'Sekat Kamar Tidur', 'square_opening', [-0.4, 2, -1.8], [5.2, 4, 0.28], [0, Math.PI / 2, 0]),
      // Kamar Mandi (kiri bawah)
      w('bath_n', 'Dinding Kamar Mandi', 'wall', [-3.6, 2, 1.0], [4.6, 4, 0.28]),
      w('bath_e', 'Pintu Kamar Mandi', 'door_wall', [-1.4, 2, 2.7], [3.3, 4, 0.28], [0, Math.PI / 2, 0]),
    ];
  }

  return createBlankRoomDefault();
}

function createHomeByMeDefaultSuite(cleanRoomName = 'Bedroom bis') {
  return [
    {
      id: 'homebyme_room_group',
      type: 'custom_group',
      name: cleanRoomName,
      position: [0, 2, 0],
      rotation: [0, 0, 0],
      scale: [1, 1, 1],
      materialPreset: 'matte_slate',
      children: [
        // Espresso Accent Wall behind Queen Bed (Left North)
        { id: 'hbm_w_accent', name: 'Dinding Aksen Espresso', type: 'wall', materialPreset: 'accent_espresso', position: [-1.6, 0, -4.2], scale: [6.8, 4, 0.35], rotation: [0, 0, 0] },
        // Top En-Suite Alcove Back & Side Walls (Upper Left Alcove)
        { id: 'hbm_w_alcove_n', name: 'Dinding Alcove Utara', type: 'wall', materialPreset: 'matte_slate', position: [-1.6, 0, -5.6], scale: [6.8, 4, 0.3], rotation: [0, 0, 0] },
        { id: 'hbm_w_alcove_w', name: 'Dinding Alcove Barat', type: 'wall', materialPreset: 'matte_slate', position: [-4.85, 0, -4.9], scale: [0.3, 4, 1.4], rotation: [0, 0, 0] },
        { id: 'hbm_w_alcove_e', name: 'Dinding Alcove Timur', type: 'wall', materialPreset: 'matte_slate', position: [1.65, 0, -4.9], scale: [0.3, 4, 1.4], rotation: [0, 0, 0] },
        // Right North Wall behind Walk-in Wardrobe
        { id: 'hbm_w_north_r', name: 'Dinding Utara Kanan', type: 'wall', materialPreset: 'matte_slate', position: [3.35, 0, -4.2], scale: [3.4, 4, 0.35], rotation: [0, 0, 0] },
        // Left Perimeter Wall (West)
        { id: 'hbm_w_west', name: 'Dinding Barat (Tirai)', type: 'wall', materialPreset: 'matte_slate', position: [-4.85, 0, 0.05], scale: [0.35, 4, 8.5], rotation: [0, 0, 0] },
        // Right Perimeter Wall (East)
        { id: 'hbm_w_east', name: 'Dinding Timur (Meja Rias)', type: 'wall', materialPreset: 'matte_slate', position: [4.88, 0, 0.05], scale: [0.35, 4, 8.5], rotation: [0, 0, 0] },
        // Front Cutaway Wall (South - auto semi-transparent when facing camera)
        { id: 'hbm_w_south', name: 'Dinding Depan (Cutaway)', type: 'door_wall', materialPreset: 'matte_slate', position: [0, 0, 4.25], scale: [10.05, 4, 0.32], rotation: [0, 0, 0] },
        // Interior Translucent Partition Wall separating Bed Zone & Dressing Zone
        { id: 'hbm_w_partition', name: 'Sekat Ruang Ganti', type: 'door_wall_left', materialPreset: 'glass_frosted', position: [1.65, 0, 0.15], scale: [0.24, 4, 8.2], rotation: [0, 0, 0] },
      ],
    },
    // 1. Cream Textured Area Rug under Bed & Avatar
    {
      id: 'hbm_rug',
      type: 'furniture',
      furnitureType: 'area_rug',
      name: 'Karpet Area Cream',
      position: [-1.55, 0.02, 0.25],
      rotation: [0, 0, 0],
      scale: [5.4, 1, 4.8],
    },
    // 2. Master Bed Suite (Bed + Headboard + Espresso Pillows + Foot Bench + Nightstands + Pendants + Wall Art)
    {
      id: 'hbm_bed_suite',
      type: 'furniture',
      furnitureType: 'bed_suite',
      name: 'Set Tempat Tidur Utama',
      position: [-1.6, 0, -2.0],
      rotation: [0, 0, 0],
      scale: [1, 1, 1],
    },
    // 3. Floor-to-Ceiling Pleated Sheer Curtain along Left Wall
    {
      id: 'hbm_curtain',
      type: 'furniture',
      furnitureType: 'curtain_drape',
      name: 'Tirai Jendela Kiri',
      position: [-4.52, 2.0, 0.1],
      rotation: [0, Math.PI / 2, 0],
      scale: [6.4, 3.85, 0.22],
    },
    // 4. Walk-In Wardrobe Closet in Upper-Right Zone
    {
      id: 'hbm_wardrobe',
      type: 'furniture',
      furnitureType: 'wardrobe',
      name: 'Lemari Pakaian Built-in',
      position: [2.42, 0, -1.85],
      rotation: [0, Math.PI / 2, 0],
      scale: [3.8, 3.65, 1.05],
    },
    // 5. Dressing Vanity Console, Mirror & Chair against Right Wall
    {
      id: 'hbm_vanity',
      type: 'furniture',
      furnitureType: 'vanity_desk',
      name: 'Meja Rias & Cermin',
      position: [4.25, 0, 1.15],
      rotation: [0, -Math.PI / 2, 0],
      scale: [2.2, 1, 0.85],
    },
  ];
}

/* ─────────────────────────────────────────────────────────────────────────
   Architectural 2D CAD Plan-View Symbols (Coohom / AutoCAD Style)
───────────────────────────────────────────────────────────────────────── */
function ArchSymbol({ type, active = false, dark = false }) {
  const stroke = active ? (dark ? '#60a5fa' : '#2563eb') : (dark ? '#cbd5e1' : '#475569');
  const fill = active ? (dark ? '#1e3a8a' : '#bfdbfe') : (dark ? '#334155' : '#cbd5e1');
  const accentFill = active ? '#93c5fd' : '#6b4c45';
  const faint = active ? '#60a5fa' : (dark ? '#64748b' : '#94a3b8');

  return (
    <svg
      viewBox="0 0 48 48"
      className="w-10 h-10 shrink-0 transition-transform duration-150 group-hover:scale-105"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {type === 'draw_wall' && (
        <>
          <path
            d="M37 11H11V37H37V31H17V17H37V11Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.4"
            strokeLinejoin="miter"
          />
          <path
            d="M36 14H14V34H36"
            stroke={active ? '#1d4ed8' : '#1e293b'}
            strokeWidth="1"
            strokeDasharray="2.5 2"
          />
        </>
      )}

      {type === 'draw_room' && (
        <>
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M10 10H38V38H10V10ZM16 16V32H32V16H16Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.4"
            strokeLinejoin="miter"
          />
        </>
      )}

      {type === 'empty_canvas' && (
        <>
          <rect
            x="11"
            y="11"
            width="26"
            height="26"
            rx="1.5"
            stroke={faint}
            strokeWidth="1.4"
            strokeDasharray="3.5 3"
          />
          <path d="M19 19L29 29M29 19L19 29" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
        </>
      )}

      {type === 'wall_white' && (
        <rect x="7" y="20" width="34" height="8" fill={fill} stroke={stroke} strokeWidth="1.4" />
      )}

      {type === 'wall_espresso' && (
        <rect x="7" y="20" width="34" height="8" fill={accentFill} stroke={stroke} strokeWidth="1.4" />
      )}

      {type === 'glass_wall' && (
        <>
          <rect x="6" y="20" width="7" height="8" fill={fill} stroke={stroke} strokeWidth="1.4" />
          <rect x="35" y="20" width="7" height="8" fill={fill} stroke={stroke} strokeWidth="1.4" />
          <line x1="13" y1="22.5" x2="35" y2="22.5" stroke={stroke} strokeWidth="1.2" strokeDasharray="3 2" />
          <line x1="13" y1="25.5" x2="35" y2="25.5" stroke={stroke} strokeWidth="1.2" strokeDasharray="3 2" />
        </>
      )}

      {type === 'window_wall' && (
        <>
          <rect x="6" y="20" width="7" height="8" fill={fill} stroke={stroke} strokeWidth="1.4" />
          <rect x="35" y="20" width="7" height="8" fill={fill} stroke={stroke} strokeWidth="1.4" />
          <rect x="13" y="21" width="22" height="6" fill="#ffffff" stroke={stroke} strokeWidth="1.2" />
          <line x1="13" y1="24" x2="35" y2="24" stroke={stroke} strokeWidth="1.2" />
        </>
      )}

      {type === 'door_wall' && (
        <>
          <rect x="7" y="30" width="8" height="7" fill={fill} stroke={stroke} strokeWidth="1.4" />
          <rect x="33" y="30" width="8" height="7" fill={fill} stroke={stroke} strokeWidth="1.4" />
          <rect x="30.5" y="13" width="2.5" height="17" fill="#c9a178" stroke={stroke} strokeWidth="1.2" />
          <path d="M15 30A18 18 0 0 1 30.5 13" stroke={stroke} strokeWidth="1.3" />
        </>
      )}

      {type === 'door_wood_glass' && (
        <>
          <rect x="7" y="30" width="8" height="7" fill={fill} stroke={stroke} strokeWidth="1.4" />
          <rect x="33" y="30" width="8" height="7" fill={fill} stroke={stroke} strokeWidth="1.4" />
          {/* Door leaf with solid ends + clear glass vision section in middle */}
          <rect x="30.2" y="13" width="2.8" height="17" fill="none" stroke={stroke} strokeWidth="1.2" />
          <rect x="30.2" y="13" width="2.8" height="4" fill={fill} stroke={stroke} strokeWidth="1" />
          <rect x="30.2" y="26" width="2.8" height="4" fill={fill} stroke={stroke} strokeWidth="1" />
          <line x1="31.6" y1="17.5" x2="31.6" y2="25.5" stroke={stroke} strokeWidth="0.9" strokeDasharray="1.8 1.4" />
          <path d="M15 30A18 18 0 0 1 30.2 13" stroke={stroke} strokeWidth="1.3" />
        </>
      )}

      {type === 'door_wood_grid' && (
        <>
          <rect x="7" y="30" width="8" height="7" fill={fill} stroke={stroke} strokeWidth="1.4" />
          <rect x="33" y="30" width="8" height="7" fill={fill} stroke={stroke} strokeWidth="1.4" />
          {/* Door leaf with segmented grid muntins */}
          <rect x="30.2" y="13" width="2.8" height="17" fill="none" stroke={stroke} strokeWidth="1.2" />
          <line x1="30.2" y1="17.2" x2="33" y2="17.2" stroke={stroke} strokeWidth="1.1" />
          <line x1="30.2" y1="21.5" x2="33" y2="21.5" stroke={stroke} strokeWidth="1.1" />
          <line x1="30.2" y1="25.8" x2="33" y2="25.8" stroke={stroke} strokeWidth="1.1" />
          <path d="M15 30A18 18 0 0 1 30.2 13" stroke={stroke} strokeWidth="1.3" />
        </>
      )}

      {type === 'door_glass' && (
        <>
          <rect x="7" y="30" width="8" height="7" fill={fill} stroke={stroke} strokeWidth="1.4" />
          <rect x="33" y="30" width="8" height="7" fill={fill} stroke={stroke} strokeWidth="1.4" />
          {/* Full glass hollow double-line door leaf + dashed swing arc */}
          <rect x="30.2" y="13" width="2.8" height="17" fill="none" stroke={stroke} strokeWidth="1.1" />
          <line x1="31.6" y1="14.5" x2="31.6" y2="28.5" stroke={stroke} strokeWidth="0.9" strokeDasharray="2 1.8" />
          <path d="M15 30A18 18 0 0 1 30.2 13" stroke={stroke} strokeWidth="1.2" strokeDasharray="2.5 2" />
        </>
      )}

      {type === 'door_white' && (
        <>
          <rect x="7" y="30" width="8" height="7" fill={fill} stroke={stroke} strokeWidth="1.4" />
          <rect x="33" y="30" width="8" height="7" fill={fill} stroke={stroke} strokeWidth="1.4" />
          {/* Clean minimalist solid white flush leaf */}
          <rect x="30.5" y="13" width="2.5" height="17" fill="#ffffff" stroke={stroke} strokeWidth="1.2" />
          <path d="M15 30A18 18 0 0 1 30.5 13" stroke={stroke} strokeWidth="1.3" />
        </>
      )}

      {type === 'door_double_glass' && (
        <>
          <rect x="6" y="30" width="6" height="7" fill={fill} stroke={stroke} strokeWidth="1.4" />
          <rect x="36" y="30" width="6" height="7" fill={fill} stroke={stroke} strokeWidth="1.4" />
          {/* Twin glass-inset leaves matching door_wall_double CAD style */}
          <rect x="12" y="17" width="2.6" height="13" fill="none" stroke={stroke} strokeWidth="1.2" />
          <line x1="13.3" y1="19" x2="13.3" y2="28" stroke={stroke} strokeWidth="0.9" strokeDasharray="1.8 1.5" />
          <rect x="33.4" y="17" width="2.6" height="13" fill="none" stroke={stroke} strokeWidth="1.2" />
          <line x1="34.7" y1="19" x2="34.7" y2="28" stroke={stroke} strokeWidth="0.9" strokeDasharray="1.8 1.5" />
          <path d="M14.6 17A12 12 0 0 1 24 30" stroke={stroke} strokeWidth="1.2" strokeDasharray="2.5 1.8" />
          <path d="M24 30A12 12 0 0 1 33.4 17" stroke={stroke} strokeWidth="1.2" strokeDasharray="2.5 1.8" />
        </>
      )}

      {type === 'door_wall_left' && (
        <>
          <rect x="6" y="30" width="5" height="7" fill={fill} stroke={stroke} strokeWidth="1.4" />
          <rect x="26" y="30" width="16" height="7" fill={fill} stroke={stroke} strokeWidth="1.4" />
          <rect x="11" y="15" width="2.5" height="15" fill="#ffffff" stroke={stroke} strokeWidth="1.2" />
          <path d="M13.5 15A15 15 0 0 1 26 30" stroke={stroke} strokeWidth="1.3" />
        </>
      )}

      {type === 'door_wall_right' && (
        <>
          <rect x="6" y="30" width="16" height="7" fill={fill} stroke={stroke} strokeWidth="1.4" />
          <rect x="37" y="30" width="5" height="7" fill={fill} stroke={stroke} strokeWidth="1.4" />
          <rect x="34.5" y="15" width="2.5" height="15" fill="#ffffff" stroke={stroke} strokeWidth="1.2" />
          <path d="M22 30A15 15 0 0 1 34.5 15" stroke={stroke} strokeWidth="1.3" />
        </>
      )}

      {type === 'door_window_wall' && (
        <>
          {/* Left door opening + swing arc */}
          <rect x="4" y="30" width="4" height="7" fill={fill} stroke={stroke} strokeWidth="1.4" />
          <rect x="8" y="18" width="2.2" height="12" fill="#ffffff" stroke={stroke} strokeWidth="1.2" />
          <path d="M10.2 18A11.5 11.5 0 0 1 20 30" stroke={stroke} strokeWidth="1.2" />
          {/* Middle pillar + right embedded window + end stub */}
          <rect x="20" y="30" width="5" height="7" fill={fill} stroke={stroke} strokeWidth="1.4" />
          <rect x="25" y="31.5" width="14" height="4" fill="#ffffff" stroke={stroke} strokeWidth="1.2" />
          <line x1="25" y1="33.5" x2="39" y2="33.5" stroke={stroke} strokeWidth="1" />
          <rect x="39" y="30" width="5" height="7" fill={fill} stroke={stroke} strokeWidth="1.4" />
        </>
      )}

      {type === 'door_wall_double' && (
        <>
          <rect x="6" y="30" width="6" height="7" fill={fill} stroke={stroke} strokeWidth="1.4" />
          <rect x="36" y="30" width="6" height="7" fill={fill} stroke={stroke} strokeWidth="1.4" />
          <rect x="12" y="17" width="2.2" height="13" fill="#ffffff" stroke={stroke} strokeWidth="1.2" />
          <rect x="33.8" y="17" width="2.2" height="13" fill="#ffffff" stroke={stroke} strokeWidth="1.2" />
          <path d="M14.2 17A12 12 0 0 1 24 30" stroke={stroke} strokeWidth="1.3" />
          <path d="M24 30A12 12 0 0 1 33.8 17" stroke={stroke} strokeWidth="1.3" />
        </>
      )}

      {type === 'sliding_door' && (
        <>
          <rect x="6" y="20" width="6" height="8" fill={fill} stroke={stroke} strokeWidth="1.4" />
          <rect x="36" y="20" width="6" height="8" fill={fill} stroke={stroke} strokeWidth="1.4" />
          <rect x="12" y="21.5" width="14" height="2.4" fill="#ffffff" stroke={stroke} strokeWidth="1.2" />
          <rect x="22" y="24.2" width="14" height="2.4" fill="#ffffff" stroke={stroke} strokeWidth="1.2" />
        </>
      )}

      {type === 'french_window' && (
        <>
          <rect x="6" y="20" width="6" height="8" fill={fill} stroke={stroke} strokeWidth="1.4" />
          <rect x="36" y="20" width="6" height="8" fill={fill} stroke={stroke} strokeWidth="1.4" />
          <line x1="12" y1="21.5" x2="36" y2="21.5" stroke={stroke} strokeWidth="1.2" strokeDasharray="2.5 2" />
          <line x1="12" y1="24" x2="36" y2="24" stroke={stroke} strokeWidth="1.3" />
          <line x1="12" y1="26.5" x2="36" y2="26.5" stroke={stroke} strokeWidth="1.2" strokeDasharray="2.5 2" />
        </>
      )}

      {type === 'bay_window' && (
        <>
          <rect x="6" y="29" width="6" height="7" fill={fill} stroke={stroke} strokeWidth="1.4" />
          <rect x="36" y="29" width="6" height="7" fill={fill} stroke={stroke} strokeWidth="1.4" />
          <path d="M9 29V13H39V29" stroke={stroke} strokeWidth="1.4" />
          <path d="M13 29V17H35V29" stroke={stroke} strokeWidth="1.2" />
          <path d="M11 29V15H37V29" stroke={faint} strokeWidth="1" />
        </>
      )}

      {type === 'corner_window' && (
        <>
          <rect x="11" y="10" width="7" height="7" fill={fill} stroke={stroke} strokeWidth="1.4" />
          <rect x="31" y="30" width="7" height="7" fill={fill} stroke={stroke} strokeWidth="1.4" />
          <path d="M13 17V35H31" stroke={stroke} strokeWidth="1.3" />
          <path d="M16 17V32H31" stroke={stroke} strokeWidth="1.3" />
        </>
      )}

      {type === 'wall_wood' && (
        <>
          <rect x="7" y="20" width="34" height="8" fill={active ? '#93c5fd' : '#c9a178'} stroke={stroke} strokeWidth="1.4" />
          <line x1="15" y1="20" x2="15" y2="28" stroke={stroke} strokeWidth="1" opacity="0.45" />
          <line x1="24" y1="20" x2="24" y2="28" stroke={stroke} strokeWidth="1" opacity="0.45" />
          <line x1="33" y1="20" x2="33" y2="28" stroke={stroke} strokeWidth="1" opacity="0.45" />
        </>
      )}

      {type === 'wall_half' && (
        <>
          <rect x="7" y="21" width="34" height="6" fill={fill} stroke={stroke} strokeWidth="1.3" strokeDasharray="3 2" />
          <line x1="7" y1="24" x2="41" y2="24" stroke={stroke} strokeWidth="1" opacity="0.6" />
        </>
      )}

      {type === 'wall_l_shape' && (
        <path d="M11 11H37V18H18V37H11V11Z" fill={fill} stroke={stroke} strokeWidth="1.4" strokeLinejoin="miter" />
      )}

      {type === 'wall_u_shape' && (
        <path d="M10 12H38V36H31V19H17V36H10V12Z" fill={fill} stroke={stroke} strokeWidth="1.4" strokeLinejoin="miter" />
      )}

      {type === 'square_opening' && (
        <path d="M10 14H38V34H30V22H18V34H10V14Z" fill={fill} stroke={stroke} strokeWidth="1.4" strokeLinejoin="miter" />
      )}

      {type === 'arch_opening' && (
        <path d="M10 14H38V34H31V27C31 23.134 27.866 20 24 20C20.134 20 17 23.134 17 27V34H10V14Z" fill={fill} stroke={stroke} strokeWidth="1.4" strokeLinejoin="miter" />
      )}

      {type === 'square_column' && (
        <rect x="13" y="13" width="22" height="22" fill={fill} stroke={stroke} strokeWidth="1.4" />
      )}

      {type === 'cylinder_column' && (
        <circle cx="24" cy="24" r="11.5" fill={fill} stroke={stroke} strokeWidth="1.4" />
      )}

      {type === 'girder_beam' && (
        <>
          <rect x="8" y="20" width="32" height="8" fill={fill} stroke={stroke} strokeWidth="1.4" />
          <line x1="8" y1="24" x2="40" y2="24" stroke={stroke} strokeWidth="1" strokeDasharray="2.5 2" />
        </>
      )}

      {type === 'stair_block' && (
        <>
          <rect x="11" y="11" width="26" height="26" fill={fill} stroke={stroke} strokeWidth="1.4" />
          <line x1="11" y1="16" x2="37" y2="16" stroke={stroke} strokeWidth="1.1" />
          <line x1="11" y1="21" x2="37" y2="21" stroke={stroke} strokeWidth="1.1" />
          <line x1="11" y1="26" x2="37" y2="26" stroke={stroke} strokeWidth="1.1" />
          <line x1="11" y1="31" x2="37" y2="31" stroke={stroke} strokeWidth="1.1" />
          <path d="M24 34V14M20 18L24 14L28 18" stroke={active ? '#1d4ed8' : '#1e293b'} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}

      {type === 'tpl_studio' && (
        <>
          <rect x="9" y="11" width="30" height="26" fill={fill} fillOpacity="0.45" stroke={stroke} strokeWidth="1.6" />
          <line x1="17" y1="11" x2="31" y2="11" stroke="#ffffff" strokeWidth="2.2" />
          <line x1="17" y1="11" x2="31" y2="11" stroke={stroke} strokeWidth="0.9" />
          <line x1="20" y1="37" x2="28" y2="37" stroke="#ffffff" strokeWidth="2.4" />
          <path d="M20 37A8 8 0 0 1 28 29" stroke={stroke} strokeWidth="1.1" />
        </>
      )}

      {type === 'tpl_l_room' && (
        <>
          <path d="M10 10H26V22H38V38H10V10Z" fill={fill} fillOpacity="0.45" stroke={stroke} strokeWidth="1.6" strokeLinejoin="miter" />
          <line x1="16" y1="38" x2="24" y2="38" stroke="#ffffff" strokeWidth="2.4" />
          <path d="M16 38A7 7 0 0 1 23 31" stroke={stroke} strokeWidth="1.1" />
        </>
      )}

      {type === 'tpl_two_zone' && (
        <>
          <rect x="8" y="12" width="32" height="24" fill={fill} fillOpacity="0.45" stroke={stroke} strokeWidth="1.6" />
          <line x1="24" y1="12" x2="24" y2="21" stroke={stroke} strokeWidth="1.5" />
          <line x1="24" y1="28" x2="24" y2="36" stroke={stroke} strokeWidth="1.5" />
          <line x1="14" y1="36" x2="20" y2="36" stroke="#ffffff" strokeWidth="2.4" />
        </>
      )}

      {type === 'tpl_office_4' && (
        <>
          <rect x="8" y="10" width="32" height="28" fill={fill} fillOpacity="0.4" stroke={stroke} strokeWidth="1.6" />
          <line x1="24" y1="10" x2="24" y2="20" stroke={stroke} strokeWidth="1.3" />
          <line x1="24" y1="28" x2="24" y2="38" stroke={stroke} strokeWidth="1.3" />
          <line x1="8" y1="20" x2="40" y2="20" stroke={stroke} strokeWidth="1.2" strokeDasharray="3 2" />
          <line x1="8" y1="28" x2="40" y2="28" stroke={stroke} strokeWidth="1.2" strokeDasharray="3 2" />
          <line x1="20" y1="38" x2="28" y2="38" stroke="#ffffff" strokeWidth="2.4" />
        </>
      )}

      {type === 'tpl_house_3br' && (
        <>
          <rect x="8" y="10" width="32" height="28" fill={fill} fillOpacity="0.4" stroke={stroke} strokeWidth="1.6" />
          <line x1="19" y1="10" x2="19" y2="38" stroke={stroke} strokeWidth="1.3" />
          <line x1="8" y1="24" x2="19" y2="24" stroke={stroke} strokeWidth="1.3" />
          <line x1="29" y1="10" x2="29" y2="22" stroke={stroke} strokeWidth="1.3" />
          <line x1="29" y1="22" x2="40" y2="22" stroke={stroke} strokeWidth="1.3" />
          <line x1="21" y1="38" x2="28" y2="38" stroke="#ffffff" strokeWidth="2.4" />
        </>
      )}

      {type === 'tpl_iot_lab' && (
        <>
          <rect x="8" y="11" width="32" height="26" fill={fill} fillOpacity="0.4" stroke={stroke} strokeWidth="1.6" />
          <line x1="8" y1="21" x2="40" y2="21" stroke={stroke} strokeWidth="1.3" strokeDasharray="2.5 2" />
          <line x1="20" y1="37" x2="28" y2="37" stroke="#ffffff" strokeWidth="2.4" />
        </>
      )}

      {type === 'tpl_warehouse' && (
        <>
          <rect x="7" y="12" width="34" height="24" fill={fill} fillOpacity="0.4" stroke={stroke} strokeWidth="1.6" />
          <rect x="28" y="12" width="13" height="11" fill={fill} fillOpacity="0.65" stroke={stroke} strokeWidth="1.2" strokeDasharray="2 2" />
          <line x1="18" y1="36" x2="30" y2="36" stroke="#ffffff" strokeWidth="2.6" />
        </>
      )}

      {type === 'tpl_greenhouse' && (
        <>
          <rect x="8" y="12" width="32" height="24" fill="#dcfce7" fillOpacity="0.65" stroke={stroke} strokeWidth="1.5" strokeDasharray="3 1.5" />
          <line x1="18" y1="17" x2="18" y2="31" stroke={stroke} strokeWidth="1.4" />
          <line x1="30" y1="17" x2="30" y2="31" stroke={stroke} strokeWidth="1.4" />
        </>
      )}

      {type === 'tpl_cafe_shop' && (
        <>
          <rect x="8" y="11" width="32" height="26" fill={fill} fillOpacity="0.4" stroke={stroke} strokeWidth="1.6" />
          <line x1="8" y1="19" x2="40" y2="19" stroke={stroke} strokeWidth="1.4" />
          <rect x="20" y="24" width="14" height="3.5" fill={stroke} opacity="0.6" />
          <line x1="17" y1="37" x2="31" y2="37" stroke="#ffffff" strokeWidth="2.5" />
        </>
      )}

      {type === 'tpl_apartment' && (
        <>
          <rect x="8" y="11" width="32" height="26" fill={fill} fillOpacity="0.4" stroke={stroke} strokeWidth="1.6" />
          <line x1="22" y1="11" x2="22" y2="23" stroke={stroke} strokeWidth="1.3" />
          <rect x="8" y="25" width="12" height="12" fill={fill} fillOpacity="0.6" stroke={stroke} strokeWidth="1.2" />
          <line x1="18" y1="11" x2="30" y2="11" stroke="#ffffff" strokeWidth="2.4" />
        </>
      )}
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
   Main Page
───────────────────────────────────────────────────────────────────────── */
export default function FloorPlan({
  hideHeader = false,
  isWidget = false,
  isSidebarPreview = false,
  roomId = 'default',
  roomName = '',
  initialDevices = null,
  roomsList = [],
  onSelectRoom = null,
  isPinned = false,
  onTogglePin = null,
  onBackToList = null,
}) {
  const isStudioEditor = !isWidget && !isSidebarPreview;
  const [devices, setDevices] = useState(() => (Array.isArray(initialDevices) && initialDevices.length > 0 ? initialDevices : []));
  const [editMode, setEditMode] = useState(false); // Default ke Mode Preview agar sensor langsung bisa diklik
  const [activeTab, setActiveTab] = useState('walls'); // 'walls' | 'devices' | 'material'

  // HomeByMe Floating UI & Studio Controls
  const [cameraViewMode, setCameraViewMode] = useState('orbit'); // 'orbit' | 'top2d'
  const [pbrMode, setPbrMode] = useState(true);
  const [snapEnabled, setSnapEnabled] = useState(true);
  const [showRuler, setShowRuler] = useState(false);
  const [showAvatar, setShowAvatar] = useState(true);
  const [floorPreset, setFloorPreset] = useState(() => {
    try {
      return localStorage.getItem(getUserScopedKey(`iot_layout_floor_${roomId}`)) || 'warm_oak';
    } catch {
      return 'warm_oak';
    }
  });
  const [lightingMode, setLightingMode] = useState('studio'); // 'studio' | 'bright' | 'warm'
  const [showWasdPip, setShowWasdPip] = useState(true);
  const [layerFilter, setLayerFilter] = useState('');
  const [catalogSearch, setCatalogSearch] = useState('');
  const [expandedGroups, setExpandedGroups] = useState({});
  const [activeMaterialPreset, setActiveMaterialPreset] = useState('matte_slate');
  const [pressedKeys, setPressedKeys] = useState({ w: false, a: false, s: false, d: false });
  const [activeDrawer, setActiveDrawer] = useState(null); // Terbuka otomatis saat masuk Mode Edit
  const [drawWallMode, setDrawWallMode] = useState(false);
  const [showSettingsPopover, setShowSettingsPopover] = useState(false);
  const [showHelpPopover, setShowHelpPopover] = useState(false);

  // Builder State — Default Awal Buat = Polosan (4 dinding dasar individual yang siap dimodifikasi/diisi sendiri)
  const [walls, setWalls] = useState(() => {
    const saved = localStorage.getItem(getUserScopedKey(`iot_layout_walls_${roomId}`))
      || (roomId !== 'default' ? localStorage.getItem(`iot_layout_walls_${roomId}`) : null);
    let parsed = saved ? JSON.parse(saved) : [];
    const cleanRoomName = (roomName && !roomName.includes('undefined') && !roomName.includes('null'))
      ? roomName.replace(/^Ruangan:\s*/i, '').trim()
      : 'Ruangan Baru';

    if (!saved || !Array.isArray(parsed) || parsed.length === 0) {
      return createBlankRoomDefault();
    }

    parsed = parsed.map((w) => {
      if (w.type === 'text_label') {
        const currentText = w.text || '';
        if (!currentText || currentText.includes('undefined') || currentText.includes('null') || currentText === 'NAMA RUANGAN') {
          return { ...w, text: cleanRoomName };
        }
      }
      return normalizeWallOrientation(w);
    });
    return parsed;
  });

  const [selectedObj, setSelectedObj] = useState(null);
  const [inspectorCollapsed, setInspectorCollapsed] = useState(false);
  const [selectedForGroup, setSelectedForGroup] = useState([]);

  // Otomatis buka kembali panel Inspector saat user mengklik objek/tembok di kanvas 3D
  useEffect(() => {
    setInspectorCollapsed(false);
  }, [selectedObj]);

  // Sembunyikan panel kanan secara otomatis saat user mulai drag/geser/putar/ubah ukuran objek di 3D
  useEffect(() => {
    const onTransformStart = () => setInspectorCollapsed(true);
    window.addEventListener('floorplan-transform-start', onTransformStart);
    return () => window.removeEventListener('floorplan-transform-start', onTransformStart);
  }, []);
  const [isExploreMode, setIsExploreMode] = useState(false);
  const effectiveEditMode = editMode && !isExploreMode;
  const [isCapturing, setIsCapturing] = useState(false);
  const [hiddenDevices, setHiddenDevices] = useState([]);
  const [activeDeviceWidgetId, setActiveDeviceWidgetId] = useState(null);
  const [deviceHudConfigs, setDeviceHudConfigs] = useState(() => {
    try {
      const savedV2 = localStorage.getItem(getUserScopedKey('videalink_3d_device_hud_v2'));
      if (savedV2) {
        const parsed = JSON.parse(savedV2);
        const normalized = {};
        for (const [k, v] of Object.entries(parsed || {})) {
          normalized[k] = normalizeDeviceHudConfig(v);
        }
        return normalized;
      }
      // Backward compatibility: migrate v1 display modes if present
      const savedV1 = localStorage.getItem(getUserScopedKey('videalink_3d_device_hud_modes_v1'));
      if (savedV1) {
        const parsed = JSON.parse(savedV1);
        const migrated = {};
        for (const [k, mode] of Object.entries(parsed || {})) {
          migrated[k] = normalizeDeviceHudConfig(mode);
        }
        return migrated;
      }
      return {};
    } catch {
      return {};
    }
  });
  const handleUpdateDeviceHudConfig = (deviceId, patch) => {
    if (!deviceId || !patch) return;
    setDeviceHudConfigs((prev) => {
      const cur = normalizeDeviceHudConfig(prev[deviceId]);
      const nextCfg = normalizeDeviceHudConfig({ ...cur, ...patch });
      const next = { ...prev, [deviceId]: nextCfg };
      try {
        localStorage.setItem(getUserScopedKey('videalink_3d_device_hud_v2'), JSON.stringify(next));
      } catch { }
      return next;
    });
  };
  const [transformMode, setTransformMode] = useState('translate');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isFallbackFullscreen, setIsFallbackFullscreen] = useState(false);
  const [leftPanelOpen, setLeftPanelOpen] = useState(true);
  const [rightPanelOpen, setRightPanelOpen] = useState(false);
  const [layersPanelOpen, setLayersPanelOpen] = useState(false);
  const isLightMode = useIsLightMode();
  const containerRef = useRef();
  const orbitRef = useRef();

  // Track WASD key presses for the bottom-left WASD Picture-in-Picture overlay
  useEffect(() => {
    const down = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target?.tagName)) return;
      const k = e.key?.toLowerCase();
      if (['w', 'a', 's', 'd'].includes(k)) {
        setPressedKeys((p) => (p[k] ? p : { ...p, [k]: true }));
      }
    };
    const up = (e) => {
      const k = e.key?.toLowerCase();
      if (['w', 'a', 's', 'd'].includes(k)) {
        setPressedKeys((p) => (!p[k] ? p : { ...p, [k]: false }));
      }
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  // Undo/Redo history stack
  const [wallsHistory, setWallsHistory] = useState(() => {
    const saved = localStorage.getItem(getUserScopedKey(`iot_layout_walls_${roomId}`))
      || (roomId !== 'default' ? localStorage.getItem(`iot_layout_walls_${roomId}`) : null);
    return [saved ? normalizeWallListOrientation(JSON.parse(saved)) : []];
  });
  const [historyIndex, setHistoryIndex] = useState(0);

  // Sync label teks saat roomName prop diperbarui
  useEffect(() => {
    if (roomName && !roomName.includes('undefined') && !roomName.includes('null')) {
      const clean = roomName.replace(/^Ruangan:\s*/i, '').trim();
      setWalls((prev) =>
        prev.map((w) => {
          if (w.type === 'text_label' && (w.text?.includes('undefined') || w.text === 'NAMA RUANGAN' || !w.text)) {
            return { ...w, text: clean };
          }
          return w;
        })
      );
    }
  }, [roomName]);

  // Wrap setWalls to auto-push history
  const setWallsWithHistory = (updaterOrValue) => {
    setWalls(prev => {
      const next = typeof updaterOrValue === 'function' ? updaterOrValue(prev) : updaterOrValue;
      setWallsHistory(h => {
        const trimmed = h.slice(0, historyIndex + 1);
        const newH = [...trimmed, next].slice(-50);
        setHistoryIndex(newH.length - 1);
        return newH;
      });
      return next;
    });
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setWalls(wallsHistory[newIndex]);
      setHistoryIndex(newIndex);
      setSelectedObj(null);
    }
  };

  const handleRedo = () => {
    if (historyIndex < wallsHistory.length - 1) {
      const newIndex = historyIndex + 1;
      setWalls(wallsHistory[newIndex]);
      setHistoryIndex(newIndex);
      setSelectedObj(null);
    }
  };

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < wallsHistory.length - 1;

  const devicesPollInFlightRef = useRef(false);
  const fetchDevicesLive = React.useCallback(() => {
    if (devicesPollInFlightRef.current) return;
    devicesPollInFlightRef.current = true;
    devicesApi.list()
      .then((res) => {
        const list = Array.isArray(res.data) ? res.data : (res.data?.data || []);
        setDevices(list);
      })
      .catch(console.error)
      .finally(() => {
        devicesPollInFlightRef.current = false;
      });
  }, []);

  useEffect(() => {
    if (isSidebarPreview) {
      if (initialDevices !== undefined && initialDevices !== null) {
        setDevices(Array.isArray(initialDevices) ? initialDevices : []);
        return;
      }
      fetchDevicesLive();
      return;
    }

    if (isWidget && initialDevices !== undefined && initialDevices !== null) {
      setDevices(Array.isArray(initialDevices) ? initialDevices : []);
    } else {
      fetchDevicesLive();
    }

    // Smart 3s live telemetry polling (pauses automatically when tab is hidden)
    const iv = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      fetchDevicesLive();
    }, 3000);

    const onVisibilityChange = () => {
      if (typeof document !== 'undefined' && !document.hidden) {
        fetchDevicesLive();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      clearInterval(iv);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [isWidget, isSidebarPreview, initialDevices, fetchDevicesLive]);

  const wallsRef = useRef(walls);
  const floorPresetRef = useRef(floorPreset);
  const hasMountedRef = useRef(false);
  wallsRef.current = walls;
  floorPresetRef.current = floorPreset;

  const persistLayoutToStorage = (targetWalls = wallsRef.current, targetFloor = floorPresetRef.current) => {
    try {
      localStorage.setItem(getUserScopedKey(`iot_layout_walls_${roomId}`), JSON.stringify(targetWalls));
      localStorage.setItem(getUserScopedKey(`iot_layout_floor_${roomId}`), String(targetFloor || 'warm_oak'));
      window.dispatchEvent(new CustomEvent('floorplan-layout-saved', { detail: { roomId: String(roomId) } }));
      return true;
    } catch (err) {
      console.error('Gagal menyimpan layout 3D ke localStorage:', err);
      return false;
    }
  };

  // Auto-save layout 3D setiap ada perubahan dinding atau lantai (debounced 300ms)
  useEffect(() => {
    if (!isStudioEditor) return;
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    const timer = setTimeout(() => {
      persistLayoutToStorage(walls, floorPreset);
    }, 300);
    return () => clearTimeout(timer);
  }, [walls, floorPreset, roomId, isStudioEditor]);

  // Sinkronisasi otomatis widget/preview saat layout ruangan yang sama disimpan
  useEffect(() => {
    if (isStudioEditor) return;
    const onSaved = (e) => {
      if (e?.detail?.roomId && String(e.detail.roomId) !== String(roomId)) return;
      try {
        const saved =
          localStorage.getItem(getUserScopedKey(`iot_layout_walls_${roomId}`)) ||
          (roomId !== 'default' ? localStorage.getItem(`iot_layout_walls_${roomId}`) : null);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) setWalls(normalizeWallListOrientation(parsed));
        }
        const savedFloor = localStorage.getItem(getUserScopedKey(`iot_layout_floor_${roomId}`));
        if (savedFloor) setFloorPreset(savedFloor);
      } catch { }
    };
    window.addEventListener('floorplan-layout-saved', onSaved);
    return () => window.removeEventListener('floorplan-layout-saved', onSaved);
  }, [roomId, isStudioEditor]);

  const saveLayout = (showToast = true) => {
    const ok = persistLayoutToStorage(wallsRef.current, floorPresetRef.current);
    if (!showToast) return ok;
    Swal.fire({
      target: containerRef.current || document.body,
      toast: true,
      position: 'top-end',
      timer: 2200,
      showConfirmButton: false,
      background: '#0f172a',
      color: '#f1f5f9',
      icon: ok ? 'success' : 'error',
      title: ok ? 'Layout 3D berhasil disimpan!' : 'Gagal menyimpan layout (memori browser penuh)',
    });
    return ok;
  };

  const getSpawnPosition = () => {
    if (orbitRef.current) {
      const t = orbitRef.current.target;
      const sx = snapEnabled ? Math.round(t.x * 4) / 4 : t.x;
      const sz = snapEnabled ? Math.round(t.z * 4) / 4 : t.z;
      return [sx, 2, sz];
    }
    return [0, 2, 0];
  };

  const handleAddWall = (customProps = {}) => {
    const { spawnY, ...restProps } = customProps;
    const basePos = getSpawnPosition();
    const targetScale = restProps.scale || [4, 4, 0.5];
    const resolvedY = spawnY !== undefined ? spawnY : (targetScale[1] ? targetScale[1] / 2 : basePos[1]);
    const newWall = {
      id: 'wall_' + Date.now(),
      position: [basePos[0], resolvedY, basePos[2]],
      scale: targetScale,
      rotation: [0, 0, 0],
      materialPreset: activeMaterialPreset,
      ...restProps,
    };
    setWallsWithHistory(prev => [...prev, newWall]);
    setSelectedObj({ type: 'wall', id: newWall.id });
    if (transformMode === 'select') setTransformMode('translate');
  };

  // Tambah template denah tanpa menimpa denah yang sudah ada (bisa digabung beberapa template)
  const handleAddTemplate = (templateId, templateLabel = 'Template Ruangan') => {
    setDrawWallMode(false);
    const ts = Date.now();
    const rawChildren =
      templateId === 'blank_room'
        ? createBlankRoomDefault().map((item, idx) => ({ ...item, id: `blank_${idx}_${ts}` }))
        : createFloorPlanTemplate(templateId);

    const getRotatedHalfX = (sx, sz, rotY = 0) =>
      (Math.abs(Math.cos(rotY)) * sx + Math.abs(Math.sin(rotY)) * sz) / 2;

    let tplMinX = Infinity;
    let tplMaxX = -Infinity;
    rawChildren.forEach((c) => {
      const cx = c.position?.[0] || 0;
      const hx = getRotatedHalfX(c.scale?.[0] || 1, c.scale?.[2] || 1, c.rotation?.[1] || 0);
      tplMinX = Math.min(tplMinX, cx - hx);
      tplMaxX = Math.max(tplMaxX, cx + hx);
    });
    if (!Number.isFinite(tplMinX)) {
      tplMinX = -4.5;
      tplMaxX = 4.5;
    }

    let offsetX = 0;
    let existingMinX = Infinity;
    let existingMaxX = -Infinity;

    if (walls.length > 0) {
      walls.forEach((w) => {
        if (w.hidden || w.type === 'text_label') return;
        if (w.type === 'custom_group' && Array.isArray(w.children)) {
          const gx = w.position?.[0] || 0;
          const gRot = w.rotation?.[1] || 0;
          const cosG = Math.cos(gRot);
          const sinG = Math.sin(gRot);
          const gsx = w.scale?.[0] || 1;
          const gsz = w.scale?.[2] || 1;
          w.children.forEach((c) => {
            if (c.hidden || c.type === 'text_label') return;
            const clx = (c.position?.[0] || 0) * gsx;
            const clz = (c.position?.[2] || 0) * gsz;
            const wx = gx + clx * cosG + clz * sinG;
            const totalRot = gRot + (c.rotation?.[1] || 0);
            const hx = getRotatedHalfX((c.scale?.[0] || 1) * gsx, (c.scale?.[2] || 1) * gsz, totalRot);
            existingMinX = Math.min(existingMinX, wx - hx);
            existingMaxX = Math.max(existingMaxX, wx + hx);
          });
        } else {
          const wx = w.position?.[0] || 0;
          const hx = getRotatedHalfX(w.scale?.[0] || 1, w.scale?.[2] || 1, w.rotation?.[1] || 0);
          existingMinX = Math.min(existingMinX, wx - hx);
          existingMaxX = Math.max(existingMaxX, wx + hx);
        }
      });

      if (Number.isFinite(existingMaxX)) {
        offsetX = Math.round((existingMaxX - tplMinX + 0.25) * 4) / 4;
      }
    }

    const groupId = `tpl_group_${templateId}_${ts}`;
    const newGroup = {
      id: groupId,
      name: templateLabel,
      type: 'custom_group',
      materialPreset: 'matte_slate',
      position: [offsetX, 0, 0],
      rotation: [0, 0, 0],
      scale: [1, 1, 1],
      children: rawChildren,
    };

    setWallsWithHistory((prev) => [...prev, newGroup]);
    setSelectedObj({ type: 'wall', id: groupId });
    setTransformMode('translate');

    // Arahkan kamera agar gabungan template langsung terlihat jelas di layar
    if (orbitRef.current) {
      const combinedMinX = Number.isFinite(existingMinX) ? Math.min(existingMinX, offsetX + tplMinX) : offsetX + tplMinX;
      const combinedMaxX = Number.isFinite(existingMaxX) ? Math.max(existingMaxX, offsetX + tplMaxX) : offsetX + tplMaxX;
      const centerX = (combinedMinX + combinedMaxX) / 2;
      const spanX = combinedMaxX - combinedMinX;
      orbitRef.current.target.set(centerX, 0, 0);
      const cam = orbitRef.current.object;
      if (cam && spanX > 14) {
        cam.position.set(centerX + spanX * 0.45, Math.max(cam.position.y, spanX * 0.72), Math.max(cam.position.z, spanX * 0.65));
      }
      orbitRef.current.update();
    }

    Swal.fire({
      target: containerRef.current || document.body,
      toast: true,
      position: 'top',
      icon: 'success',
      title: `Template "${templateLabel}" ditambahkan ke kanvas`,
      showConfirmButton: false,
      timer: 1800,
      background: '#0f172a',
      color: '#f8fafc',
    });
  };

  const handleAddTextLabel = async () => {
    const { value: labelText } = await Swal.fire({
      target: containerRef.current || document.body,
      title: 'Tambah Label Zona / Ruangan',
      input: 'text',
      inputPlaceholder: 'misal: Ruang Tamu, Server, Dapur...',
      inputValue: '',
      showCancelButton: true,
      confirmButtonText: 'Tambahkan',
      cancelButtonText: 'Batal',
      confirmButtonColor: '#2563eb',
      background: isLightMode ? '#ffffff' : '#0f172a',
      color: isLightMode ? '#0f172a' : '#f8fafc',
    });
    if (!labelText || !labelText.trim()) return;
    const basePos = getSpawnPosition();
    const newLabel = {
      id: 'label_' + Date.now(),
      type: 'text_label',
      name: `Label: ${labelText.trim()}`,
      text: labelText.trim(),
      position: [basePos[0], 0.08, basePos[2]],
      rotation: [0, 0, 0],
      scale: [1, 1, 1],
      fontSize: 0.9,
    };
    setWallsWithHistory((prev) => [...prev, newLabel]);
    setSelectedObj({ type: 'wall', id: newLabel.id });
    setTransformMode('translate');
  };

  const handleDuplicateWall = () => {
    if (selectedObj?.type !== 'wall') return;
    const existing = walls.find(w => w.id === selectedObj.id);
    if (!existing) return;
    const newWall = {
      ...existing,
      id: 'wall_' + Date.now(),
      position: [existing.position[0] + 0.5, existing.position[1], existing.position[2] + 0.5],
    };
    setWallsWithHistory(prev => [...prev, newWall]);
    setSelectedObj({ type: 'wall', id: newWall.id });
  };

  const handleGroupSelected = () => {
    if (selectedForGroup.length < 2) return;
    const itemsToGroup = [];
    walls.forEach(w => {
      if (selectedForGroup.includes(w.id)) {
        if (w.type === 'custom_group' && Array.isArray(w.children)) {
          // Flatten existing group children into world coordinates when merging groups
          const gRot = w.rotation?.[1] || 0;
          const cosG = Math.cos(gRot);
          const sinG = Math.sin(gRot);
          const gsx = w.scale?.[0] || 1;
          const gsy = w.scale?.[1] || 1;
          const gsz = w.scale?.[2] || 1;
          w.children.forEach(c => {
            const lx = (c.position?.[0] || 0) * gsx;
            const ly = (c.position?.[1] || 0) * gsy;
            const lz = (c.position?.[2] || 0) * gsz;
            itemsToGroup.push({
              ...c,
              scale: [gsx * (c.scale?.[0] || 1), gsy * (c.scale?.[1] || 1), gsz * (c.scale?.[2] || 1)],
              rotation: [c.rotation?.[0] || 0, gRot + (c.rotation?.[1] || 0), c.rotation?.[2] || 0],
              worldPos: [
                (w.position?.[0] || 0) + lx * cosG + lz * sinG,
                (w.position?.[1] || 0) + ly,
                (w.position?.[2] || 0) - lx * sinG + lz * cosG,
              ],
            });
          });
        } else {
          itemsToGroup.push({ ...w, worldPos: w.position });
        }
      } else if (w.type === 'custom_group' && w.children) {
        w.children.forEach(c => {
          if (selectedForGroup.includes(c.id)) {
            itemsToGroup.push({
              ...c,
              worldPos: [
                c.position[0] + w.position[0],
                c.position[1] + w.position[1],
                c.position[2] + w.position[2]
              ]
            });
          }
        });
      }
    });

    if (itemsToGroup.length < 2) return;

    let cx = 0, cy = 0, cz = 0;
    itemsToGroup.forEach(item => {
      cx += item.worldPos[0];
      cy += item.worldPos[1];
      cz += item.worldPos[2];
    });
    cx /= itemsToGroup.length;
    cy /= itemsToGroup.length;
    cz /= itemsToGroup.length;

    const groupChildren = itemsToGroup.map(item => {
      const child = { ...item };
      delete child.worldPos;
      return {
        ...child,
        position: [item.worldPos[0] - cx, item.worldPos[1] - cy, item.worldPos[2] - cz]
      };
    });

    const newGroup = {
      id: 'group_' + Date.now(),
      type: 'custom_group',
      name: 'Grup Baru',
      position: [cx, cy, cz],
      rotation: [0, 0, 0],
      scale: [1, 1, 1],
      materialPreset: activeMaterialPreset,
      children: groupChildren
    };

    setWallsWithHistory(prev => {
      let newWalls = [...prev];
      newWalls = newWalls.filter(w => !selectedForGroup.includes(w.id));
      newWalls = newWalls.map(w => {
        if (w.type === 'custom_group' && w.children) {
          return { ...w, children: w.children.filter(c => !selectedForGroup.includes(c.id)) };
        }
        return w;
      });
      return [...newWalls, newGroup];
    });

    setSelectedForGroup([]);
    setSelectedObj({ type: 'wall', id: newGroup.id });
  };

  const handleUngroup = () => {
    if (selectedObj?.type !== 'wall') return;
    const groupWall = walls.find(w => w.id === selectedObj.id);
    if (!groupWall || groupWall.type !== 'custom_group') return;

    const newWalls = groupWall.children.map((child, i) => {
      return {
        ...child,
        id: 'wall_ungrouped_' + Date.now() + '_' + i,
        position: [
          (child.position[0] * groupWall.scale[0]) + groupWall.position[0],
          (child.position[1] * groupWall.scale[1]) + groupWall.position[1],
          (child.position[2] * groupWall.scale[2]) + groupWall.position[2],
        ],
        scale: [
          child.scale[0] * groupWall.scale[0],
          child.scale[1] * groupWall.scale[1],
          child.scale[2] * groupWall.scale[2],
        ]
      };
    });

    setWallsWithHistory(prev => [...prev.filter(w => w.id !== groupWall.id), ...newWalls]);
    setSelectedObj(null);
  };

  const handleDeleteWall = () => {
    setWallsWithHistory(prev => {
      let newWalls = [...prev];
      if (selectedForGroup.length > 0) {
        newWalls = newWalls.filter(w => w.locked || !selectedForGroup.includes(w.id));
        newWalls = newWalls.map(w => {
          if (w.type === 'custom_group' && w.children) {
            return { ...w, children: w.children.filter(c => c.locked || !selectedForGroup.includes(c.id)) };
          }
          return w;
        });
        setSelectedForGroup([]);
      } else if (selectedObj?.type === 'wall') {
        newWalls = newWalls.filter(w => w.locked || w.id !== selectedObj.id);
        newWalls = newWalls.map(w => {
          if (w.type === 'custom_group' && w.children) {
            return { ...w, children: w.children.filter(c => c.locked || c.id !== selectedObj.id) };
          }
          return w;
        });
        setSelectedObj(null);
      }
      return newWalls;
    });
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!effectiveEditMode) return;
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;

      if ((e.key === 'Delete' || e.key === 'Backspace') && (selectedObj?.type === 'wall' || selectedForGroup.length > 0)) {
        handleDeleteWall();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      }
      if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
        e.preventDefault();
        handleRedo();
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        saveLayout(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedObj, selectedForGroup, effectiveEditMode, handleUndo, wallsHistory, historyIndex, walls, floorPreset, roomId]);

  const handleClearAll = () => {
    Swal.fire({
      target: containerRef.current || document.body,
      title: 'Hapus Semua Tembok?',
      text: "Anda akan mereset kanvas. Aksi ini tidak bisa dibatalkan!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#334155',
      confirmButtonText: 'Ya, Bersihkan!'
    }).then((result) => {
      if (result.isConfirmed) {
        setWallsWithHistory([]);
        setSelectedObj(null);
      }
    });
  };

  const handleSwitchCameraView = (mode) => {
    setCameraViewMode(mode);
    if (mode === 'top2d') {
      window.dispatchEvent(new Event('reset-camera'));
    } else {
      window.dispatchEvent(new Event('orbit-camera'));
    }
  };

  const [exporting2D, setExporting2D] = useState(false);
  const [showTutorialTour, setShowTutorialTour] = useState(false);
  const arch2DRef = useRef(null);

  const handleDownloadImage = () => {
    const safeName = `denah_2d_${String(roomName || roomId || 'ruangan')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '') || 'ruangan'}.png`;

    const runExport = () => {
      if (!arch2DRef.current?.exportPng) {
        setExporting2D(false);
        return;
      }
      arch2DRef.current
        .exportPng(safeName)
        .then(() => {
          setExporting2D(false);
          Swal.fire({
            target: containerRef.current || document.body,
            toast: true,
            position: 'top-end',
            icon: 'success',
            title: 'Denah 2D berhasil diunduh (PNG)',
            showConfirmButton: false,
            timer: 2000,
            background: '#0f172a',
            color: '#f1f5f9',
          });
        })
        .catch((err) => {
          console.error('Gagal export denah 2D:', err);
          setExporting2D(false);
          Swal.fire({
            target: containerRef.current || document.body,
            icon: 'error',
            title: 'Gagal Export Gambar',
            text: 'Terjadi kendala saat mengunduh gambar denah 2D.',
          });
        });
    };

    if (cameraViewMode === 'top2d' && !isExploreMode && arch2DRef.current) {
      runExport();
    } else {
      setExporting2D(true);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          runExport();
        });
      });
    }
  };

  const handleExportJSON = () => {
    const dataStr = JSON.stringify(walls, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `iot_layout_${roomId || 'default'}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImportJSON = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        if (Array.isArray(parsed)) {
          setWallsWithHistory(normalizeWallListOrientation(parsed));
          Swal.fire({
            target: containerRef.current || document.body,
            title: 'Berhasil',
            text: 'Layout berhasil diimpor!',
            icon: 'success'
          });
        } else {
          throw new Error('Format JSON tidak valid');
        }
      } catch (err) {
        Swal.fire({
          target: containerRef.current || document.body,
          title: 'Gagal',
          text: 'File JSON tidak valid atau rusak.',
          icon: 'error'
        });
      }
    };
    reader.readAsText(file);
    e.target.value = null;
  };

  const handlePlaceDevice = async (id, position, rotation, scale) => {
    const updatedRoomId = roomId === 'default' ? null : Number(roomId);

    setDevices(prev => prev.map(d => {
      if (d.id !== id) return d;
      const config = { ...(d.broker_config || {}) };
      if (position) config.position = position;
      if (rotation) config.rotation = rotation;
      if (scale) config.scale = scale;
      return {
        ...d,
        room_id: updatedRoomId !== null ? updatedRoomId : d.room_id,
        broker_config: config
      };
    }));

    const device = devices.find(d => d.id === id);
    if (device) {
      const config = { ...(device.broker_config || {}) };
      if (position) config.position = position;
      if (rotation) config.rotation = rotation;
      if (scale) config.scale = scale;
      const payload = {
        ...device,
        broker_config: config
      };
      if (updatedRoomId !== null) payload.room_id = updatedRoomId;
      devicesApi.update(id, payload).catch(console.error);
    }
  };

  const handleRemoveDevicePosition = async (id) => {
    setDevices(prev => prev.map(d => {
      if (d.id === id) {
        const config = { ...d.broker_config }; delete config.position;
        return { ...d, broker_config: config };
      }
      return d;
    }));
    const device = devices.find(d => d.id === id);
    if (device) {
      const config = { ...device.broker_config }; delete config.position;
      await devicesApi.update(id, { ...device, broker_config: config }).catch(console.error);
    }
    setSelectedObj(null);
  };

  const handleRemoveDeviceFromRoom = async (id) => {
    setDevices(prev => prev.map(d => {
      if (d.id === id) {
        const config = { ...d.broker_config }; delete config.position;
        return { ...d, room_id: null, broker_config: config };
      }
      return d;
    }));
    const device = devices.find(d => d.id === id);
    if (device) {
      const config = { ...device.broker_config }; delete config.position;
      await devicesApi.update(id, { ...device, room_id: null, broker_config: config }).catch(console.error);
    }
    setSelectedObj(null);
  };

  const toggleFullscreen = () => {
    const el = containerRef.current;
    const fsEl = document.fullscreenElement || document.webkitFullscreenElement;

    if (fsEl || isFallbackFullscreen) {
      if (fsEl) {
        const exitFn = document.exitFullscreen || document.webkitExitFullscreen;
        try {
          const res = exitFn?.call(document);
          if (res && typeof res.catch === 'function') {
            res.catch(() => { });
          }
        } catch { }
      }
      setIsFallbackFullscreen(false);
      setIsFullscreen(false);
      return;
    }

    const reqFn = el?.requestFullscreen || el?.webkitRequestFullscreen;
    if (reqFn) {
      try {
        const res = reqFn.call(el);
        if (res && typeof res.catch === 'function') {
          res.catch(() => {
            setIsFallbackFullscreen(true);
            setIsFullscreen(true);
          });
        }
      } catch {
        setIsFallbackFullscreen(true);
        setIsFullscreen(true);
      }
    } else {
      setIsFallbackFullscreen(true);
      setIsFullscreen(true);
    }
  };

  const handleEnterEditMode = () => {
    setEditMode(true);
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
      const isThisNativeFull = !!fsEl && (fsEl === containerRef.current || fsEl.contains(containerRef.current));
      if (isThisNativeFull) {
        setIsFallbackFullscreen(false);
        setIsFullscreen(true);
      } else if (!isFallbackFullscreen) {
        setIsFullscreen(false);
      }
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
    };
  }, [isFallbackFullscreen]);

  // Lock body scroll & allow Escape to exit CSS fallback fullscreen + resize Canvas
  useEffect(() => {
    if (isFallbackFullscreen) {
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      const handleEsc = (e) => {
        if (e.key === 'Escape') {
          setIsFallbackFullscreen(false);
          setIsFullscreen(false);
        }
      };
      window.addEventListener('keydown', handleEsc);
      return () => {
        document.body.style.overflow = prevOverflow;
        window.removeEventListener('keydown', handleEsc);
      };
    }
  }, [isFallbackFullscreen]);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      window.dispatchEvent(new Event('resize'));
    });
    if (!isWidget && !isSidebarPreview) {
      if (isFullscreen) {
        setIsExploreMode(false);
        setEditMode(true);
        setActiveTab('walls');
        setActiveDrawer('build');
      } else {
        if (editMode) {
          saveLayout(false);
        }
        setEditMode(false);
        setActiveDrawer(null);
        setDrawWallMode(false);
        setSelectedObj(null);
        setLayersPanelOpen(false);
        setShowHelpPopover(false);
        setShowSettingsPopover(false);
      }
    }
    return () => cancelAnimationFrame(raf);
  }, [isFullscreen]);

  // Shortcut 'F' to toggle fullscreen (only in studio editor or active fullscreen)
  useEffect(() => {
    if (isSidebarPreview) return;
    if (isWidget && !isFullscreen) return;
    const handleShortcutF = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target?.tagName)) return;
      if (e.key?.toLowerCase() === 'f') {
        e.preventDefault();
        toggleFullscreen();
      }
    };
    window.addEventListener('keydown', handleShortcutF);
    return () => window.removeEventListener('keydown', handleShortcutF);
  }, [isSidebarPreview, isWidget, isFullscreen, isFallbackFullscreen]);

  // Resolve currently inspected object (wall, group child, or device)
  const inspectedTarget = React.useMemo(() => {
    if (selectedObj?.type === 'wall') {
      const top = walls.find(w => w.id === selectedObj.id);
      if (top) return { kind: 'wall', obj: top, parentGroup: null };
      for (const w of walls) {
        if (w.type === 'custom_group' && w.children) {
          const child = w.children.find(c => c.id === selectedObj.id);
          if (child) return { kind: 'child', obj: child, parentGroup: w };
        }
      }
    }
    if (selectedObj?.type === 'device') {
      const dev = devices.find(d => d.id === selectedObj.id);
      if (dev) return { kind: 'device', obj: dev, parentGroup: null };
    }
    return null;
  }, [selectedObj, walls, devices]);

  const inspectedCoords = React.useMemo(() => {
    if (!inspectedTarget?.obj) return { x: 0, y: 0, z: 0 };
    if (inspectedTarget.kind === 'device') {
      const p = inspectedTarget.obj.broker_config?.position || [0, 0, 0];
      return { x: Number(p[0] || 0), y: Number(p[1] || 0), z: Number(p[2] || 0) };
    }
    const p = inspectedTarget.obj.position || [0, 0, 0];
    return { x: Number(p[0] || 0), y: Number(p[1] || 0), z: Number(p[2] || 0) };
  }, [inspectedTarget]);

  const updateInspectedCoord = (axisIdx, rawValue) => {
    const num = parseFloat(rawValue);
    if (Number.isNaN(num) || !inspectedTarget?.obj) return;
    if (inspectedTarget.kind === 'device') {
      const cur = [...(inspectedTarget.obj.broker_config?.position || [0, 0.5, 0])];
      cur[axisIdx] = num;
      handlePlaceDevice(inspectedTarget.obj.id, cur);
      return;
    }
    setWallsWithHistory(prev => prev.map(w => {
      if (w.id === inspectedTarget.obj.id) {
        const nextPos = [...(w.position || [0, 2, 0])];
        nextPos[axisIdx] = num;
        return { ...w, position: nextPos };
      }
      if (inspectedTarget.parentGroup && w.id === inspectedTarget.parentGroup.id && w.children) {
        return {
          ...w,
          children: w.children.map(c => {
            if (c.id !== inspectedTarget.obj.id) return c;
            const nextPos = [...(c.position || [0, 0, 0])];
            nextPos[axisIdx] = num;
            return { ...c, position: nextPos };
          }),
        };
      }
      return w;
    }));
  };

  const inspectedScale = React.useMemo(() => {
    if (!inspectedTarget?.obj) return { x: 1, y: 1, z: 1 };
    if (inspectedTarget.kind === 'device') {
      const s = inspectedTarget.obj.broker_config?.scale || [1, 1, 1];
      return { x: Number(s[0] || 1), y: Number(s[1] || 1), z: Number(s[2] || 1) };
    }
    const s = inspectedTarget.obj.scale || [1, 1, 1];
    return { x: Number(s[0] || 1), y: Number(s[1] || 1), z: Number(s[2] || 1) };
  }, [inspectedTarget]);

  const updateInspectedScale = (axisIdx, rawValue) => {
    const num = Math.max(0.1, parseFloat(rawValue));
    if (Number.isNaN(num) || !inspectedTarget?.obj) return;
    setWallsWithHistory((prev) =>
      prev.map((w) => {
        if (w.id === inspectedTarget.obj.id) {
          const nextScale = [...(w.scale || [1, 1, 1])];
          nextScale[axisIdx] = num;
          return { ...w, scale: nextScale };
        }
        if (inspectedTarget.parentGroup && w.id === inspectedTarget.parentGroup.id && w.children) {
          return {
            ...w,
            children: w.children.map((c) => {
              if (c.id !== inspectedTarget.obj.id) return c;
              const nextScale = [...(c.scale || [1, 1, 1])];
              nextScale[axisIdx] = num;
              return { ...c, scale: nextScale };
            }),
          };
        }
        return w;
      })
    );
  };

  const rotateInspectedByDeg = (degDelta) => {
    if (!inspectedTarget?.obj) return;
    const radDelta = (degDelta * Math.PI) / 180;
    if (inspectedTarget.kind === 'device') {
      const curPos = inspectedTarget.obj.broker_config?.position || [0, 0.5, 0];
      const curRot = [...(inspectedTarget.obj.broker_config?.rotation || [0, 0, 0])];
      curRot[1] = (curRot[1] || 0) + radDelta;
      handlePlaceDevice(inspectedTarget.obj.id, curPos, curRot);
      return;
    }
    setWallsWithHistory((prev) =>
      prev.map((w) => {
        if (w.id === inspectedTarget.obj.id) {
          const nextRot = [...(w.rotation || [0, 0, 0])];
          nextRot[1] = (nextRot[1] || 0) + radDelta;
          return { ...w, rotation: nextRot };
        }
        if (inspectedTarget.parentGroup && w.id === inspectedTarget.parentGroup.id && w.children) {
          return {
            ...w,
            children: w.children.map((c) => {
              if (c.id !== inspectedTarget.obj.id) return c;
              const nextRot = [...(c.rotation || [0, 0, 0])];
              nextRot[1] = (nextRot[1] || 0) + radDelta;
              return { ...c, rotation: nextRot };
            }),
          };
        }
        return w;
      })
    );
  };

  const updateInspectedWallProps = (patch) => {
    if (!inspectedTarget?.obj || !patch) return;
    setWallsWithHistory((prev) =>
      prev.map((w) => {
        if (w.id === inspectedTarget.obj.id) {
          return { ...w, ...patch };
        }
        if (inspectedTarget.parentGroup && w.id === inspectedTarget.parentGroup.id && w.children) {
          return {
            ...w,
            children: w.children.map((c) =>
              c.id === inspectedTarget.obj.id ? { ...c, ...patch } : c
            ),
          };
        }
        return w;
      })
    );
  };

  const updateInspectedWallType = (newType) => {
    if (!inspectedTarget?.obj) return;
    if (newType === 'door_window_combo') {
      const nextPreset = inspectedTarget.obj.materialPreset === 'glass_frosted' ? 'matte_slate' : inspectedTarget.obj.materialPreset;
      const curType = String(inspectedTarget.obj.type || '');
      const targetDoorType = curType.startsWith('door_wall') ? curType : 'door_wall_left';
      updateInspectedWallProps({
        type: targetDoorType,
        materialPreset: nextPreset,
        hasWindow: true,
        doorWindowCount: inspectedTarget.obj.doorWindowCount || 1,
      });
      return;
    }
    const nextPreset = newType === 'glass_wall' ? 'glass_frosted' : (inspectedTarget.obj.materialPreset === 'glass_frosted' ? 'matte_slate' : inspectedTarget.obj.materialPreset);
    const keepHasWindow = String(newType).startsWith('door_wall') ? inspectedTarget.obj.hasWindow : false;
    updateInspectedWallProps({ type: newType, materialPreset: nextPreset, hasWindow: Boolean(keepHasWindow) });
  };

  const updateInspectedDoorStyle = (newDoorStyle) => {
    if (!inspectedTarget?.obj) return;
    setWallsWithHistory((prev) =>
      prev.map((w) => {
        if (w.id === inspectedTarget.obj.id) {
          return { ...w, doorStyle: newDoorStyle };
        }
        if (inspectedTarget.parentGroup && w.id === inspectedTarget.parentGroup.id && w.children) {
          return {
            ...w,
            children: w.children.map((c) =>
              c.id === inspectedTarget.obj.id ? { ...c, doorStyle: newDoorStyle } : c
            ),
          };
        }
        return w;
      })
    );
  };

  const updateInspectedDoorColor = (hexColor) => {
    if (!inspectedTarget?.obj) return;
    setWallsWithHistory((prev) =>
      prev.map((w) => {
        if (w.id === inspectedTarget.obj.id) {
          return { ...w, doorColor: hexColor };
        }
        if (inspectedTarget.parentGroup && w.id === inspectedTarget.parentGroup.id && w.children) {
          return {
            ...w,
            children: w.children.map((c) =>
              c.id === inspectedTarget.obj.id ? { ...c, doorColor: hexColor } : c
            ),
          };
        }
        return w;
      })
    );
  };

  const updateInspectedFrameColor = (hexColor) => {
    if (!inspectedTarget?.obj) return;
    setWallsWithHistory((prev) =>
      prev.map((w) => {
        if (w.id === inspectedTarget.obj.id) {
          return { ...w, frameColor: hexColor };
        }
        if (inspectedTarget.parentGroup && w.id === inspectedTarget.parentGroup.id && w.children) {
          return {
            ...w,
            children: w.children.map((c) =>
              c.id === inspectedTarget.obj.id ? { ...c, frameColor: hexColor } : c
            ),
          };
        }
        return w;
      })
    );
  };

  const updateInspectedWindowOffsets = (nextOffsets, recordHistory = true) => {
    if (!inspectedTarget?.obj || !Array.isArray(nextOffsets) || nextOffsets.length === 0) return;
    const setter = recordHistory ? setWallsWithHistory : setWalls;
    const firstOffset = nextOffsets[0] || 0;
    setter((prev) =>
      prev.map((w) => {
        if (w.id === inspectedTarget.obj.id) {
          return { ...w, windowOffsets: nextOffsets, windowOffset: firstOffset };
        }
        if (inspectedTarget.parentGroup && w.id === inspectedTarget.parentGroup.id && w.children) {
          return {
            ...w,
            children: w.children.map((c) =>
              c.id === inspectedTarget.obj.id
                ? { ...c, windowOffsets: nextOffsets, windowOffset: firstOffset }
                : c
            ),
          };
        }
        return w;
      })
    );
  };

  const updateInspectedWindowCount = (nextCount) => {
    if (!inspectedTarget?.obj) return;
    const offsets = buildEvenWindowOffsets(inspectedTarget.obj, nextCount);
    updateInspectedWindowOffsets(offsets, true);
  };

  const mergeInspectedWindows = () => {
    if (!inspectedTarget?.obj) return;
    const { count } = getWallWindowsLayout(inspectedTarget.obj);
    const offsets = buildMergedWindowOffsets(inspectedTarget.obj, count);
    updateInspectedWindowOffsets(offsets, true);
  };

  const updateInspectedWindowWidth = (nextWidthMeters) => {
    if (!inspectedTarget?.obj) return;
    const wallW = inspectedTarget.obj.scale?.[0] || 1;
    const { count } = getWallWindowsLayout(inspectedTarget.obj);
    const maxWidth = Math.max(0.5, ((1 - 0.04) * wallW) / count);
    const parsed = parseFloat(nextWidthMeters);
    if (Number.isNaN(parsed)) return;
    const clampedW = Math.max(0.5, Math.min(maxWidth, Math.round(parsed * 20) / 20));
    setWallsWithHistory((prev) =>
      prev.map((w) => {
        if (w.id === inspectedTarget.obj.id) {
          return { ...w, windowWidth: clampedW };
        }
        if (inspectedTarget.parentGroup && w.id === inspectedTarget.parentGroup.id && w.children) {
          return {
            ...w,
            children: w.children.map((c) =>
              c.id === inspectedTarget.obj.id ? { ...c, windowWidth: clampedW } : c
            ),
          };
        }
        return w;
      })
    );
  };

  const updateInspectedWindowOffsetAt = (winIdx, nextOffset, recordHistory = true) => {
    if (!inspectedTarget?.obj) return;
    const layout = getWallWindowsLayout(inspectedTarget.obj);
    const targetWin = layout.windows[winIdx];
    if (!targetWin) return;
    const clamped = Math.max(targetWin.minOffset, Math.min(targetWin.maxOffset, Number(nextOffset) || 0));
    const nextOffsets = layout.windows.map((w, i) => (i === winIdx ? clamped : w.centerX));
    updateInspectedWindowOffsets(nextOffsets, recordHistory);
  };

  const updateInspectedCustomColor = (hexColor) => {
    if (!inspectedTarget?.obj) return;
    setWallsWithHistory((prev) =>
      prev.map((w) => {
        if (w.id === inspectedTarget.obj.id) {
          return w.type === 'text_label'
            ? { ...w, customColor: hexColor, color: hexColor }
            : { ...w, customColor: hexColor };
        }
        if (inspectedTarget.parentGroup && w.id === inspectedTarget.parentGroup.id && w.children) {
          return {
            ...w,
            children: w.children.map((c) =>
              c.id === inspectedTarget.obj.id
                ? (c.type === 'text_label' ? { ...c, customColor: hexColor, color: hexColor } : { ...c, customColor: hexColor })
                : c
            ),
          };
        }
        return w;
      })
    );
  };

  const handleDrawWallSegment = (ptA, ptB) => {
    const [x1, z1] = ptA;
    const [x2, z2] = ptB;
    const len = Math.max(0.5, Math.round(Math.hypot(x2 - x1, z2 - z1) * 20) / 20);
    const midX = (x1 + x2) / 2;
    const midZ = (z1 + z2) / 2;
    const angle = -Math.atan2(z2 - z1, x2 - x1);
    const newWall = {
      id: 'wall_draw_' + Date.now(),
      name: `Dinding (${len.toFixed(1)}m)`,
      type: 'wall',
      materialPreset: activeMaterialPreset || 'matte_slate',
      position: [midX, 2, midZ],
      scale: [len, 4, 0.35],
      rotation: [0, angle, 0],
    };
    setWallsWithHistory((prev) => [...prev, newWall]);
    setSelectedObj({ type: 'wall', id: newWall.id });
  };

  const applyMaterialToSelectionOrAll = (presetId) => {
    setActiveMaterialPreset(presetId);
    setWallsWithHistory(prev => prev.map(w => {
      if (selectedObj?.type === 'wall') {
        if (w.id === selectedObj.id) {
          return {
            ...w,
            materialPreset: presetId,
            customColor: null,
            children: w.children ? w.children.map(c => ({ ...c, materialPreset: presetId, customColor: null })) : w.children,
          };
        }
        if (w.type === 'custom_group' && w.children) {
          return {
            ...w,
            children: w.children.map(c => c.id === selectedObj.id ? { ...c, materialPreset: presetId, customColor: null } : c),
          };
        }
        return w;
      }
      // If nothing selected, apply to main structure walls
      if (w.type === 'text_label' || w.type === 'furniture') return w;
      return {
        ...w,
        materialPreset: presetId,
        customColor: null,
        children: w.children ? w.children.map(c => ({ ...c, materialPreset: presetId, customColor: null })) : w.children,
      };
    }));
  };

  const cleanRoomTitle = (roomName && !roomName.includes('undefined') && !roomName.includes('null'))
    ? roomName.replace(/^Ruangan:\s*/i, '').trim()
    : 'Ruangan 3D';

  const currentRoomDevices = React.useMemo(() => {
    return roomId === 'default'
      ? (Array.isArray(devices) ? devices : [])
      : (Array.isArray(devices) ? devices : []).filter(d => Number(d?.room_id) === Number(roomId));
  }, [devices, roomId]);

  const matchesSearch = (text) => {
    if (!catalogSearch.trim()) return true;
    return String(text).toLowerCase().includes(catalogSearch.trim().toLowerCase());
  };

  const lightingIntensityScale = lightingMode === 'bright' ? 1.35 : lightingMode === 'warm' ? 0.85 : 1.0;

  // Prevent browser page-zoom when user pinches on laptop touchpad over the 2D/3D viewport
  // (Touchpad pinch emits wheel with ctrlKey=true on Chrome/Edge/Firefox and gesture* on Safari)
  useEffect(() => {
    const el = containerRef.current;
    if (!el || isSidebarPreview) return;

    const handleWheelCapture = (e) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
      }
    };
    const handleGesture = (e) => {
      e.preventDefault();
    };

    el.addEventListener('wheel', handleWheelCapture, { passive: false, capture: true });
    el.addEventListener('gesturestart', handleGesture, { passive: false });
    el.addEventListener('gesturechange', handleGesture, { passive: false });
    el.addEventListener('gestureend', handleGesture, { passive: false });

    return () => {
      el.removeEventListener('wheel', handleWheelCapture, { capture: true });
      el.removeEventListener('gesturestart', handleGesture);
      el.removeEventListener('gesturechange', handleGesture);
      el.removeEventListener('gestureend', handleGesture);
    };
  }, [isSidebarPreview]);

  return (
    <div
      ref={containerRef}
      className={`flex flex-col select-none transition-colors duration-300 ${isLightMode ? 'bg-[#f3f4f6] text-slate-800' : 'bg-[#0b1120] text-slate-100'
        } ${isFullscreen
          ? `${isFallbackFullscreen ? 'fixed inset-0 z-[9999]' : ''} p-0 w-screen h-[100dvh] rounded-none border-0 overflow-hidden`
          : hideHeader
            ? 'p-0 w-full h-full'
            : `p-0 w-full h-[calc(100dvh-6.5rem)] rounded-2xl border overflow-hidden shadow-xl ${isLightMode ? 'border-slate-200/90' : 'border-slate-800/90'
            }`
        }`}
    >
      {/* Hidden JSON file input */}
      <input type="file" accept=".json" id="import-json" className="hidden" onChange={handleImportJSON} />

      {/* ── MAIN FULL-BLEED 3D ARCHITECTURAL VIEWPORT ── */}
      <div className="flex-1 flex min-h-0 relative overflow-hidden">
        <div className={`flex-1 min-w-0 overflow-hidden relative touch-none overscroll-none transition-colors duration-300 ${isLightMode ? 'bg-[#f3f4f6]' : 'bg-[#0b1120]'}`}>
          {/* Widget Mode Floating Fullscreen Button */}
          {isWidget && !isFullscreen && !isSidebarPreview && (
            <div className="absolute top-3 right-3 z-20 flex gap-1.5">
              <button
                type="button"
                onClick={toggleFullscreen}
                className="flex items-center gap-1.5 h-9 px-3 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-100 border border-slate-700/80 shadow-md text-xs font-semibold transition-colors cursor-pointer backdrop-blur-md"
                title="Mode Layar Penuh 3D"
              >
                <Maximize2 size={14} />
                <span className="hidden sm:inline">Fullscreen</span>
              </button>
            </div>
          )}

          {/* ── 1. TOP FLOATING UNIFIED WORKSPACE BAR ── */}
          {(isStudioEditor || isFullscreen) && !isSidebarPreview && (
            <div className="absolute top-2.5 left-2.5 right-2.5 sm:top-3.5 sm:left-3.5 sm:right-3.5 z-30 flex items-center justify-between gap-2 pointer-events-none">
              {/* Left Cluster: Unified Glass Bar */}
              <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 pointer-events-auto">
                {/* Primary Workspace Pill (Home + Room Selector) */}
                <div className="h-9 sm:h-10 px-1 sm:px-1.5 rounded-xl bg-[#141312] border border-neutral-700/80 shadow-[0_8px_24px_rgba(0,0,0,0.45)] flex items-center gap-0.5 sm:gap-1 text-neutral-100 transition-colors max-w-full">
                  <button
                    type="button"
                    onClick={() => {
                      if (onBackToList) onBackToList();
                      else handleSwitchCameraView('orbit');
                    }}
                    className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl text-slate-300 hover:text-slate-100 hover:bg-slate-800/90 flex items-center justify-center transition-all active:scale-95 cursor-pointer shrink-0"
                    title={onBackToList ? 'Kembali ke Daftar Ruangan' : 'Reset Kamera Ruangan'}
                  >
                    <Home size={15} strokeWidth={2.1} />
                  </button>

                  <div className="w-px h-4 sm:h-5 bg-slate-700/70 mx-0.5 shrink-0" />

                  <div className="relative flex items-center gap-1.5 sm:gap-2 pl-1.5 sm:pl-2 pr-2 sm:pr-2.5 h-7 sm:h-8 rounded-lg sm:rounded-xl hover:bg-slate-800/70 transition-colors min-w-0">
                    <span className="w-2 h-2 rounded-full bg-primary-500 shrink-0" />
                    {Array.isArray(roomsList) && roomsList.length > 1 && onSelectRoom ? (
                      <div className="relative flex items-center min-w-0">
                        <select
                          value={roomId}
                          onChange={(e) => onSelectRoom(e.target.value)}
                          className="appearance-none bg-transparent text-slate-100 font-bold text-xs sm:text-[13px] tracking-tight focus:outline-none cursor-pointer pr-4 sm:pr-5 max-w-[120px] sm:max-w-[180px] truncate"
                        >
                          {roomsList.map((r) => (
                            <option key={r.id} value={r.id} className="bg-slate-900 text-slate-100">
                              {r.name}
                            </option>
                          ))}
                        </select>
                        <ChevronDown size={13} className="text-slate-400 pointer-events-none -ml-4 shrink-0" />
                      </div>
                    ) : (
                      <span className="font-bold text-xs sm:text-[13px] tracking-tight text-slate-100 truncate max-w-[120px] sm:max-w-[160px]">
                        {cleanRoomTitle}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Top-Right Cluster: Workspace Actions (Save / Undo / Redo / Export 2D / Help) + Fullscreen */}
              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 pointer-events-auto">
                {effectiveEditMode && (
                  <div className="h-9 sm:h-10 px-1 sm:px-1.5 rounded-xl bg-[#141312] border border-neutral-700/80 shadow-[0_8px_24px_rgba(0,0,0,0.45)] flex items-center gap-0.5 text-neutral-100">
                    <div data-tour="tour-save-history" className="flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => saveLayout(true)}
                        className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center text-slate-300 hover:text-slate-100 hover:bg-slate-800/90 transition-all active:scale-95 cursor-pointer"
                        title="Simpan Layout 3D (Ctrl+S)"
                      >
                        <Save size={15} />
                      </button>

                      <button
                        type="button"
                        onClick={handleUndo}
                        disabled={!canUndo}
                        className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center transition-all ${canUndo
                          ? 'text-slate-300 hover:text-slate-100 hover:bg-slate-800/90 active:scale-95 cursor-pointer'
                          : 'text-slate-600 cursor-not-allowed'
                          }`}
                        title="Undo (Ctrl+Z)"
                      >
                        <Undo2 size={15} />
                      </button>

                      <button
                        type="button"
                        onClick={handleRedo}
                        disabled={!canRedo}
                        className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center transition-all ${canRedo
                          ? 'text-slate-300 hover:text-slate-100 hover:bg-slate-800/90 active:scale-95 cursor-pointer'
                          : 'text-slate-600 cursor-not-allowed'
                          }`}
                        title="Redo (Ctrl+Y)"
                      >
                        <Redo2 size={15} />
                      </button>
                    </div>

                    <div className="w-px h-4 bg-slate-700/70 mx-0.5" />

                    <button
                      type="button"
                      onClick={handleDownloadImage}
                      className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center text-slate-300 hover:text-slate-100 hover:bg-slate-800/90 transition-all active:scale-95 cursor-pointer"
                      title="Unduh Gambar Denah 2D (PNG)"
                    >
                      <Camera size={15} />
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowHelpPopover(!showHelpPopover)}
                      className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center transition-all active:scale-95 cursor-pointer ${showHelpPopover
                        ? 'bg-primary-500 text-white shadow-[0_2px_10px_rgb(var(--primary-500)/0.45)]'
                        : 'text-slate-300 hover:text-slate-100 hover:bg-slate-800/90'
                        }`}
                      title="Bantuan & Import/Export JSON"
                    >
                      <HelpCircle size={15} />
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={toggleFullscreen}
                  className={`h-9 sm:h-10 px-2.5 sm:px-3.5 rounded-xl text-xs font-semibold border shadow-[0_8px_24px_rgba(0,0,0,0.4)] inline-flex items-center gap-1.5 transition-all cursor-pointer ${isFullscreen
                    ? 'bg-white text-neutral-950 hover:bg-neutral-200 border-white'
                    : 'bg-[#141312] hover:bg-[#1f1e1c] text-neutral-100 border-neutral-700/80'
                    }`}
                  title={isFullscreen ? 'Keluar Layar Penuh & Simpan (Esc / F)' : 'Masuk Mode Edit Fullscreen (F)'}
                >
                  {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
                  <span className="hidden sm:inline">{isFullscreen ? 'Keluar Fullscreen' : 'Fullscreen'}</span>
                </button>
              </div>
            </div>
          )}

          {/* ── 2. LEFT FLOATING PRO-CAD UNIFIED TOOL RAIL ── */}
          {effectiveEditMode && !isSidebarPreview && (
            <div className="absolute left-2 sm:left-3.5 top-[3.5rem] sm:top-[4.25rem] z-30 max-h-[calc(100%-4.5rem)] overflow-y-auto [&::-webkit-scrollbar]:hidden">
              <div className="w-10 sm:w-11 py-1.5 px-1 rounded-xl sm:rounded-2xl border bg-[#141312] border-neutral-700/80 shadow-[0_12px_32px_rgba(0,0,0,0.5)] flex flex-col items-center gap-0.5">
                {/* Group 1: Katalog & Layers [Struktur / Perangkat IoT / Material / Layers] */}
                <button
                  type="button"
                  data-tour="tour-catalog-build"
                  onClick={() => {
                    const isOpen = activeDrawer && activeDrawer !== 'edit' && activeTab === 'walls';
                    setLayersPanelOpen(false);
                    setActiveTab('walls');
                    setActiveDrawer(isOpen ? null : 'build');
                  }}
                  className={`w-8 h-8 rounded-lg sm:rounded-xl flex items-center justify-center transition-all active:scale-95 cursor-pointer ${activeDrawer && activeDrawer !== 'edit' && activeTab === 'walls'
                    ? 'bg-primary-500 text-white shadow-[0_2px_10px_rgb(var(--primary-500)/0.45)]'
                    : 'text-slate-300 hover:text-slate-100 hover:bg-slate-800/90'
                    }`}
                  title="Katalog Struktur, Pintu, Jendela & Template Denah"
                >
                  <LayoutGrid size={16} />
                </button>

                <button
                  type="button"
                  data-tour="tour-catalog-devices"
                  onClick={() => {
                    const isOpen = activeDrawer && activeDrawer !== 'edit' && activeTab === 'devices';
                    setLayersPanelOpen(false);
                    setActiveTab('devices');
                    setActiveDrawer(isOpen ? null : 'devices');
                  }}
                  className={`w-8 h-8 rounded-lg sm:rounded-xl flex items-center justify-center transition-all active:scale-95 cursor-pointer ${activeDrawer && activeDrawer !== 'edit' && activeTab === 'devices'
                    ? 'bg-primary-500 text-white shadow-[0_2px_10px_rgb(var(--primary-500)/0.45)]'
                    : 'text-slate-300 hover:text-slate-100 hover:bg-slate-800/90'
                    }`}
                  title="Perangkat & Sensor IoT Ruangan"
                >
                  <Cpu size={16} />
                </button>

                <button
                  type="button"
                  data-tour="tour-catalog-material"
                  onClick={() => {
                    const isOpen = activeDrawer && activeDrawer !== 'edit' && activeTab === 'material';
                    setLayersPanelOpen(false);
                    setActiveTab('material');
                    setActiveDrawer(isOpen ? null : 'material');
                  }}
                  className={`w-8 h-8 rounded-lg sm:rounded-xl flex items-center justify-center transition-all active:scale-95 cursor-pointer ${activeDrawer && activeDrawer !== 'edit' && activeTab === 'material'
                    ? 'bg-primary-500 text-white shadow-[0_2px_10px_rgb(var(--primary-500)/0.45)]'
                    : 'text-slate-300 hover:text-slate-100 hover:bg-slate-800/90'
                    }`}
                  title="Material Dinding & Lantai"
                >
                  <Palette size={16} />
                </button>

                <button
                  type="button"
                  data-tour="tour-layers"
                  onClick={() => {
                    const next = !layersPanelOpen;
                    if (next) setActiveDrawer(null);
                    setLayersPanelOpen(next);
                  }}
                  className={`w-8 h-8 rounded-lg sm:rounded-xl flex items-center justify-center transition-all active:scale-95 cursor-pointer ${layersPanelOpen
                    ? 'bg-primary-500 text-white shadow-[0_2px_10px_rgb(var(--primary-500)/0.45)]'
                    : 'text-slate-300 hover:text-slate-100 hover:bg-slate-800/90'
                    }`}
                  title="Daftar Layer & Gabung Grup"
                >
                  <Layers size={15} />
                </button>

                <div className="w-5 h-px bg-slate-700/70 my-0.5" />

                {/* Group 2: Buat Cepat [Gambar Dinding / Label Teks Zona] */}
                <div data-tour="tour-draw" className="flex flex-col items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => setDrawWallMode(!drawWallMode)}
                    className={`w-8 h-8 rounded-lg sm:rounded-xl flex items-center justify-center transition-all active:scale-95 cursor-pointer ${drawWallMode
                      ? 'bg-primary-500 text-white shadow-[0_2px_10px_rgb(var(--primary-500)/0.45)]'
                      : 'text-slate-300 hover:text-slate-100 hover:bg-slate-800/90'
                      }`}
                    title={drawWallMode ? 'Matikan Mode Gambar Dinding' : 'Gambar Dinding Manual di Lantai (Titik A → B)'}
                  >
                    <Edit3 size={15} />
                  </button>

                  <button
                    type="button"
                    onClick={handleAddTextLabel}
                    className="w-8 h-8 rounded-lg sm:rounded-xl flex items-center justify-center text-slate-300 hover:text-slate-100 hover:bg-slate-800/90 transition-all active:scale-95 cursor-pointer"
                    title="Tambah Label Nama Zona / Ruangan 3D"
                  >
                    <Type size={15} />
                  </button>
                </div>

                <div className="w-5 h-px bg-slate-700/70 my-0.5" />

                {/* Group 3: Transformasi Objek [Geser / Putar / Ukuran] */}
                <div data-tour="tour-transform" className="flex flex-col items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setTransformMode('translate');
                      if (selectedObj) setInspectorCollapsed(true);
                    }}
                    className={`w-8 h-8 rounded-lg sm:rounded-xl flex items-center justify-center transition-all active:scale-95 cursor-pointer ${transformMode === 'translate'
                      ? 'bg-primary-500 text-white shadow-[0_2px_10px_rgb(var(--primary-500)/0.45)]'
                      : 'text-slate-300 hover:text-slate-100 hover:bg-slate-800/90'
                      }`}
                    title="Mode Geser Objek"
                  >
                    <Move size={15} />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setTransformMode('rotate');
                      if (selectedObj) setInspectorCollapsed(true);
                    }}
                    className={`w-8 h-8 rounded-lg sm:rounded-xl flex items-center justify-center transition-all active:scale-95 cursor-pointer ${transformMode === 'rotate'
                      ? 'bg-primary-500 text-white shadow-[0_2px_10px_rgb(var(--primary-500)/0.45)]'
                      : 'text-slate-300 hover:text-slate-100 hover:bg-slate-800/90'
                      }`}
                    title="Mode Putar Objek"
                  >
                    <RotateCcw size={15} />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setTransformMode('scale');
                      if (selectedObj) setInspectorCollapsed(true);
                    }}
                    className={`w-8 h-8 rounded-lg sm:rounded-xl flex items-center justify-center transition-all active:scale-95 cursor-pointer ${transformMode === 'scale'
                      ? 'bg-primary-500 text-white shadow-[0_2px_10px_rgb(var(--primary-500)/0.45)]'
                      : 'text-slate-300 hover:text-slate-100 hover:bg-slate-800/90'
                      }`}
                    title="Mode Ubah Ukuran Dinding"
                  >
                    <Maximize size={15} />
                  </button>
                </div>

                <div className="w-5 h-px bg-slate-700/70 my-0.5" />

                {/* Group 4: Utilitas Kanvas [Penggaris / Snap Grid / Bersihkan] */}
                <div data-tour="tour-utilities" className="flex flex-col items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => setShowRuler(!showRuler)}
                    className={`w-8 h-8 rounded-lg sm:rounded-xl flex items-center justify-center transition-all active:scale-95 cursor-pointer ${showRuler
                      ? 'bg-primary-500 text-white shadow-[0_2px_10px_rgb(var(--primary-500)/0.45)]'
                      : 'text-slate-300 hover:text-slate-100 hover:bg-slate-800/90'
                      }`}
                    title={showRuler ? 'Sembunyikan Penggaris Dimensi (m)' : 'Tampilkan Penggaris Dimensi (m)'}
                  >
                    <Ruler size={15} />
                  </button>

                  <button
                    type="button"
                    onClick={() => setSnapEnabled(!snapEnabled)}
                    className={`w-8 h-8 rounded-lg sm:rounded-xl flex items-center justify-center transition-all active:scale-95 cursor-pointer ${snapEnabled
                      ? 'bg-primary-500 text-white shadow-[0_2px_10px_rgb(var(--primary-500)/0.45)]'
                      : 'text-slate-300 hover:text-slate-100 hover:bg-slate-800/90'
                      }`}
                    title={snapEnabled ? 'Snap Grid 0.25m Aktif' : 'Aktifkan Snap Grid 0.25m'}
                  >
                    <Grid size={15} />
                  </button>

                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="w-8 h-8 rounded-lg sm:rounded-xl flex items-center justify-center text-rose-400 hover:text-rose-300 hover:bg-rose-500/15 transition-all active:scale-95 cursor-pointer"
                    title="Bersihkan Semua Tembok di Kanvas"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Floating Help & Import/Export Popover (Anchored below Top-Right Utility Bar) */}
          {effectiveEditMode && !isSidebarPreview && showHelpPopover && (
            <div
              onPointerDown={(e) => e.stopPropagation()}
              className="absolute top-[3.5rem] sm:top-[4.25rem] right-2.5 sm:right-3.5 w-64 p-3 rounded-2xl bg-slate-900/95 backdrop-blur-xl border border-slate-700/80 shadow-2xl text-slate-100 space-y-2 z-40"
            >
              <div className="flex items-center justify-between pb-1.5 border-b border-slate-700/70">
                <span className="text-xs font-bold text-slate-100">Proyek &amp; Bantuan</span>
                <button
                  type="button"
                  onClick={() => setShowHelpPopover(false)}
                  className="text-slate-400 hover:text-slate-100 cursor-pointer"
                >
                  <X size={13} />
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowHelpPopover(false);
                  setActiveDrawer(null);
                  setLayersPanelOpen(false);
                  setShowTutorialTour(true);
                }}
                className="w-full py-2 px-3 rounded-xl bg-primary-500 hover:bg-primary-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition-colors cursor-pointer"
              >
                <Sparkles size={13} />
                <span>Mulai Tutorial Interaktif</span>
              </button>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    document.getElementById('import-json')?.click();
                    setShowHelpPopover(false);
                  }}
                  className="flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Download size={13} /> Import JSON
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleExportJSON();
                    setShowHelpPopover(false);
                  }}
                  className="flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Upload size={13} /> Export JSON
                </button>
              </div>
              <div className="pt-1.5 border-t border-slate-700/70 text-[11px] text-slate-400 space-y-1">
                <div>• Gunakan <strong className="text-slate-200">WASD</strong> di Mode Jelajah</div>
                <div>• Drag mouse untuk putar / geser denah</div>
                <div>• Tekan <strong className="text-slate-200">F</strong> untuk masuk/keluar Fullscreen</div>
                <div>• Tekan <strong className="text-slate-200">Delete</strong> untuk hapus objek terpilih</div>
              </div>
            </div>
          )}

          {/* ── ACTIVE WALL DRAWING MODE BANNER ── */}
          {drawWallMode && !isSidebarPreview && (
            <div className="absolute top-16 left-1/2 -translate-x-1/2 z-30 px-4 py-2 rounded-2xl bg-blue-600 text-white shadow-xl flex items-center gap-3 text-xs font-semibold">
              <span>✏️ Mode Gambar Dinding: Klik titik awal lalu titik akhir di lantai (klik kanan untuk putus garis)</span>
              <button
                type="button"
                onClick={() => setDrawWallMode(false)}
                className="px-2.5 py-1 rounded-lg bg-white text-blue-700 font-bold hover:bg-blue-50 transition-colors cursor-pointer"
              >
                Selesai
              </button>
            </div>
          )}

          {/* ── MODERN FLOATING PROPERTY INSPECTOR (Linear / Figma Studio Style) ── */}
          {effectiveEditMode && !isSidebarPreview && (activeDrawer === 'edit' || selectedObj) && (() => {
            const objType = String(inspectedTarget?.obj?.type || '');
            const isDoorObj = inspectedTarget?.kind !== 'device' && objType.startsWith('door_wall');
            const isWindowObj = inspectedTarget?.kind !== 'device' && WINDOW_DRAG_TYPES.has(objType);
            const hasDoorAndWindow = isDoorObj && Boolean(inspectedTarget?.obj?.hasWindow);
            const isFrameOnlyObj = inspectedTarget?.kind !== 'device' && (objType === 'sliding_door' || objType === 'corner_window');
            const isEditableWall = Boolean(inspectedTarget?.obj && !['furniture', 'text_label', 'custom_group', 'room'].includes(objType) && inspectedTarget.kind !== 'device');
            const showWallTabs = isEditableWall && (isDoorObj || isWindowObj);
            const rawPart = selectedObj?.part || null;
            const activeWallTab = !showWallTabs
              ? 'wall'
              : rawPart === 'window' && (hasDoorAndWindow || isWindowObj)
                ? 'window'
                : rawPart === 'door' && isDoorObj
                  ? 'door'
                  : rawPart === 'wall'
                    ? 'wall'
                    : isDoorObj
                      ? 'door'
                      : isWindowObj
                        ? 'window'
                        : 'wall';
            const setActiveWallTab = (tabId) => {
              setSelectedObj((prev) => (prev ? { ...prev, part: tabId } : prev));
            };
            const typeBadge = inspectedTarget?.kind === 'device'
              ? 'Perangkat IoT'
              : hasDoorAndWindow
                ? 'Pintu + Jendela'
                : isDoorObj
                  ? 'Dinding Berpintu'
                  : isWindowObj
                    ? 'Dinding Jendela'
                    : objType === 'sliding_door'
                      ? 'Pintu Geser'
                      : objType === 'corner_window'
                        ? 'Jendela Sudut'
                        : objType === 'glass_wall'
                          ? 'Partisi Kaca'
                          : objType === 'furniture'
                            ? 'Furnitur 3D'
                            : objType === 'custom_group'
                              ? 'Grup Struktur'
                              : 'Struktur Dinding';

            if (inspectorCollapsed) {
              return null;
            }

            return (
              <div
                onWheel={(e) => e.stopPropagation()}
                onPointerDown={(e) => e.stopPropagation()}
                className="absolute right-2.5 sm:right-4 top-[3.5rem] sm:top-[4.25rem] z-30 w-[min(272px,calc(100%-1.25rem))] sm:w-[272px] max-h-[calc(100%-7.25rem)] sm:max-h-[calc(100%-5.25rem)] bg-[#141312] border border-neutral-700/85 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.65)] flex flex-col overflow-hidden text-neutral-100 transition-colors"
              >
                {/* Sticky Inspector Header */}
                <div className="shrink-0 px-3.5 py-2.5 border-b border-neutral-800 flex items-center justify-between gap-2 bg-[#1a1918]">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-7 h-7 rounded-lg bg-neutral-800 border border-neutral-700 text-amber-400 flex items-center justify-center shrink-0">
                      {isDoorObj ? <DoorOpen size={14} /> : inspectedTarget?.kind === 'device' ? <Cpu size={14} /> : <SlidersHorizontal size={14} />}
                    </div>
                    <div className="min-w-0">
                      <div className="text-[12.5px] font-semibold text-white truncate leading-tight tracking-tight">
                        {inspectedTarget?.obj?.name || 'Edit Objek 3D'}
                      </div>
                      <div className="text-[10.5px] font-medium text-neutral-300 truncate mt-0.5">
                        {typeBadge}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveDrawer(null);
                      setSelectedObj(null);
                      setTransformMode('select');
                    }}
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-neutral-300 hover:text-white hover:bg-neutral-800 transition-colors cursor-pointer shrink-0"
                    title="Tutup Inspector"
                  >
                    <X size={14} />
                  </button>
                </div>

                {/* Scrollable Inspector Body */}
                <div className="flex-1 overflow-y-auto px-3.5 py-3 space-y-3 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-neutral-700 hover:[&::-webkit-scrollbar-thumb]:bg-neutral-600">
                  {/* 1. Compact Transform & Quick Rotate Bar */}
                  <div className="space-y-1.5">
                    <div className="grid grid-cols-4 gap-0.5 p-0.5 rounded-xl bg-[#0d0c0b] border border-neutral-800">
                      {[
                        { mode: 'select', label: 'Pilih', icon: MousePointer2 },
                        { mode: 'translate', label: 'Geser', icon: Move },
                        { mode: 'rotate', label: 'Putar', icon: RotateCcw },
                        { mode: 'scale', label: 'Ukuran', icon: Maximize },
                      ].map((tool) => {
                        const IconComp = tool.icon;
                        const isAct = transformMode === tool.mode;
                        return (
                          <button
                            key={tool.mode}
                            type="button"
                            onClick={() => {
                              setTransformMode(tool.mode);
                              setInspectorCollapsed(true);
                            }}
                            className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-lg text-[10px] font-medium transition-all duration-150 cursor-pointer ${isAct
                              ? 'bg-white text-neutral-950 font-semibold shadow-sm'
                              : 'text-neutral-300 hover:text-white hover:bg-neutral-800'
                              }`}
                          >
                            <IconComp size={13} />
                            <span>{tool.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    {inspectedTarget && (
                      <div className="flex items-center gap-1">
                        <span className="text-[10.5px] font-medium text-neutral-300 shrink-0 pr-1">
                          Putar
                        </span>
                        {[
                          { label: '-90°', deg: -90 },
                          { label: '+45°', deg: 45 },
                          { label: '+90°', deg: 90 },
                        ].map((rot) => (
                          <button
                            key={rot.label}
                            type="button"
                            onClick={() => rotateInspectedByDeg(rot.deg)}
                            className="flex-1 py-1 rounded-lg bg-[#1e1d1b] hover:bg-[#2a2826] text-neutral-100 hover:text-white border border-neutral-700/80 text-[10.5px] font-medium font-mono tabular-nums transition-all duration-150 cursor-pointer"
                          >
                            {rot.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* 2b. Multi-Widget Configurator untuk Perangkat IoT (Tambah/Hapus Widget, Tipe, Field, Posisi Drag 3m) */}
                  {inspectedTarget?.kind === 'device' && inspectedTarget?.obj?.id && (() => {
                    const devObj = inspectedTarget.obj;
                    const devCfg = normalizeDeviceHudConfig(deviceHudConfigs[devObj.id]);
                    const widgets = devCfg.widgets || [];
                    const devStatus = devObj.status === 'online';
                    const availableFields = getDeviceAvailableMetrics(devObj, devStatus);

                    const activeWidget = widgets.find((w) => w.id === activeDeviceWidgetId) || widgets[0] || null;

                    const addWidget = (type) => {
                      const created = createDeviceWidget(type, widgets.length);
                      handleUpdateDeviceHudConfig(devObj.id, { widgets: [...widgets, created] });
                      setActiveDeviceWidgetId(created.id);
                    };

                    const updateActiveWidget = (patch) => {
                      if (!activeWidget) return;
                      const nextWidgets = widgets.map((w) =>
                        w.id === activeWidget.id ? normalizeSingleDeviceWidget({ ...w, ...patch }) : w
                      );
                      handleUpdateDeviceHudConfig(devObj.id, { widgets: nextWidgets });
                    };

                    const removeWidget = (widgetId) => {
                      const nextWidgets = widgets.filter((w) => w.id !== widgetId);
                      handleUpdateDeviceHudConfig(devObj.id, { widgets: nextWidgets });
                      if (activeDeviceWidgetId === widgetId) {
                        setActiveDeviceWidgetId(nextWidgets[0]?.id || null);
                      }
                    };

                    const getModeLabel = (typeId) => DEVICE_HUD_MODES.find((m) => m.id === typeId)?.label || typeId;

                    return (
                      <div className="space-y-2.5">
                        {/* Daftar Widget Aktif + Tombol Tambah Widget */}
                        <div className="rounded-xl bg-slate-800/40 border border-slate-700/60 p-2.5 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-[0.07em]">
                              Widget Perangkat ({widgets.length})
                            </span>
                            <span className="text-[9.5px] text-sky-400/90 font-medium">
                              Drag di 3D
                            </span>
                          </div>

                          {/* Daftar Widget Terpasang */}
                          {widgets.length > 0 ? (
                            <div className="flex flex-col gap-1">
                              {widgets.map((w, idx) => {
                                const isAct = activeWidget?.id === w.id;
                                const label = w.title?.trim() || `${getModeLabel(w.type)} #${idx + 1}`;
                                return (
                                  <div
                                    key={w.id}
                                    onClick={() => setActiveDeviceWidgetId(w.id)}
                                    className={`flex items-center justify-between gap-1.5 px-2 py-1.5 rounded-lg border text-[11px] font-semibold transition-all cursor-pointer ${isAct
                                      ? 'bg-blue-500/20 text-blue-200 border-blue-500/50'
                                      : 'bg-slate-900/65 hover:bg-slate-800 text-slate-200 border-slate-700/60'
                                      }`}
                                  >
                                    <div className="flex items-center gap-1.5 min-w-0">
                                      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${w.type === 'switch' ? 'bg-emerald-400' : 'bg-sky-400'}`} />
                                      <span className="truncate">{label}</span>
                                      {w.field && (
                                        <span className="text-[9.5px] font-mono text-slate-400 truncate">({w.field})</span>
                                      )}
                                    </div>
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        removeWidget(w.id);
                                      }}
                                      className="w-5 h-5 rounded-md flex items-center justify-center text-slate-400 hover:text-rose-400 hover:bg-rose-500/15 transition-colors cursor-pointer shrink-0"
                                      title="Hapus widget ini"
                                    >
                                      <X size={11} />
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          ) : (
                            <div className="text-[10.5px] text-slate-400 py-1">
                              Belum ada widget. Tambah di bawah:
                            </div>
                          )}

                          {/* Tombol Tambah Widget Cepat */}
                          <div className="pt-1.5 border-t border-slate-700/50 space-y-1">
                            <span className="text-[9.5px] font-semibold text-slate-400 uppercase tracking-[0.06em] block">
                              + Tambah Widget
                            </span>
                            <div className="grid grid-cols-3 gap-1">
                              {DEVICE_HUD_MODES.map((m) => (
                                <button
                                  key={m.id}
                                  type="button"
                                  onClick={() => addWidget(m.id)}
                                  title={m.desc}
                                  className={`py-1 px-1.5 rounded-lg text-[10px] font-semibold border transition-colors cursor-pointer ${m.id === 'switch'
                                    ? 'bg-emerald-500/12 hover:bg-emerald-500/22 text-emerald-300 border-emerald-500/35 col-span-2'
                                    : 'bg-slate-900/75 hover:bg-blue-500/20 hover:text-blue-300 text-slate-200 border-slate-700/60'
                                    }`}
                                >
                                  + {m.label}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Editor Widget Terpilih */}
                        {activeWidget && (
                          <div className="rounded-xl bg-slate-800/40 border border-slate-700/60 p-2.5 space-y-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-[0.07em]">
                                Edit Widget Terpilih
                              </span>
                              <span className="text-[10px] font-semibold text-sky-300">
                                {getModeLabel(activeWidget.type)}
                              </span>
                            </div>

                            {/* Tipe Widget */}
                            <div className="grid grid-cols-3 gap-1">
                              {DEVICE_HUD_MODES.map((m) => {
                                const isAct = activeWidget.type === m.id;
                                return (
                                  <button
                                    key={m.id}
                                    type="button"
                                    onClick={() => updateActiveWidget({ type: m.id })}
                                    className={`py-1 px-1.5 rounded-lg text-[10px] font-semibold border transition-colors cursor-pointer ${isAct
                                      ? 'bg-blue-500/20 text-blue-300 border-blue-500/50'
                                      : 'bg-slate-900/70 hover:bg-slate-800 text-slate-300 border-slate-700/60'
                                      }`}
                                  >
                                    {m.label}
                                  </button>
                                );
                              })}
                            </div>

                            {/* Label Kustom */}
                            <div className="space-y-1">
                              <span className="text-[9.5px] font-medium text-slate-400 block">Label Widget (Opsional)</span>
                              <input
                                type="text"
                                value={activeWidget.title || ''}
                                onChange={(e) => updateActiveWidget({ title: e.target.value })}
                                placeholder={activeWidget.type === 'switch' ? 'Contoh: Saklar Lampu' : devObj.name}
                                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950/60 border border-slate-700/70 focus:border-blue-500/70 text-[11px] text-slate-100 placeholder-slate-500 outline-none"
                              />
                            </div>

                            {/* Pilih Field Sensor & Toggle Nama/Status (untuk widget data) */}
                            {activeWidget.type !== 'switch' && (
                              <>
                                <div className="grid grid-cols-2 gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => updateActiveWidget({ showName: !activeWidget.showName })}
                                    className={`py-1 px-2 rounded-lg text-[10.5px] font-semibold border transition-colors cursor-pointer flex items-center justify-between gap-1 ${activeWidget.showName
                                      ? 'bg-sky-500/15 text-sky-300 border-sky-500/40'
                                      : 'bg-slate-900/60 text-slate-400 border-slate-700/60 hover:text-slate-200'
                                      }`}
                                  >
                                    <span>Nama</span>
                                    {activeWidget.showName && <Check size={10} />}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => updateActiveWidget({ showStatus: !activeWidget.showStatus })}
                                    className={`py-1 px-2 rounded-lg text-[10.5px] font-semibold border transition-colors cursor-pointer flex items-center justify-between gap-1 ${activeWidget.showStatus
                                      ? 'bg-sky-500/15 text-sky-300 border-sky-500/40'
                                      : 'bg-slate-900/60 text-slate-400 border-slate-700/60 hover:text-slate-200'
                                      }`}
                                  >
                                    <span>Status</span>
                                    {activeWidget.showStatus && <Check size={10} />}
                                  </button>
                                </div>

                                {availableFields.length > 0 && (
                                  <div className="space-y-1">
                                    <span className="text-[9.5px] font-medium text-slate-400 block">Sumber Data Sensor</span>
                                    <div className="flex flex-wrap gap-1">
                                      <button
                                        type="button"
                                        onClick={() => updateActiveWidget({ field: '' })}
                                        className={`px-2 py-1 rounded-lg text-[10px] font-semibold border transition-colors cursor-pointer ${!activeWidget.field
                                          ? 'bg-cyan-500/20 text-cyan-200 border-cyan-500/45'
                                          : 'bg-slate-900/60 text-slate-400 border-slate-700/60 hover:text-slate-200'
                                          }`}
                                      >
                                        Otomatis
                                      </button>
                                      {availableFields.map((m) => {
                                        const isOn = activeWidget.field === m.key;
                                        return (
                                          <button
                                            key={m.key}
                                            type="button"
                                            onClick={() => updateActiveWidget({ field: m.key })}
                                            className={`px-2 py-1 rounded-lg text-[10px] font-semibold border transition-colors cursor-pointer ${isOn
                                              ? 'bg-cyan-500/20 text-cyan-200 border-cyan-500/45'
                                              : 'bg-slate-900/60 text-slate-400 border-slate-700/60 hover:text-slate-200'
                                              }`}
                                          >
                                            {m.label}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </div>
                                )}
                              </>
                            )}

                            {/* Posisi Widget dalam Lingkaran Radius 3m */}
                            <div className="pt-2 border-t border-slate-700/50 space-y-1.5">
                              <DeviceWidgetPositionPad
                                offset={activeWidget.offset}
                                onChange={(nextOffset) => updateActiveWidget({ offset: nextOffset })}
                                onReset={() => updateActiveWidget({ offset: [0, 1.35, 0] })}
                              />
                              <p className="text-[9.5px] text-slate-400 leading-snug">
                                Seret langsung kartu widget di kanvas 3D untuk memindahkan posisinya (maks 3m).
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* 3. Ubah Tipe Dinding 1-Klik */}
                  {isEditableWall && (
                    <div className="pt-3 border-t border-neutral-800 space-y-1.5">
                      <span className="text-[10.5px] font-semibold text-neutral-300 uppercase tracking-[0.06em] block">
                        Tipe Dinding
                      </span>
                      <div className="grid grid-cols-2 gap-1.5">
                        {[
                          { id: 'wall', label: 'Polos' },
                          { id: 'door_wall', label: 'Pintu' },
                          { id: 'window_wall', label: 'Jendela' },
                          { id: 'glass_wall', label: 'Partisi Kaca' },
                          { id: 'door_window_combo', label: 'Pintu + Jendela', span2: true },
                        ].map((wt) => {
                          const isCur = wt.id === 'door_window_combo'
                            ? hasDoorAndWindow
                            : wt.id === 'door_wall'
                              ? (isDoorObj && !hasDoorAndWindow)
                              : (!isDoorObj && (inspectedTarget.obj.type || 'wall') === wt.id);
                          return (
                            <button
                              key={wt.id}
                              type="button"
                              onClick={() => {
                                if (wt.id === 'door_wall') {
                                  updateInspectedWallProps({
                                    type: isDoorObj ? inspectedTarget.obj.type : 'door_wall',
                                    materialPreset: inspectedTarget.obj.materialPreset === 'glass_frosted' ? 'matte_slate' : inspectedTarget.obj.materialPreset,
                                    hasWindow: false,
                                  });
                                  setActiveWallTab('door');
                                } else {
                                  updateInspectedWallType(wt.id);
                                  if (wt.id === 'door_window_combo') setActiveWallTab('door');
                                  else if (wt.id === 'window_wall') setActiveWallTab('window');
                                  else setActiveWallTab('wall');
                                }
                              }}
                              className={`py-1.5 px-2.5 rounded-lg text-[11px] font-medium transition-all duration-150 cursor-pointer border ${wt.span2 ? 'col-span-2' : ''
                                } ${isCur
                                  ? 'bg-amber-500 text-neutral-950 border-amber-400 font-semibold'
                                  : 'bg-[#1e1d1b] hover:bg-[#2a2826] text-neutral-100 border-neutral-700/80'
                                }`}
                            >
                              {wt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* 3-tab Switcher: Fokus Pintu / Jendela / Dinding */}
                  {showWallTabs && (
                    <div className="pt-2.5 border-t border-neutral-800">
                      <div className={`grid gap-0.5 p-0.5 rounded-xl bg-[#0d0c0b] border border-neutral-800 ${hasDoorAndWindow ? 'grid-cols-3' : 'grid-cols-2'}`}>
                        {isDoorObj && (
                          <button
                            type="button"
                            onClick={() => setActiveWallTab('door')}
                            className={`py-1.5 rounded-lg text-[11px] font-medium transition-all cursor-pointer ${activeWallTab === 'door'
                              ? 'bg-white text-neutral-950 font-semibold shadow-sm'
                              : 'text-neutral-300 hover:text-white hover:bg-neutral-800'
                              }`}
                          >
                            Pintu
                          </button>
                        )}
                        {(hasDoorAndWindow || isWindowObj) && (
                          <button
                            type="button"
                            onClick={() => setActiveWallTab('window')}
                            className={`py-1.5 rounded-lg text-[11px] font-medium transition-all cursor-pointer ${activeWallTab === 'window'
                              ? 'bg-white text-neutral-950 font-semibold shadow-sm'
                              : 'text-neutral-300 hover:text-white hover:bg-neutral-800'
                              }`}
                          >
                            Jendela
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setActiveWallTab('wall')}
                          className={`py-1.5 rounded-lg text-[11px] font-medium transition-all cursor-pointer ${activeWallTab === 'wall'
                            ? 'bg-white text-neutral-950 font-semibold shadow-sm'
                            : 'text-neutral-300 hover:text-white hover:bg-neutral-800'
                            }`}
                        >
                          Dinding
                        </button>
                      </div>
                    </div>
                  )}

                  {/* 3a. Tab PINTU (Posisi Bebas + Preset, Model Daun, Warna Pintu & Kusen) */}
                  {isDoorObj && activeWallTab === 'door' && (() => {
                    const wallW = Math.max(0.5, inspectedTarget.obj.scale?.[0] || 4);
                    const isDouble = inspectedTarget.obj.type === 'door_wall_double';
                    const doorLocalW = isDouble
                      ? Math.min((DOOR_WORLD_W * 2) / wallW, 0.75)
                      : Math.min(DOOR_WORLD_W / wallW, 0.6);
                    const minOff = -0.5 + doorLocalW / 2 + 0.03;
                    const maxOff = 0.5 - doorLocalW / 2 - 0.03;
                    const defaultOff = inspectedTarget.obj.type === 'door_wall_left'
                      ? -0.5 + doorLocalW / 2 + 0.05
                      : inspectedTarget.obj.type === 'door_wall_right'
                        ? 0.5 - doorLocalW / 2 - 0.05
                        : 0;
                    const curDoorOff = typeof inspectedTarget.obj.doorOffset === 'number' && Number.isFinite(inspectedTarget.obj.doorOffset)
                      ? Math.max(minOff, Math.min(maxOff, inspectedTarget.obj.doorOffset))
                      : Math.max(minOff, Math.min(maxOff, defaultOff));
                    const doorFromLeftM = Math.max(0, (curDoorOff + 0.5) * wallW);
                    const isCustomOff = typeof inspectedTarget.obj.doorOffset === 'number' && Number.isFinite(inspectedTarget.obj.doorOffset);

                    return (
                      <div className="space-y-3">
                        {/* Posisi Pintu: Slider Halus + Preset Cepat */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10.5px] font-semibold text-neutral-300 uppercase tracking-[0.06em]">
                              Posisi Pintu
                            </span>
                            <span className="text-[11px] font-mono font-semibold text-amber-400 tabular-nums">
                              {doorFromLeftM.toFixed(1)} m
                            </span>
                          </div>
                          {maxOff > minOff + 0.01 && (
                            <input
                              type="range"
                              min={minOff}
                              max={maxOff}
                              step={0.01}
                              value={curDoorOff}
                              onChange={(e) => updateInspectedWallProps({ doorOffset: parseFloat(e.target.value) })}
                              className="w-full h-1.5 rounded-full appearance-none cursor-pointer bg-neutral-700 accent-amber-400"
                            />
                          )}
                          <div className="grid grid-cols-4 gap-0.5 p-0.5 rounded-lg bg-[#0d0c0b] border border-neutral-800">
                            {[
                              { id: 'door_wall_left', label: 'Kiri' },
                              { id: 'door_wall', label: 'Tengah' },
                              { id: 'door_wall_right', label: 'Kanan' },
                              { id: 'door_wall_double', label: 'Ganda' },
                            ].map((pos) => {
                              const isAct = (!isCustomOff && inspectedTarget.obj.type === pos.id) || (pos.id === 'door_wall_double' && isDouble);
                              return (
                                <button
                                  key={pos.id}
                                  type="button"
                                  onClick={() => updateInspectedWallProps({ type: pos.id, doorOffset: null })}
                                  className={`py-1 rounded-md text-[10.5px] font-medium transition-all duration-150 cursor-pointer ${isAct
                                    ? 'bg-white text-neutral-950 font-semibold'
                                    : 'text-neutral-300 hover:text-white hover:bg-neutral-800'
                                    }`}
                                >
                                  {pos.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Model Daun Pintu */}
                        <div className="space-y-1.5 pt-2.5 border-t border-neutral-800">
                          <span className="text-[10.5px] font-semibold text-neutral-300 uppercase tracking-[0.06em] block">
                            Model Daun Pintu
                          </span>
                          <div className="grid grid-cols-2 gap-1.5">
                            {DOOR_STYLES.map((ds, idx) => {
                              const curStyle = inspectedTarget.obj.doorStyle || 'wood';
                              const isAct = curStyle === ds.id;
                              const isLastOdd = DOOR_STYLES.length % 2 === 1 && idx === DOOR_STYLES.length - 1;
                              return (
                                <button
                                  key={ds.id}
                                  type="button"
                                  onClick={() => updateInspectedDoorStyle(ds.id)}
                                  title={ds.desc}
                                  className={`py-1.5 px-2.5 rounded-lg text-[10.5px] font-medium transition-all duration-150 cursor-pointer border text-left truncate flex items-center justify-between gap-1 ${isLastOdd ? 'col-span-2' : ''
                                    } ${isAct
                                      ? 'bg-amber-500 text-neutral-950 border-amber-400 font-semibold'
                                      : 'bg-[#1e1d1b] hover:bg-[#2a2826] text-neutral-100 border-neutral-700/80'
                                    }`}
                                >
                                  <span className="truncate">{ds.label}</span>
                                  {isAct && <Check size={11} className="shrink-0 text-neutral-950" />}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Warna Pintu & Kusen */}
                        <div className="pt-2.5 border-t border-neutral-800 space-y-2.5">
                          <InspectorColorPicker
                            label="Warna Pintu"
                            value={inspectedTarget.obj.doorColor}
                            fallbackValue={inspectedTarget.obj.doorStyle === 'white' ? '#f8fafc' : inspectedTarget.obj.doorStyle === 'glass' ? '#242830' : '#c49a6c'}
                            presets={DOOR_COLOR_PRESETS}
                            isCustom={Boolean(inspectedTarget.obj.doorColor)}
                            onChange={(col) => updateInspectedDoorColor(col)}
                            onReset={() => updateInspectedDoorColor(null)}
                            title="Pilih warna bebas untuk daun pintu"
                          />
                          <InspectorColorPicker
                            label="Warna Kusen"
                            value={inspectedTarget.obj.frameColor}
                            fallbackValue={inspectedTarget.obj.doorStyle === 'glass' ? '#242830' : '#e5e7eb'}
                            presets={FRAME_COLOR_PRESETS}
                            isCustom={Boolean(inspectedTarget.obj.frameColor)}
                            onChange={(col) => updateInspectedFrameColor(col)}
                            onReset={() => updateInspectedFrameColor(null)}
                            title="Pilih warna bebas untuk kusen pintu"
                          />
                        </div>
                      </div>
                    );
                  })()}

                  {/* 3a-win. Tab JENDELA untuk Dinding Pintu + Jendela (Atur Sisi, Geser Posisi, Jumlah, Lebar, Warna) */}
                  {hasDoorAndWindow && activeWallTab === 'window' && (() => {
                    const dwCount = Math.max(1, Math.min(3, inspectedTarget.obj.doorWindowCount || 1));
                    const dwWidth = Number(inspectedTarget.obj.windowWidth) > 0 ? Number(inspectedTarget.obj.windowWidth) : 1.6;
                    const dwSide = inspectedTarget.obj.doorWindowSide || 'auto';
                    const dwOffset = typeof inspectedTarget.obj.doorWindowOffset === 'number' && Number.isFinite(inspectedTarget.obj.doorWindowOffset)
                      ? Math.max(-1, Math.min(1, inspectedTarget.obj.doorWindowOffset))
                      : 0;
                    const posLabel = dwOffset < -0.35 ? 'Kiri' : dwOffset > 0.35 ? 'Kanan' : 'Tengah';

                    return (
                      <div className="space-y-3">
                        {/* Sisi dari Pintu */}
                        <div className="space-y-1.5">
                          <span className="text-[10.5px] font-semibold text-neutral-300 uppercase tracking-[0.06em] block">
                            Sisi dari Pintu
                          </span>
                          <div className="grid grid-cols-3 gap-0.5 p-0.5 rounded-lg bg-[#0d0c0b] border border-neutral-800">
                            {[
                              { id: 'left', label: 'Kiri' },
                              { id: 'auto', label: 'Auto' },
                              { id: 'right', label: 'Kanan' },
                            ].map((s) => (
                              <button
                                key={s.id}
                                type="button"
                                onClick={() => updateInspectedWallProps({ doorWindowSide: s.id })}
                                className={`py-1 rounded-md text-[10.5px] font-medium transition-all cursor-pointer ${dwSide === s.id
                                  ? 'bg-white text-neutral-950 font-semibold'
                                  : 'text-neutral-300 hover:text-white hover:bg-neutral-800'
                                  }`}
                              >
                                {s.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Geser Posisi Jendela di Sisi Tersebut */}
                        <div className="space-y-2 pt-2.5 border-t border-neutral-800">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10.5px] font-semibold text-neutral-300 uppercase tracking-[0.06em]">
                              Posisi Jendela
                            </span>
                            <span className="text-[11px] font-mono font-semibold text-amber-400">
                              {posLabel}
                            </span>
                          </div>
                          <input
                            type="range"
                            min={-1}
                            max={1}
                            step={0.05}
                            value={dwOffset}
                            onChange={(e) => updateInspectedWallProps({ doorWindowOffset: parseFloat(e.target.value) })}
                            className="w-full h-1.5 rounded-full appearance-none cursor-pointer bg-neutral-700 accent-amber-400"
                          />
                          <div className="grid grid-cols-3 gap-0.5 p-0.5 rounded-lg bg-[#0d0c0b] border border-neutral-800">
                            {[
                              { val: -1, label: 'Kiri' },
                              { val: 0, label: 'Tengah' },
                              { val: 1, label: 'Kanan' },
                            ].map((p) => {
                              const isAct = Math.abs(dwOffset - p.val) < 0.12;
                              return (
                                <button
                                  key={p.label}
                                  type="button"
                                  onClick={() => updateInspectedWallProps({ doorWindowOffset: p.val })}
                                  className={`py-1 rounded-md text-[10.5px] font-medium transition-all cursor-pointer ${isAct
                                    ? 'bg-white text-neutral-950 font-semibold'
                                    : 'text-neutral-300 hover:text-white hover:bg-neutral-800'
                                    }`}
                                >
                                  {p.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Jumlah & Lebar Jendela */}
                        <div className="space-y-2 pt-2.5 border-t border-neutral-800">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10.5px] font-medium text-neutral-200">Jumlah</span>
                            <div className="grid grid-cols-3 gap-0.5 p-0.5 rounded-lg bg-[#0d0c0b] border border-neutral-800 w-28">
                              {[1, 2, 3].map((cnt) => (
                                <button
                                  key={cnt}
                                  type="button"
                                  onClick={() => updateInspectedWallProps({ doorWindowCount: cnt })}
                                  className={`py-0.5 rounded-md text-[10.5px] font-semibold font-mono transition-colors cursor-pointer ${dwCount === cnt
                                    ? 'bg-white text-neutral-950'
                                    : 'text-neutral-300 hover:text-white hover:bg-neutral-800'
                                    }`}
                                >
                                  {cnt}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10.5px] font-medium text-neutral-200">Lebar</span>
                            <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[#0d0c0b] border border-neutral-800">
                              <button
                                type="button"
                                onClick={() => updateInspectedWallProps({ windowWidth: Math.max(0.6, Number((dwWidth - 0.3).toFixed(2))) })}
                                className="w-6 h-5 flex items-center justify-center rounded-md hover:bg-neutral-800 text-neutral-100 text-xs font-semibold cursor-pointer"
                              >
                                −
                              </button>
                              <span className="text-[10.5px] font-mono text-white w-10 text-center tabular-nums">{dwWidth.toFixed(1)}m</span>
                              <button
                                type="button"
                                onClick={() => updateInspectedWallProps({ windowWidth: Math.min(6, Number((dwWidth + 0.3).toFixed(2))) })}
                                className="w-6 h-5 flex items-center justify-center rounded-md hover:bg-neutral-800 text-neutral-100 text-xs font-semibold cursor-pointer"
                              >
                                +
                              </button>
                            </div>
                          </div>

                          {dwCount > 1 && (
                            <button
                              type="button"
                              onClick={() => updateInspectedWallProps({ mergeDoorWindows: !inspectedTarget.obj.mergeDoorWindows })}
                              className={`w-full py-1.5 px-2.5 rounded-lg text-[10.5px] font-medium border transition-colors cursor-pointer ${inspectedTarget.obj.mergeDoorWindows
                                ? 'bg-amber-500 text-neutral-950 border-amber-400 font-semibold'
                                : 'bg-[#1e1d1b] hover:bg-[#2a2826] text-neutral-100 border-neutral-700/80'
                                }`}
                            >
                              {inspectedTarget.obj.mergeDoorWindows ? '✓ Frame Menyatu' : 'Gabung Frame Jendela'}
                            </button>
                          )}
                        </div>

                        {/* Warna Frame Jendela */}
                        <div className="pt-2.5 border-t border-neutral-800">
                          <InspectorColorPicker
                            label="Frame Jendela"
                            value={inspectedTarget.obj.windowFrameColor}
                            fallbackValue={inspectedTarget.obj.frameColor || '#242830'}
                            presets={FRAME_COLOR_PRESETS}
                            isCustom={Boolean(inspectedTarget.obj.windowFrameColor)}
                            onChange={(col) => updateInspectedWallProps({ windowFrameColor: col })}
                            onReset={() => updateInspectedWallProps({ windowFrameColor: null })}
                            title="Pilih warna frame jendela"
                          />
                        </div>
                      </div>
                    );
                  })()}

                  {/* 3a-ii. Warna Frame Pintu Geser & Jendela Sudut */}
                  {isFrameOnlyObj && (
                    <div className="rounded-xl bg-slate-800/40 border border-slate-700/60 p-2.5">
                      <InspectorColorPicker
                        label={objType === 'sliding_door' ? 'Frame Pintu Geser' : 'Frame Jendela'}
                        value={inspectedTarget.obj.frameColor}
                        fallbackValue="#242830"
                        presets={FRAME_COLOR_PRESETS}
                        isCustom={Boolean(inspectedTarget.obj.frameColor)}
                        onChange={(col) => updateInspectedFrameColor(col)}
                        onReset={() => updateInspectedFrameColor(null)}
                        title="Pilih warna frame bebas"
                      />
                    </div>
                  )}

                  {/* 3b. Konfigurasi Jendela */}
                  {isWindowObj && activeWallTab === 'window' && (() => {
                    const layout = getWallWindowsLayout(inspectedTarget.obj);
                    const wallW = inspectedTarget.obj.scale?.[0] || 1;
                    const currentWinMeters = layout.winLocalW * wallW;
                    const maxWinMeters = Math.max(0.5, ((1 - 0.04) * wallW) / layout.count);
                    const singleWin = layout.windows[0];
                    const isSingleLeft = layout.count === 1 && singleWin && Math.abs(singleWin.centerX - singleWin.minOffset) < 0.015;
                    const isSingleCenter = layout.count === 1 && singleWin && Math.abs(singleWin.centerX) < 0.015;
                    const isSingleRight = layout.count === 1 && singleWin && Math.abs(singleWin.centerX - singleWin.maxOffset) < 0.015;
                    return (
                      <div className="rounded-xl bg-slate-800/40 border border-slate-700/60 p-2.5 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-[0.07em]">
                            Jendela ({layout.count})
                          </span>
                          <span className="text-[10px] text-slate-400">
                            Drag di 3D untuk geser
                          </span>
                        </div>

                        {/* Jumlah Jendela (1 - 4) */}
                        <div className="grid grid-cols-4 gap-1 p-0.5 rounded-lg bg-slate-950/55 border border-slate-700/60">
                          {[1, 2, 3, 4].map((cnt) => {
                            const isAct = layout.count === cnt;
                            return (
                              <button
                                key={cnt}
                                type="button"
                                onClick={() => updateInspectedWindowCount(cnt)}
                                className={`py-1 rounded-md text-[11px] font-bold font-mono transition-all duration-150 cursor-pointer ${isAct
                                  ? 'bg-blue-600 text-white shadow-2xs'
                                  : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                                  }`}
                                title={`Pasang ${cnt} jendela di dinding ini`}
                              >
                                {cnt}
                              </button>
                            );
                          })}
                        </div>

                        {layout.count > 1 && (
                          <div className="grid grid-cols-2 gap-1.5">
                            <button
                              type="button"
                              onClick={mergeInspectedWindows}
                              className="py-1.5 px-2 rounded-lg text-[11px] font-semibold bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 border border-blue-500/40 transition-colors cursor-pointer"
                            >
                              Gabung Panjang
                            </button>
                            <button
                              type="button"
                              onClick={() => updateInspectedWindowCount(layout.count)}
                              className="py-1.5 px-2 rounded-lg text-[11px] font-semibold bg-slate-900/70 hover:bg-slate-800 text-slate-200 border border-slate-700/60 transition-colors cursor-pointer"
                            >
                              Ratakan Jarak
                            </button>
                          </div>
                        )}

                        {/* Lebar per Jendela (Meter) */}
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-medium text-slate-300">Lebar Jendela</span>
                          <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-950/60 border border-slate-700/60">
                            <button
                              type="button"
                              onClick={() => updateInspectedWindowWidth(currentWinMeters - 0.5)}
                              disabled={currentWinMeters <= 0.55}
                              className="w-6 h-6 flex items-center justify-center rounded-md hover:bg-slate-800 disabled:opacity-35 text-slate-200 text-xs font-bold cursor-pointer transition-colors"
                              title="Perkecil lebar jendela (-0.5m)"
                            >
                              −
                            </button>
                            <input
                              type="number"
                              step="0.25"
                              min="0.5"
                              max={Number(maxWinMeters.toFixed(2))}
                              value={Number(currentWinMeters.toFixed(2))}
                              onChange={(e) => updateInspectedWindowWidth(e.target.value)}
                              className="w-12 bg-transparent text-slate-100 font-mono tabular-nums text-[11px] text-center outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                            />
                            <span className="text-[10px] text-slate-400 font-mono pr-1">m</span>
                            <button
                              type="button"
                              onClick={() => updateInspectedWindowWidth(currentWinMeters + 0.5)}
                              disabled={currentWinMeters >= maxWinMeters - 0.05}
                              className="w-6 h-6 flex items-center justify-center rounded-md hover:bg-slate-800 disabled:opacity-35 text-slate-200 text-xs font-bold cursor-pointer transition-colors"
                              title="Perlebar jendela (+0.5m)"
                            >
                              +
                            </button>
                          </div>
                        </div>

                        {layout.count === 1 && singleWin && (singleWin.maxOffset - singleWin.minOffset) >= 0.01 && (
                          <div className="grid grid-cols-3 gap-1 p-0.5 rounded-lg bg-slate-950/55 border border-slate-700/60">
                            {[
                              { label: 'Kiri', val: singleWin.minOffset, active: isSingleLeft },
                              { label: 'Tengah', val: 0, active: isSingleCenter },
                              { label: 'Kanan', val: singleWin.maxOffset, active: isSingleRight },
                            ].map((pos) => (
                              <button
                                key={pos.label}
                                type="button"
                                onClick={() => updateInspectedWindowOffsetAt(0, pos.val, true)}
                                className={`py-1 rounded-md text-[10.5px] font-semibold transition-all duration-150 cursor-pointer ${pos.active
                                  ? 'bg-blue-600 text-white shadow-2xs'
                                  : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                                  }`}
                              >
                                {pos.label}
                              </button>
                            ))}
                          </div>
                        )}

                        <div className="pt-2 border-t border-slate-700/50">
                          <InspectorColorPicker
                            label="Frame Jendela"
                            value={inspectedTarget.obj.frameColor}
                            fallbackValue="#242830"
                            presets={FRAME_COLOR_PRESETS}
                            isCustom={Boolean(inspectedTarget.obj.frameColor)}
                            onChange={(col) => updateInspectedFrameColor(col)}
                            onReset={() => updateInspectedFrameColor(null)}
                            title="Pilih warna bebas untuk frame jendela"
                          />
                        </div>
                      </div>
                    );
                  })()}

                  {/* 4. Dimensi Meter (P / T / L) — Clean Axis Inputs Without Browser Spinners */}
                  {inspectedTarget?.obj && inspectedTarget.kind !== 'device' && objType !== 'custom_group' && (!showWallTabs || activeWallTab === 'wall') && (
                    <div className="pt-2.5 border-t border-neutral-800 space-y-1.5">
                      <span className="text-[10.5px] font-semibold text-neutral-300 uppercase tracking-[0.06em] block">
                        {objType === 'furniture' ? 'Skala Ukuran (X / Y / Z)' : 'Dimensi (Meter)'}
                      </span>
                      <div className="grid grid-cols-3 gap-1.5">
                        {[
                          { label: 'P', full: 'Panjang', accent: 'bg-sky-400', val: inspectedScale.x, idx: 0 },
                          { label: 'T', full: 'Tinggi', accent: 'bg-emerald-400', val: inspectedScale.y, idx: 1 },
                          { label: 'L', full: 'Tebal', accent: 'bg-amber-400', val: inspectedScale.z, idx: 2 },
                        ].map((dim) => (
                          <div
                            key={dim.label}
                            title={dim.full}
                            className="flex flex-col gap-0.5 px-2 py-1.5 rounded-lg bg-[#1e1d1b] border border-neutral-700/80 focus-within:border-amber-400 transition-colors"
                          >
                            <div className="flex items-center gap-1">
                              <span className={`w-1.5 h-1.5 rounded-full ${dim.accent}`} />
                              <span className="text-[9.5px] font-semibold text-neutral-300 uppercase">{dim.label}</span>
                            </div>
                            <div className="flex items-baseline gap-0.5">
                              <input
                                type="number"
                                step="0.25"
                                min="0.1"
                                value={Number(dim.val).toFixed(2)}
                                onChange={(e) => updateInspectedScale(dim.idx, e.target.value)}
                                className="w-full min-w-0 bg-transparent text-white font-mono tabular-nums text-[12px] font-semibold outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                              />
                              <span className="text-[9.5px] text-neutral-400 font-mono shrink-0">m</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 5. Warna & Material Dinding */}
                  {inspectedTarget?.obj && inspectedTarget.kind !== 'device' && (!showWallTabs || activeWallTab === 'wall') && (
                    <div className="pt-2.5 border-t border-neutral-800">
                      <InspectorColorPicker
                        label="Material & Warna Dinding"
                        value={inspectedTarget.obj.customColor || inspectedTarget.obj.color || null}
                        fallbackValue={WALL_MATERIALS[inspectedTarget.obj.materialPreset]?.swatch || '#f2f4f7'}
                        presets={Object.values(WALL_MATERIALS)}
                        isCustom={Boolean(inspectedTarget.obj.customColor)}
                        onChange={(hex, preset) => {
                          if (preset && objType !== 'furniture' && objType !== 'text_label') {
                            applyMaterialToSelectionOrAll(preset.id);
                          } else {
                            updateInspectedCustomColor(hex);
                          }
                        }}
                        onReset={() => applyMaterialToSelectionOrAll(inspectedTarget.obj.materialPreset || 'matte_slate')}
                        title="Pilih warna dinding bebas"
                      />
                    </div>
                  )}

                  {/* 5b. Model & Material Lantai Khusus Area Grup */}
                  {inspectedTarget?.obj && objType === 'custom_group' && (
                    <div className="rounded-xl bg-slate-800/40 border border-slate-700/60 p-2.5 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Model Lantai Grup
                        </span>
                        {inspectedTarget.obj.floorPreset && (
                          <button
                            type="button"
                            onClick={() => {
                              setWallsWithHistory((prev) =>
                                prev.map((w) =>
                                  w.id === inspectedTarget.obj.id
                                    ? { ...w, floorPreset: null, floorColor: null }
                                    : w
                                )
                              );
                            }}
                            className="text-[10px] font-semibold text-slate-400 hover:text-primary-400 transition-colors cursor-pointer"
                          >
                            Ikuti Utama
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-1.5 max-h-48 overflow-y-auto pr-0.5 [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-600/60">
                        {Object.values(FLOOR_MATERIALS).map((fl) => {
                          const isSel = inspectedTarget.obj.floorPreset === fl.id;
                          return (
                            <button
                              key={fl.id}
                              type="button"
                              onClick={() => {
                                setWallsWithHistory((prev) =>
                                  prev.map((w) =>
                                    w.id === inspectedTarget.obj.id
                                      ? { ...w, floorPreset: fl.id, floorColor: null }
                                      : w
                                  )
                                );
                              }}
                              className={`flex items-center gap-2 p-1.5 rounded-lg border transition-all cursor-pointer text-left ${isSel
                                ? 'bg-primary-500/15 border-primary-500/50 text-primary-400'
                                : 'bg-slate-900/60 border-slate-700/70 hover:border-slate-600 text-slate-200'
                                }`}
                            >
                              <span
                                className="w-6 h-6 rounded-md border border-black/15 shrink-0"
                                style={{
                                  backgroundColor: fl.color,
                                  backgroundImage:
                                    fl.kind === 'wood'
                                      ? `repeating-linear-gradient(90deg, transparent, transparent 4px, ${fl.lineColor}44 4px, ${fl.lineColor}44 5px)`
                                      : `linear-gradient(to right, ${fl.lineColor}55 1px, transparent 1px), linear-gradient(to bottom, ${fl.lineColor}55 1px, transparent 1px)`,
                                  backgroundSize: fl.kind === 'wood' ? '10px 100%' : '8px 8px',
                                }}
                              />
                              <span className="text-[10.5px] font-bold leading-tight min-w-0 flex-1 line-clamp-2">
                                {fl.label}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Sticky Action Footer (Duplicate / Ungroup / Delete) */}
                {selectedObj?.type === 'wall' && (
                  <div className="shrink-0 px-3 py-2.5 border-t border-slate-700/70 bg-slate-900/95 flex items-center gap-1.5">
                    {objType === 'custom_group' && (
                      <button
                        type="button"
                        onClick={handleUngroup}
                        className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-400 border border-amber-500/35 text-[11px] font-semibold transition-colors cursor-pointer"
                        title="Pisahkan Grup agar Tiap Dinding Bisa Diedit"
                      >
                        <FolderOpen size={12} /> Pisah
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleDuplicateWall}
                      className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700/70 text-[11px] font-semibold transition-colors cursor-pointer"
                    >
                      <Copy size={12} /> Duplikat
                    </button>
                    <button
                      type="button"
                      onClick={handleDeleteWall}
                      className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 border border-rose-500/35 text-[11px] font-semibold transition-colors cursor-pointer"
                    >
                      <Trash2 size={12} /> Hapus
                    </button>
                  </div>
                )}
              </div>
            );
          })()}

          {/* ── FLOATING LAYERS & INSPEKTOR CARD (Anchored cleanly beside Left Tool Rail) ── */}
          {effectiveEditMode && !isSidebarPreview && layersPanelOpen && (
            <div
              onWheel={(e) => e.stopPropagation()}
              onPointerDown={(e) => e.stopPropagation()}
              className="absolute top-[3.5rem] sm:top-[4.25rem] left-[3.25rem] sm:left-[4.5rem] z-30 w-[min(272px,calc(100%-4rem))] sm:w-72 max-h-[calc(100%-7.25rem)] sm:max-h-[calc(100%-5.25rem)] bg-slate-900/95 backdrop-blur-xl border border-slate-700/80 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-slate-100 transition-colors"
            >
              <div className="shrink-0 px-3.5 py-2.5 flex items-center justify-between border-b border-slate-700/70">
                <span className="font-bold text-xs text-slate-100">First floor • Layers</span>
                <button
                  type="button"
                  onClick={() => setLayersPanelOpen(false)}
                  className="text-slate-400 hover:text-slate-100 transition-colors cursor-pointer"
                >
                  <X size={14} />
                </button>
              </div>

              <div className="shrink-0 px-3 pt-2.5 pb-1.5">
                <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700/80">
                  <Search size={12} className="text-slate-400 shrink-0" />
                  <input
                    type="text"
                    value={layerFilter}
                    onChange={(e) => setLayerFilter(e.target.value)}
                    placeholder="Cari elemen ruangan..."
                    className="w-full bg-transparent text-xs text-slate-100 placeholder-slate-400 outline-none"
                  />
                </div>
              </div>

              <div className="min-h-0 px-3 py-1.5 flex-1 overflow-y-auto overscroll-contain custom-scrollbar space-y-1">
                {walls
                  .filter((w) => {
                    if (!layerFilter.trim()) return true;
                    const q = layerFilter.toLowerCase();
                    const matchSelf = (w.name || w.text || '').toLowerCase().includes(q);
                    const matchChild = w.children?.some((c) => (c.name || '').toLowerCase().includes(q));
                    return matchSelf || matchChild;
                  })
                  .map((w, index) => {
                    const isGroup = w.type === 'custom_group';
                    const isExpanded = expandedGroups[w.id] !== false;
                    const isSelected = selectedObj?.id === w.id || selectedForGroup.includes(w.id);

                    return (
                      <React.Fragment key={w.id}>
                        <div
                          onClick={() => setSelectedObj({ type: 'wall', id: w.id })}
                          className={`flex items-center justify-between px-2.5 py-1.5 rounded-xl cursor-pointer transition-colors ${isSelected
                            ? 'bg-blue-500/15 border border-blue-500/40 text-blue-500'
                            : 'hover:bg-slate-800/80 border border-transparent text-slate-200'
                            }`}
                        >
                          <div className="flex items-center gap-1.5 min-w-0">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedForGroup((prev) =>
                                  prev.includes(w.id) ? prev.filter((id) => id !== w.id) : [...prev, w.id]
                                );
                              }}
                              className={`shrink-0 transition-colors cursor-pointer ${selectedForGroup.includes(w.id)
                                ? 'text-primary-400'
                                : 'text-slate-500 hover:text-slate-300'
                                }`}
                              title="Centang untuk gabung menjadi 1 grup"
                            >
                              {selectedForGroup.includes(w.id) ? <CheckSquare size={13} /> : <Square size={13} />}
                            </button>
                            {isGroup ? (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setExpandedGroups((p) => ({ ...p, [w.id]: !isExpanded }));
                                }}
                                className="text-slate-400 hover:text-slate-100"
                              >
                                {isExpanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                              </button>
                            ) : (
                              <ChevronRight size={12} className="text-slate-500" />
                            )}
                            <span className="text-xs font-medium truncate">
                              {w.name || (isGroup ? `Grup ${index + 1}` : `Elemen ${index + 1}`)}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0 ml-1">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setWalls((prev) =>
                                  prev.map((wall) => (wall.id === w.id ? { ...wall, hidden: !wall.hidden } : wall))
                                );
                              }}
                              className={w.hidden ? 'text-slate-500' : 'text-slate-400 hover:text-slate-100'}
                            >
                              {w.hidden ? <EyeOff size={12} /> : <Eye size={12} />}
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setWalls((prev) =>
                                  prev.map((wall) => (wall.id === w.id ? { ...wall, locked: !wall.locked } : wall))
                                );
                              }}
                              className={w.locked ? 'text-amber-500' : 'text-slate-400 hover:text-slate-100'}
                            >
                              {w.locked ? <Lock size={11} /> : <Unlock size={11} />}
                            </button>
                          </div>
                        </div>

                        {isGroup && isExpanded && w.children && (
                          <div className="pl-4 ml-2.5 border-l border-slate-700 space-y-0.5 my-0.5">
                            {w.children.map((c, cIdx) => {
                              const isChildSel = selectedObj?.id === c.id || selectedForGroup.includes(c.id);
                              return (
                                <div
                                  key={c.id}
                                  onClick={() => setSelectedObj({ type: 'wall', id: c.id })}
                                  className={`flex items-center justify-between px-2 py-1 rounded-lg cursor-pointer transition-colors ${isChildSel
                                    ? 'bg-blue-500/15 text-blue-500 font-semibold'
                                    : 'hover:bg-slate-800 text-slate-300'
                                    } ${c.hidden ? 'opacity-45' : ''}`}
                                >
                                  <span className="text-[11px] truncate">{c.name || `Elemen ${cIdx + 1}`}</span>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setWalls((prev) =>
                                        prev.map((wall) => {
                                          if (wall.id !== w.id) return wall;
                                          return {
                                            ...wall,
                                            children: wall.children.map((child) =>
                                              child.id === c.id ? { ...child, hidden: !child.hidden } : child
                                            ),
                                          };
                                        })
                                      );
                                    }}
                                    className="text-slate-400 hover:text-slate-100"
                                  >
                                    {c.hidden ? <EyeOff size={11} /> : <Eye size={11} />}
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </React.Fragment>
                    );
                  })}
              </div>

              {/* Sticky Footer: Group Selected Objects */}
              <div className="shrink-0 px-3 py-2 border-t border-slate-700/70 bg-slate-950/60 flex items-center justify-between gap-2">
                {selectedForGroup.length >= 2 ? (
                  <>
                    <button
                      type="button"
                      onClick={handleGroupSelected}
                      className="flex-1 py-1.5 px-3 rounded-xl bg-primary-500 hover:bg-primary-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition-colors cursor-pointer"
                    >
                      <FolderPlus size={13} />
                      <span>Gabungkan ({selectedForGroup.length})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedForGroup([])}
                      className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Batal
                    </button>
                  </>
                ) : (
                  <span className="text-[11px] text-slate-400">
                    Centang min. 2 elemen untuk gabung jadi 1 grup.
                  </span>
                )}
              </div>

              {/* Inspector Coordinates Footer */}
              {inspectedTarget && (
                <div className="shrink-0 p-3 bg-slate-950/60 border-t border-slate-700/70 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider truncate">
                      {inspectedTarget.obj?.name || 'Objek Terpilih'}
                    </span>
                    {selectedObj?.type === 'wall' && (
                      <button
                        type="button"
                        onClick={handleDeleteWall}
                        className="text-[11px] text-rose-500 hover:text-rose-400 font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 size={11} /> Hapus
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { label: 'X', val: inspectedCoords.x, idx: 0 },
                      { label: 'Y', val: inspectedCoords.y, idx: 1 },
                      { label: 'Z', val: inspectedCoords.z, idx: 2 },
                    ].map((coord) => (
                      <div
                        key={coord.label}
                        className="flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-800 border border-slate-700 text-[11px]"
                      >
                        <span className="text-slate-400 font-bold">{coord.label}</span>
                        <input
                          type="number"
                          step="0.25"
                          value={Number(coord.val).toFixed(2)}
                          onChange={(e) => updateInspectedCoord(coord.idx, e.target.value)}
                          className="w-full bg-transparent text-slate-100 font-mono tabular-nums text-[11px] outline-none text-right"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── 3. BOTTOM-CENTER UNIFIED FLOATING CAMERA DOCK ── */}
          {!isSidebarPreview && (
            <div className="absolute bottom-2.5 sm:bottom-4 left-1/2 -translate-x-1/2 z-30 max-w-[calc(100%-1rem)]">
              <div className="h-10 sm:h-12 px-1.5 sm:px-2 rounded-xl sm:rounded-2xl bg-slate-900/95 backdrop-blur-xl border border-slate-700/80 shadow-[0_12px_32px_rgba(0,0,0,0.28)] flex items-center gap-1 sm:gap-1.5 overflow-x-auto [&::-webkit-scrollbar]:hidden">
                {/* Display Settings Button */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowSettingsPopover(!showSettingsPopover)}
                    className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all active:scale-95 cursor-pointer ${showSettingsPopover
                      ? 'bg-primary-500 text-white shadow-[0_2px_10px_rgb(var(--primary-500)/0.4)]'
                      : 'text-slate-300 hover:text-slate-100 hover:bg-slate-800/90'
                      }`}
                    title="Pengaturan Tampilan"
                  >
                    <SlidersHorizontal size={15} />
                  </button>

                  {showSettingsPopover && (
                    <div className="absolute bottom-13 left-0 w-60 p-3 rounded-2xl bg-slate-900/95 backdrop-blur-xl border border-slate-700/80 shadow-2xl text-slate-100 space-y-2 z-40">
                      <div className="text-xs font-bold text-slate-100 pb-1.5 border-b border-slate-700/70">
                        Pengaturan Tampilan
                      </div>
                      <label className="flex items-center justify-between text-xs text-slate-200 cursor-pointer py-1">
                        <span>Penggaris Dimensi (m)</span>
                        <input
                          type="checkbox"
                          checked={showRuler}
                          onChange={(e) => setShowRuler(e.target.checked)}
                          className="accent-primary-500 rounded cursor-pointer"
                        />
                      </label>
                      <label className="flex items-center justify-between text-xs text-slate-200 cursor-pointer py-1">
                        <span>Snap Grid 0.25m</span>
                        <input
                          type="checkbox"
                          checked={snapEnabled}
                          onChange={(e) => setSnapEnabled(e.target.checked)}
                          className="accent-primary-500 rounded cursor-pointer"
                        />
                      </label>
                    </div>
                  )}
                </div>

                <div className="w-px h-5 bg-slate-700/70 mx-0.5" />

                {/* Segmented View Switcher: 2D | 3D | Jelajah */}
                <div data-tour="tour-view-dock" className="p-1 rounded-xl bg-slate-950/75 border border-slate-700/60 flex items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setIsExploreMode(false);
                      handleSwitchCameraView('top2d');
                    }}
                    className={`h-7 px-3 rounded-lg text-xs font-bold transition-all active:scale-95 cursor-pointer ${cameraViewMode === 'top2d' && !isExploreMode
                      ? 'bg-primary-500 text-white shadow-[0_2px_10px_rgb(var(--primary-500)/0.4)]'
                      : 'text-slate-300 hover:text-slate-100 hover:bg-slate-800/70'
                      }`}
                    title="Tampilan Denah Atas 2D"
                  >
                    2D
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsExploreMode(false);
                      handleSwitchCameraView('orbit');
                    }}
                    className={`h-7 px-3 rounded-lg text-xs font-bold transition-all active:scale-95 cursor-pointer ${cameraViewMode === 'orbit' && !isExploreMode
                      ? 'bg-primary-500 text-white shadow-[0_2px_10px_rgb(var(--primary-500)/0.4)]'
                      : 'text-slate-300 hover:text-slate-100 hover:bg-slate-800/70'
                      }`}
                    title="Tampilan Dollhouse 3D"
                  >
                    3D
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const nextWalk = !isExploreMode;
                      setIsExploreMode(nextWalk);
                      if (nextWalk) {
                        setCameraViewMode('orbit');
                        setSelectedObj(null);
                        setSelectedForGroup([]);
                        setDrawWallMode(false);
                        setActiveDrawer(null);
                        setLayersPanelOpen(false);
                        setShowHelpPopover(false);
                        setShowSettingsPopover(false);
                      }
                    }}
                    className={`h-7 px-2.5 rounded-lg flex items-center gap-1.5 text-xs font-bold transition-all active:scale-95 cursor-pointer ${isExploreMode
                      ? 'bg-primary-500 text-white shadow-[0_2px_10px_rgb(var(--primary-500)/0.4)]'
                      : 'text-slate-300 hover:text-slate-100 hover:bg-slate-800/70'
                      }`}
                    title="Mode Jelajah Avatar (WASD)"
                  >
                    <User size={14} strokeWidth={2.2} />
                    <span className="hidden sm:inline">Jelajah</span>
                  </button>
                </div>

                <div className="w-px h-5 bg-slate-700/70 mx-0.5" />

                {/* Zoom Controls */}
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new Event('zoom-out'))}
                  className="w-8 h-8 rounded-xl text-slate-300 hover:text-slate-100 hover:bg-slate-800/90 flex items-center justify-center transition-all active:scale-95 cursor-pointer"
                  className="w-8 h-8 rounded-xl text-slate-300 hover:text-slate-100 hover:bg-slate-800/90 flex items-center justify-center transition-all active:scale-95 cursor-pointer"
                  title="Perbesar (Zoom In)"
                >
                  <ZoomIn size={15} />
                </button>

                <div className="w-px h-5 bg-slate-700/70 mx-0.5" />

                {/* Fullscreen Toggle */}
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all active:scale-95 cursor-pointer ${isFullscreen
                    ? 'bg-primary-500 text-white shadow-[0_2px_10px_rgb(var(--primary-500)/0.4)]'
                    : 'text-slate-300 hover:text-slate-100 hover:bg-slate-800/90'
                    }`}
                  title={isFullscreen ? 'Keluar Layar Penuh (Esc / F)' : 'Mode Layar Penuh (F)'}
                >
                  {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
                </button>
              </div>
            </div>
          )}

          {/* ── INTERACTIVE GUIDED TUTORIAL SPOTLIGHT TOUR ── */}
          <FloorPlanTour
            open={showTutorialTour}
            containerRef={containerRef}
            onClose={() => setShowTutorialTour(false)}
          />

          {/* ── PURE ARCHITECTURAL 2D FLOOR PLAN VIEW (Zero WebGL Z-Fighting + 2K PNG Export) ── */}
          {((cameraViewMode === 'top2d' && !isExploreMode) || exporting2D) && !isSidebarPreview && (
            <Architectural2DView
              ref={arch2DRef}
              hiddenForExport={exporting2D && !(cameraViewMode === 'top2d' && !isExploreMode)}
              walls={walls}
              devices={currentRoomDevices}
              floorPreset={floorPreset}
              isLightMode={isLightMode}
              editMode={effectiveEditMode}
              selectedObj={selectedObj}
              onSelectWall={(wallId) => setSelectedObj({ type: 'wall', id: wallId })}
              onSelectDevice={(devId) => setSelectedObj({ type: 'device', id: devId })}
              onPreviewDevice={(devId) =>
                setActiveDeviceWidgetId((prev) => (prev === devId ? null : devId))
              }
              onClearSelection={() => setSelectedObj(null)}
              showRuler={showRuler}
              drawWallMode={drawWallMode}
              snapEnabled={snapEnabled}
              onDrawWallComplete={(a, b) => handleDrawWallSegment([a.x, a.z], [b.x, b.z])}
            />
          )}

          {/* ── THREE.JS 3D DOLLHOUSE STUDIO CANVAS (Hidden while 2D is active so Html overlays never bleed through) ── */}
          <div
            className="w-full h-full"
            style={{
              display: cameraViewMode === 'top2d' && !isExploreMode && !isSidebarPreview ? 'none' : 'block',
            }}
          >
            <Canvas
              shadows={!isSidebarPreview}
              frameloop={isSidebarPreview ? "demand" : "always"}
              gl={{
                preserveDrawingBuffer: !isSidebarPreview,
                antialias: !isSidebarPreview,
                toneMapping: THREE.ACESFilmicToneMapping,
                toneMappingExposure: 1.08 * lightingIntensityScale,
              }}
              camera={{
                position: isSidebarPreview ? [13, 18, 15] : [8.5, 13.5, 11.5],
                fov: isSidebarPreview ? 38 : 40
              }}
            >
              <color attach="background" args={[isCapturing ? '#ffffff' : (isLightMode ? '#f1f5f9' : '#060811')]} />

              {/* Architectural Studio Global Illumination (Crisp White Plaster & Warm Oak Realism) */}
              <ambientLight
                intensity={(isCapturing ? 1.85 : 0.72) * lightingIntensityScale}
                color={lightingMode === 'warm' ? '#fef3c7' : '#f8fafc'}
              />

              {/* Key Sun Directional Light from Upper-Left with Soft Penumbra Corner Shadows */}
              <directionalLight
                castShadow={!isCapturing && !isSidebarPreview && cameraViewMode !== 'top2d'}
                position={[-18, 28, 16]}
                intensity={(isCapturing ? 0.85 : 1.75) * lightingIntensityScale}
                shadow-mapSize={isWidget ? [512, 512] : [2048, 2048]}
                shadow-camera-left={-38}
                shadow-camera-right={38}
                shadow-camera-top={38}
                shadow-camera-bottom={-38}
                shadow-radius={3.5}
                shadow-bias={-0.00015}
                color={lightingMode === 'warm' ? '#fde68a' : '#fffdf8'}
              />

              {/* Cool Sky & Warm Bounce Fill Lights for Perpendicular Wall Contrast */}
              <directionalLight
                position={[16, 20, -14]}
                intensity={0.52 * lightingIntensityScale}
                color="#dbeafe"
              />
              <directionalLight
                position={[12, 12, 18]}
                intensity={0.38 * lightingIntensityScale}
                color="#fffbeb"
              />
              <hemisphereLight
                skyColor="#ffffff"
                groundColor="#d6c5ae"
                intensity={0.65}
              />

              {/* Offline Virtual Studio Environment (Softboxes for Glass, Satin Oak & Plaster IBL) */}
              {!isCapturing && !isSidebarPreview && (
                <Environment resolution={256} frames={1} environmentIntensity={isLightMode ? 0.85 : 0.72}>
                  <Lightformer form="rect" intensity={1.9} color="#ffffff" position={[0, 14, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[24, 24, 1]} />
                  <Lightformer form="rect" intensity={2.4} color="#fff7ed" position={[-12, 8, 8]} rotation={[0, Math.PI / 3, 0]} scale={[14, 10, 1]} />
                  <Lightformer form="rect" intensity={1.35} color="#e0f2fe" position={[14, 7, -6]} rotation={[0, -Math.PI / 2.2, 0]} scale={[14, 8, 1]} />
                  <Lightformer form="rect" intensity={0.95} color="#f8fafc" position={[0, 5, -14]} rotation={[0, 0, 0]} scale={[16, 6, 1]} />
                </Environment>
              )}

              <Suspense fallback={null}>
                <RoomLayout
                  devices={currentRoomDevices}
                  editMode={effectiveEditMode}
                  activeTab={activeTab === 'devices' ? 'devices' : 'walls'}
                  walls={walls} setWalls={setWallsWithHistory}
                  selectedObj={selectedObj} setSelectedObj={setSelectedObj}
                  selectedForGroup={selectedForGroup}
                  transformMode={transformMode}
                  onPlaceDevice={handlePlaceDevice}
                  orbitRef={orbitRef}
                  hiddenDevices={hiddenDevices}
                  roomName={roomName}
                  isExploreMode={isExploreMode}
                  showAvatar={showAvatar}
                  floorPreset={floorPreset}
                  drawWallMode={drawWallMode}
                  onDrawWallSegment={handleDrawWallSegment}
                  isCapturing={isCapturing}
                  isSidebarPreview={isSidebarPreview}
                  showRuler={showRuler}
                  snapEnabled={snapEnabled}
                  cameraViewMode={cameraViewMode}
                  deviceHudConfigs={deviceHudConfigs}
                  onUpdateDeviceHudConfig={handleUpdateDeviceHudConfig}
                  activeDeviceWidgetId={activeDeviceWidgetId}
                  onSelectDeviceWidget={setActiveDeviceWidgetId}
                  onRefreshDevices={fetchDevicesLive}
                />
                {!isCapturing && !isSidebarPreview && (
                  <ContactShadows position={[0, -0.96, 0]} opacity={isLightMode ? 0.38 : 0.62} scale={55} blur={2.4} far={8} color={isLightMode ? '#334155' : '#020617'} />
                )}
              </Suspense>
            </Canvas>
          </div>
        </div>

        {/* ── 4. FLOATING CATALOG DRAWER (Native Surface Tokens: Auto Dark & Light) ── */}
        {effectiveEditMode && !isSidebarPreview && activeDrawer && activeDrawer !== 'edit' && (
          <div
            onWheel={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            className="absolute left-[3.25rem] sm:left-[4.5rem] top-[3.5rem] sm:top-[4.25rem] bottom-14 sm:bottom-4 max-h-[calc(100%-7.25rem)] sm:max-h-[calc(100%-5.25rem)] z-30 w-[min(300px,calc(100%-4rem))] sm:w-80 bg-slate-900/95 backdrop-blur-xl border border-slate-700/80 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-slate-100 transition-colors"
          >
            {/* Drawer Header + Close Button */}
            <div className="shrink-0 px-4 py-3 flex items-center justify-between border-b border-slate-700/70">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-7 h-7 rounded-lg bg-primary-500/15 border border-primary-500/30 text-primary-400 flex items-center justify-center shrink-0">
                  {activeTab === 'walls' ? (
                    <LayoutGrid size={14} />
                  ) : activeTab === 'devices' ? (
                    <Cpu size={14} />
                  ) : (
                    <Palette size={14} />
                  )}
                </span>
                <div className="min-w-0">
                  <div className="font-extrabold text-[13px] text-slate-100 leading-tight truncate">
                    {activeTab === 'walls'
                      ? 'Bangunan & Struktur'
                      : activeTab === 'devices'
                        ? 'Perangkat IoT'
                        : 'Studio Material'}
                  </div>
                  <div className="text-[10px] text-slate-400 leading-tight mt-0.5 truncate">
                    {activeTab === 'walls'
                      ? 'Dinding, pintu, jendela & denah'
                      : activeTab === 'devices'
                        ? `${currentRoomDevices.length} tertaut di ruangan`
                        : `${Object.keys(FLOOR_MATERIALS).length} lantai · ${Object.keys(WALL_MATERIALS).length} dinding`}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveDrawer(null)}
                className="w-7 h-7 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-100 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                title="Tutup Katalog"
              >
                <X size={14} />
              </button>
            </div>

            {/* Segmented Pill Tabs: Struktur | Perangkat IoT | Material */}
            <div className="shrink-0 px-3 pt-2.5 pb-2 border-b border-slate-700/70 space-y-2">
              <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-950/75 border border-slate-700/60">
                {[
                  { id: 'walls', label: 'Struktur' },
                  { id: 'devices', label: 'Perangkat' },
                  { id: 'material', label: 'Material' },
                ].map((tab) => {
                  const isAct = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`py-1.5 px-2 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${isAct
                        ? 'bg-primary-500 text-white shadow-sm'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
                        }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Search Input */}
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700/70 focus-within:border-primary-500 transition-colors">
                <Search size={13} className="text-slate-400 shrink-0" />
                <input
                  type="text"
                  value={catalogSearch}
                  onChange={(e) => setCatalogSearch(e.target.value)}
                  placeholder={
                    activeTab === 'walls'
                      ? 'Cari pintu, jendela, template...'
                      : activeTab === 'devices'
                        ? 'Cari nama sensor atau perangkat...'
                        : 'Cari kayu, marmer, beton, warna...'
                  }
                  className="w-full bg-transparent text-xs text-slate-100 placeholder-slate-400 outline-none"
                />
                {catalogSearch && (
                  <button
                    type="button"
                    onClick={() => setCatalogSearch('')}
                    className="text-slate-400 hover:text-slate-200 cursor-pointer"
                    title="Hapus pencarian"
                  >
                    <X size={12} />
                  </button>
                )}
              </div>
            </div>

            {/* TAB 1: BANGUNAN & STRUKTUR (Architectural 2D Symbol Grid) */}
            {activeTab === 'walls' && (
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain custom-scrollbar p-3.5 pb-6 space-y-5 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-600/60 hover:[&::-webkit-scrollbar-thumb]:bg-slate-500 [&::-webkit-scrollbar-track]:bg-transparent">
                {/* 1. Gambar Dinding & Ruangan */}
                <div>
                  <h4 className="font-bold text-[12px] text-slate-100 mb-2.5">Gambar Dinding</h4>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setDrawWallMode(!drawWallMode)}
                      className={`group flex flex-col items-center justify-start gap-1.5 p-2 rounded-xl border transition-all cursor-pointer ${drawWallMode
                        ? 'bg-blue-500/15 border-blue-500/50 text-blue-500 shadow-sm'
                        : 'bg-slate-800/75 hover:bg-slate-800 border-slate-700/70 hover:border-blue-500/40 text-slate-200 hover:text-slate-100'
                        }`}
                      title="Gambar Dinding Manual di Lantai (Titik A → B)"
                    >
                      <ArchSymbol type="draw_wall" active={drawWallMode} dark={!isLightMode} />
                      <span className="text-[11px] font-medium leading-tight text-center">
                        {drawWallMode ? 'Aktif' : 'Gambar'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleAddTemplate('blank_room', 'Ruang 4 Sisi')}
                      className="group flex flex-col items-center justify-start gap-1.5 p-2 rounded-xl border bg-slate-800/75 hover:bg-slate-800 border-slate-700/70 hover:border-blue-500/40 text-slate-200 hover:text-slate-100 transition-all cursor-pointer"
                      title="Tambah Ruangan Polosan (4 Sisi)"
                    >
                      <ArchSymbol type="draw_room" dark={!isLightMode} />
                      <span className="text-[11px] font-medium leading-tight text-center">Ruang 4 Sisi</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setDrawWallMode(false);
                        setWallsWithHistory([]);
                        setSelectedObj(null);
                      }}
                      className="group flex flex-col items-center justify-start gap-1.5 p-2 rounded-xl border bg-slate-800/75 hover:bg-rose-500/15 border-slate-700/70 hover:border-rose-500/40 text-slate-200 hover:text-rose-500 transition-all cursor-pointer"
                      title="Kosongkan Kanvas (0 Sisi)"
                    >
                      <ArchSymbol type="empty_canvas" dark={!isLightMode} />
                      <span className="text-[11px] font-medium leading-tight text-center">Kosongkan</span>
                    </button>
                  </div>
                </div>

                {/* 1B. Template Denah Ruangan (Siap Pakai & Bisa Digabung) */}
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <h4 className="font-bold text-[12px] text-slate-100">Template Denah</h4>
                    <span className="text-[10px] font-medium text-slate-400">Klik untuk tambah</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'tpl_studio', label: 'Ruang Kotak', title: 'Tambah Template Ruang Kotak 10×8m' },
                      { id: 'tpl_l_room', label: 'Bentuk L', title: 'Tambah Template Ruangan Bentuk L' },
                      { id: 'tpl_two_zone', label: '2 Zona', title: 'Tambah Template 2 Ruang dengan Sekat & Pintu' },
                      { id: 'tpl_office_4', label: 'Kantor 4R', title: 'Tambah Template Kantor 4 Ruang & Partisi Kaca' },
                      { id: 'tpl_house_3br', label: 'Rumah 3K', title: 'Tambah Template Rumah 3 Kamar & Ruang Tengah' },
                      { id: 'tpl_iot_lab', label: 'Lab / Server', title: 'Tambah Template Lab IoT / Ruang Server' },
                      { id: 'tpl_warehouse', label: 'Gudang IoT', title: 'Tambah Template Gudang Industri & Ruang Kontrol' },
                      { id: 'tpl_greenhouse', label: 'Greenhouse', title: 'Tambah Template Smart Greenhouse / Hidroponik' },
                      { id: 'tpl_cafe_shop', label: 'Kafe / Toko', title: 'Tambah Template Kafe / Toko Retail' },
                      { id: 'tpl_apartment', label: 'Apartemen', title: 'Tambah Template Apartemen Studio' },
                    ]
                      .filter((tpl) => matchesSearch(tpl.label) || matchesSearch(tpl.title))
                      .map((tpl) => (
                        <button
                          key={tpl.id}
                          type="button"
                          onClick={() => handleAddTemplate(tpl.id, tpl.label)}
                          className="group flex flex-col items-center justify-start gap-1.5 p-2 rounded-xl border bg-slate-800/75 hover:bg-slate-800 border-slate-700/70 hover:border-blue-500/40 text-slate-200 hover:text-blue-500 transition-all cursor-pointer"
                          title={tpl.title}
                        >
                          <ArchSymbol type={tpl.id} dark={!isLightMode} />
                          <span className="text-[11px] font-medium leading-tight text-center">{tpl.label}</span>
                        </button>
                      ))}
                  </div>
                </div>

                {/* 2. Pintu & Jendela */}
                <div>
                  <h4 className="font-bold text-[12px] text-slate-100 mb-2.5">Pintu &amp; Jendela</h4>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { key: 'door_wood', type: 'door_wall', doorStyle: 'wood', symbol: 'door_wall', label: 'Pintu Kayu', title: 'Dinding + Pintu Kayu Solid', scale: [8, 4, 0.35] },
                      { key: 'door_wood_glass', type: 'door_wall', doorStyle: 'wood_glass', symbol: 'door_wood_glass', label: 'Kayu + Kaca', title: 'Pintu Kayu dengan Kaca Tengah Tembus Pandang', scale: [8, 4, 0.35] },
                      { key: 'door_wood_grid', type: 'door_wall', doorStyle: 'wood_grid', symbol: 'door_wood_grid', label: 'Kayu + Grid', title: 'Pintu Kayu dengan Kaca Sekat Kotak', scale: [8, 4, 0.35] },
                      { key: 'door_glass', type: 'door_wall', doorStyle: 'glass', symbol: 'door_glass', label: 'Pintu Kaca', title: 'Pintu Kaca Penuh Transparan', scale: [8, 4, 0.35] },
                      { key: 'door_white', type: 'door_wall', doorStyle: 'white', symbol: 'door_white', label: 'Pintu Putih', title: 'Pintu Interior Putih Minimalis', scale: [8, 4, 0.35] },
                      { key: 'door_double_wood', type: 'door_wall_double', doorStyle: 'wood', symbol: 'door_wall_double', label: 'Pintu Ganda', title: 'Pintu Ganda Kayu Solid', scale: [10, 4, 0.35] },
                      { key: 'door_double_glass', type: 'door_wall_double', doorStyle: 'wood_glass', symbol: 'door_double_glass', label: 'Ganda + Kaca', title: 'Pintu Ganda Kayu + Kaca Tengah', scale: [10, 4, 0.35] },
                      { key: 'sliding_door', type: 'sliding_door', symbol: 'sliding_door', label: 'Pintu Geser', title: 'Pintu Geser Kaca', scale: [7, 4, 0.35] },
                      { key: 'door_left', type: 'door_wall_left', doorStyle: 'wood', symbol: 'door_wall_left', label: 'Pintu Kiri', title: 'Dinding + Pintu Kiri', scale: [8, 4, 0.35] },
                      { key: 'door_right', type: 'door_wall_right', doorStyle: 'wood', symbol: 'door_wall_right', label: 'Pintu Kanan', title: 'Dinding + Pintu Kanan', scale: [8, 4, 0.35] },
                      { key: 'door_window', type: 'door_wall_left', doorStyle: 'wood', hasWindow: true, doorWindowCount: 1, symbol: 'door_window_wall', label: 'Pintu + Jendela', title: 'Dinding dengan Pintu dan Jendela Sekaligus', scale: [10, 4, 0.35] },
                      { key: 'window_wall', type: 'window_wall', symbol: 'window_wall', label: 'Jendela', title: 'Jendela Panorama', scale: [6, 4, 0.35] },
                      { key: 'french_window', type: 'french_window', symbol: 'french_window', label: 'Jendela Penuh', title: 'Jendela Kaca Penuh (French Window)', scale: [6.5, 4, 0.35] },
                      { key: 'bay_window', type: 'bay_window', symbol: 'bay_window', label: 'Jendela Teluk', title: 'Jendela Teluk (Bay Window)', scale: [6, 4, 0.35] },
                      { key: 'corner_window', type: 'corner_window', symbol: 'corner_window', label: 'Jendela Sudut', title: 'Jendela Sudut 90°', scale: [4.2, 4, 4.2] },
                      { key: 'glass_wall', type: 'glass_wall', symbol: 'glass_wall', label: 'Partisi Kaca', title: 'Partisi Kaca', scale: [4.5, 4, 0.22], materialPreset: 'glass_frosted' },
                    ]
                      .filter((item) => matchesSearch(item.label) || matchesSearch(item.title))
                      .map((item) => (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() =>
                            handleAddWall({
                              type: item.type,
                              scale: item.scale,
                              name: item.title,
                              ...(item.doorStyle ? { doorStyle: item.doorStyle } : {}),
                              ...(item.hasWindow ? { hasWindow: true, doorWindowCount: item.doorWindowCount || 1 } : {}),
                              ...(item.materialPreset ? { materialPreset: item.materialPreset } : {}),
                            })
                          }
                          className="group flex flex-col items-center justify-start gap-1.5 p-2 rounded-xl border bg-slate-800/75 hover:bg-slate-800 border-slate-700/70 hover:border-blue-500/40 text-slate-200 hover:text-blue-500 transition-all cursor-pointer"
                          title={item.title}
                        >
                          <ArchSymbol type={item.symbol} dark={!isLightMode} />
                          <span className="text-[11px] font-medium leading-tight text-center">{item.label}</span>
                        </button>
                      ))}
                  </div>
                </div>

                {/* 3. Struktur & Dinding */}
                <div>
                  <h4 className="font-bold text-[12px] text-slate-100 mb-2.5">Struktur &amp; Dinding</h4>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { key: 'wall_white', symbol: 'wall_white', label: 'Dinding Putih', props: { scale: [4, 4, 0.35], materialPreset: 'matte_slate', name: 'Dinding Putih' } },
                      { key: 'wall_espresso', symbol: 'wall_espresso', label: 'Dinding Gelap', props: { scale: [4, 4, 0.35], materialPreset: 'accent_espresso', name: 'Dinding Aksen Espresso' } },
                      { key: 'wall_wood', symbol: 'wall_wood', label: 'Panel Kayu', props: { scale: [4, 4, 0.35], materialPreset: 'warm_wood', name: 'Dinding Panel Kayu' } },
                      { key: 'wall_half', symbol: 'wall_half', label: 'Sekat Rendah', props: { scale: [4, 1.5, 0.28], materialPreset: 'matte_slate', name: 'Dinding Sekat Rendah' } },
                      { key: 'wall_l_shape', symbol: 'wall_l_shape', label: 'Sudut L', props: { type: 'wall_l_shape', scale: [4.2, 4, 4.2], materialPreset: 'matte_slate', name: 'Dinding Sudut L' } },
                      { key: 'wall_u_shape', symbol: 'wall_u_shape', label: 'Bentuk U', props: { type: 'wall_u_shape', scale: [4.5, 4, 3.2], materialPreset: 'matte_slate', name: 'Dinding Bentuk U' } },
                      { key: 'square_opening', symbol: 'square_opening', label: 'Bukaan Kotak', props: { type: 'square_opening', scale: [6, 4, 0.35], materialPreset: 'matte_slate', name: 'Bukaan Dinding Kotak' } },
                      { key: 'arch_opening', symbol: 'arch_opening', label: 'Bukaan Lengkung', props: { type: 'arch_opening', scale: [6, 4, 0.35], materialPreset: 'matte_slate', name: 'Bukaan Lengkung (Arch)' } },
                      { key: 'stair_block', symbol: 'stair_block', label: 'Tangga', props: { type: 'stair_block', scale: [2.4, 2.6, 3.8], materialPreset: 'warm_wood', name: 'Tangga 3D' } },
                    ]
                      .filter((item) => matchesSearch(item.label) || matchesSearch(item.props.name))
                      .map((item) => (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() => handleAddWall(item.props)}
                          className="group flex flex-col items-center justify-start gap-1.5 p-2 rounded-xl border bg-slate-800/75 hover:bg-slate-800 border-slate-700/70 hover:border-blue-500/40 text-slate-200 hover:text-blue-500 transition-all cursor-pointer"
                          title={item.props.name}
                        >
                          <ArchSymbol type={item.symbol} dark={!isLightMode} />
                          <span className="text-[11px] font-medium leading-tight text-center">{item.label}</span>
                        </button>
                      ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: PERANGKAT IOT */}
            {activeTab === 'devices' && (() => {
              const unassignedDevices = roomId !== 'default'
                ? devices.filter((d) => !d.room_id && matchesSearch(d.name))
                : [];
              const filteredRoomDevices = currentRoomDevices.filter((dev) => matchesSearch(dev.name));

              return (
                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain custom-scrollbar p-3.5 pb-6 space-y-4 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-600/60 hover:[&::-webkit-scrollbar-thumb]:bg-slate-500 [&::-webkit-scrollbar-track]:bg-transparent">
                  {/* Perangkat Smart IoT di Ruangan Ini */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-[11px] uppercase tracking-wider text-slate-400">
                        Di Ruangan Ini
                      </h4>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300 tabular-nums">
                        {filteredRoomDevices.length}
                      </span>
                    </div>

                    {filteredRoomDevices.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-slate-700/80 bg-slate-950/40 p-4 text-center">
                        <Cpu size={18} className="mx-auto text-slate-500 mb-1.5" />
                        <p className="text-[11px] text-slate-400">
                          {catalogSearch
                            ? 'Tidak ada perangkat yang cocok.'
                            : 'Belum ada sensor IoT yang ditautkan ke ruangan ini.'}
                        </p>
                      </div>
                    ) : (
                      filteredRoomDevices.map((dev) => {
                        const isPlaced = !!dev.broker_config?.position;
                        const isSelected = selectedObj?.id === dev.id;
                        const isOnline = dev.status === 'online';
                        return (
                          <div
                            key={dev.id}
                            onClick={() => setSelectedObj({ type: isPlaced ? 'device' : 'device_spawn', id: dev.id })}
                            className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2 ${isSelected
                              ? 'bg-primary-500/15 border-primary-500/50 shadow-sm'
                              : 'bg-slate-800/75 border-slate-700/70 hover:border-slate-600 hover:bg-slate-800'
                              }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className={`relative w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${isPlaced ? 'bg-primary-500/20 text-primary-400' : 'bg-slate-700/70 text-slate-400'
                                }`}>
                                <Cpu size={15} />
                                <span
                                  className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-slate-900 ${isOnline ? 'bg-emerald-400' : 'bg-slate-500'
                                    }`}
                                />
                              </div>
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-slate-100 truncate">{dev.name}</div>
                                <div className="flex items-center gap-1.5 mt-0.5">
                                  <span
                                    className={`text-[10px] font-semibold ${isPlaced ? 'text-primary-400' : 'text-slate-400'
                                      }`}
                                  >
                                    {isPlaced ? 'Terpasang di 3D' : 'Klik untuk pasang'}
                                  </span>
                                  {dev.protocol && (
                                    <span className="text-[9px] font-mono uppercase px-1.5 py-0.2 rounded bg-slate-900/80 text-slate-400 border border-slate-700/60">
                                      {dev.protocol}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                            {isPlaced && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleRemoveDevicePosition(dev.id);
                                }}
                                className="w-7 h-7 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/15 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                                title="Lepas dari posisi 3D"
                              >
                                <X size={13} />
                              </button>
                            )}
                          </div>
                        );
                      })
                    )}

                    {roomId !== 'default' && unassignedDevices.length > 0 && (
                      <div className="pt-3 border-t border-slate-700/70 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                            Tersedia Ditambahkan
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300 tabular-nums">
                            {unassignedDevices.length}
                          </span>
                        </div>
                        {unassignedDevices.map((dev) => (
                          <button
                            key={dev.id}
                            type="button"
                            onClick={() => handlePlaceDevice(dev.id, getSpawnPosition())}
                            className="w-full flex items-center justify-between gap-2.5 p-2.5 rounded-xl border bg-slate-800/60 hover:bg-slate-800 border-slate-700/70 hover:border-primary-500/40 text-slate-100 text-left transition-all cursor-pointer group"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="w-7 h-7 rounded-lg bg-slate-900/80 border border-slate-700/70 flex items-center justify-center text-slate-400 group-hover:text-primary-400 shrink-0 transition-colors">
                                <Cpu size={13} />
                              </div>
                              <div className="min-w-0">
                                <span className="block text-xs font-bold text-slate-100 truncate">{dev.name}</span>
                                <span className="block text-[10px] text-slate-400 truncate">
                                  {dev.type || 'Perangkat IoT'}
                                </span>
                              </div>
                            </div>
                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-primary-500/15 text-primary-400 text-[10px] font-bold shrink-0 group-hover:bg-primary-500 group-hover:text-white transition-colors">
                              <PlusSquare size={12} />
                              Pasang
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}

            {/* TAB 3: STUDIO MATERIAL DINDING & LANTAI (Lengkap & Terkategorisasi) */}
            {activeTab === 'material' && (() => {
              const filteredFloors = Object.values(FLOOR_MATERIALS).filter(
                (fl) => matchesSearch(fl.label) || matchesSearch(fl.category || '')
              );
              const filteredWalls = Object.values(WALL_MATERIALS).filter(
                (mat) => matchesSearch(mat.label) || matchesSearch(mat.category || '')
              );
              const floorCategories = [...new Set(filteredFloors.map((f) => f.category || 'Lainnya'))];
              const wallCategories = [...new Set(filteredWalls.map((w) => w.category || 'Lainnya'))];
              const activeWallPreset = inspectedTarget?.obj?.materialPreset || activeMaterialPreset;

              return (
                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain custom-scrollbar p-3.5 pb-6 space-y-5 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-600/60 hover:[&::-webkit-scrollbar-thumb]:bg-slate-500 [&::-webkit-scrollbar-track]:bg-transparent">
                  {/* Section 1: Material Lantai Ruangan (atau Khusus Grup Terpilih) */}
                  <div className="space-y-3">
                    <div>
                      <div className="flex items-center justify-between">
                        <h4 className="font-extrabold text-[12px] text-slate-100">Material Lantai</h4>
                        <span className="text-[10px] font-semibold text-slate-400 tabular-nums">
                          {filteredFloors.length} pilihan
                        </span>
                      </div>
                      {inspectedTarget?.obj?.type === 'custom_group' && (
                        <div className="mt-1 flex items-center justify-between gap-2 text-[10.5px] text-primary-400 font-semibold">
                          <span className="truncate">
                            Target grup: {inspectedTarget.obj.name || 'Grup terpilih'}
                          </span>
                          {inspectedTarget.obj.floorPreset && (
                            <button
                              type="button"
                              onClick={() => {
                                setWallsWithHistory((prev) =>
                                  prev.map((w) =>
                                    w.id === inspectedTarget.obj.id
                                      ? { ...w, floorPreset: null, floorColor: null }
                                      : w
                                  )
                                );
                              }}
                              className="text-[10px] text-slate-400 hover:text-slate-100 underline shrink-0 cursor-pointer"
                            >
                              Reset
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    {floorCategories.map((cat) => (
                      <div key={cat} className="space-y-1.5">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          {cat}
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                          {filteredFloors
                            .filter((fl) => (fl.category || 'Lainnya') === cat)
                            .map((fl) => {
                              const isGroupTarget = inspectedTarget?.obj?.type === 'custom_group';
                              const activeFloorId = isGroupTarget
                                ? (inspectedTarget.obj.floorPreset || floorPreset)
                                : floorPreset;
                              const isSel = activeFloorId === fl.id;
                              return (
                                <button
                                  key={fl.id}
                                  type="button"
                                  onClick={() => {
                                    if (isGroupTarget) {
                                      setWallsWithHistory((prev) =>
                                        prev.map((w) =>
                                          w.id === inspectedTarget.obj.id
                                            ? { ...w, floorPreset: fl.id, floorColor: null }
                                            : w
                                        )
                                      );
                                    } else {
                                      setFloorPreset(fl.id);
                                    }
                                  }}
                                  className={`group relative flex items-center gap-2 p-2 rounded-xl border transition-all cursor-pointer text-left ${isSel
                                    ? 'bg-primary-500/15 border-primary-500/50 text-primary-400 shadow-sm'
                                    : 'bg-slate-800/70 border-slate-700/70 hover:border-slate-600 hover:bg-slate-800 text-slate-200'
                                    }`}
                                >
                                  <span
                                    className="w-7 h-7 rounded-lg border border-black/15 shrink-0 relative overflow-hidden shadow-inner"
                                    style={{
                                      backgroundColor: fl.color,
                                      backgroundImage:
                                        fl.kind === 'wood'
                                          ? `repeating-linear-gradient(90deg, transparent, transparent 5px, ${fl.lineColor}44 5px, ${fl.lineColor}44 6px)`
                                          : `linear-gradient(to right, ${fl.lineColor}55 1px, transparent 1px), linear-gradient(to bottom, ${fl.lineColor}55 1px, transparent 1px)`,
                                      backgroundSize: fl.kind === 'wood' ? '12px 100%' : '10px 10px',
                                    }}
                                  />
                                  <span className="text-[11px] font-bold leading-tight min-w-0 flex-1 line-clamp-2">
                                    {fl.label}
                                  </span>
                                  {isSel && <Check size={12} className="text-primary-400 shrink-0" />}
                                </button>
                              );
                            })}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Section 2: Cat & Material Dinding */}
                  <div className="pt-3 border-t border-slate-700/70 space-y-3">
                    <div>
                      <div className="flex items-center justify-between">
                        <h4 className="font-extrabold text-[12px] text-slate-100">Cat &amp; Material Dinding</h4>
                        <span className="text-[10px] font-semibold text-slate-400 tabular-nums">
                          {filteredWalls.length} pilihan
                        </span>
                      </div>
                      <p className="text-[10.5px] text-slate-400 mt-1">
                        {inspectedTarget?.obj && inspectedTarget.kind !== 'device'
                          ? `Menerapkan ke: ${inspectedTarget.obj.name || 'Dinding terpilih'}`
                          : 'Klik material untuk menerapkan ke semua dinding (atau pilih 1 dinding dulu).'}
                      </p>
                    </div>

                    {wallCategories.map((cat) => (
                      <div key={cat} className="space-y-1.5">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          {cat}
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                          {filteredWalls
                            .filter((mat) => (mat.category || 'Lainnya') === cat)
                            .map((mat) => {
                              const isSelectedMat = activeWallPreset === mat.id;
                              return (
                                <button
                                  key={mat.id}
                                  type="button"
                                  onClick={() => applyMaterialToSelectionOrAll(mat.id)}
                                  className={`group flex items-center gap-2 p-2 rounded-xl border transition-all cursor-pointer text-left ${isSelectedMat
                                    ? 'bg-primary-500/15 border-primary-500/50 text-primary-400 shadow-sm'
                                    : 'bg-slate-800/70 border-slate-700/70 hover:border-slate-600 hover:bg-slate-800 text-slate-200'
                                    }`}
                                >
                                  <span
                                    className="w-7 h-7 rounded-lg border border-black/15 shrink-0 shadow-inner"
                                    style={{
                                      backgroundColor: mat.swatch,
                                      opacity: mat.opacity < 1 ? 0.55 : 1,
                                      backgroundImage:
                                        mat.texKind === 'wood'
                                          ? 'repeating-linear-gradient(90deg, transparent, transparent 4px, rgba(0,0,0,0.16) 4px, rgba(0,0,0,0.16) 5px)'
                                          : mat.opacity < 1
                                            ? 'linear-gradient(135deg, rgba(255,255,255,0.45) 0%, transparent 55%, rgba(255,255,255,0.2) 100%)'
                                            : undefined,
                                    }}
                                  />
                                  <span className="text-[11px] font-bold leading-tight min-w-0 flex-1 line-clamp-2">
                                    {mat.label}
                                  </span>
                                  {isSelectedMat && <Check size={12} className="text-primary-400 shrink-0" />}
                                </button>
                              );
                            })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>
        )}
      </div>
    </div>
  );
}
