import React, { useEffect, useState, useCallback } from 'react';
import { ChevronLeft, ChevronRight, X, Sparkles } from 'lucide-react';

export const FLOORPLAN_TOUR_STEPS = [
  {
    id: 'tour-catalog-build',
    title: 'Katalog Struktur & Template',
    desc: 'Tambahkan dinding, pintu, jendela, tangga, atau masukkan template denah siap pakai (Kantor, Rumah, Lab IoT, dll.) dengan sekali klik.',
    placement: 'right',
  },
  {
    id: 'tour-catalog-devices',
    title: 'Perangkat & Sensor IoT',
    desc: 'Pasang sensor IoT ruangan ke lantai 3D. Klik sensor di mode Preview untuk melihat data real-time atau mengontrol sakelar langsung.',
    placement: 'right',
  },
  {
    id: 'tour-catalog-material',
    title: 'Studio Material Lantai & Dinding',
    desc: 'Ganti tekstur lantai (parket kayu, marmer, granit, beton, epoxy) serta cat dinding. Pilih 1 grup dulu jika ingin mengubah lantai khusus grup tersebut.',
    placement: 'right',
  },
  {
    id: 'tour-layers',
    title: 'Layers & Gabung Grup',
    desc: 'Kelola semua elemen ruangan, sembunyikan/kunci objek, atau centang minimal 2 objek lalu klik Gabungkan untuk menjadikannya 1 grup.',
    placement: 'right',
  },
  {
    id: 'tour-draw',
    title: 'Gambar Dinding & Label Zona',
    desc: 'Gunakan ikon pensil untuk menggambar dinding bebas dari titik A ke B, dan ikon T untuk menambahkan label nama ruangan di lantai.',
    placement: 'right',
  },
  {
    id: 'tour-transform',
    title: 'Geser, Putar & Ubah Ukuran',
    desc: 'Pilih mode transformasi untuk memindahkan posisi objek, memutar sudut dinding, atau mengatur panjang/tinggi dinding secara presisi.',
    placement: 'right',
  },
  {
    id: 'tour-save-history',
    title: 'Simpan, Undo & Redo',
    desc: 'Simpan perubahan denah Anda (Ctrl+S), atau batalkan/ulangi langkah terakhir dengan Undo (Ctrl+Z) dan Redo (Ctrl+Y).',
    placement: 'right',
  },
  {
    id: 'tour-utilities',
    title: 'Penggaris, Snap Grid & Unduh 2D',
    desc: 'Aktifkan penggaris dimensi (m), kunci posisi ke kelipatan 0.25m dengan Snap Grid agar sudut lurus rapi, atau unduh gambar denah 2D (PNG).',
    placement: 'right',
  },
  {
    id: 'tour-view-dock',
    title: 'Mode 2D, 3D & Jelajah',
    desc: 'Beralih cepat antara Denah 2D arsitektur, tampilan 3D, dan Mode Jelajah (berjalan dengan tombol WASD + pintu otomatis terbuka).',
    placement: 'top',
  },
];

export default function FloorPlanTour({ open, containerRef, onClose }) {
  const [stepIdx, setStepIdx] = useState(0);
  const [spotRect, setSpotRect] = useState(null);
  const [containerSize, setContainerSize] = useState({ w: 1200, h: 720 });

  const step = FLOORPLAN_TOUR_STEPS[stepIdx];

  const measure = useCallback(() => {
    const root = containerRef?.current;
    if (!root || !step) return;
    const rootRect = root.getBoundingClientRect();
    setContainerSize({ w: rootRect.width, h: rootRect.height });

    const el = root.querySelector(`[data-tour="${step.id}"]`);
    if (!el) {
      setSpotRect(null);
      return;
    }
    const r = el.getBoundingClientRect();
    const pad = 6;
    setSpotRect({
      left: r.left - rootRect.left - pad,
      top: r.top - rootRect.top - pad,
      width: r.width + pad * 2,
      height: r.height + pad * 2,
    });
  }, [containerRef, step]);

  useEffect(() => {
    if (!open) {
      setStepIdx(0);
      return;
    }
    measure();
    const raf = requestAnimationFrame(measure);
    window.addEventListener('resize', measure);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', measure);
    };
  }, [open, stepIdx, measure]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowRight' || e.key === 'Enter') {
        e.preventDefault();
        if (stepIdx < FLOORPLAN_TOUR_STEPS.length - 1) setStepIdx((i) => i + 1);
        else onClose();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (stepIdx > 0) setStepIdx((i) => i - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, stepIdx, onClose]);

  if (!open || !step) return null;

  const total = FLOORPLAN_TOUR_STEPS.length;
  const isFirst = stepIdx === 0;
  const isLast = stepIdx === total - 1;

  // Compute safe popover coordinates inside the container
  const cardW = 300;
  const cardH = 195;
  let cardLeft = containerSize.w / 2 - cardW / 2;
  let cardTop = containerSize.h / 2 - cardH / 2;

  if (spotRect) {
    if (step.placement === 'top') {
      cardLeft = Math.max(16, Math.min(containerSize.w - cardW - 16, spotRect.left + spotRect.width / 2 - cardW / 2));
      cardTop = Math.max(16, spotRect.top - cardH - 14);
    } else {
      // default 'right'
      cardLeft = Math.min(containerSize.w - cardW - 16, spotRect.left + spotRect.width + 14);
      cardTop = Math.max(16, Math.min(containerSize.h - cardH - 16, spotRect.top + spotRect.height / 2 - cardH / 2));
    }
  }

  return (
    <div
      className="absolute inset-0 z-50 pointer-events-auto"
      onPointerDown={(e) => e.stopPropagation()}
      onWheel={(e) => e.stopPropagation()}
    >
      {/* Dimmed Backdrop with Spotlight Cutout */}
      {spotRect ? (
        <div
          className="absolute rounded-2xl transition-all duration-300 ease-out pointer-events-none"
          style={{
            left: spotRect.left,
            top: spotRect.top,
            width: spotRect.width,
            height: spotRect.height,
            boxShadow: '0 0 0 9999px rgba(2, 6, 23, 0.62), 0 0 0 2px rgb(var(--primary-400)), 0 0 24px rgb(var(--primary-500) / 0.55)',
          }}
        />
      ) : (
        <div className="absolute inset-0 bg-slate-950/60" />
      )}

      {/* Floating Coachmark Card */}
      <div
        className="absolute w-[300px] rounded-2xl bg-slate-900/95 backdrop-blur-xl border border-slate-700/80 shadow-2xl p-4 text-slate-100 transition-all duration-300 ease-out"
        style={{ left: cardLeft, top: cardTop }}
      >
        {/* Top Row: Step Badge + Close */}
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-primary-500/15 border border-primary-500/35 text-[10px] font-bold text-primary-400 tabular-nums">
            <Sparkles size={10} />
            Langkah {stepIdx + 1} / {total}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="w-6 h-6 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 flex items-center justify-center transition-colors cursor-pointer"
            title="Tutup Tutorial (Esc)"
          >
            <X size={13} />
          </button>
        </div>

        {/* Title & Description */}
        <h4 className="text-sm font-extrabold text-slate-100 leading-snug">
          {step.title}
        </h4>
        <p className="text-xs text-slate-300/90 leading-relaxed mt-1.5">
          {step.desc}
        </p>

        {/* Progress Bar */}
        <div className="mt-3.5 h-1 w-full rounded-full bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-primary-500 rounded-full transition-all duration-300"
            style={{ width: `${((stepIdx + 1) / total) * 100}%` }}
          />
        </div>

        {/* Navigation Footer */}
        <div className="mt-3.5 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onClose}
            className="text-[11px] font-semibold text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
          >
            Lewati
          </button>

          <div className="flex items-center gap-1.5">
            {!isFirst && (
              <button
                type="button"
                onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-bold transition-colors cursor-pointer"
              >
                <ChevronLeft size={13} />
                <span>Kembali</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (isLast) onClose();
                else setStepIdx((i) => i + 1);
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-primary-500 hover:bg-primary-600 text-white text-[11px] font-bold shadow-sm transition-colors cursor-pointer"
            >
              <span>{isLast ? 'Selesai' : 'Lanjut'}</span>
              {!isLast && <ChevronRight size={13} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
