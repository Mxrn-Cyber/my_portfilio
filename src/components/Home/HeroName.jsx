import React, { useEffect, useMemo, useRef } from "react";

// Hero name with kbachdigital-style effects, built to stay light:
//  - letters "boot" in with a stepped jitter, then glitch every few seconds (CSS)
//  - English letters decode from random glyphs on load and on click
//  - letters push away from the cursor and light up, then spring back
//  - a light sweep passes over the name
// Only transforms and small class changes; the mouse loop runs only while the
// pointer is over the hero, and rest positions are measured once, not per frame.

const GLYPHS = "01<>/{}#$%&*+=";
const KHMER = /[ក-៿]/;

function split(text) {
  if (KHMER.test(text)) {
    // Khmer: keep whole words so the script joins correctly, no decode.
    const seg =
      window.Intl && Intl.Segmenter
        ? Array.from(new Intl.Segmenter("km", { granularity: "word" }).segment(text), (s) => s.segment)
        : [text];
    return { words: seg.filter((s) => s.trim()).map((s) => [s]), decode: false };
  }
  return { words: text.split(" ").filter(Boolean).map((w) => w.split("")), decode: true };
}

const HeroName = ({ text = "" }) => {
  const ref = useRef(null);
  const { words, decode } = useMemo(() => split(text), [text]);

  useEffect(() => {
    const root = ref.current;
    if (!root) return undefined;
    const hero = root.closest(".home-section") || document.body;
    const chars = Array.from(root.querySelectorAll(".hn-c"));
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timers = [];

    // ---- decode ----
    const runDecode = () => {
      if (!decode || reduce) return;
      chars.forEach((c, i) => {
        clearInterval(c._tm);
        let n = 0;
        const end = 6 + Math.round(i * 0.6);
        c.classList.add("dec");
        c._tm = setInterval(() => {
          c.setAttribute("data-g", GLYPHS[(Math.random() * GLYPHS.length) | 0]);
          if (++n > end) {
            clearInterval(c._tm);
            c.classList.remove("dec");
          }
        }, 40);
        timers.push(c);
      });
    };
    runDecode();
    root.addEventListener("click", runDecode);

    // ---- pause the glitch loop when the hero is off screen ----
    const io = new IntersectionObserver(([e]) => root.classList.toggle("is-paused", !e.isIntersecting));
    io.observe(root);

    if (reduce) {
      return () => {
        io.disconnect();
        root.removeEventListener("click", runDecode);
      };
    }

    // ---- cursor repel ----
    const items = chars.map((el) => ({ el, cx: 0, cy: 0, x: 0, y: 0, hot: false }));
    const measure = () => {
      items.forEach((o) => {
        const prev = o.el.style.transform;
        o.el.style.transform = "";
        const r = o.el.getBoundingClientRect();
        o.cx = r.left + r.width / 2;
        o.cy = r.top + r.height / 2;
        o.el.style.transform = prev;
      });
    };
    let mx = -9999, my = -9999, raf = 0, looping = false, dirty = true;

    const tick = () => {
      let moving = false;
      if (dirty) {
        measure();
        dirty = false;
      }
      for (const o of items) {
        const dx = o.cx - mx, dy = o.cy - my;
        const d = Math.hypot(dx, dy) || 1;
        const f = Math.max(0, 1 - d / 120);
        const tx = (dx / d) * f * 26, ty = (dy / d) * f * 26;
        o.x += (tx - o.x) * 0.18;
        o.y += (ty - o.y) * 0.18;
        if (Math.abs(o.x) + Math.abs(o.y) > 0.1) moving = true;
        else { o.x = 0; o.y = 0; }
        o.el.style.transform = o.x || o.y ? `translate3d(${o.x.toFixed(1)}px,${o.y.toFixed(1)}px,0)` : "";
        const hot = f > 0.25;
        if (hot !== o.hot) {
          o.hot = hot;
          o.el.classList.toggle("hot", hot);
        }
      }
      if (moving || mx > -999) raf = requestAnimationFrame(tick);
      else looping = false;
    };
    const kick = () => {
      if (!looping) {
        looping = true;
        raf = requestAnimationFrame(tick);
      }
    };
    const onMove = (e) => { mx = e.clientX; my = e.clientY; kick(); };
    const onLeave = () => { mx = my = -9999; kick(); };
    const onChange = () => { dirty = true; };

    hero.addEventListener("pointermove", onMove, { passive: true });
    hero.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onChange, { passive: true });
    window.addEventListener("resize", onChange);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      timers.forEach((c) => clearInterval(c._tm));
      root.removeEventListener("click", runDecode);
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onChange);
      window.removeEventListener("resize", onChange);
    };
  }, [words, decode]);

  let i = 0;
  return (
    <span ref={ref} className="hero-name-fx" aria-label={text} role="text">
      <span className="hn-beam" aria-hidden="true" />
      {words.map((w, wi) => (
        <React.Fragment key={wi}>
          <span className="hn-w" aria-hidden="true">
            {w.map((ch) => {
              const k = i++;
              return (
                <span className="hn-c" key={k} data-g={ch}>
                  <span className="hn-b" style={{ "--i": k }}>
                    <span className={`hn-g${k % 2 ? " odd" : ""}`}>{ch}</span>
                  </span>
                </span>
              );
            })}
          </span>{" "}
        </React.Fragment>
      ))}
    </span>
  );
};

export default HeroName;
