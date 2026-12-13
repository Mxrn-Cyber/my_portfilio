import React, { useEffect, useState } from "react";
import { useLanguage } from "../../context/LanguageContext";
import HeroImg from "../../assets/hero-portrait-outline.webp";

// Hero portrait that glitches into a hooded-hacker avatar.
// Mouse: hover to switch. Touch / keyboard: tap or press Enter to toggle.
// Served from /public: CRA's SVG importer can't handle the animated <style> inside.
const HackerImg = `${import.meta.env.BASE_URL}hacker-avatar.svg`;

const HeroSwap = () => {
  const { t } = useLanguage();
  const [hacker, setHacker] = useState(false);
  const [touched, setTouched] = useState(false); // skip the glitch on first paint

  // The avatar is an animated SVG with glow filters. Chrome keeps redrawing
  // it even at opacity 0, so only mount it while it is (about to be) visible.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    if (hacker) return undefined;
    const id = setTimeout(() => setMounted(false), 900); // after the fade-out
    return () => clearTimeout(id);
  }, [hacker]);

  const set = (v) => {
    setTouched(true);
    if (v) setMounted(true);
    setHacker(v);
  };

  const onKey = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      set(!hacker);
    }
  };

  return (
    <div
      className={`hero-photo-frame hero-swap${hacker ? " is-hacker" : ""}${
        touched ? " has-played" : ""
      }`}
      role="button"
      tabIndex={0}
      aria-pressed={hacker}
      aria-label={t("home.swapLabel")}
      onMouseEnter={() => set(true)}
      onMouseLeave={() => set(false)}
      onClick={(e) => {
        // Mouse users already switched on hover; this is for touch.
        if (e.nativeEvent.pointerType !== "mouse") set(!hacker);
      }}
      onKeyDown={onKey}
    >
      <img src={HeroImg} className="hero-photo hero-swap-photo" alt={t("home.photoAlt")} />
      {mounted && (
        <img
          src={HackerImg}
          className="hero-swap-avatar"
          alt=""
          aria-hidden="true"
          decoding="async"
        />
      )}
      <span className="hero-swap-scan" aria-hidden="true" />
      <span className="hero-swap-status" aria-hidden="true">
        {hacker ? t("home.swapOn") : t("home.swapHint")}
      </span>
    </div>
  );
};

export default HeroSwap;
