import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Thermometer, Droplet } from 'lucide-react';
import { getSilkPaletteTokens } from './SilkWaveBackground';

export default function CTABanner({ lang = 'id', activeTheme }) {
  const primaryColor = activeTheme?.primary || '#06b6d4';
  const silk = getSilkPaletteTokens(primaryColor);
  const [liveTemp, setLiveTemp] = useState(24.5);
  const stageRef = useRef(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const temps = [24.5, 24.6, 24.4, 24.5, 24.7, 24.5];
    let idx = 0;
    const timer = setInterval(() => {
      idx = (idx + 1) % temps.length;
      setLiveTemp(temps[idx]);
    }, 2600);
    return () => clearInterval(timer);
  }, []);

  const handlePointerMove = (e) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -ny * 5, y: nx * 6 });
  };

  const handlePointerLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  const isId = lang !== 'en';

  const t = isId
    ? {
        index: '07 / Mulai Sekarang',
        desc: 'Mulai gratis dengan paket Starter tanpa kartu kredit. Hubungkan ESP32 atau ESP8266 via MQTT/HTTP, kelola Data Bucket otomatis, dan rancang denah Ruangan 3D interaktif.',
        primary: 'Mulai Gratis',
        secondary: 'Masuk ke Dashboard',
        trust: ['Tanpa kartu kredit', 'Setup dalam 2 menit', 'Paket Starter gratis'],
      }
    : {
        index: '07 / Get Started',
        desc: 'Start free with the Starter plan — no credit card required. Connect ESP32 or ESP8266 via MQTT/HTTP, manage Auto-Discovery Data Buckets, and design interactive 3D Rooms.',
        primary: 'Start Free',
        secondary: 'Sign In to Dashboard',
        trust: ['No credit card', '2-minute setup', 'Free Starter plan'],
      };

  return (
    <section
      id="cta-banner"
      className="relative z-10 py-[clamp(56px,8vh,108px)] px-6 bg-transparent border-t border-white/[0.08] overflow-hidden"
    >
      <style>{`
        @keyframes ctaBuildingFloat {
          0%, 100% { transform: translate3d(0, 0px, 0); }
          50% { transform: translate3d(0, -8px, 0); }
        }
        @keyframes ctaCardFloatLeft {
          0%, 100% { transform: translate3d(0, 0px, 0); }
          50% { transform: translate3d(0, -6px, 0); }
        }
        @keyframes ctaCardFloatRight {
          0%, 100% { transform: translate3d(0, 0px, 0); }
          50% { transform: translate3d(0, 6px, 0); }
        }
        @keyframes ctaPinFloat {
          0%, 100% { transform: translate3d(0, 0px, 0); }
          50% { transform: translate3d(0, -3.5px, 0); }
        }
        @keyframes ctaSignalStream {
          from { stroke-dashoffset: 56; }
          to { stroke-dashoffset: 0; }
        }
        @keyframes ctaLedPulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.35; transform: scale(0.85); }
        }
        @keyframes ctaWaveGlide {
          0%, 100% { transform: translateX(0px); }
          50% { transform: translateX(-12px); }
        }
        @keyframes ctaBarPulse {
          0%, 100% { opacity: 0.95; }
          50% { opacity: 0.45; }
        }
        .cta-building-float { animation: ctaBuildingFloat 6.8s ease-in-out infinite; }
        .cta-card-left { animation: ctaCardFloatLeft 5.6s ease-in-out infinite; }
        .cta-card-right { animation: ctaCardFloatRight 6.1s ease-in-out 0.5s infinite; }
        .cta-pin-1 { animation: ctaPinFloat 4.6s ease-in-out infinite; }
        .cta-pin-2 { animation: ctaPinFloat 5.1s ease-in-out 0.6s infinite; }
        .cta-pin-3 { animation: ctaPinFloat 4.8s ease-in-out 1.1s infinite; }
        .cta-pin-4 { animation: ctaPinFloat 5.3s ease-in-out 1.6s infinite; }
        .cta-signal-stream { animation: ctaSignalStream 2.1s linear infinite; }
        .cta-led-pulse { animation: ctaLedPulse 2s ease-in-out infinite; }
        .cta-wave-glide { animation: ctaWaveGlide 4.8s ease-in-out infinite; }
        .cta-bar-pulse { animation: ctaBarPulse 1.8s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .cta-building-float, .cta-card-left, .cta-card-right,
          .cta-pin-1, .cta-pin-2, .cta-pin-3, .cta-pin-4,
          .cta-signal-stream, .cta-led-pulse, .cta-wave-glide, .cta-bar-pulse {
            animation: none !important;
          }
        }
      `}</style>

      <div className="max-w-[1240px] mx-auto relative z-10">
        <div
          className="relative rounded-[28px] sm:rounded-[32px] px-6 py-9 sm:px-11 sm:py-12 lg:px-14 lg:py-14 overflow-hidden backdrop-blur-2xl border border-white/[0.10]"
          style={{
            background:
              'linear-gradient(135deg, rgba(8, 11, 22, 0.92) 0%, rgba(5, 7, 15, 0.96) 55%, rgba(9, 13, 28, 0.94) 100%)',
            boxShadow:
              'inset 0 1px 0 0 rgba(255, 255, 255, 0.10), 0 36px 90px -24px rgba(0, 0, 0, 0.88)',
          }}
        >
          {/* Quiet themed top hairline */}
          <div
            className="absolute top-0 left-12 right-12 h-px pointer-events-none opacity-60"
            style={{ background: silk.horizonLine }}
          />

          {/* Soft atmospheric glow behind the 3D apartment */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-[-4%] top-1/2 -translate-y-1/2 w-[540px] h-[440px] rounded-full blur-[110px] opacity-28"
            style={{
              background: `radial-gradient(circle, ${silk.mid} 0%, ${silk.left}55 42%, transparent 72%)`,
            }}
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-center">
            {/* ── LEFT COLUMN: HEADLINE, COPY & CTAs ── */}
            <div className="lg:col-span-5 text-left flex flex-col items-start">
              <span className="font-mono text-xs tracking-[0.06em] text-white/55 mb-4">
                {t.index}
              </span>

              <h2
                className="text-[clamp(1.85rem,min(3.5vw,4.8vh),2.95rem)] font-bold tracking-[-0.035em] text-white leading-[1.12] mb-4"
                style={{ textWrap: 'balance' }}
              >
                {isId ? (
                  <>
                    Rasakan{' '}
                    <span style={{ color: silk.left }}>kendali IoT</span> dan{' '}
                    <span style={{ color: silk.mid }}>ruangan 3D</span> generasi baru.
                  </>
                ) : (
                  <>
                    Experience{' '}
                    <span style={{ color: silk.left }}>IoT control</span> &amp;{' '}
                    <span style={{ color: silk.mid }}>3D rooms</span> reimagined.
                  </>
                )}
              </h2>

              <p
                className="text-white/65 text-sm sm:text-[15px] max-w-md leading-[1.7] mb-7"
                style={{ textWrap: 'pretty' }}
              >
                {t.desc}
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to="/login?mode=register"
                  className="group min-h-[46px] inline-flex items-center gap-2 px-7 py-3 rounded-full font-semibold text-sm tracking-[-0.01em] bg-white text-[#07090f] hover:bg-white/92 transition-[transform,background-color] duration-200 active:scale-[0.96] select-none shadow-[0_12px_28px_-8px_rgba(255,255,255,0.28)]"
                >
                  <span>{t.primary}</span>
                  <ArrowRight
                    size={15}
                    className="group-hover:translate-x-0.5 transition-transform duration-200"
                  />
                </Link>

                <Link
                  to="/login"
                  className="min-h-[46px] inline-flex items-center px-7 py-3 rounded-full font-medium text-sm tracking-[-0.01em] text-white/90 hover:text-white bg-white/[0.05] hover:bg-white/[0.11] border border-white/[0.15] transition-[transform,background-color,border-color,color] duration-200 active:scale-[0.96] select-none"
                >
                  {t.secondary}
                </Link>
              </div>

              {/* Subtle Trust Row */}
              <div className="mt-6 flex flex-wrap items-center gap-x-3.5 gap-y-2 text-[11.5px] text-white/45">
                {t.trust.map((item, idx) => (
                  <span key={item} className="inline-flex items-center gap-1.5">
                    {idx > 0 && <span className="text-white/20 mr-1 hidden sm:inline">•</span>}
                    <Check size={12.5} className="text-white/50 shrink-0" />
                    <span>{item}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* ── RIGHT COLUMN: PHOTOREALISTIC 3D APARTMENT + LIVE FLOATING CARDS ── */}
            <div
              ref={stageRef}
              onPointerMove={handlePointerMove}
              onPointerLeave={handlePointerLeave}
              className="lg:col-span-7 relative min-h-[320px] sm:min-h-[390px] lg:min-h-[410px] flex items-center justify-center select-none"
              style={{ perspective: '1100px' }}
            >
              {/* Animated Wireless Telemetry Signal Arcs */}
              <svg
                aria-hidden="true"
                viewBox="0 0 640 410"
                className="absolute inset-0 w-full h-full pointer-events-none z-0"
                fill="none"
              >
                {/* ESP32 Gateway -> ESP32 Node */}
                <path
                  d="M 155 318 C 195 318, 212 298, 242 278"
                  stroke="#34d399"
                  strokeOpacity="0.42"
                  strokeWidth="1.6"
                  strokeDasharray="5 6"
                  className="cta-signal-stream"
                />
                {/* Front Door / Room -> Data Bucket */}
                <path
                  d="M 418 268 C 452 288, 472 308, 502 318"
                  stroke={silk.left}
                  strokeOpacity="0.45"
                  strokeWidth="1.6"
                  strokeDasharray="5 6"
                  className="cta-signal-stream"
                />
              </svg>

              {/* ── CENTRAL 3D CUTAWAY APARTMENT STAGE ── */}
              <div
                className="relative z-10 w-[94%] sm:w-[82%] lg:w-[84%] max-w-[520px] -mt-6 sm:-mt-8 transition-transform duration-300 ease-out"
                style={{
                  transform: `rotateX(${tilt.x.toFixed(2)}deg) rotateY(${tilt.y.toFixed(2)}deg)`,
                  transformStyle: 'preserve-3d',
                }}
              >
                <div className="cta-building-float relative w-full">
                  <img
                    src="/assets/cta-3d-building.webp"
                    alt={isId ? 'Denah Ruangan 3D Smart Home' : '3D Smart Home Floor Plan'}
                    className="w-full h-auto block drop-shadow-[0_32px_48px_rgba(0,0,0,0.82)] pointer-events-none"
                    loading="lazy"
                  />

                  {/* Subtle ambient smart-light glow inside Living Room */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-[44%] left-[36%] w-20 h-14 rounded-full blur-2xl opacity-35"
                    style={{ backgroundColor: silk.left }}
                  />

                  {/* 1. Living Room Floating Badge */}
                  <div className="cta-pin-1 absolute top-[24%] left-[15%] sm:left-[17%] px-3 py-1.5 rounded-xl bg-[#273144]/85 backdrop-blur-md border border-white/[0.15] shadow-[0_12px_28px_rgba(0,0,0,0.55)]">
                    <div className="text-[11px] sm:text-xs font-semibold text-white leading-tight tracking-[-0.01em]">
                      Living Room
                    </div>
                    <div className="flex items-center gap-1 mt-0.5 text-[10.5px] sm:text-[11px] font-medium text-slate-200/90">
                      <Thermometer size={11.5} className="text-rose-400 shrink-0" />
                      <span className="tabular-nums">{liveTemp.toFixed(1)}°C</span>
                    </div>
                  </div>

                  {/* 2. Bedroom Floating Badge */}
                  <div className="cta-pin-2 absolute top-[15%] right-[5%] sm:right-[7%] px-3 py-1.5 rounded-xl bg-[#273144]/85 backdrop-blur-md border border-white/[0.15] shadow-[0_12px_28px_rgba(0,0,0,0.55)]">
                    <div className="text-[11px] sm:text-xs font-semibold text-white leading-tight tracking-[-0.01em]">
                      Bedroom
                    </div>
                    <div className="flex items-center gap-1.5 mt-0.5 text-[10.5px] sm:text-[11px] font-medium text-slate-200/90">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{
                          backgroundColor: silk.left,
                          boxShadow: `0 0 8px ${silk.left}`,
                        }}
                      />
                      <span>AC 21°C</span>
                    </div>
                  </div>

                  {/* 3. ESP32 Node Floating Badge */}
                  <div className="cta-pin-3 absolute bottom-[12%] left-[16%] sm:left-[18%] px-3 py-1.5 rounded-xl bg-[#242e42]/88 backdrop-blur-md border border-white/[0.15] shadow-[0_12px_28px_rgba(0,0,0,0.6)]">
                    <div className="text-[11px] sm:text-xs font-semibold text-white leading-tight tracking-[-0.01em]">
                      ESP32 Node
                    </div>
                    <div className="flex items-center gap-1.5 mt-0.5 text-[10.5px] sm:text-[11px] font-medium text-emerald-300">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399] cta-led-pulse shrink-0" />
                      <span>Online</span>
                    </div>
                  </div>

                  {/* 4. Front Door Floating Badge */}
                  <div className="cta-pin-4 absolute bottom-[18%] right-[12%] sm:right-[14%] px-3 py-1.5 rounded-xl bg-[#242e42]/88 backdrop-blur-md border border-white/[0.15] shadow-[0_12px_28px_rgba(0,0,0,0.6)]">
                    <div className="text-[11px] sm:text-xs font-semibold text-white leading-tight tracking-[-0.01em]">
                      Front Door
                    </div>
                    <div className="flex items-center gap-1.5 mt-0.5 text-[10.5px] sm:text-[11px] font-medium text-emerald-300">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399] shrink-0" />
                      <span>Connected</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* ── BOTTOM-LEFT FLOATING CARD: ESP32 GATEWAY ── */}
              <div className="cta-card-left hidden sm:flex flex-col justify-between absolute bottom-1 left-0 z-20 w-[166px] md:w-[184px] p-3.5 rounded-2xl bg-[#111827]/88 backdrop-blur-xl border border-white/[0.11] shadow-[0_24px_52px_rgba(0,0,0,0.82)]">
                <div>
                  <div className="text-xs font-semibold text-white tracking-[-0.01em] leading-tight">
                    ESP32 Gateway
                  </div>
                  <div className="flex items-center gap-1.5 mt-1 text-[10.5px] text-slate-300">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399] cta-led-pulse shrink-0" />
                    <span>Active</span>
                  </div>
                </div>

                {/* Photorealistic ESP32 DevKit V1 Board + Live Blinking LED */}
                <div className="relative my-2.5 py-1 flex items-center justify-center">
                  <img
                    src="/assets/cta-esp32-board.webp"
                    alt="ESP32 DevKit V1"
                    className="w-full h-auto object-contain drop-shadow-[0_8px_16px_rgba(0,0,0,0.65)]"
                    loading="lazy"
                  />
                  {/* Live blinking status LED overlay on the PCB */}
                  <span
                    aria-hidden="true"
                    className="cta-led-pulse absolute top-[34%] left-[44%] w-2 h-2 rounded-full pointer-events-none"
                    style={{
                      backgroundColor: silk.left,
                      boxShadow: `0 0 10px 2px ${silk.left}`,
                    }}
                  />
                </div>

                {/* Animated Signal Bars + MQTT Connected */}
                <div className="flex items-center gap-1.5 text-[10.5px] text-slate-300 font-medium">
                  <span className="inline-flex items-end gap-[2px] h-3 shrink-0" aria-hidden="true">
                    <span className="w-[2.5px] h-1.5 rounded-full bg-emerald-400" />
                    <span className="w-[2.5px] h-2 rounded-full bg-emerald-400 cta-bar-pulse" />
                    <span
                      className="w-[2.5px] h-3 rounded-full bg-emerald-400 cta-bar-pulse"
                      style={{ animationDelay: '0.35s' }}
                    />
                  </span>
                  <span>MQTT Connected</span>
                </div>
              </div>

              {/* ── BOTTOM-RIGHT FLOATING CARD: DATA BUCKET ── */}
              <div className="cta-card-right hidden sm:flex flex-col justify-between absolute bottom-1 right-0 z-20 w-[176px] md:w-[198px] p-3.5 rounded-2xl bg-[#111827]/88 backdrop-blur-xl border border-white/[0.11] shadow-[0_24px_52px_rgba(0,0,0,0.82)]">
                <div>
                  <div className="text-xs font-semibold text-white tracking-[-0.01em] leading-tight">
                    Data Bucket
                  </div>
                  <div className="flex items-center gap-1.5 mt-1 text-[10.5px] text-slate-400">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: silk.left }}
                    />
                    <span>Sensor Telemetry</span>
                  </div>
                </div>

                {/* Dual-Wave Spline Chart with Subtle Gridlines */}
                <div className="relative my-2.5 h-[62px] w-full overflow-hidden">
                  <svg viewBox="0 0 170 60" className="w-full h-full overflow-visible">
                    <defs>
                      <linearGradient id="ctaWaveTopGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={silk.left} stopOpacity="0.32" />
                        <stop offset="100%" stopColor={silk.left} stopOpacity="0.0" />
                      </linearGradient>
                      <linearGradient id="ctaWaveBotGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#818cf8" stopOpacity="0.24" />
                        <stop offset="100%" stopColor="#818cf8" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>

                    {/* Subtle horizontal reference lines */}
                    <line x1="0" y1="14" x2="170" y2="14" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
                    <line x1="0" y1="32" x2="170" y2="32" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
                    <line x1="0" y1="50" x2="170" y2="50" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />

                    <g className="cta-wave-glide">
                      {/* Top Curve Fill & Stroke */}
                      <path
                        d="M -8 42 C 12 26, 26 24, 46 34 C 66 44, 82 12, 104 14 C 124 16, 136 34, 156 24 C 168 18, 178 14, 188 18 L 188 58 L -8 58 Z"
                        fill="url(#ctaWaveTopGrad)"
                      />
                      <path
                        d="M -8 42 C 12 26, 26 24, 46 34 C 66 44, 82 12, 104 14 C 124 16, 136 34, 156 24 C 168 18, 178 14, 188 18"
                        fill="none"
                        stroke={silk.left}
                        strokeWidth="2"
                        strokeLinecap="round"
                      />

                      {/* Bottom Curve Fill & Stroke */}
                      <path
                        d="M -8 48 C 14 38, 28 38, 48 45 C 68 52, 84 28, 104 30 C 124 32, 138 44, 158 36 C 170 31, 178 28, 188 31 L 188 58 L -8 58 Z"
                        fill="url(#ctaWaveBotGrad)"
                      />
                      <path
                        d="M -8 48 C 14 38, 28 38, 48 45 C 68 52, 84 28, 104 30 C 124 32, 138 44, 158 36 C 170 31, 178 28, 188 31"
                        fill="none"
                        stroke="#818cf8"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                      />
                    </g>
                  </svg>
                </div>

                {/* Legend matching reference: Thermometer Temp. + Droplet Humidity */}
                <div className="flex items-center justify-between text-[10.5px] text-slate-300 font-medium pt-0.5">
                  <span className="inline-flex items-center gap-1">
                    <Thermometer size={12} className="text-rose-400 shrink-0" />
                    <span>Temp.</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Droplet size={11.5} className="text-sky-400 shrink-0" />
                    <span>Humidity</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
