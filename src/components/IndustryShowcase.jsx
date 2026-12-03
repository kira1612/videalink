import React, { useState, useRef, useEffect } from 'react';
import { ArrowUpRight, X, Check } from 'lucide-react';
import { getSilkPaletteTokens } from './SilkWaveBackground';

const USE_CASES = [
  {
    id: 'smart-home',
    label: { id: 'Smart Home & 3D Room', en: 'Smart Home & 3D Room' },
    title: {
      id: 'Smart Home & Denah Ruangan 3D Interaktif',
      en: 'Smart Home & Interactive 3D Room Floor Plans',
    },
    desc: {
      id: 'Rancang denah rumah 3D Anda sendiri, pasang lampu, sakelar pintar, dan AC, lalu kendalikan langsung dari objek 3D atau Mode Jelajah Avatar (WASD).',
      en: 'Design your own 3D home floor plan, place smart lights, switches, and AC units, and control them directly in 3D or walk around in WASD Avatar Mode.',
    },
    bullets: {
      id: [
        'Kontrol Smart Switch & Thermostat dua arah secara instan via MQTT',
        'Sematkan (Pin) Ruangan 3D & widget sensor favorit ke Dashboard utama',
        'Aturan Automations berbasis jadwal waktu (misal lampu nyala jam 18:00) atau suhu ruang',
      ],
      en: [
        'Instant bi-directional Smart Switch & Thermostat control over MQTT',
        'Pin your 3D Rooms & favorite sensor widgets directly onto the main Dashboard',
        'Time-scheduled or room-temperature Automations (e.g., auto-toggle lights at 18:00)',
      ],
    },
    image: '/smarthome.jpeg',
  },
  {
    id: 'project',
    label: { id: 'Project IoT & Maker', en: 'IoT Projects & Makers' },
    title: {
      id: 'Project IoT, Prototipe & Eksperimen Hardware',
      en: 'IoT Projects, Prototypes & Hardware Experiments',
    },
    desc: {
      id: 'Hubungkan ESP32, ESP8266, Arduino, atau Raspberry Pi dalam hitungan menit. Dilengkapi Data Bucket Auto-Discovery, kode firmware siap salin, dan notifikasi otomatis.',
      en: 'Connect ESP32, ESP8266, Arduino, or Raspberry Pi boards in minutes. Includes Auto-Discovery Data Buckets, copy-paste firmware guides, and automated alerts.',
    },
    bullets: {
      id: [
        'Auto-Discovery field JSON untuk grafik Area, Line, Bar, Gauge & Sparkline otomatis',
        'Template kode Arduino IDE siap pakai di menu Panduan (/app/guide) untuk MQTT & HTTP REST',
        'Pemicu Endpoint ke Telegram, Webhook, Email, atau Slack saat nilai sensor melewati batas',
      ],
      en: [
        'Automatic JSON field discovery for Area, Line, Bar, Gauge & Sparkline telemetry charts',
        'Ready-to-flash Arduino IDE firmware templates in Guides (/app/guide) for MQTT & HTTP REST',
        'Endpoint alerts to Telegram, Webhook, Email, or Slack when sensor thresholds trigger',
      ],
    },
    image: '/project-iot.jpeg',
  },
];

export default function IndustryShowcase({ lang = 'id', activeTheme }) {
  const [selected, setSelected] = useState(null);
  const [inView, setInView] = useState(false);
  const sectionRef = useRef(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setInView(true);
      },
      { threshold: 0.12 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!selected) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selected]);

  const primaryColor = activeTheme?.primary || '#06b6d4';
  const silk = getSilkPaletteTokens(primaryColor);

  return (
    <section
      ref={sectionRef}
      id="industri"
      className="relative min-h-[100dvh] flex flex-col justify-center py-[clamp(72px,10vh,120px)] px-6 bg-transparent border-t border-white/[0.08] z-10"
      style={{ scrollMarginTop: '72px' }}
    >
      <div className="w-full max-w-[1040px] mx-auto relative z-20">
        {/* Centered Editorial Header */}
        <div
          className="text-center mb-10 sm:mb-12 transition-[opacity,transform] duration-700 ease-out"
          style={{
            opacity: inView ? 1 : 0,
            transform: inView ? 'translateY(0)' : 'translateY(20px)',
          }}
        >
          <span className="block font-mono text-xs tracking-[0.06em] text-white/55 mb-3">
            04 / {lang === 'id' ? 'Skenario Penggunaan' : 'Use Cases'}
          </span>
          <h2
            className="text-[clamp(1.65rem,min(3.4vw,4.6vh),2.75rem)] font-extrabold italic uppercase tracking-[-0.02em] text-white leading-[1.1]"
            style={{ textWrap: 'balance' }}
          >
            {lang === 'id' ? 'Dirancang untuk Smart Home & Project' : 'Built for Smart Home & Projects'}
          </h2>
        </div>

        {/* 2-Column Full-Bleed Image Cards (Smart Home & Project IoT) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {USE_CASES.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelected(item)}
              className="group relative w-full aspect-[4/3] sm:aspect-[16/11] rounded-lg overflow-hidden bg-[#0c101b] border border-white/[0.08] hover:border-white/[0.22] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 cursor-pointer"
              style={{
                opacity: inView ? 1 : 0,
                transform: inView ? 'translateY(0)' : 'translateY(24px)',
                transition: `opacity 0.65s cubic-bezier(0.16, 1, 0.3, 1) ${100 + idx * 100}ms, transform 0.7s cubic-bezier(0.16, 1, 0.3, 1) ${100 + idx * 100}ms, border-color 0.2s ease`,
              }}
            >
              <img
                src={item.image}
                alt={item.label[lang] || item.label.id}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover brightness-[0.78] group-hover:brightness-[0.92] group-hover:scale-[1.04] transition-[transform,filter] duration-500 ease-out"
              />

              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/10 pointer-events-none"
              />

              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 flex items-end justify-between gap-3">
                <span className="text-base sm:text-lg font-medium tracking-[-0.01em] text-white leading-snug">
                  {item.label[lang] || item.label.id}
                </span>
                <ArrowUpRight
                  size={19}
                  strokeWidth={2}
                  className="text-white/85 group-hover:text-white shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Minimal Detail Modal when a card is clicked */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="usecase-modal-title"
          onClick={() => setSelected(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-sm animate-fade-in"
          style={{ animationDuration: '200ms' }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-xl rounded-2xl overflow-hidden bg-[#0c111e] border border-white/[0.12] shadow-[0_32px_90px_rgba(0,0,0,0.85)]"
          >
            <div className="relative h-48 sm:h-56 w-full overflow-hidden">
              <img
                src={selected.image}
                alt={selected.title[lang] || selected.title.id}
                className="w-full h-full object-cover brightness-90"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0c111e] via-[#0c111e]/35 to-transparent" />
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close"
                className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-black/55 hover:bg-black/80 border border-white/15 text-white/85 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="px-6 pb-6 -mt-6 relative z-10">
              <span className="block font-mono text-[11px] uppercase tracking-[0.08em] text-white/50 mb-1.5">
                {selected.label[lang] || selected.label.id}
              </span>
              <h3
                id="usecase-modal-title"
                className="text-xl sm:text-2xl font-semibold tracking-[-0.025em] text-white leading-snug"
              >
                {selected.title[lang] || selected.title.id}
              </h3>
              <p className="mt-2.5 text-sm text-white/70 leading-relaxed">
                {selected.desc[lang] || selected.desc.id}
              </p>

              <ul className="mt-5 pt-4 border-t border-white/[0.08] space-y-2.5">
                {(selected.bullets[lang] || selected.bullets.id).map((bullet, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-[13px] text-white/85 leading-relaxed">
                    <Check size={15} className="shrink-0 mt-0.5" style={{ color: silk.left }} />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
