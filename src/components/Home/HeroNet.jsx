import React, { useEffect, useRef } from "react";
import { isLitePerf } from "../../perf";

// Light 2D "network" behind the hero (inspired by kbachdigital.com).
// Replaces the three.js scene: no WebGL, ~30 dots, 24 fps cap, 1x pixels,
// pauses off screen / hidden tab. Weak GPUs and reduced-motion get one still frame.

const HeroNet = () => {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return undefined;

    const still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Weak machines: no idle drifting, only animate while the mouse is over the hero.
    const lite = isLitePerf();

    let w = 0, h = 0, dots = [], raf = 0, last = 0, running = false, inView = true;
    const mouse = { x: -9999, y: -9999 };
    const LINK = 130;

    const color = () =>
      getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#c6ff3d";
    let accent = color();

    const seed = () => {
      const n = Math.round(Math.min(34, Math.max(14, (w * h) / 32000)));
      dots = Array.from({ length: n }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
      }));
    };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      w = Math.max(1, Math.round(r.width));
      h = Math.max(1, Math.round(r.height));
      canvas.width = w; // 1x pixels on purpose: cheap and still looks soft
      canvas.height = h;
      seed();
      draw();
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = accent;
      ctx.fillStyle = accent;
      ctx.lineWidth = 1;
      for (let i = 0; i < dots.length; i++) {
        const a = dots[i];
        for (let j = i + 1; j < dots.length; j++) {
          const b = dots[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < LINK * LINK) {
            ctx.globalAlpha = (1 - Math.sqrt(d2) / LINK) * 0.35;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
        const mx = a.x - mouse.x, my = a.y - mouse.y;
        const md = Math.sqrt(mx * mx + my * my);
        if (md < 170) {
          ctx.globalAlpha = (1 - md / 170) * 0.6;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 0.8;
      for (const d of dots) ctx.fillRect(d.x - 1.5, d.y - 1.5, 3, 3);
      // targeting ring around the cursor
      if (mouse.x > -999) {
        const a = performance.now() / 600;
        ctx.globalAlpha = 0.85;
        ctx.lineWidth = 1.5;
        for (let n = 0; n < 3; n++) {
          ctx.beginPath();
          ctx.arc(mouse.x, mouse.y, 22, a + n * 2.094, a + n * 2.094 + 1.2);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    };

    const step = () => {
      for (const d of dots) {
        d.x += d.vx;
        d.y += d.vy;
        if (d.x < 0 || d.x > w) d.vx *= -1;
        if (d.y < 0 || d.y > h) d.vy *= -1;
      }
    };

    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      if (now - last < 42) return; // ~24 fps
      last = now;
      step();
      draw();
    };
    const start = () => {
      if (still || running || !inView || document.hidden) return;
      if (lite && mouse.x < -999) return;
      running = true;
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const onMove = (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      start();
    };
    const onLeave = () => {
      mouse.x = mouse.y = -9999;
      if (lite) { stop(); draw(); }
    };
    const onVis = () => (document.hidden ? stop() : start());

    const io = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      inView ? start() : stop();
    });
    const ro = new ResizeObserver(resize);
    const mo = new MutationObserver(() => { accent = color(); draw(); });

    io.observe(canvas);
    ro.observe(canvas);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const host = canvas.parentElement;
    if (!still) {
      host.addEventListener("pointermove", onMove, { passive: true });
      host.addEventListener("pointerleave", onLeave);
    }
    document.addEventListener("visibilitychange", onVis);
    resize();
    start();

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return <canvas ref={ref} className="hero-net" aria-hidden="true" />;
};

export default HeroNet;
