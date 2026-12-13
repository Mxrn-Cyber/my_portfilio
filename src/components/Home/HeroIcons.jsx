import React, { useEffect, useRef, useState } from "react";
import shield from "../../assets/hero-icons/shield.webp";
import code from "../../assets/hero-icons/code.webp";
import key from "../../assets/hero-icons/key.webp";
import bug from "../../assets/hero-icons/bug.webp";
import ddos from "../../assets/hero-icons/ddos.webp";
import terminal from "../../assets/hero-icons/terminal.webp";
import lock from "../../assets/hero-icons/lock.webp";
import wifi from "../../assets/hero-icons/wifi.webp";

// Flat cyber "sticker" icons floating around the hero photo.
// Plain <img> + CSS transform animation only, so the GPU moves them without
// redrawing anything. Paused when the hero is off screen.
// [image, top, left, size(px), duration(s), delay(s), hide on phones]
const ICONS = [
  [shield, "0%", "-12%", 104, 7, 0, false],
  [code, "-8%", "68%", 100, 8, -2, false],
  [bug, "34%", "-18%", 88, 9, -4, true],
  [lock, "44%", "82%", 84, 7.5, -1, true],
  [terminal, "72%", "-14%", 94, 8.5, -3, false],
  [key, "80%", "80%", 86, 6.5, -5, false],
  [ddos, "14%", "80%", 80, 9.5, -6, true],
  [wifi, "-10%", "26%", 72, 7, -2.5, true],
];

const HeroIcons = () => {
  const ref = useRef(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return undefined;
    const io = new IntersectionObserver(([e]) => setPaused(!e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={`hero-icons${paused ? " is-paused" : ""}`} aria-hidden="true">
      {ICONS.map(([src, top, left, size, dur, delay, hideSm], i) => (
        <img
          key={i}
          src={src}
          alt=""
          width={size}
          height={size}
          loading="eager"
          decoding="async"
          draggable="false"
          className={`hero-icon${hideSm ? " hero-icon-sm-hide" : ""}`}
          style={{
            top,
            left,
            width: size,
            height: "auto",
            animationDuration: `${dur}s`,
            animationDelay: `${delay}s`,
          }}
        />
      ))}
    </div>
  );
};

export default HeroIcons;
