"use client";
import { useEffect, useRef } from "react";
import "./preloader.css";
import { FX } from "@/lib/fx";
import { createCurtainGL, type CurtainGL } from "./curtainGL";

const MIN_HOLD = 3200; // мс до раскрытия, если страница уже загрузилась
const MAX_HOLD = 6000; // не держим дольше, даже если картинки грузятся
const OPEN = 1500; // длительность раскрытия

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const easeIn = (t: number) => t * t * t;
const easeOut = (t: number) => 1 - (1 - t) ** 3;
// затухающая пружина: 0 → 1 с перелётом
const spring = (t: number) => (t <= 0 ? 0 : 1 - Math.exp(-6.5 * t) * Math.cos(11 * t));

export function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const openNow = useRef<() => void>(() => {});

  useEffect(() => {
    const el = root.current;
    const html = document.documentElement;
    if (!el) return;
    let stop: (() => void) | undefined;
    // видео-занавес: грузим только когда заставка действительно играет
    let curtain: CurtainGL | null | undefined;
    const video = el.querySelector<HTMLVideoElement>(".pl-vsrc")!;
    const vcv = el.querySelector<HTMLCanvasElement>(".pl-video")!;
    const onResize = () => curtain?.resize();
    window.addEventListener("resize", onResize);
    const encore = () => {
      if (!FX.encore) return;
      stop?.();
      el.classList.remove("done", "opening");
      el.removeAttribute("style");
      el.querySelectorAll<HTMLElement>("[style]").forEach((n) => n.removeAttribute("style"));
      window.scrollTo({ top: 0 });
      stop = run(true);
    };
    window.addEventListener("ta:encore", encore);
    if (html.dataset.pl !== "skip") stop = run(false);
    return () => {
      stop?.();
      window.removeEventListener("ta:encore", encore);
      window.removeEventListener("resize", onResize);
      curtain?.dispose();
    };

    function run(again: boolean) {
      const host = el!;
      try {
        sessionStorage.setItem("ta-pl", "1");
      } catch {}
      html.dataset.pl = "on";
      const q = <T extends Element = HTMLElement>(s: string) => host.querySelector(s) as unknown as T;
      const page = document.getElementById("page");
      const L = q(".pl-sideL"), R = q(".pl-sideR");
      const halves = [L, R].map((s) => s.querySelector<HTMLElement>(".pl-half")!);
      const val = q(".pl-val"), back = q(".pl-back"), sub = q(".pl-sub"), foot = q(".pl-foot");
      const rope = q(".pl-rope i");
      const bulbs = Array.from(host.querySelectorAll<HTMLElement>(".pl-bulb"));
      const logo = q(".pl-logo"), oval = q(".pl-oval"), heart = q(".l-heart"), star = q(".l-star"), text = q(".l-text");
      const flash = q(".pl-flash");
      const cv = q<HTMLCanvasElement>(".pl-canvas");
      const ctx = cv.getContext("2d")!;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = innerWidth * dpr;
      cv.height = innerHeight * dpr;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      // камея на главной, куда логотип «встанет» после раскрытия
      const cameo = document.querySelector<HTMLElement>(".stage .cameo");
      const medal = document.querySelector<HTMLElement>(".medal img");
      if (cameo) {
        logo.style.width = `${cameo.offsetWidth}px`;
        cameo.style.visibility = "hidden";
      }

      let loaded = document.readyState === "complete";
      const onLoad = () => (loaded = true);
      window.addEventListener("load", onLoad);

      const finish = () => {
        host.classList.add("done");
        delete html.dataset.pl;
        if (page) page.style.transform = page.style.filter = "";
        if (cameo) cameo.style.visibility = "";
      };

      // видео-шторы: пока ролик не готов, работают CSS-шторы
      let vidMode = false;
      if (!reduce && curtain === undefined) {
        curtain = createCurtainGL(vcv, video);
        if (curtain) {
          video.src = "/preloader/curtain.mp4";
          video.load();
        }
      }
      if (curtain && !reduce) {
        video.pause();
        if (video.readyState >= 2) video.currentTime = 0;
      }
      const tryVideo = () => {
        if (curtain && !vidMode && openAt < 0 && video.readyState >= 2) {
          vidMode = true;
          host.classList.add("vid");
        }
      };

      if (reduce) {
        host.style.transition = "opacity .5s";
        logo.style.opacity = "1";
        oval.style.opacity = "1";
        const t = setTimeout(() => {
          host.style.opacity = "0";
          setTimeout(finish, 520);
        }, 900);
        return () => {
          clearTimeout(t);
          window.removeEventListener("load", onLoad);
        };
      }

      const bulbAt = bulbs.map((_, i) => 80 + ((i * 137) % bulbs.length) * (420 / bulbs.length));
      const t0 = performance.now();
      let openAt = -1;
      let raf = 0;
      let prevP = 0;
      let fell = false, hitDone = false;
      const trail: { x: number; y: number }[] = [];
      type Spark = { x: number; y: number; vx: number; vy: number; life: number; s: number };
      const sparks: Spark[] = [];
      let flight: { dx: number; dy: number; k: number } | null = null;
      openNow.current = () => {
        if (openAt < 0 && performance.now() - t0 > 600) openAt = performance.now();
      };

      // где звезда на логотипе (центр солнца в слое), в долях
      const SX = 0.476, SY = 0.545;

      const setHalf = (side: HTMLElement, half: HTMLElement, p: number, dir: 1 | -1, blur: number) => {
        const e = easeInOut(p);
        const ay = lerp(100, -2, e), bx = lerp(100, 10, e), by = lerp(100, 64, e);
        const qx = bx, qy = ay, tail = lerp(100, 7, e);
        const pts: string[] = ["0% 0%", "100% 0%", `100% ${ay}%`];
        for (let i = 1; i <= 14; i++) {
          const t = i / 14;
          const x = (1 - t) ** 2 * 100 + 2 * (1 - t) * t * qx + t * t * bx;
          const y = (1 - t) ** 2 * ay + 2 * (1 - t) * t * qy + t * t * by;
          pts.push(`${x.toFixed(2)}% ${y.toFixed(2)}%`);
        }
        pts.push(`${tail}% 100%`, "0% 100%");
        const poly = dir === 1 ? pts : pts.map((s) => s.replace(/^(-?[\d.]+)%/, (_, n) => `${(100 - Number(n)).toFixed(2)}%`));
        half.style.clipPath = `polygon(${poly.join(",")})`;
        half.style.setProperty("--fold", `${lerp(72, 34, e)}px`);
        side.style.filter = `drop-shadow(0 0 22px #000c)${blur > 0.2 ? ` blur(${blur.toFixed(2)}px)` : ""}`;
      };

      const drawStar = (x: number, y: number, s: number, a: number) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.globalAlpha = a;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const r = i % 2 ? s * 0.35 : s;
          const an = (i * Math.PI) / 4;
          ctx.lineTo(Math.cos(an) * r, Math.sin(an) * r);
        }
        ctx.closePath();
        ctx.fillStyle = "#ffe7a8";
        ctx.shadowColor = "#ffd27a";
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.restore();
      };

      const frame = (now: number) => {
        const t = now - t0;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, innerWidth, innerHeight);

        // сцена 1: рампа и пятно света
        bulbs.forEach((b, i) => b.classList.toggle("on", t > bulbAt[i] && !(t > bulbAt[i] + 60 && t < bulbAt[i] + 110)));
        const glow = again ? 1 : easeOut(clamp((t - 100) / 700));
        host.style.setProperty("--glow", String(glow));
        tryVideo();
        if (vidMode) curtain!.draw(glow);
        host.style.setProperty("--sheen", String(0.5 + 0.5 * Math.sin(t / 700)));
        const breath = Math.sin(t / 520) * 0.35;
        const spot = easeOut(clamp((t - 350) / 650));
        oval.style.opacity = String(spot);
        oval.style.transform = `scale(${lerp(0.82, 1, spot)})`;

        // сцена 2: сердце с пружиной и ударом
        const hs = spring((t - 500) / 1000);
        const beat = Math.exp(-(((t - 1180) / 70) ** 2)) * 0.07 + Math.exp(-(((t - 1330) / 70) ** 2)) * 0.05;
        // сцена 3: удар звезды — сердце приседает
        const squash = Math.exp(-(((t - 2080) / 90) ** 2)) * 0.06;
        heart.style.opacity = String(clamp((t - 500) / 200));
        heart.style.transform = `scale(${(hs * (1 + beat) * (1 + squash)).toFixed(4)}, ${(hs * (1 + beat) * (1 - squash)).toFixed(4)})`;

        // сцена 3: падающая звезда по дуге из правого верхнего угла
        const lr = logo.getBoundingClientRect();
        const sx = lr.left + lr.width * SX, sy = lr.top + lr.height * SY; // куда падает (экран)
        const fk = clamp((t - 1350) / 700);
        if (fk > 0 && fk < 1) {
          if (!fell) fell = true;
          const e = 1 - (1 - fk) ** 2.2; // быстро влетает, тормозит у сердца
          const x0 = innerWidth + 80, y0 = -120;
          const cxp = (x0 + sx) / 2 + 120, cyp = Math.min(y0, sy) + 40;
          const x = (1 - e) ** 2 * x0 + 2 * (1 - e) * e * cxp + e * e * sx;
          const y = (1 - e) ** 2 * y0 + 2 * (1 - e) * e * cyp + e * e * sy;
          const sc = lerp(0.35, 1, e);
          const rot = (1 - e) * 540;
          star.style.opacity = "1";
          star.style.transform = `translate(${x - sx}px, ${y - sy}px) rotate(${rot}deg) scale(${sc})`;
          star.style.filter = `drop-shadow(0 0 ${lerp(24, 6, e)}px #ffd27a)`;
          trail.push({ x, y });
          if (trail.length > 26) trail.shift();
          if (Math.random() < 0.8) sparks.push({ x, y, vx: (Math.random() - 0.3) * 1.5, vy: -Math.random() * 1.2, life: 1, s: 2 + Math.random() * 3 });
        } else if (fk >= 1) {
          star.style.opacity = "1";
          star.style.transform = "";
          star.style.filter = "";
          if (trail.length) trail.shift();
          if (!hitDone) {
            hitDone = true;
            for (let i = 0; i < 34; i++) {
              const a = (i / 34) * Math.PI * 2;
              const v = 2 + Math.random() * 4;
              sparks.push({ x: sx, y: sy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, s: 2 + Math.random() * 4 });
            }
          }
        }
        // хвост падающей звезды
        if (trail.length > 1) {
          for (let i = 1; i < trail.length; i++) {
            const k = i / trail.length;
            ctx.strokeStyle = `rgba(255,${200 + 30 * k},${120 + 60 * k},${(k * 0.85).toFixed(3)})`;
            ctx.lineWidth = 1 + k * 7;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(trail[i - 1].x, trail[i - 1].y);
            ctx.lineTo(trail[i].x, trail[i].y);
            ctx.stroke();
          }
        }
        // вспышка от удара и лёгкая встряска логотипа
        const fl = clamp((t - 2050) / 450);
        flash.style.opacity = String(fl > 0 && fl < 1 ? (1 - fl) * 0.9 : 0);
        flash.style.transform = `scale(${lerp(0.2, 1.6, easeOut(fl))})`;
        const shake = fl > 0 && fl < 0.5 ? Math.sin(fl * 60) * (1 - fl * 2) * 4 : 0;

        // сцена 4: название проявляется шторкой и наводится резкость
        const tw = easeInOut(clamp((t - 2250) / 750));
        text.style.setProperty("--wipe", `${(tw * 130 - 15).toFixed(1)}%`);
        text.style.filter = tw < 1 ? `blur(${((1 - tw) * 5).toFixed(2)}px)` : "";
        text.style.opacity = String(clamp((t - 2250) / 150));
        if (tw > 0 && tw < 1 && Math.random() < 0.7) {
          const ex = lr.left + lr.width * (0.08 + 0.84 * tw), ey = lr.top + lr.height * (0.2 + Math.random() * 0.6);
          sparks.push({ x: ex, y: ey, vx: Math.random() - 0.5, vy: -0.5 - Math.random(), life: 0.9, s: 2 + Math.random() * 2 });
        }
        oval.style.setProperty("--frame", String(easeOut(clamp((t - 2300) / 600))));
        sub.style.opacity = String(openAt < 0 ? clamp((t - 3000) / 400) : 0);

        const imgs = Array.from(document.images);
        const share = imgs.length ? imgs.filter((i) => i.complete).length / imgs.length : 1;
        const hold = MIN_HOLD;
        rope.style.width = `${(openAt < 0 ? Math.min(clamp(t / hold), loaded ? 1 : 0.4 + 0.55 * share) : 1) * 100}%`;
        if (openAt < 0 && ((loaded && t > hold) || t > MAX_HOLD)) openAt = now;

        // искры
        for (let i = sparks.length - 1; i >= 0; i--) {
          const p = sparks[i];
          p.x += p.vx; p.y += p.vy; p.vy += 0.06; p.vx *= 0.98; p.life -= 0.025;
          if (p.life <= 0) { sparks.splice(i, 1); continue; }
          drawStar(p.x, p.y, p.s * p.life, p.life);
        }

        if (openAt < 0) {
          halves.forEach((h, i) => setHalf(i ? R : L, h, 0, i ? -1 : 1, 0));
          L.style.transform = `skewX(${breath}deg)`;
          R.style.transform = `skewX(${-breath}deg)`;
          logo.style.transform = `translate(-50%, -50%) translate(${shake.toFixed(2)}px, 0) scale(var(--big))`;
          if (page) {
            page.style.transform = "scale(1.06)";
            page.style.filter = "blur(8px) brightness(.6)";
          }
        } else {
          if (!host.classList.contains("opening")) {
            host.classList.add("opening");
            if (vidMode) {
              video.currentTime = 0;
              video.play().catch(() => {
                vidMode = false;
                host.classList.remove("vid");
              });
            }
            // куда лететь: камея на главной или медальон в шапке; страницу на миг возвращаем к масштабу 1
            const prevT = page?.style.transform ?? "";
            if (page) page.style.transform = "";
            const target = (cameo ?? medal)?.getBoundingClientRect();
            if (page) page.style.transform = prevT;
            logo.style.transform = "translate(-50%, -50%)";
            const me = logo.getBoundingClientRect();
            if (target) {
              flight = {
                dx: target.left + target.width / 2 - (me.left + me.width / 2),
                dy: target.top + target.height / 2 - (me.top + me.height / 2),
                k: target.width / me.width,
              };
            }
          }
          const o = now - openAt;
          const p = clamp((o - 80) / 1000);
          const v = Math.abs(p - prevP) * 60;
          prevP = p;
          const exit = easeIn(clamp((o - 950) / 520));
          halves.forEach((h, i) => setHalf(i ? R : L, h, p, i ? -1 : 1, Math.min(4, v * 2.5 + exit * 5)));
          foot.style.opacity = String(1 - exit);
          L.style.transform = `translateX(${-exit * 60}%) translateY(${-exit * 8}%)`;
          R.style.transform = `translateX(${exit * 60}%) translateY(${-exit * 8}%)`;
          val.style.transform = `translateY(${-easeIn(clamp((o - 650) / 650)) * 160}%)`;
          back.style.opacity = String(1 - easeOut(clamp((o - 100) / 700)));
          host.style.background = `rgba(18,2,4,${(0.56 * (1 - clamp(o / 500))).toFixed(3)})`;
          // сцена 5: логотип по дуге встаёт на своё место
          const fk2 = easeInOut(clamp((o - 150) / 1150));
          const big = parseFloat(getComputedStyle(logo).getPropertyValue("--big")) || 1;
          if (flight) {
            const arc = Math.sin(fk2 * Math.PI) * -40;
            const sc = lerp(big, flight.k, fk2);
            logo.style.transform = `translate(-50%, -50%) translate(${(flight.dx * fk2).toFixed(1)}px, ${(flight.dy * fk2 + arc).toFixed(1)}px) scale(${sc.toFixed(4)})`;
            oval.style.boxShadow = `0 ${lerp(30, 18, fk2)}px ${lerp(80, 40, fk2)}px #000a`;
          } else {
            logo.style.transform = `translate(-50%, -50%) translateY(${-fk2 * 120}vh) scale(${big})`;
          }
          const cam = easeOut(clamp((o - 200) / 1150));
          if (page) {
            page.style.transform = cam >= 1 ? "" : `scale(${lerp(1.06, 1, cam).toFixed(4)})`;
            page.style.filter = cam >= 1 ? "" : `blur(${lerp(8, 0, cam).toFixed(2)}px) brightness(${lerp(0.6, 1, cam).toFixed(3)})`;
          }
          const vidBusy = vidMode && !video.ended && o < 3200;
          if (o > Math.max(OPEN, 1320) && !vidBusy) {
            finish();
            return;
          }
        }
        raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
      return () => {
        cancelAnimationFrame(raf);
        window.removeEventListener("load", onLoad);
        if (cameo) cameo.style.visibility = "";
      };
    }
  }, []);

  return (
    <div className="pl" ref={root} aria-label="Заставка Театр Абсурда">
      <div className="pl-back" />
      <div className="pl-sideL"><div className="pl-half"><span className="pl-trim" /></div></div>
      <div className="pl-sideR"><div className="pl-half"><span className="pl-trim" /></div></div>
      <canvas className="pl-video" aria-hidden="true" />
      <video className="pl-vsrc" muted playsInline preload="none" aria-hidden="true" />
      <div className="pl-val"><span className="pl-fringe" /></div>
      <div className="pl-logo">
        <div className="pl-oval" />
        <div className="pl-art">
          <img className="l-heart" src="/brand/logo-heart.svg" alt="" />
          <img className="l-star" src="/brand/logo-star.png" alt="" />
          <img className="l-text" src="/brand/logo-text.png" alt="Театр Абсурда" />
          <span className="pl-flash" />
        </div>
      </div>
      <canvas className="pl-canvas" aria-hidden="true" />
      <div className="pl-sub">представление начинается</div>
      <div className="pl-rope"><i /></div>
      <div className="pl-ui">
        <button type="button" onClick={() => openNow.current()}>Пропустить</button>
      </div>
      <div className="pl-foot">
        {Array.from({ length: 14 }, (_, i) => <span key={i} className="pl-bulb" />)}
      </div>
    </div>
  );
}
