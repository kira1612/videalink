import React, { useMemo, useState, useRef, useEffect, useCallback, forwardRef, useImperativeHandle } from 'react';
import { FLOOR_MATERIALS, WALL_MATERIALS } from '../pages/FloorPlan';

/* ─────────────────────────────────────────────────────────────────────────
   Flatten walls + custom_groups into world-space 2D architectural segments
   (Zero Z-fighting: pure 2D orthographic SVG with layered cut passes)
───────────────────────────────────────────────────────────────────────── */
function flattenWallsTo2D(walls = []) {
  const flat = [];

  const pushItem = (w, parentId = null, ox = 0, oz = 0, gRot = 0, gsx = 1, gsz = 1) => {
    if (!w || w.hidden || w.type === 'furniture') return;
    const cosG = Math.cos(gRot);
    const sinG = Math.sin(gRot);
    const lx = (w.position?.[0] || 0) * gsx;
    const lz = (w.position?.[2] || 0) * gsz;
    const cx = ox + lx * cosG + lz * sinG;
    const cz = oz - lx * sinG + lz * cosG;
    const rotRad = gRot + (w.rotation?.[1] || 0);
    const rotDeg = (-rotRad * 180) / Math.PI;
    const sx = (w.scale?.[0] || 1) * gsx;
    const sz = (w.scale?.[2] || 0.35) * gsz;

    const base = {
      id: w.id,
      selectId: parentId || w.id,
      type: w.type || 'wall',
      name: w.name || '',
      text: w.text || w.name || '',
      cx,
      cz,
      sx,
      sz,
      rotDeg,
      rotRad,
      materialPreset: w.materialPreset,
      doorStyle: w.doorStyle,
      raw: w,
    };

    // Expand L-shape & U-shape & corner window into crisp component arms
    if (w.type === 'wall_l_shape' || w.type === 'corner_window') {
      const armT = 0.35;
      const isWin = w.type === 'corner_window';
      const cosR = Math.cos(rotRad);
      const sinR = Math.sin(rotRad);
      const toWorld = (ax, az) => ({
        x: cx + ax * cosR + az * sinR,
        z: cz - ax * sinR + az * cosR,
      });
      const arm1 = toWorld(0, -sz / 2 + armT / 2);
      const arm2 = toWorld(-sx / 2 + armT / 2, 0);
      flat.push({
        ...base,
        id: `${w.id}_a`,
        type: isWin ? 'window_wall' : 'wall',
        cx: arm1.x,
        cz: arm1.z,
        sx,
        sz: armT,
      });
      flat.push({
        ...base,
        id: `${w.id}_b`,
        type: isWin ? 'window_wall' : 'wall',
        cx: arm2.x,
        cz: arm2.z,
        sx: armT,
        sz,
      });
      return;
    }

    if (w.type === 'wall_u_shape') {
      const armT = 0.35;
      const cosR = Math.cos(rotRad);
      const sinR = Math.sin(rotRad);
      const toWorld = (ax, az) => ({
        x: cx + ax * cosR + az * sinR,
        z: cz - ax * sinR + az * cosR,
      });
      const back = toWorld(0, -sz / 2 + armT / 2);
      const left = toWorld(-sx / 2 + armT / 2, 0);
      const right = toWorld(sx / 2 - armT / 2, 0);
      flat.push({ ...base, id: `${w.id}_back`, type: 'wall', cx: back.x, cz: back.z, sx, sz: armT });
      flat.push({ ...base, id: `${w.id}_left`, type: 'wall', cx: left.x, cz: left.z, sx: armT, sz });
      flat.push({ ...base, id: `${w.id}_right`, type: 'wall', cx: right.x, cz: right.z, sx: armT, sz });
      return;
    }

    flat.push(base);
  };

  walls.forEach((w) => {
    if (w.type === 'custom_group' && Array.isArray(w.children)) {
      const gx = w.position?.[0] || 0;
      const gz = w.position?.[2] || 0;
      const gRot = w.rotation?.[1] || 0;
      const gsx = w.scale?.[0] || 1;
      const gsz = w.scale?.[2] || 1;
      w.children.forEach((c) => pushItem(c, w.id, gx, gz, gRot, gsx, gsz));
    } else {
      pushItem(w);
    }
  });

  return flat;
}

const Architectural2DView = forwardRef(function Architectural2DView(
  {
    walls = [],
    devices = [],
    floorPreset = 'warm_oak',
    isLightMode = true,
    editMode = false,
    selectedObj = null,
    onSelectWall,
    onSelectDevice,
    onPreviewDevice,
    onClearSelection,
    showRuler = false,
    drawWallMode = false,
    snapEnabled = true,
    onDrawWallComplete,
    hiddenForExport = false,
  },
  ref
) {
  const svgRef = useRef(null);
  const floorMat = FLOOR_MATERIALS[floorPreset] || FLOOR_MATERIALS.warm_oak;

  const flatItems = useMemo(() => flattenWallsTo2D(walls), [walls]);

  const structuralWalls = useMemo(
    () => flatItems.filter((i) => i.type !== 'text_label' && i.type !== 'stair_block'),
    [flatItems]
  );
  const stairs = useMemo(() => flatItems.filter((i) => i.type === 'stair_block'), [flatItems]);
  const textLabels = useMemo(() => flatItems.filter((i) => i.type === 'text_label'), [flatItems]);

  // Per-group custom floor overlays (syncs 3D group floorColor / floorPreset into 2D!)
  const groupFloors2D = useMemo(() => {
    const out = [];
    walls.forEach((w) => {
      if (w?.type !== 'custom_group' || (!w.floorColor && !w.floorPreset) || !Array.isArray(w.children)) return;
      let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
      w.children.forEach((c) => {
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
      if (!Number.isFinite(minX)) return;
      const gsx = w.scale?.[0] || 1;
      const gsz = w.scale?.[2] || 1;
      const gRot = w.rotation?.[1] || 0;
      const mat = w.floorPreset ? FLOOR_MATERIALS[w.floorPreset] : null;
      const fill = w.floorColor || mat?.color || '#cea87b';
      out.push({
        id: w.id,
        gx: w.position?.[0] || 0,
        gz: w.position?.[2] || 0,
        rotDeg: (-gRot * 180) / Math.PI,
        x: minX * gsx,
        z: minZ * gsz,
        w: Math.max(0.5, (maxX - minX) * gsx),
        h: Math.max(0.5, (maxZ - minZ) * gsz),
        fill,
        mat: !w.floorColor ? mat : null,
      });
    });
    return out;
  }, [walls]);

  // Compute natural bounding box of all walls
  const bounds = useMemo(() => {
    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;

    structuralWalls.forEach((s) => {
      const rad = s.rotRad || 0;
      const c = Math.abs(Math.cos(rad));
      const sn = Math.abs(Math.sin(rad));
      const hx = (s.sx * c + s.sz * sn) / 2;
      const hz = (s.sx * sn + s.sz * c) / 2;
      minX = Math.min(minX, s.cx - hx);
      maxX = Math.max(maxX, s.cx + hx);
      minZ = Math.min(minZ, s.cz - hz);
      maxZ = Math.max(maxZ, s.cz + hz);
    });

    if (!Number.isFinite(minX)) {
      minX = -6;
      maxX = 6;
      minZ = -5;
      maxZ = 5;
    }

    const spanX = Math.max(8, maxX - minX);
    const spanZ = Math.max(8, maxZ - minZ);
    const pad = Math.max(3.2, Math.max(spanX, spanZ) * 0.22);
    return {
      minX,
      maxX,
      minZ,
      maxZ,
      spanX,
      spanZ,
      cx: (minX + maxX) / 2,
      cz: (minZ + maxZ) / 2,
      baseW: spanX + pad * 2,
      baseH: spanZ + pad * 2,
    };
  }, [structuralWalls]);

  // Pan & zoom state (in world meters)
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, z: 0 });
  const isPanningRef = useRef(false);
  const panStartRef = useRef({ clientX: 0, clientY: 0, panX: 0, panZ: 0 });

  // Draw wall state in 2D
  const [drawStart, setDrawStart] = useState(null);
  const [drawCursor, setDrawCursor] = useState(null);

  // Reset draw state if drawWallMode is turned off
  useEffect(() => {
    if (!drawWallMode) {
      setDrawStart(null);
      setDrawCursor(null);
    }
  }, [drawWallMode]);

  // Listen to bottom bar zoom-in / zoom-out events
  useEffect(() => {
    const onZoomIn = () => setZoom((z) => Math.min(4.5, z * 1.22));
    const onZoomOut = () => setZoom((z) => Math.max(0.35, z / 1.22));
    window.addEventListener('zoom-in', onZoomIn);
    window.addEventListener('zoom-out', onZoomOut);
    return () => {
      window.removeEventListener('zoom-in', onZoomIn);
      window.removeEventListener('zoom-out', onZoomOut);
    };
  }, []);

  const viewW = bounds.baseW / zoom;
  const viewH = bounds.baseH / zoom;
  const vbX = bounds.cx + pan.x - viewW / 2;
  const vbY = bounds.cz + pan.z - viewH / 2;

  const clientToWorld = useCallback(
    (clientX, clientY) => {
      const svg = svgRef.current;
      if (!svg) return { x: 0, z: 0 };
      const pt = svg.createSVGPoint();
      pt.x = clientX;
      pt.y = clientY;
      const ctm = svg.getScreenCTM();
      if (!ctm) return { x: 0, z: 0 };
      const local = pt.matrixTransform(ctm.inverse());
      const snap = (v) => (snapEnabled ? Math.round(v * 4) / 4 : Math.round(v * 100) / 100);
      return { x: snap(local.x), z: snap(local.y) };
    },
    [snapEnabled]
  );

  const handleWheel = (e) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
    setZoom((z) => Math.min(4.5, Math.max(0.35, z * factor)));
  };

  const handlePointerDown = (e) => {
    if (drawWallMode && e.button === 0) {
      const wp = clientToWorld(e.clientX, e.clientY);
      if (!drawStart) {
        setDrawStart(wp);
        setDrawCursor(wp);
      } else {
        const dx = wp.x - drawStart.x;
        const dz = wp.z - drawStart.z;
        const len = Math.hypot(dx, dz);
        if (len >= 0.35 && onDrawWallComplete) {
          onDrawWallComplete(drawStart, wp);
        }
        setDrawStart(wp);
        setDrawCursor(wp);
      }
      return;
    }

    if (e.button === 2 && drawWallMode) {
      setDrawStart(null);
      setDrawCursor(null);
      return;
    }

    isPanningRef.current = true;
    panStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      panX: pan.x,
      panZ: pan.z,
      moved: false,
    };
  };

  const handlePointerMove = (e) => {
    if (drawWallMode) {
      setDrawCursor(clientToWorld(e.clientX, e.clientY));
      return;
    }
    if (!isPanningRef.current || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dxPx = e.clientX - panStartRef.current.clientX;
    const dyPx = e.clientY - panStartRef.current.clientY;
    if (Math.abs(dxPx) > 3 || Math.abs(dyPx) > 3) {
      panStartRef.current.moved = true;
    }
    const scale = Math.max(viewW / rect.width, viewH / rect.height);
    setPan({
      x: panStartRef.current.panX - dxPx * scale,
      z: panStartRef.current.panZ - dyPx * scale,
    });
  };

  const handlePointerUp = () => {
    if (isPanningRef.current && !panStartRef.current.moved && !drawWallMode) {
      onClearSelection && onClearSelection();
    }
    isPanningRef.current = false;
  };

  const placedDevices = useMemo(
    () => devices.filter((d) => Array.isArray(d?.broker_config?.position)),
    [devices]
  );

  // Architectural palette matching 3D scene colors + crisp outlines
  const canvasBg = isLightMode ? '#f1f5f9' : '#0b1120';
  const gridColor = isLightMode ? 'rgba(148, 163, 184, 0.25)' : 'rgba(148, 163, 184, 0.1)';
  const wallStroke = isLightMode ? '#1e293b' : '#475569';
  const doorLeafColor = '#8c5a32';
  const doorArcColor = isLightMode ? '#475569' : '#94a3b8';

  const get2DWallFill = (seg) => {
    if (seg.raw?.customColor) return seg.raw.customColor;
    const preset = WALL_MATERIALS[seg.materialPreset || 'matte_slate'] || WALL_MATERIALS.matte_slate;
    return preset.color || preset.swatch || '#f2f4f7';
  };

  useImperativeHandle(
    ref,
    () => ({
      exportPng: (filename = 'denah_2d.png') =>
        new Promise((resolve, reject) => {
          const svg = svgRef.current;
          if (!svg) return reject(new Error('SVG 2D belum siap'));
          try {
            const clone = svg.cloneNode(true);
            const fullVbX = bounds.cx - bounds.baseW / 2;
            const fullVbY = bounds.cz - bounds.baseH / 2;
            clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
            clone.setAttribute('viewBox', `${fullVbX} ${fullVbY} ${bounds.baseW} ${bounds.baseH}`);

            const aspect = bounds.baseW / Math.max(1, bounds.baseH);
            const outW = aspect >= 1 ? 2400 : Math.round(1800 * aspect);
            const outH = aspect >= 1 ? Math.round(2400 / aspect) : 1800;
            clone.setAttribute('width', String(outW));
            clone.setAttribute('height', String(outH));

            const serialized = new XMLSerializer().serializeToString(clone);
            const svgBlob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' });
            const svgUrl = URL.createObjectURL(svgBlob);

            const img = new Image();
            img.onload = () => {
              const canvas = document.createElement('canvas');
              canvas.width = outW;
              canvas.height = outH;
              const ctx = canvas.getContext('2d');
              if (!ctx) {
                URL.revokeObjectURL(svgUrl);
                return reject(new Error('Canvas 2D context unavailable'));
              }
              ctx.fillStyle = canvasBg;
              ctx.fillRect(0, 0, outW, outH);
              ctx.drawImage(img, 0, 0, outW, outH);
              URL.revokeObjectURL(svgUrl);

              const trigger = (href, revoke) => {
                const a = document.createElement('a');
                a.download = filename;
                a.href = href;
                a.style.display = 'none';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                if (revoke) setTimeout(() => URL.revokeObjectURL(href), 1500);
                resolve();
              };

              if (typeof canvas.toBlob === 'function') {
                canvas.toBlob((pngBlob) => {
                  if (pngBlob) trigger(URL.createObjectURL(pngBlob), true);
                  else trigger(canvas.toDataURL('image/png'), false);
                }, 'image/png');
              } else {
                trigger(canvas.toDataURL('image/png'), false);
              }
            };
            img.onerror = (err) => {
              URL.revokeObjectURL(svgUrl);
              reject(err);
            };
            img.src = svgUrl;
          } catch (err) {
            reject(err);
          }
        }),
    }),
    [bounds.cx, bounds.cz, bounds.baseW, bounds.baseH, canvasBg]
  );

  return (
    <div
      className={
        hiddenForExport
          ? 'fixed -left-[9999px] -top-[9999px] w-[1200px] h-[900px] pointer-events-none opacity-0'
          : 'absolute inset-0 z-10 w-full h-full select-none overflow-hidden'
      }
      style={{
        backgroundColor: canvasBg,
        cursor: drawWallMode ? 'crosshair' : 'grab',
      }}
      onWheel={handleWheel}
      onContextMenu={(e) => {
        if (drawWallMode) {
          e.preventDefault();
          setDrawStart(null);
          setDrawCursor(null);
        }
      }}
    >
      <svg
        ref={svgRef}
        viewBox={`${vbX} ${vbY} ${viewW} ${viewH}`}
        className="w-full h-full block"
        preserveAspectRatio="xMidYMid meet"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={() => {
          isPanningRef.current = false;
        }}
      >
        <defs>
          {/* 1m Architectural Drafting Grid */}
          <pattern id="arch2d-grid" width="1" height="1" patternUnits="userSpaceOnUse">
            <path d="M 1 0 L 0 0 0 1" fill="none" stroke={gridColor} strokeWidth="0.03" />
          </pattern>

          {/* Textured Architectural Floor Pattern (Matches Active Floor Material!) */}
          {floorMat.kind === 'wood' ? (
            <pattern id="arch2d-floor-tex" width="1.6" height="0.48" patternUnits="userSpaceOnUse">
              <rect width="1.6" height="0.48" fill={floorMat.color} />
              <line x1="0" y1="0" x2="1.6" y2="0" stroke={floorMat.lineColor} strokeOpacity="0.35" strokeWidth="0.025" />
              <line x1="0" y1="0.24" x2="1.6" y2="0.24" stroke={floorMat.lineColor} strokeOpacity="0.35" strokeWidth="0.025" />
              <line x1="0.8" y1="0" x2="0.8" y2="0.24" stroke={floorMat.lineColor} strokeOpacity="0.28" strokeWidth="0.02" />
              <line x1="0.35" y1="0.24" x2="0.35" y2="0.48" stroke={floorMat.lineColor} strokeOpacity="0.28" strokeWidth="0.02" />
              <line x1="1.25" y1="0.24" x2="1.25" y2="0.48" stroke={floorMat.lineColor} strokeOpacity="0.28" strokeWidth="0.02" />
            </pattern>
          ) : (
            <pattern id="arch2d-floor-tex" width="0.85" height="0.85" patternUnits="userSpaceOnUse">
              <rect width="0.85" height="0.85" fill={floorMat.color} />
              <path
                d="M 0.85 0 L 0 0 0 0.85"
                fill="none"
                stroke={floorMat.lineColor}
                strokeOpacity="0.45"
                strokeWidth="0.028"
              />
            </pattern>
          )}

          {/* Per-Group Textured Floor Patterns */}
          {groupFloors2D.map((gf) =>
            gf.mat ? (
              gf.mat.kind === 'wood' ? (
                <pattern key={`pat-${gf.id}`} id={`arch2d-gf-${gf.id}`} width="1.6" height="0.48" patternUnits="userSpaceOnUse">
                  <rect width="1.6" height="0.48" fill={gf.mat.color} />
                  <line x1="0" y1="0" x2="1.6" y2="0" stroke={gf.mat.lineColor} strokeOpacity="0.35" strokeWidth="0.025" />
                  <line x1="0" y1="0.24" x2="1.6" y2="0.24" stroke={gf.mat.lineColor} strokeOpacity="0.35" strokeWidth="0.025" />
                  <line x1="0.8" y1="0" x2="0.8" y2="0.24" stroke={gf.mat.lineColor} strokeOpacity="0.28" strokeWidth="0.02" />
                  <line x1="0.35" y1="0.24" x2="0.35" y2="0.48" stroke={gf.mat.lineColor} strokeOpacity="0.28" strokeWidth="0.02" />
                </pattern>
              ) : (
                <pattern key={`pat-${gf.id}`} id={`arch2d-gf-${gf.id}`} width="0.85" height="0.85" patternUnits="userSpaceOnUse">
                  <rect width="0.85" height="0.85" fill={gf.mat.color} />
                  <path
                    d="M 0.85 0 L 0 0 0 0.85"
                    fill="none"
                    stroke={gf.mat.lineColor}
                    strokeOpacity="0.45"
                    strokeWidth="0.028"
                  />
                </pattern>
              )
            ) : null
          )}

          {/* Soft Exterior Architectural Drop Shadow */}
          <filter id="arch2d-drop-shadow" x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow dx="0.18" dy="0.28" stdDeviation="0.35" floodColor="#020617" floodOpacity="0.24" />
          </filter>
        </defs>

        {/* Layer 1: Infinite Architectural Grid */}
        <rect x={vbX - 50} y={vbY - 50} width={viewW + 100} height={viewH + 100} fill="url(#arch2d-grid)" />

        {/* Layer 2: Textured Room Floor Footprint */}
        {structuralWalls.length > 0 && (
          <rect
            x={bounds.minX + 0.08}
            y={bounds.minZ + 0.08}
            width={Math.max(1, bounds.maxX - bounds.minX - 0.16)}
            height={Math.max(1, bounds.maxZ - bounds.minZ - 0.16)}
            fill="url(#arch2d-floor-tex)"
            filter="url(#arch2d-drop-shadow)"
          />
        )}

        {/* Layer 2b: Per-Group Custom Textured / Colored Floors */}
        {groupFloors2D.map((gf) => (
          <g key={`gf-${gf.id}`} transform={`translate(${gf.gx} ${gf.gz}) rotate(${gf.rotDeg})`}>
            <rect
              x={gf.x + 0.06}
              y={gf.z + 0.06}
              width={Math.max(0.4, gf.w - 0.12)}
              height={Math.max(0.4, gf.h - 0.12)}
              fill={gf.mat ? `url(#arch2d-gf-${gf.id})` : gf.fill}
            />
          </g>
        ))}

        {/* Layer 3: Architectural Stairs */}
        {stairs.map((st) => {
          const isSel = editMode && selectedObj?.id === st.selectId;
          const steps = 8;
          return (
            <g
              key={st.id}
              transform={`translate(${st.cx} ${st.cz}) rotate(${st.rotDeg})`}
              onClick={(e) => {
                if (!editMode) return;
                e.stopPropagation();
                onSelectWall && onSelectWall(st.selectId);
              }}
              style={{ cursor: editMode ? 'pointer' : 'inherit' }}
            >
              <rect
                x={-st.sx / 2}
                y={-st.sz / 2}
                width={st.sx}
                height={st.sz}
                fill="#e2d4c2"
                stroke={isSel ? '#2563eb' : '#1e293b'}
                strokeWidth={isSel ? '0.1' : '0.06'}
              />
              {Array.from({ length: steps - 1 }).map((_, idx) => {
                const y = -st.sz / 2 + ((idx + 1) * st.sz) / steps;
                return (
                  <line
                    key={idx}
                    x1={-st.sx / 2}
                    y1={y}
                    x2={st.sx / 2}
                    y2={y}
                    stroke="#64748b"
                    strokeWidth="0.04"
                  />
                );
              })}
              {/* Upward direction arrow */}
              <line x1="0" y1={st.sz * 0.35} x2="0" y2={-st.sz * 0.35} stroke="#334155" strokeWidth="0.06" />
              <polyline
                points={`-0.28,${-st.sz * 0.18} 0,${-st.sz * 0.36} 0.28,${-st.sz * 0.18}`}
                fill="none"
                stroke="#334155"
                strokeWidth="0.06"
              />
            </g>
          );
        })}

        {/* Layer 4: Unified Architectural Cut Walls (Zero Z-Fighting!) */}
        <g>
          {structuralWalls.map((seg) => {
            const isSel = editMode && selectedObj?.id === seg.selectId;
            const isGlassWall = seg.type === 'glass_wall' || seg.materialPreset === 'glass_frosted';
            const w = Math.max(seg.sx, 0.24);
            const h = Math.max(seg.sz, 0.24);

            return (
              <g
                key={seg.id}
                transform={`translate(${seg.cx} ${seg.cz}) rotate(${seg.rotDeg})`}
                onClick={(e) => {
                  if (!editMode) return;
                  e.stopPropagation();
                  if (!drawWallMode) onSelectWall && onSelectWall(seg.selectId);
                }}
                style={{ cursor: drawWallMode ? 'crosshair' : editMode ? 'pointer' : 'inherit' }}
              >
                {isGlassWall ? (
                  <>
                    <rect
                      x={-w / 2}
                      y={-h / 2}
                      width={w}
                      height={h}
                      fill="#e0f2fe"
                      stroke={isSel ? '#3b82f6' : '#0284c7'}
                      strokeWidth={isSel ? '0.09' : '0.06'}
                    />
                    <line x1={-w / 2} y1="0" x2={w / 2} y2="0" stroke="#38bdf8" strokeWidth="0.05" />
                  </>
                ) : (
                  <rect
                    x={-w / 2}
                    y={-h / 2}
                    width={w}
                    height={h}
                    fill={get2DWallFill(seg)}
                    stroke={isSel ? '#3b82f6' : wallStroke}
                    strokeWidth={isSel ? '0.095' : '0.045'}
                  />
                )}
              </g>
            );
          })}
        </g>

        {/* Layer 5: Architectural Openings (Doors with Swing Arcs, Windows, Archways) */}
        <g pointerEvents="none">
          {structuralWalls.map((seg) => {
            const isHoriz = seg.sx >= seg.sz;
            const len = Math.max(seg.sx, seg.sz);
            const thick = Math.min(seg.sx, seg.sz);
            const extraRot = isHoriz ? 0 : 90;

            // Single Doors
            if (
              seg.type === 'door_wall' ||
              seg.type === 'door_wall_left' ||
              seg.type === 'door_wall_right'
            ) {
              const doorW = Math.min(1.45, Math.max(0.95, len * 0.24));
              const offsetX =
                seg.type === 'door_wall_left'
                  ? -len * 0.24
                  : seg.type === 'door_wall_right'
                    ? len * 0.24
                    : 0;
              const hingeX = offsetX - doorW / 2;
              const hingeY = thick / 2;
              return (
                <g
                  key={`op-${seg.id}`}
                  transform={`translate(${seg.cx} ${seg.cz}) rotate(${seg.rotDeg + extraRot})`}
                >
                  {/* Clean wall cutout showing floor */}
                  <rect
                    x={offsetX - doorW / 2}
                    y={-thick / 2 - 0.04}
                    width={doorW}
                    height={thick + 0.08}
                    fill="url(#arch2d-floor-tex)"
                  />
                  {/* Jamb caps */}
                  <rect x={offsetX - doorW / 2 - 0.06} y={-thick / 2} width="0.07" height={thick} fill="#ffffff" />
                  <rect x={offsetX + doorW / 2 - 0.01} y={-thick / 2} width="0.07" height={thick} fill="#ffffff" />
                  {/* Door leaf open 90 deg */}
                  <rect
                    x={hingeX}
                    y={hingeY}
                    width="0.09"
                    height={doorW}
                    fill={doorLeafColor}
                    stroke="#3e2723"
                    strokeWidth="0.02"
                  />
                  {/* Architectural quarter-circle swing arc */}
                  <path
                    d={`M ${hingeX + doorW} ${hingeY} A ${doorW} ${doorW} 0 0 1 ${hingeX} ${hingeY + doorW}`}
                    fill="none"
                    stroke={doorArcColor}
                    strokeWidth="0.045"
                  />
                </g>
              );
            }

            // Double Doors (Symmetric double swing arcs like master bedroom)
            if (seg.type === 'door_wall_double') {
              const totalW = Math.min(2.6, Math.max(1.8, len * 0.34));
              const leafW = totalW / 2;
              const hingeY = thick / 2;
              return (
                <g
                  key={`op-${seg.id}`}
                  transform={`translate(${seg.cx} ${seg.cz}) rotate(${seg.rotDeg + extraRot})`}
                >
                  <rect
                    x={-totalW / 2}
                    y={-thick / 2 - 0.04}
                    width={totalW}
                    height={thick + 0.08}
                    fill="url(#arch2d-floor-tex)"
                  />
                  <rect x={-totalW / 2 - 0.06} y={-thick / 2} width="0.07" height={thick} fill="#ffffff" />
                  <rect x={totalW / 2 - 0.01} y={-thick / 2} width="0.07" height={thick} fill="#ffffff" />
                  {/* Left leaf & arc */}
                  <rect x={-totalW / 2} y={hingeY} width="0.08" height={leafW} fill={doorLeafColor} />
                  <path
                    d={`M 0 ${hingeY} A ${leafW} ${leafW} 0 0 1 ${-totalW / 2} ${hingeY + leafW}`}
                    fill="none"
                    stroke={doorArcColor}
                    strokeWidth="0.045"
                  />
                  {/* Right leaf & arc */}
                  <rect x={totalW / 2 - 0.08} y={hingeY} width="0.08" height={leafW} fill={doorLeafColor} />
                  <path
                    d={`M 0 ${hingeY} A ${leafW} ${leafW} 0 0 0 ${totalW / 2} ${hingeY + leafW}`}
                    fill="none"
                    stroke={doorArcColor}
                    strokeWidth="0.045"
                  />
                </g>
              );
            }

            // Sliding Door
            if (seg.type === 'sliding_door') {
              const openW = Math.min(2.8, Math.max(1.8, len * 0.45));
              return (
                <g
                  key={`op-${seg.id}`}
                  transform={`translate(${seg.cx} ${seg.cz}) rotate(${seg.rotDeg + extraRot})`}
                >
                  <rect
                    x={-openW / 2}
                    y={-thick / 2 - 0.02}
                    width={openW}
                    height={thick + 0.04}
                    fill="#ffffff"
                    stroke="#1e293b"
                    strokeWidth="0.04"
                  />
                  <line x1={-openW / 2 + 0.1} y1={-0.05} x2={0.15} y2={-0.05} stroke="#0284c7" strokeWidth="0.07" />
                  <line x1={-0.15} y1={0.05} x2={openW / 2 - 0.1} y2={0.05} stroke="#0284c7" strokeWidth="0.07" />
                </g>
              );
            }

            // Windows (Crisp white frame with double glass pane lines)
            if (
              seg.type === 'window_wall' ||
              seg.type === 'french_window' ||
              seg.type === 'bay_window'
            ) {
              const winW = Math.min(len * 0.62, Math.max(1.4, len * 0.48));
              return (
                <g
                  key={`op-${seg.id}`}
                  transform={`translate(${seg.cx} ${seg.cz}) rotate(${seg.rotDeg + extraRot})`}
                >
                  <rect
                    x={-winW / 2}
                    y={-thick / 2 - 0.02}
                    width={winW}
                    height={thick + 0.04}
                    fill="#ffffff"
                    stroke="#1e293b"
                    strokeWidth="0.045"
                  />
                  <line x1={-winW / 2} y1={-0.05} x2={winW / 2} y2={-0.05} stroke="#64748b" strokeWidth="0.035" />
                  <line x1={-winW / 2} y1={0.05} x2={winW / 2} y2={0.05} stroke="#64748b" strokeWidth="0.035" />
                  <line x1="0" y1={-thick / 2} x2="0" y2={thick / 2} stroke="#1e293b" strokeWidth="0.045" />
                </g>
              );
            }

            // Square / Arch Openings
            if (seg.type === 'square_opening' || seg.type === 'arch_opening') {
              const openW = Math.min(2.6, Math.max(1.4, len * 0.42));
              return (
                <g
                  key={`op-${seg.id}`}
                  transform={`translate(${seg.cx} ${seg.cz}) rotate(${seg.rotDeg + extraRot})`}
                >
                  <rect
                    x={-openW / 2}
                    y={-thick / 2 - 0.04}
                    width={openW}
                    height={thick + 0.08}
                    fill="url(#arch2d-floor-tex)"
                  />
                  <line
                    x1={-openW / 2}
                    y1={-thick / 2}
                    x2={openW / 2}
                    y2={-thick / 2}
                    stroke="#475569"
                    strokeWidth="0.04"
                    strokeDasharray="0.16 0.12"
                  />
                  <line
                    x1={-openW / 2}
                    y1={thick / 2}
                    x2={openW / 2}
                    y2={thick / 2}
                    stroke="#475569"
                    strokeWidth="0.04"
                    strokeDasharray="0.16 0.12"
                  />
                </g>
              );
            }

            return null;
          })}
        </g>

        {/* Layer 6: Dimension Rulers (when showRuler is active) */}
        {showRuler && (
          <g pointerEvents="none">
            {structuralWalls.map((seg) => {
              const len = Math.max(seg.sx, seg.sz);
              if (len < 1.2) return null;
              const isHoriz = seg.sx >= seg.sz;
              return (
                <g
                  key={`dim-${seg.id}`}
                  transform={`translate(${seg.cx} ${seg.cz}) rotate(${seg.rotDeg + (isHoriz ? 0 : 90)})`}
                >
                  <text
                    x="0"
                    y={-Math.min(seg.sx, seg.sz) / 2 - 0.28}
                    textAnchor="middle"
                    fontSize="0.34"
                    fontFamily="ui-monospace, SFMono-Regular, monospace"
                    fontWeight="700"
                    fill="#0284c7"
                    stroke={isLightMode ? '#ffffff' : '#0b1120'}
                    strokeWidth="0.09"
                    paintOrder="stroke"
                  >
                    {len.toFixed(1)} m
                  </text>
                </g>
              );
            })}
          </g>
        )}

        {/* Layer 7: Architectural Room Text Labels */}
        {textLabels.map((lbl) => {
          const isSel = editMode && selectedObj?.id === lbl.selectId;
          return (
            <g
              key={lbl.id}
              transform={`translate(${lbl.cx} ${lbl.cz}) rotate(${lbl.rotDeg})`}
              onClick={(e) => {
                if (!editMode) return;
                e.stopPropagation();
                if (!drawWallMode) onSelectWall && onSelectWall(lbl.selectId);
              }}
              style={{ cursor: editMode ? 'pointer' : 'inherit' }}
            >
              <text
                x="0"
                y="0.16"
                textAnchor="middle"
                fontSize="0.52"
                fontWeight="700"
                fontFamily="Plus Jakarta Sans, Inter, sans-serif"
                fill={isSel ? '#2563eb' : '#1e293b'}
                stroke="#ffffff"
                strokeWidth="0.14"
                paintOrder="stroke"
              >
                {lbl.text || 'Zona'}
              </text>
            </g>
          );
        })}

        {/* Layer 8: Interactive IoT Sensor Pins */}
        {placedDevices.map((dev) => {
          const pos = dev.broker_config?.position;
          if (!Array.isArray(pos)) return null;
          const x = Number(pos[0]) || 0;
          const z = Number(pos[2]) || 0;
          const isOnline = dev.status === 'online';
          const isSel = selectedObj?.id === dev.id;
          return (
            <g
              key={dev.id}
              transform={`translate(${x} ${z})`}
              onClick={(e) => {
                e.stopPropagation();
                if (editMode) {
                  onSelectDevice && onSelectDevice(dev.id);
                } else {
                  onPreviewDevice && onPreviewDevice(dev.id);
                }
              }}
              style={{ cursor: 'pointer' }}
            >
              {/* Soft Radar Halo */}
              <circle
                r="0.72"
                fill={isOnline ? 'rgba(16, 185, 129, 0.22)' : 'rgba(59, 130, 246, 0.2)'}
              />
              {/* Crisp Sensor Pin */}
              <circle
                r="0.34"
                fill={isSel ? '#2563eb' : isOnline ? '#10b981' : '#3b82f6'}
                stroke="#ffffff"
                strokeWidth="0.1"
              />
              {/* Label Pill */}
              <g transform="translate(0, -0.78)">
                <rect
                  x={-Math.max(1.3, (dev.name?.length || 6) * 0.16)}
                  y="-0.32"
                  width={Math.max(2.6, (dev.name?.length || 6) * 0.32)}
                  height="0.56"
                  rx="0.28"
                  fill="#0f172a"
                  stroke={isSel ? '#3b82f6' : 'rgba(255,255,255,0.22)'}
                  strokeWidth="0.05"
                />
                <text
                  x="0"
                  y="0.08"
                  textAnchor="middle"
                  fontSize="0.32"
                  fontWeight="700"
                  fontFamily="Plus Jakarta Sans, Inter, sans-serif"
                  fill="#f8fafc"
                >
                  {dev.name}
                </text>
              </g>
            </g>
          );
        })}

        {/* Layer 9: Live 2D Wall Drawing Preview */}
        {drawWallMode && drawStart && drawCursor && (() => {
          const dx = drawCursor.x - drawStart.x;
          const dz = drawCursor.z - drawStart.z;
          const len = Math.hypot(dx, dz);
          const mx = (drawStart.x + drawCursor.x) / 2;
          const mz = (drawStart.z + drawCursor.z) / 2;
          return (
            <g pointerEvents="none">
              <line
                x1={drawStart.x}
                y1={drawStart.z}
                x2={drawCursor.x}
                y2={drawCursor.z}
                stroke="#2563eb"
                strokeWidth="0.35"
                strokeLinecap="square"
                opacity="0.7"
              />
              <circle cx={drawStart.x} cy={drawStart.z} r="0.2" fill="#2563eb" stroke="#ffffff" strokeWidth="0.06" />
              <circle cx={drawCursor.x} cy={drawCursor.z} r="0.2" fill="#2563eb" stroke="#ffffff" strokeWidth="0.06" />
              {len >= 0.2 && (
                <text
                  x={mx}
                  y={mz - 0.42}
                  textAnchor="middle"
                  fontSize="0.4"
                  fontFamily="ui-monospace, monospace"
                  fontWeight="800"
                  fill="#2563eb"
                  stroke="#ffffff"
                  strokeWidth="0.12"
                  paintOrder="stroke"
                >
                  {len.toFixed(2)} m
                </text>
              )}
            </g>
          );
        })()}
      </svg>
    </div>
  );
});

export default Architectural2DView;
