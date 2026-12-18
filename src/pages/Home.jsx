import React from "react";
import { Container, Row, Col } from "react-bootstrap";
import { Link } from "react-router-dom";
import About from "../components/Home/About";
import Type from "../components/Home/Type";
import HeroNet from "../components/Home/HeroNet";
import HeroName from "../components/Home/HeroName";
import Focus from "../components/Home/Focus";
import HeroSwap from "../components/Home/HeroSwap";
import { useLanguage } from "../context/LanguageContext";
import { projectList } from "../data/projects";

import Seo from "../seo/Seo";

const Home = () => {
  const { t, lang } = useLanguage();
  const roles = t("home.roles");

  return (
    <section>
      <Seo route="home" />
      <Container fluid className="home-section">
        <HeroNet />
        <Container className="home-hero">
          <Row className="align-items-center home-hero-row">
            <Col lg={7} className="home-hero-text">
              <p className="hero-status">
                <span className="hero-status-dot" aria-hidden="true" />
                <span>{t("about.cards.available")}</span>
                <span className="hero-status-sep" aria-hidden="true">/</span>
                <span>{t("about.facts.location")}</span>
              </p>
              <h1 className="hero-name">
                {t("home.intro")} <strong>
                  <HeroName key={lang} text={t("home.name")} />
                </strong>
              </h1>
              <div className="hero-role">
                <span className="hero-role-prompt" aria-hidden="true">&gt;</span>
                <Type key={lang} strings={Array.isArray(roles) ? roles : []} />
              </div>
              <p className="hero-tagline">{t("home.tagline")}</p>
              <div className="hero-cta">
                <Link to="/project" className="btn-hero btn-hero-primary">
                  {t("home.ctaProjects")}
                  <svg className="btn-hero-arrow" aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M7 17L17 7M8 7h9v9" />
                  </svg>
                </Link>
                <Link to="/contact" className="btn-hero btn-hero-ghost">
                  {t("home.ctaContact")}
                </Link>
              </div>
              <dl className="hero-stats">
                <div>
                  <dt>{t("home.stats.projects")}</dt>
                  <dd>{projectList.length}</dd>
                </div>
                <div>
                  <dt>{t("home.stats.languages")}</dt>
                  <dd>EN · ខ្មែរ</dd>
                </div>
                <div>
                  <dt>{t("home.stats.degree")}</dt>
                  <dd>RUPP</dd>
                </div>
              </dl>
            </Col>
            <Col lg={5} className="home-hero-media">
              <div className="hero-window-wrap">
                <div className="hero-window">
                  <div className="hero-window-bar" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                    <em>~/portfolio/thomorn.webp</em>
                  </div>
                  <HeroSwap />
                </div>
                <svg className="hero-window-corners" aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
                  <path d="M0 9V0H9M91 0H100V9M100 91V100H91M9 100H0V91" vectorEffect="non-scaling-stroke" />
                </svg>
                <span className="hero-tag hero-tag-a" aria-hidden="true">React</span>
                <span className="hero-tag hero-tag-b" aria-hidden="true">Cybersecurity</span>
                <span className="hero-tag hero-tag-c" aria-hidden="true">UI/UX</span>
                <img className="hero-avatar-badge" src={`${import.meta.env.BASE_URL}hacker-avatar.svg`} alt="" aria-hidden="true" width="96" height="96" loading="lazy" decoding="async" />
              </div>
            </Col>
          </Row>
          <a href="#focus" className="scroll-cue">
            <span>{t("home.scrollCue")}</span>
            <span className="scroll-cue-arrow" aria-hidden="true">↓</span>
          </a>
        </Container>
      </Container>
      <Focus />
      <About />
    </section>
  );
};

export default Home;
