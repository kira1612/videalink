import React, { useState, useRef, useEffect } from 'react';
import { ArrowUpRight, X, Check } from 'lucide-react';
import { getSilkPaletteTokens } from './SilkWaveBackground';

const USE_CASES = [
  {
    id: 'home',
    label: { id: 'Smart Home & 3D Room', en: 'Smart Home & 3D Room' },
    title: {
      id: 'Residensi, Smart Home & Denah Ruangan 3D',
      en: 'Residences, Smart Home & 3D Room Floor Plans',
    },
    desc: {
      id: 'Rancang sendiri denah rumah 3D Anda, pasang perangkat lampu & AC pintar, lalu kendalikan langsung dari objek 3D atau Mode Jelajah Avatar (WASD).',
      en: 'Design your own 3D home floor plan, place smart lights & AC units, and toggle them directly in 3D or walk around in WASD Avatar Mode.',
    },
    bullets: {
      id: [
        'Kontrol Smart Switch & Thermostat dua arah secara instan via MQTT',
        'Sematkan (Pin) Ruangan 3D & widget sensor favorit ke Dashboard utama',
        'Aturan Automations berbasis jadwal waktu atau ambang batas suhu',
      ],
      en: [
        'Instant bi-directional Smart Switch & Thermostat control over MQTT',
        'Pin your 3D Rooms & favorite sensor widgets directly onto the main Dashboard',
        'Time-scheduled or sensor-threshold Automations',
      ],
    },
    image:
      'https://images.unsplash.com/photo-1713857297379-6fc26e70f581?crop=entropy&cs=srgb&fm=jpg&w=1200&q=85',
  },
  {
    id: 'building',
    label: { id: 'Gedung Komersial', en: 'Commercial Buildings' },
    title: {
      id: 'Gedung Komersial & Smart Office',
      en: 'Commercial Buildings & Smart Office',
    },
    desc: {
      id: 'Kelola multi-ruangan 3D, pantau suhu dan daya tiap ruangan melalui Data Bucket Auto-Discovery, serta atur peran akses Admin & User.',
      en: 'Manage multi-room 3D floor plans, monitor temperature and power via Auto-Discovery Data Buckets, and govern access with Admin & User roles.',
    },
    bullets: {
      id: [
        'Visualisasi posisi sensor & aktuator langsung pada denah 3D multi-ruangan',
        'Export/Import tata letak denah 3D dalam format JSON untuk replikasi cepat',
        'Pemicu Endpoint ke HTTP Webhook, Telegram, Email, Slack, dan MQTT',
      ],
      en: [
        'Visualize sensor & actuator placement across multi-room 3D floor plans',
        'Export/Import 3D room layouts as JSON for rapid deployment',
        'Endpoint triggers for HTTP Webhook, Telegram, Email, Slack, and MQTT',
      ],
    },
    image:
      'https://images.unsplash.com/photo-1580106815433-a5b1d1d53d85?crop=entropy&cs=srgb&fm=jpg&w=1200&q=85',
  },
  {
    id: 'industry',
    label: { id: 'Industri & Lab', en: 'Industry & Labs' },
    title: {
      id: 'Monitoring Ruang Server, Lab & Produksi',
      en: 'Server Room, Lab & Production Monitoring',
    },
    desc: {
      id: 'Pantau suhu, kelembapan, tegangan, dan status online perangkat ESP32/ESP8266/Raspberry Pi dengan deteksi Heartbeat 60 detik serta histori hingga 365 hari.',
      en: 'Monitor temperature, humidity, voltage, and online health of ESP32/ESP8266/Raspberry Pi nodes with 60-second Heartbeat detection and up to 365 days of telemetry retention.',
    },
    bullets: {
      id: [
        'Auto-Discovery field JSON untuk grafik Area, Line, Bar, Gauge & Sparkline',
        'Proteksi Bearer Token unik per perangkat + Rate Limiting 60 req/menit',
        'Automations ambang batas sensor (>, <, ==) untuk pemicu pendingin/alarm otomatis',
      ],
      en: [
        'JSON Auto-Discovery for Area, Line, Bar, Gauge & Sparkline telemetry charts',
        'Per-device Bearer Token security + 60 req/min API rate limiting',
        'Sensor threshold Automations (>, <, ==) to trigger chillers or alarms automatically',
      ],
    },
    image:
      'https://images.unsplash.com/photo-1683322499436-f4383dd59f5a?crop=entropy&cs=srgb&fm=jpg&w=1200&q=85',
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
      <div className="w-full max-w-[1160px] mx-auto relative z-20">
        {/* Centered Editorial Header matching reference */}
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
            {lang === 'id' ? 'Disesuaikan untuk skala Anda' : 'Solutions adapted to fit you'}
          </h2>
        </div>

        {/* 3-Column Full-Bleed Image Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {USE_CASES.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelected(item)}
              className="group relative w-full aspect-[4/3] sm:aspect-[5/4] rounded-lg overflow-hidden bg-[#0c101b] border border-white/[0.08] hover:border-white/[0.22] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 cursor-pointer"
              style={{
                opacity: inView ? 1 : 0,
                transform: inView ? 'translateY(0)' : 'translateY(24px)',
                transition: `opacity 0.65s cubic-bezier(0.16, 1, 0.3, 1) ${100 + idx * 90}ms, transform 0.7s cubic-bezier(0.16, 1, 0.3, 1) ${100 + idx * 90}ms, border-color 0.2s ease`,
              }}
            >
              <img
                src={item.image}
                alt={item.label[lang] || item.label.id}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover brightness-[0.78] group-hover:brightness-[0.92] group-hover:scale-[1.04] transition-[transform,filter] duration-500 ease-out"
              />

              {/* Subtle bottom vignette for crisp legibility */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/10 pointer-events-none"
              />

              {/* Bottom Title + Arrow */}
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 flex items-end justify-between gap-3">
                <span className="text-[15px] sm:text-base font-medium tracking-[-0.01em] text-white leading-snug">
                  {item.label[lang] || item.label.id}
                </span>
                <ArrowUpRight
                  size={18}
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
