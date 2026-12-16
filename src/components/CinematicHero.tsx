import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { HIGGS_ASSETS, TRAINING_PACKAGES, type TrainingPackage } from '../data/formaData';

interface CinematicHeroProps {
  onSelectPackage: (pkg: TrainingPackage) => void;
  onOpenTrial: (intent: 'trial' | 'tour' | 'coach') => void;
  onExploreServices: () => void;
}

const KEYS: [number, number][] = [
  [0, 0],
  [4.3, 3.62],
  [6.0, 3.95],
  [7.0, 4.3],
  [7.6, 4.45],
  [8.6, 5.96],
  [9.8, 6.12],
];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lin = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
const easeIn = (x: number) => x * x * x;
const easeIO = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

function mapReelToFilm(T: number): number {
  if (T <= KEYS[0][0]) return KEYS[0][1];
  for (let i = 1; i < KEYS.length; i++) {
    const [t0, f0] = KEYS[i - 1];
    const [t1, f1] = KEYS[i];
    if (T <= t1) {
      const k = (T - t0) / (t1 - t0);
      return f0 + (f1 - f0) * k;
    }
  }
  return KEYS[KEYS.length - 1][1];
}

function showEl(
  el: HTMLElement | null,
  opacity: number,
  transform: string,
  blurPx = 0
) {
  if (!el) return;
  const op = clamp(opacity, 0, 1);
  if (op < 0.01) {
    el.style.opacity = '0';
    el.style.visibility = 'hidden';
    return;
  }
  el.style.visibility = 'visible';
  el.style.opacity = op.toFixed(4);
  el.style.transform = transform;
  el.style.filter = blurPx > 0.12 ? `blur(${blurPx.toFixed(2)}px)` : 'none';
}

function createFilmWorkerSource(filmUrl: string): string {
  return `
    importScripts('https://cdn.jsdelivr.net/npm/mp4box@0.5.2/dist/mp4box.all.min.js');

    (async () => {
      try {
        if (typeof VideoDecoder === 'undefined' || typeof OffscreenCanvas === 'undefined') {
          self.postMessage({ type: 'unsupported' });
          return;
        }

        const resp = await fetch(${JSON.stringify(filmUrl)}, { mode: 'cors' });
        if (!resp.ok) throw new Error('HTTP ' + resp.status);
        const buf = await resp.arrayBuffer();
        buf.fileStart = 0;

        const mp4 = MP4Box.createFile();
        const canvas = new OffscreenCanvas(1280, 720);
        const ctx = canvas.getContext('2d');

        let frameIndex = 0;
        let encodeChain = Promise.resolve();
        let decoder = null;
        let totalSamples = 0;
        let samplesQueued = 0;

        mp4.onError = (err) => {
          self.postMessage({ type: 'error', message: String(err) });
        };

        mp4.onReady = (info) => {
          const track = info.videoTracks && info.videoTracks[0];
          if (!track) {
            self.postMessage({ type: 'error', message: 'No video track' });
            return;
          }

          let description;
          try {
            const trak = mp4.getTrackById(track.id);
            const entry = trak.mdia.minf.stbl.stsd.entries[0];
            const box = entry.avcC || entry.hvcC || entry.vpcC || entry.av1C;
            if (box) {
              const stream = new DataStream(undefined, 0, DataStream.BIG_ENDIAN);
              box.write(stream);
              description = new Uint8Array(stream.buffer, 8);
            }
          } catch (e) {
            description = undefined;
          }

          totalSamples = track.nb_samples || 154;
          const durationSec = track.duration / track.timescale;
          const fps = durationSec > 0 ? totalSamples / durationSec : 25;

          self.postMessage({ type: 'meta', n: totalSamples, fps });

          decoder = new VideoDecoder({
            output: (frame) => {
              const idx = frameIndex++;
              ctx.drawImage(frame, 0, 0, 1280, 720);
              frame.close();
              encodeChain = encodeChain
                .then(() => canvas.convertToBlob({ type: 'image/jpeg', quality: 0.86 }))
                .then((blob) => {
                  self.postMessage({ type: 'frame', i: idx, blob });
                })
                .catch(() => {});
            },
            error: (err) => {
              self.postMessage({ type: 'error', message: String(err) });
            },
          });

          const config = {
            codec: track.codec,
            codedWidth: track.video ? track.video.width : 1920,
            codedHeight: track.video ? track.video.height : 1080,
          };
          if (description) config.description = description;

          decoder.configure(config);
          mp4.setExtractionOptions(track.id, null, { nbSamples: 1e6 });
          mp4.start();
        };

        mp4.onSamples = (_id, _user, samples) => {
          if (!decoder) return;
          for (const s of samples) {
            const ts = Math.round((s.cts * 1e6) / s.timescale);
            const dur = Math.round((s.duration * 1e6) / s.timescale);
            decoder.decode(
              new EncodedVideoChunk({
                type: s.is_sync ? 'key' : 'delta',
                timestamp: ts,
                duration: dur,
                data: s.data,
              })
            );
            samplesQueued++;
          }
          if (samplesQueued >= totalSamples) {
            decoder
              .flush()
              .then(() => encodeChain)
              .then(() => {
                self.postMessage({ type: 'done' });
                try { decoder.close(); } catch (_) {}
              })
              .catch(() => {});
          }
        };

        mp4.appendBuffer(buf);
        mp4.flush();
      } catch (err) {
        self.postMessage({ type: 'error', message: String(err) });
      }
    })();
  `;
}

export default function CinematicHero({
  onSelectPackage,
  onOpenTrial,
  onExploreServices,
}: CinematicHeroProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const plateRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLDivElement>(null);

  const signARef = useRef<HTMLDivElement>(null);
  const signBRef = useRef<HTMLDivElement>(null);
  const wallRef = useRef<HTMLDivElement>(null);
  const zoneRef = useRef<HTMLDivElement>(null);
  const plansRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([null, null, null]);

  const s1Ref = useRef<HTMLDivElement>(null);
  const s2Ref = useRef<HTMLDivElement>(null);
  const arrowsRef = useRef<HTMLDivElement>(null);
  const dotsRef = useRef<HTMLDivElement>(null);
  const dot0Ref = useRef<HTMLButtonElement>(null);
  const dot1Ref = useRef<HTMLButtonElement>(null);

  const [zoneOpen, setZoneOpen] = useState(false);
  const [eliteLift, setEliteLift] = useState(false);
  const [filmReady, setFilmReady] = useState(false);
  const [plateHidden, setPlateHidden] = useState(false);

  const slideManualRef = useRef<number | null>(null);
  const currentTRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d') ?? null;

    const frames: (Blob | undefined)[] = [];
    const bitmaps = new Map<number, ImageBitmap>();
    const pending = new Set<number>();
    const LRU_MAX = 36;

    let fps = 25;
    let totalFrames = 154;
    let firstFrameDrawn = false;
    let lastDrawKey = '';
    let lastFrameIdx = 0;

    let worker: Worker | null = null;
    let workerUrl: string | null = null;

    const evictIfNeeded = (anchor: number) => {
      while (bitmaps.size >= LRU_MAX) {
        let farKey = -1;
        let farDist = -1;
        for (const k of bitmaps.keys()) {
          const d = Math.abs(k - anchor);
          if (d > farDist) {
            farDist = d;
            farKey = k;
          }
        }
        if (farKey === -1) break;
        const bm = bitmaps.get(farKey);
        bm?.close();
        bitmaps.delete(farKey);
      }
    };

    const requestBitmap = (idx: number, anchor: number) => {
      if (idx < 0 || idx >= totalFrames) return;
      if (bitmaps.has(idx) || pending.has(idx)) return;
      const blob = frames[idx];
      if (!blob) return;
      pending.add(idx);
      createImageBitmap(blob)
        .then((bm) => {
          pending.delete(idx);
          evictIfNeeded(anchor);
          bitmaps.set(idx, bm);
          if (!firstFrameDrawn && idx === 0 && ctx) {
            ctx.globalAlpha = 1;
            ctx.drawImage(bm, 0, 0, 1280, 720);
            firstFrameDrawn = true;
            lastDrawKey = '0:0';
            setFilmReady(true);
          }
        })
        .catch(() => {
          pending.delete(idx);
        });
    };

    if (typeof Worker !== 'undefined' && typeof VideoDecoder !== 'undefined') {
      try {
        const src = createFilmWorkerSource(HIGGS_ASSETS.film);
        const blob = new Blob([src], { type: 'application/javascript' });
        workerUrl = URL.createObjectURL(blob);
        worker = new Worker(workerUrl);

        worker.onmessage = (e: MessageEvent) => {
          const msg = e.data;
          if (!msg) return;
          if (msg.type === 'meta') {
            totalFrames = msg.n || 154;
            fps = msg.fps || 25;
          } else if (msg.type === 'frame') {
            frames[msg.i] = msg.blob;
            if (msg.i === 0) {
              requestBitmap(0, 0);
            }
          }
        };
      } catch {
        // Fallback smoothly keeps the plate image visible
      }
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let target = 0;
    let p = 0;
    let slideMix = 0;
    let lastTime = performance.now();
    let rafId = 0;

    const readScrollTarget = () => {
      const track = trackRef.current;
      if (!track) return 0;
      const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
      const y = window.scrollY - track.offsetTop;
      return clamp(y / maxScroll, 0, 1);
    };

    target = readScrollTarget();
    p = target;

    const onScroll = () => {
      target = readScrollTarget();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    const render = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const prevP = p;
      if (reducedMotion) {
        p = target;
      } else {
        p += (target - p) * (1 - Math.exp(-dt * 7));
      }

      const T = p * 9.8;
      currentTRef.current = T;
      const scrollDir = p >= prevP ? 1 : -1;

      // 1. Film frame-exact scrubbing with neighbouring cross-blend
      const fTime = mapReelToFilm(T);
      const xFrame = clamp(fTime * fps, 0, Math.max(0, totalFrames - 1));
      const i0 = Math.floor(xFrame);
      const i1 = Math.min(totalFrames - 1, i0 + 1);
      const alpha = xFrame - i0;

      // Request window i0-2 .. i0+6 biased in scroll direction
      if (scrollDir >= 0) {
        for (let k = i0; k <= i0 + 6; k++) requestBitmap(k, i0);
        for (let k = i0 - 1; k >= i0 - 2; k--) requestBitmap(k, i0);
      } else {
        for (let k = i0; k >= i0 - 6; k--) requestBitmap(k, i0);
        for (let k = i0 + 1; k <= i0 + 2; k++) requestBitmap(k, i0);
      }

      if (ctx) {
        let b0 = bitmaps.get(i0);
        if (!b0) {
          // Nearest decoded bitmap fallback so fast scrubs never blank out
          let bestDist = Infinity;
          for (const [k, bm] of bitmaps.entries()) {
            const d = Math.abs(k - i0);
            if (d < bestDist) {
              bestDist = d;
              b0 = bm;
            }
          }
        }
        const b1 = bitmaps.get(i1);
        const drawKey = `${i0}:${Math.round(alpha * 100)}:${b0 ? 1 : 0}:${b1 ? 1 : 0}`;
        if (b0 && drawKey !== lastDrawKey) {
          ctx.globalAlpha = 1;
          ctx.drawImage(b0, 0, 0, 1280, 720);
          if (b1 && alpha > 0.005) {
            ctx.globalAlpha = alpha;
            ctx.drawImage(b1, 0, 0, 1280, 720);
            ctx.globalAlpha = 1;
          }
          lastDrawKey = drawKey;
          lastFrameIdx = i0;
          if (!firstFrameDrawn) {
            firstFrameDrawn = true;
            setFilmReady(true);
          }
        }
      }

      // Subtle motion on fallback plate if film hasn't decoded yet
      if (!firstFrameDrawn && plateRef.current) {
        const plateScale = 1 + p * 0.14;
        plateRef.current.style.transform = `translate(-50%, -50%) scale(${plateScale.toFixed(4)})`;
      }

      // 2. Scene 1600x900 cover-fit & visible-frame clamp
      const iw = window.innerWidth;
      const ih = window.innerHeight;
      const S = Math.max(iw / 1600, ih / 900);
      if (sceneRef.current) {
        sceneRef.current.style.transform = `translate(${(-800 * S).toFixed(2)}px, ${(-450 * S).toFixed(2)}px) scale(${S.toFixed(5)})`;
      }

      const VW = iw / S;
      const VX0 = 800 - VW / 2;
      const narrow = VW < 760;
      const tight = VW < 560;
      const fx = (x: number, w: number, pad = 24) =>
        Math.min(Math.max(x, VX0 + pad), VX0 + VW - w - pad);

      // 3. Screen-space Hero Headline ("الأقوى / يبدأ / هنا.")
      const hOut = easeIn(lin(T, 0.25, 1.15));
      showEl(
        heroRef.current,
        1 - hOut,
        `translate3d(0, ${(hOut * 42).toFixed(1)}px, 0) scale(${(1 + hOut * 0.06).toFixed(4)})`,
        hOut * 8
      );

      // Subtle scroll cue only near T = 0
      if (scrollHintRef.current) {
        const hintOp = 1 - lin(T, 0.08, 0.45);
        scrollHintRef.current.style.opacity = hintOp.toFixed(3);
        scrollHintRef.current.style.visibility = hintOp < 0.02 ? 'hidden' : 'visible';
      }

      // 4. Hanging Signs (perspective fly-past)
      const VPx = 800;
      const VPy = 455;
      const turn = easeIO(lin(T, 2.8, 4.3));

      const placeSign = (
        el: HTMLDivElement | null,
        q: number,
        offX: number,
        offY: number,
        basePx: number,
        fadeIn: number
      ) => {
        if (!el) return;
        const s = 1 / Math.max(0.06, 1 - q);
        const x = VPx + turn * 900 + offX * s;
        const y = VPy + offY * s;
        const blur = Math.max(0, s - 2.6) * 1.6;
        const op = clamp(fadeIn) * (1 - lin(s, 5.5, 9));
        el.style.fontSize = `${basePx}px`;
        showEl(
          el,
          op,
          `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) translate(-50%, -50%) scale(${s.toFixed(4)})`,
          blur / s
        );
      };

      placeSign(signARef.current, easeIn(lin(T, 0, 1.65)) * 0.93, 0, -70, 42, 1);
      placeSign(
        signBRef.current,
        mix(-1.4, 0.93, easeIn(lin(T, 1.5, 3.4))),
        0,
        -60,
        36,
        lin(T, 1.5, 1.9)
      );

      // 5. Wall Slogan ("كل تكرار.") right of the rack
      const wIn = easeOut(lin(T, 3.3, 4.2));
      const wOut = easeIn(lin(T, 6.0, 6.6));
      const wallW = wallRef.current?.offsetWidth || 260;
      showEl(
        wallRef.current,
        wIn * (1 - wOut) * 0.92,
        `translate(${(fx(1040, wallW) - wOut * 420 + (1 - wIn) * 260).toFixed(1)}px, 175px) perspective(900px) rotateY(-10deg)`,
        (1 - wIn) * 6 + wOut * 8
      );

      // 6. Glass Strength Zone Card (left of the rack)
      const zIn = easeOut(lin(T, 3.95, 4.3));
      const zOut = lin(T, 5.95, 6.3);
      const zVis = zIn * (1 - zOut);
      showEl(
        zoneRef.current,
        zVis,
        `translate(${(fx(170, 340) - zOut * 160).toFixed(1)}px, ${narrow ? 390 : 330}px) perspective(1000px) rotateY(16deg) scale(${(0.94 + 0.06 * zIn).toFixed(4)})`,
        (1 - zIn) * 10 + zOut * 12
      );
      if (zoneRef.current) {
        zoneRef.current.style.pointerEvents = zVis > 0.5 ? 'auto' : 'none';
      }

      // 7. Receding Fan of 3 Membership Cards over the rack
      const pOut = easeIn(lin(T, 7.35, 7.95));
      const pw = tight ? 440 : 692;
      const pfit = Math.min(1, Math.max(0.45, (VW - 100) / pw));
      if (plansRef.current) {
        plansRef.current.classList.toggle('tight', tight);
        plansRef.current.style.transform = `translate(${(fx(250, pw * pfit, 20) - pOut * 40).toFixed(1)}px, ${(250 + pOut * 60 + (1 - pfit) * 120).toFixed(1)}px) scale(${(pfit * (1 - pOut * 0.45)).toFixed(4)})`;
        const plansActive = T > 6.4 && T < 7.4;
        plansRef.current.style.pointerEvents = plansActive ? 'auto' : 'none';
        if (!plansActive) {
          setEliteLift((prev) => (prev ? false : prev));
        }
      }

      const starts = [6.15, 6.35, 6.75];
      const scales = [0.78, 0.89, 1];
      const cardFadeOut = 1 - lin(T, 7.6, 7.95);
      for (let i = 0; i < 3; i++) {
        const k = easeOut(lin(T, starts[i], starts[i] + 0.3));
        const sc = scales[i];
        showEl(
          cardRefs.current[i],
          k * cardFadeOut,
          `perspective(1200px) rotateY(-16deg) translateY(${((1 - k) * 30).toFixed(1)}px) scale(${sc})`,
          (1 - k) * 12
        );
      }

      // 8. Overview Slides over Overhead Cutaway (T = 7.7 - 9.8)
      const oIn = easeOut(lin(T, 7.7, 8.1));
      const autoSlide = lin(T, 8.85, 9.3);
      if (T < 8.8) {
        slideManualRef.current = null;
      }
      const goal = slideManualRef.current !== null ? slideManualRef.current : autoSlide;
      if (reducedMotion || slideManualRef.current === null) {
        slideMix = goal;
      } else {
        slideMix += (goal - slideMix) * 0.12;
      }

      const sm = clamp(slideMix, 0, 1);
      const s1Op = oIn * (1 - sm);
      const s2Op = oIn * sm;

      showEl(
        s1Ref.current,
        s1Op,
        `translateY(-50%) scale(${(1.25 - 0.25 * oIn).toFixed(4)})`,
        (1 - oIn) * 14 + sm * 10
      );
      if (s1Ref.current) {
        s1Ref.current.style.pointerEvents = s1Op > 0.45 ? 'auto' : 'none';
      }

      showEl(s2Ref.current, s2Op, 'translateY(-50%)', (1 - sm) * 10);
      if (s2Ref.current) {
        s2Ref.current.style.pointerEvents = s2Op > 0.45 ? 'auto' : 'none';
      }

      const arrowsOp = lin(T, 8.75, 9.0);
      if (arrowsRef.current) {
        arrowsRef.current.style.opacity = arrowsOp.toFixed(3);
        arrowsRef.current.style.visibility = arrowsOp < 0.02 ? 'hidden' : 'visible';
      }
      if (dotsRef.current) {
        dotsRef.current.style.opacity = oIn.toFixed(3);
        dotsRef.current.style.visibility = oIn < 0.02 ? 'hidden' : 'visible';
      }
      if (dot0Ref.current && dot1Ref.current) {
        dot0Ref.current.classList.toggle('active', sm < 0.5);
        dot1Ref.current.classList.toggle('active', sm >= 0.5);
      }

      void lastFrameIdx;
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (worker) worker.terminate();
      if (workerUrl) URL.revokeObjectURL(workerUrl);
      for (const bm of bitmaps.values()) {
        bm.close();
      }
      bitmaps.clear();
    };
  }, []);

  const handleAdvanceBeat = () => {
    const track = trackRef.current;
    if (!track) return;
    const T = currentTRef.current;
    const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
    const beatStops = [4.95, 6.95, 8.35, 9.55];
    const nextBeat = beatStops.find((b) => b > T + 0.35);

    if (nextBeat !== undefined) {
      const targetY = track.offsetTop + (nextBeat / 9.8) * maxScroll;
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    } else {
      onExploreServices();
    }
  };

  return (
    <section
      id="hero-track"
      ref={trackRef}
      className="hero-track"
      aria-label="جولة FORMA السينمائية ثلاثية الأبعاد"
    >
      <div className="stage-sticky">
        {/* Background Poster Plate (hidden after film canvas fades in) */}
        {!plateHidden && (
          <div
            ref={plateRef}
            className="stage-media stage-plate"
            style={{ backgroundImage: `url(${HIGGS_ASSETS.plate})` }}
            aria-hidden="true"
          />
        )}

        {/* Frame-Exact WebCodecs Scrubbing Canvas */}
        <canvas
          ref={canvasRef}
          width={1280}
          height={720}
          className={`stage-media stage-film ${filmReady ? 'ready' : ''}`}
          onTransitionEnd={() => {
            if (filmReady) setPlateHidden(true);
          }}
        />

        {/* Atmospheric Espresso Vignette */}
        <div className="stage-vignette" aria-hidden="true" />

        {/* 1600x900 Cover-Fit 3D Film-Aligned Scene Layer */}
        <div ref={sceneRef} className="scene-layer">
          {/* Sign A: Hanging overhead at start of aisle */}
          <div ref={signARef} className="scene-sign" aria-hidden="true">
            فورما
            <small>للأداء الرياضي</small>
          </div>

          {/* Sign B: Second hanging sign deeper in aisle */}
          <div ref={signBRef} className="scene-sign" aria-hidden="true">
            اكسب
            <br />
            كل تكرار.
          </div>

          {/* Wall Slogan right of squat rack */}
          <div ref={wallRef} className="scene-wall" aria-hidden="true">
            كل
            <br />
            تكرار.
          </div>

          {/* Frosted Glass Strength Zone Card (left of rack) */}
          <div
            ref={zoneRef}
            className={`scene-zone glass ${zoneOpen ? 'open' : ''}`}
            onMouseEnter={() => setZoneOpen(true)}
            onMouseLeave={() => setZoneOpen(false)}
            onClick={() => setZoneOpen((v) => !v)}
          >
            <h3>
              منطقة
              <br />
              القوة
            </h3>
            <p>
              منصات أولمبية معايرة، أوزان احترافية، ومدربون معتمدون على أرض الصالة كل ساعة.
            </p>
            <div className="zone-more">
              <div className="zone-more-inner">
                <div className="zone-kicker">ابدأ برنامجك التدريبي اليوم</div>
              </div>
            </div>
            <div className="zone-actions">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onExploreServices();
                }}
                className="btn-apricot h-[38px] px-[18px] text-[14px]"
              >
                استكشف
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenTrial('coach');
                }}
                className="btn-outline-light zone-coach-btn h-[38px] px-[16px] text-[13.5px]"
              >
                احجز مدربك
              </button>
            </div>
          </div>

          {/* Receding 3D Fan of 3 Membership Cards */}
          <div ref={plansRef} className="scene-plans">
            {TRAINING_PACKAGES.map((pkg, idx) => {
              const isElite = pkg.tierKey === 'elite';
              const isPro = pkg.tierKey === 'pro';
              return (
                <div
                  key={pkg.id}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  className={`scene-plan-card glass ${
                    isElite ? 'plan-elite' : isPro ? 'plan-pro' : ''
                  } ${isElite && eliteLift ? 'lift' : ''}`}
                  onMouseEnter={() => {
                    if (isElite) setEliteLift(true);
                  }}
                  onMouseLeave={() => {
                    if (isElite) setEliteLift(false);
                  }}
                >
                  <div
                    className="plan-ph"
                    style={{ backgroundPosition: pkg.spritePos }}
                    aria-hidden="true"
                  />
                  <h4>{pkg.name}</h4>
                  <div className="plan-sub">{pkg.subtitle}</div>
                  <p>{pkg.shortDesc}</p>
                  <button
                    type="button"
                    onClick={() => onSelectPackage(pkg)}
                    className={`${
                      isPro ? 'btn-outline-light' : 'btn-apricot'
                    } w-full h-[38px] text-[13.5px]`}
                  >
                    {pkg.ctaLabel}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Screen-Space Angled Hero Display Headline (Ruq'ah Calligraphy) */}
        <div ref={heroRef} className="hero-headline-box">
          <h1>
            الأقوى
            <br />
            يبدأ
            <br />
            هنا.
          </h1>
        </div>

        {/* Subtle Initial Scroll Cue */}
        <div
          ref={scrollHintRef}
          className="absolute bottom-7 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1.5 pointer-events-none select-none"
        >
          <span className="text-[13px] font-medium text-[#E8B48A]/90 tracking-wide">
            مرّر للأسفل للاستكشاف
          </span>
          <ChevronDown className="w-4 h-4 text-[#E8B48A] animate-bounce" />
        </div>

        {/* Overview Slides over Overhead Cutaway (T = 7.7 - 9.8s) */}
        <div className="overview-stage">
          <div ref={s1Ref} className="overview-slide" style={{ opacity: 0, visibility: 'hidden' }}>
            <h2 className="slide1-title">
              تجاوز
              <br />
              الأمس.
            </h2>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => onOpenTrial('trial')}
                className="btn-outline-light h-[48px] px-7 text-[16px]"
              >
                ابدأ تجربتك المجانية
              </button>
              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById('packages');
                  el?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="btn-apricot h-[48px] px-7 text-[16px]"
              >
                تصفّح باقات التدريب
              </button>
            </div>
          </div>

          <div ref={s2Ref} className="overview-slide" style={{ opacity: 0, visibility: 'hidden' }}>
            <p className="slide2-lead">
              استكشف كل منطقة في FORMA
              <br />
              قبل زيارتك الأولى للنادي.
            </p>
            <h2 className="slide2-title">احجز جولة مجانية</h2>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => onOpenTrial('tour')}
                className="btn-apricot h-[48px] px-8 text-[16px]"
              >
                ابدأ التجربة المجانية
              </button>
              <button
                type="button"
                onClick={onExploreServices}
                className="btn-outline-light h-[48px] px-7 text-[16px]"
              >
                اكتشف الخدمات والباقات
              </button>
            </div>
          </div>
        </div>

        {/* Overview Prev / Next Arrows */}
        <div
          ref={arrowsRef}
          className="overview-arrows"
          style={{ opacity: 0, visibility: 'hidden' }}
        >
          <button
            type="button"
            className="overview-arrow-btn"
            aria-label="الشريحة السابقة"
            onClick={() => {
              slideManualRef.current = 0;
            }}
          >
            <ChevronRight className="w-5 h-5" />
          </button>
          <button
            type="button"
            className="overview-arrow-btn"
            aria-label="الشريحة التالية"
            onClick={() => {
              slideManualRef.current = 1;
            }}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        </div>

        {/* Overview Slide Progress Bars */}
        <div
          ref={dotsRef}
          className="overview-dots"
          style={{ opacity: 0, visibility: 'hidden' }}
        >
          <button
            ref={dot0Ref}
            type="button"
            className="overview-dot-bar active"
            aria-label="الشريحة الأولى"
            onClick={() => {
              slideManualRef.current = 0;
            }}
          />
          <button
            ref={dot1Ref}
            type="button"
            className="overview-dot-bar"
            aria-label="الشريحة الثانية"
            onClick={() => {
              slideManualRef.current = 1;
            }}
          />
        </div>

        {/* Bottom-Left Apricot Quick-Beat Action Dot */}
        <button
          type="button"
          onClick={handleAdvanceBeat}
          className="stage-action-dot"
          title="الانتقال إلى المحطة التالية"
          aria-label="الانتقال إلى المحطة التالية في الجولة"
        >
          <ChevronDown className="w-4 h-4 stroke-[2.5]" />
        </button>
      </div>
    </section>
  );
}
