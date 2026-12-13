import React from "react";
import { Container } from "react-bootstrap";
import { Link } from "react-router-dom";
import { AiFillGithub, AiOutlineTwitter } from "react-icons/ai";
import { FaLinkedinIn } from "react-icons/fa";
import { FaFigma, FaTiktok } from "react-icons/fa6";
import { SiFacebook } from "react-icons/si";
import { HiOutlineLocationMarker } from "react-icons/hi";
import { useLanguage } from "../../context/LanguageContext";
import Reveal from "../Common/Reveal";
import Portrait from "../../assets/hero-portrait-outline.webp";

// "Let me introduce myself" — terminal / outlined-box style.
// All decoration (dots, squares, lines) is static CSS: nothing animates.

// Tech names stay the same in both languages.
const GROUPS = [
  ["languages", ["C / C++", "Python", "JavaScript", "PHP", "Java", "Solidity"]],
  ["frontend", ["React.js", "Vue.js", "HTML", "CSS", "Sass", "Tailwind CSS", "Vite"]],
  ["backend", ["Node.js", "FastAPI", "Laravel", "Flask", "REST APIs", "GraphQL"]],
  ["databases", ["MongoDB", "MySQL", "SQLite", "Firebase", "Supabase"]],
  ["tools", ["Git", "GitHub", "Postman", "Figma", "VS Code"]],
];

const SOCIALS = [
  { href: "https://github.com/Mxrn-Cyber", label: "Mxrn-Cyber", icon: <AiFillGithub /> },
  { href: "https://x.com/cybermorn", label: "@cybermorn", icon: <AiOutlineTwitter /> },
  { href: "https://www.linkedin.com/in/lao-thomorn-347a4b28b/", label: "Lao Thomorn", icon: <FaLinkedinIn /> },
  { href: "https://www.facebook.com/morn.scripter/", label: "morn.scripter", icon: <SiFacebook /> },
  { href: "https://www.tiktok.com/@cybermorn?_t=8pGtG1tzu12&_r=1", label: "@cybermorn", icon: <FaTiktok /> },
  { href: "https://www.figma.com/@CyberMorn", label: "@CyberMorn", icon: <FaFigma /> },
];

const Title = ({ as: Tag = "h2", children }) => (
  <Tag className="ab-title">
    <span className="ab-title-text">
      <span className="ab-hash">#</span>
      {children}
    </span>
    <span className="ab-line" aria-hidden="true" />
  </Tag>
);

const Dots = ({ className = "" }) => <span className={`ab-dots ${className}`} aria-hidden="true" />;
const Square = ({ className = "" }) => <span className={`ab-sq ${className}`} aria-hidden="true" />;

const About = () => {
  const { t } = useLanguage();
  const p = t("about.paragraphs");
  const para = (i) => (Array.isArray(p) ? p[i] : "");
  const heading = t("about.heading");
  const cards = t("about.cards");
  const groups = t("about.groups") || {};
  const interests = t("about.interests");
  const facts = t("about.facts");

  const boxes = [
    ...GROUPS.map(([k, items]) => [groups[k] || k, items]),
    [groups.interests || "Interests", Array.isArray(interests) ? interests : []],
  ];

  return (
    <section className="home-about-section about-v3" id="about">
      <Square className="ab-sq-edge" />
      <Container>
        {/* ---------- about me ---------- */}
        <div className="ab-intro">
          <Reveal className="ab-text">
            <Title>
              {heading.a} <span className="ab-hl">{heading.highlight}</span> {heading.b}
            </Title>
            <p className="ab-status">
              <span className="ab-status-dot" aria-hidden="true" />
              {cards.available}
              <span className="ab-sep">·</span>
              <HiOutlineLocationMarker aria-hidden="true" /> {facts.location}
            </p>
            <p>{para(0)}</p>
            <p>{para(5)}</p>
            <p>{para(4)}</p>
            <Link to="/resume" className="ab-btn">
              {t("about.readMore")} <span aria-hidden="true">→</span>
            </Link>
          </Reveal>

          <Reveal className="ab-photo" delay={120}>
            <Dots className="ab-dots-a" />
            <Dots className="ab-dots-b" />
            <Square className="ab-sq-photo" />
            <img src={Portrait} alt="" loading="lazy" decoding="async" />
            <span className="ab-photo-line" aria-hidden="true" />
          </Reveal>
        </div>

        {/* ---------- skills ---------- */}
        <div className="ab-skills">
          <Reveal className="ab-skills-head">
            <Title as="h3">{cards.stack}</Title>
            <div className="ab-deco" aria-hidden="true">
              <Dots className="ab-dots-c" />
              <Square className="ab-sq-1" />
              <span className="ab-sq-pair">
                <Square className="ab-accent" />
                <Square className="ab-accent" />
              </span>
              <Dots className="ab-dots-d" />
              <Square className="ab-sq-2" />
            </div>
          </Reveal>

          <div className="ab-boxes">
            {boxes.map(([title, items], i) => (
              <Reveal key={title} className="ab-box" delay={i * 60}>
                <div className="ab-box-title">{title}</div>
                <div className="ab-box-body">
                  {items.map((s) => (
                    <span key={s}>{s}</span>
                  ))}
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        {/* ---------- find me ---------- */}
        <div className="ab-contact">
          <Reveal className="ab-contact-text">
            <Title as="h3">{t("about.findMeOn")}</Title>
            <p>
              {t("about.connectText")} <span className="ab-hl">{t("about.connectHighlight")}</span>
            </p>
            <Dots className="ab-dots-e" />
          </Reveal>
          <Reveal className="ab-box ab-social" delay={100}>
            <div className="ab-box-title">{t("about.findMeOn")}</div>
            <ul>
              {SOCIALS.map((s) => (
                <li key={s.href}>
                  <a href={s.href} target="_blank" rel="noreferrer">
                    {s.icon}
                    <span>{s.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </Container>
    </section>
  );
};

export default About;
