import React, { useCallback, useEffect, useRef, useState } from "react";
import { useLanguage } from "../../context/LanguageContext";
import { isLitePerf } from "../../perf";
import HeroImg from "../../assets/hero-portrait-outline.webp";

// Hero portrait with a "liquid lens": a soft blob follows the cursor and shows
// the hooded-hacker avatar inside it. Click, tap or press Enter and the blob
// grows until the whole portrait has switched; do it again to switch back.
//
// It is all 2D: the blob is one SVG path that is used as a CSS clip-path on
// the two pictures (no WebGL, no filters), and nothing runs while it is idle.
//
// Served from /public as a plain file (public/hacker-avatar.svg).
const HackerImg = `${import.meta.env.BASE_URL}hacker-avatar.svg`;

const POINTS = 36; // points around the blob outline
const LENS = 0.25; // lens radius, as a share of the portrait width
const FOLLOW = 11; // how fast the lens catches up with the cursor (per second)
const GROW = 8; // how fast the lens opens and closes (per second)
const FULL_TIME = 0.85; // seconds for the full switch
const TAU = Math.PI * 2;

const canClipPath =
  typeof CSS !== "undefined" &&
  typeof CSS.supports === "function" &&
  CSS.supports("clip-path", 'path("M0 0H1V1Z")');

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const easeInOut = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
const approach = (rate, dt) => 1 - Math.exp(-rate * dt);

const HeroSwap = () => {
  const { t } = useLanguage();

  // Simple cross-fade instead of the lens for visitors who ask for less motion
  // (and for very old browsers without clip-path: path()).
  const [isStatic] = useState(() => !canClipPath || prefersReducedMotion());
  const [full, setFull] = useState(false); // whole portrait switched to the avatar

  // The avatar is only in the page while it is (about to be) visible, so it
  // costs nothing the rest of the time.
  const [mounted, setMounted] = useState(false);

  const frameRef = useRef(null);
  const photoRef = useRef(null);
  const revealRef = useRef(null);
  const rimRef = useRef(null);
  const unmountTimer = useRef(0);
  const anim = useRef({
    raf: 0,
    last: 0,
    time: 0,
    w: 0,
    h: 0,
    x: 0, // blob centre
    y: 0,
    tx: 0, // where the cursor is
    ty: 0,
    vx: 0,
    vy: 0,
    lens: 0, // current lens radius
    p: 0, // 0 = photo, 1 = avatar everywhere
    hover: false,
    full: false,
    ready: false, // avatar image has loaded
    wobble: !isLitePerf(),
  });

  const measure = useCallback(() => {
    const el = frameRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    anim.current.w = rect.width;
    anim.current.h = rect.height;
    return rect;
  }, []);

  // Draws one frame. Returns true while there is still something moving.
  const draw = useCallback((dt) => {
    const s = anim.current;
    const photo = photoRef.current;
    const reveal = revealRef.current;
    const rim = rimRef.current;
    if (!photo || !s.w) return false;

    s.time += dt;

    // Lens centre eases after the cursor; its speed stretches the blob.
    const k = approach(FOLLOW, dt);
    const nx = s.x + (s.tx - s.x) * k;
    const ny = s.y + (s.ty - s.y) * k;
    if (dt > 0) {
      const kv = approach(10, dt);
      s.vx += ((nx - s.x) / dt - s.vx) * kv;
      s.vy += ((ny - s.y) / dt - s.vy) * kv;
    }
    s.x = nx;
    s.y = ny;

    const lensTarget = s.hover && s.ready ? LENS * s.w : 0;
    s.lens += (lensTarget - s.lens) * approach(GROW, dt);

    const pTarget = s.full && s.ready ? 1 : 0;
    if (s.p < pTarget) s.p = Math.min(pTarget, s.p + dt / FULL_TIME);
    else if (s.p > pTarget) s.p = Math.max(pTarget, s.p - dt / FULL_TIME);
    const e = easeInOut(s.p);

    // Radius that covers the whole picture from where the blob sits.
    const far =
      Math.hypot(Math.max(s.x, s.w - s.x), Math.max(s.y, s.h - s.y)) + 24;
    const r = s.lens + (far - s.lens) * e;

    // Fully switched: show the avatar unclipped and stop.
    if (s.p === 1) {
      photo.style.visibility = "hidden";
      photo.style.clipPath = "";
      if (reveal) reveal.style.clipPath = "none";
      if (rim) rim.style.opacity = "0";
      return false;
    }

    // Fully closed: back to the plain photo and stop.
    if (r < 0.75 && lensTarget === 0 && pTarget === 0) {
      s.lens = 0;
      s.p = 0;
      s.vx = 0;
      s.vy = 0;
      photo.style.visibility = "";
      photo.style.clipPath = "";
      if (reveal) reveal.style.clipPath = "";
      if (rim) rim.style.opacity = "0";
      return false;
    }

    // Blob outline: a circle with a slow wobble, pulled into a tail behind
    // the direction it is travelling.
    const speed = Math.hypot(s.vx, s.vy);
    const heading = Math.atan2(s.vy, s.vx);
    const calm = 1 - e;
    const stretch = Math.min(speed / 1500, 0.3) * calm;
    const wob = s.wobble ? calm : 0;
    const pts = new Array(POINTS);
    for (let i = 0; i < POINTS; i += 1) {
      const a = (i / POINTS) * TAU;
      const c = Math.cos(a - heading);
      let scale = 1;
      if (wob) {
        scale +=
          wob *
          (Math.sin(a * 2 + s.time * 1.7) * 0.034 +
            Math.sin(a * 3 - s.time * 1.15) * 0.026 +
            Math.sin(a * 5 + s.time * 2.3) * 0.011);
      }
      if (stretch) {
        scale += c < 0 ? stretch * 1.5 * c * c : -stretch * 0.25 * c * c;
        scale -= stretch * 0.22 * (1 - c * c);
      }
      pts[i] = [s.x + Math.cos(a) * r * scale, s.y + Math.sin(a) * r * scale];
    }
    // Smooth closed curve through the midpoints of neighbouring points.
    const f = (n) => n.toFixed(1);
    const last = pts[POINTS - 1];
    let d = `M${f((last[0] + pts[0][0]) / 2)} ${f((last[1] + pts[0][1]) / 2)}`;
    for (let i = 0; i < POINTS; i += 1) {
      const a = pts[i];
      const b = pts[(i + 1) % POINTS];
      d += `Q${f(a[0])} ${f(a[1])} ${f((a[0] + b[0]) / 2)} ${f((a[1] + b[1]) / 2)}`;
    }
    d += "Z";

    // Avatar only inside the blob, photo only outside it.
    photo.style.visibility = "";
    photo.style.clipPath = `path(evenodd, "M0 0H${f(s.w)}V${f(s.h)}H0Z${d}")`;
    if (reveal) reveal.style.clipPath = `path("${d}")`;
    if (rim) {
      const paths = rim.children;
      for (let i = 0; i < paths.length; i += 1) paths[i].setAttribute("d", d);
      const fadeIn = Math.min(1, r / (LENS * s.w * 0.5));
      const fadeOut = Math.max(0, 1 - e * 2.5);
      rim.style.opacity = (fadeIn * fadeOut).toFixed(3);
    }

    const settled =
      !s.wobble &&
      Math.abs(s.tx - s.x) < 0.3 &&
      Math.abs(s.ty - s.y) < 0.3 &&
      Math.abs(lensTarget - s.lens) < 0.3 &&
      s.p === pTarget &&
      speed < 2;
    return !settled;
  }, []);

  const tick = useCallback(
    (now) => {
      const s = anim.current;
      const dt = Math.min((now - s.last) / 1000, 0.05);
      s.last = now;
      s.raf = draw(dt) ? requestAnimationFrame(tick) : 0;

      // Nothing left on screen: take the avatar out of the page again.
      if (!s.raf && !s.hover && !s.full && s.p === 0) {
        clearTimeout(unmountTimer.current);
        unmountTimer.current = setTimeout(() => {
          const cur = anim.current;
          if (!cur.hover && !cur.full) {
            cur.ready = false;
            setMounted(false);
          }
        }, 1200);
      }
    },
    [draw]
  );

  const start = useCallback(() => {
    const s = anim.current;
    clearTimeout(unmountTimer.current);
    if (s.raf) return;
    s.last = performance.now();
    s.raf = requestAnimationFrame(tick);
  }, [tick]);

  // Point the lens at a spot on the page (or the face when there is none).
  const aim = useCallback(
    (clientX, clientY) => {
      const s = anim.current;
      const rect = measure();
      if (!rect) return;
      const hasPoint = clientX || clientY;
      s.tx = hasPoint ? clientX - rect.left : rect.width * 0.5;
      s.ty = hasPoint ? clientY - rect.top : rect.height * 0.42;
      // Closed lens: open it right where the cursor is instead of flying in.
      if (s.lens < 1 && s.p === 0) {
        s.x = s.tx;
        s.y = s.ty;
        s.vx = 0;
        s.vy = 0;
      }
    },
    [measure]
  );

  const setFullState = useCallback((value) => {
    anim.current.full = value;
    setFull(value);
  }, []);

  const show = () => {
    clearTimeout(unmountTimer.current);
    setMounted(true);
  };

  const onPointerEnter = (e) => {
    if (e.pointerType === "touch") return;
    show();
    if (isStatic) {
      setFullState(true);
      return;
    }
    anim.current.hover = true;
    aim(e.clientX, e.clientY);
    start();
  };

  const onPointerMove = (e) => {
    if (isStatic || e.pointerType === "touch") return;
    const s = anim.current;
    if (!s.hover) return;
    aim(e.clientX, e.clientY);
    start();
  };

  const onPointerLeave = (e) => {
    if (e.pointerType === "touch") return;
    if (isStatic) {
      setFullState(false);
      return;
    }
    anim.current.hover = false;
    start();
  };

  const toggle = (clientX, clientY) => {
    const s = anim.current;
    show();
    if (!isStatic) {
      aim(clientX, clientY);
      // Start the switch from the tapped spot, not from the old lens position.
      if (!s.hover && s.p === 0) {
        s.x = s.tx;
        s.y = s.ty;
      }
    }
    setFullState(!s.full);
    if (!isStatic) start();
  };

  const onClick = (e) => {
    // In the cross-fade mode mouse users already switched by hovering.
    if (isStatic && e.nativeEvent.pointerType === "mouse") return;
    toggle(e.clientX, e.clientY);
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggle(0, 0);
    }
  };

  const onAvatarLoad = () => {
    anim.current.ready = true;
    if (!isStatic) start();
  };

  // Cross-fade mode: let the fade-out finish, then drop the avatar.
  useEffect(() => {
    if (!isStatic || full) return undefined;
    const id = setTimeout(() => setMounted(false), 600);
    return () => clearTimeout(id);
  }, [isStatic, full]);

  useEffect(() => {
    // Fetch the avatar quietly so the first hover has nothing to wait for.
    const warm = setTimeout(() => {
      const img = new Image();
      img.decoding = "async";
      img.src = HackerImg;
    }, 1500);

    // The clip is in pixels, so redraw it when the portrait changes size.
    const onResize = () => {
      const s = anim.current;
      if (!s.hover && !s.full && s.p === 0) return;
      const oldW = s.w;
      measure();
      if (oldW && s.w) {
        const ratio = s.w / oldW;
        s.x *= ratio;
        s.y *= ratio;
        s.tx *= ratio;
        s.ty *= ratio;
        s.lens *= ratio;
      }
      if (!isStatic) start();
    };
    window.addEventListener("resize", onResize);

    return () => {
      clearTimeout(warm);
      clearTimeout(unmountTimer.current);
      cancelAnimationFrame(anim.current.raf);
      anim.current.raf = 0;
      window.removeEventListener("resize", onResize);
    };
  }, [isStatic, measure, start]);

  return (
    <div
      ref={frameRef}
      className={`hero-photo-frame hero-swap${full ? " is-hacker" : ""}${
        isStatic ? " is-static" : ""
      }`}
      role="button"
      tabIndex={0}
      aria-pressed={full}
      aria-label={t("home.swapLabel")}
      onPointerEnter={onPointerEnter}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      onClick={onClick}
      onKeyDown={onKeyDown}
    >
      <img
        ref={photoRef}
        src={HeroImg}
        className="hero-photo hero-swap-photo"
        alt={t("home.photoAlt")}
        draggable="false"
      />
      {mounted && (
        <div ref={revealRef} className="hero-swap-reveal" aria-hidden="true">
          <img
            src={HackerImg}
            className="hero-swap-avatar"
            alt=""
            decoding="async"
            draggable="false"
            onLoad={onAvatarLoad}
          />
          <span className="hero-swap-scan" />
        </div>
      )}
      <svg ref={rimRef} className="hero-swap-rim" aria-hidden="true" focusable="false">
        <path className="rim-glow" />
        <path className="rim-halo" />
        <path className="rim-line" />
      </svg>
      <span className="hero-swap-status" aria-hidden="true">
        {full ? t("home.swapOn") : t("home.swapHint")}
      </span>
    </div>
  );
};

export default HeroSwap;
