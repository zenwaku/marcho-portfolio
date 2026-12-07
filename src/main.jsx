import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Activity,
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  BadgeCheck,
  BookOpenCheck,
  BrainCircuit,
  BriefcaseBusiness,
  ChevronLeft,
  ChevronRight,
  CirclePlay,
  ClipboardCheck,
  FileText,
  GraduationCap,
  HeartPulse,
  LineChart,
  Mail,
  MapPin,
  MessageSquareText,
  Microscope,
  Minus,
  PanelsTopLeft,
  PenTool,
  Phone,
  Plus,
  Presentation,
  Search,
  ShieldCheck,
  Stethoscope,
  UsersRound,
  Video,
  X,
} from "lucide-react";
import data from "./data/portfolioData.json";
import "./styles.css";
import "./editorial.css";

const protectedMediaProps = {
  "data-protected-media": true,
  draggable: false,
  onContextMenu: (event) => event.preventDefault(),
  onDragStart: (event) => event.preventDefault(),
};

const nav = [
  ["Work", "work"],
  ["Fit", "fit"],
  ["Readiness", "readiness"],
  ["Education", "case-studies"],
  ["Decks", "decks"],
  ["Articles", "articles"],
  ["Lab", "lab"],
  ["Credentials", "credentials"],
  ["Contact", "contact"],
];

const fallbackHiringFit = [
  {
    title: "Medical Scientific / Product Trainer",
    text: "Evidence review, product training, scientific deck development, objection-handling frameworks, and internal field education.",
  },
  {
    title: "Medical Affairs Officer / Associate",
    text: "Medical communication, KOL/HCP engagement support, evidence-based claim review, medical insight synthesis, and compliance-aware scientific materials.",
  },
  {
    title: "Healthcare Content / Medical Reviewer",
    text: "Evidence-based articles, public education, medical accuracy review, patient-friendly communication, and citation-backed content.",
  },
  {
    title: "AI-assisted Medical Workflow Specialist",
    text: "Literature search workflow, evidence table generation, citation audit, AI output validation, and repeatable research systems.",
  },
];

const readinessIcons = [MessageSquareText, Microscope, UsersRound, LineChart, ShieldCheck, BriefcaseBusiness, BrainCircuit];
const fitIcons = [Presentation, Stethoscope, BookOpenCheck, BrainCircuit];
const aiIcons = [Search, FileText, ShieldCheck, PanelsTopLeft];

function assetUrl(path) {
  if (!path) return "";
  if (/^(https?:|data:|mailto:|tel:|blob:)/.test(path)) return path;
  const base = import.meta.env.BASE_URL || "/";
  const normalizedBase = base.endsWith("/") ? base : `${base}/`;
  return `${normalizedBase}${path.replace(/^\/+/, "")}`;
}

function emailHref() {
  const email = data.profile.email || "marchoict@gmail.com";
  const subject = "Portfolio Inquiry - Medical Scientific / Medical Affairs";
  const body = "Hi Marcho,\n\nI saw your portfolio and would like to discuss a potential opportunity.\n\nBest regards,";
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function mediaItemType(item, fallback = "image") {
  if (item.kind === "pdf") return "pdf";
  return item.kind ? "image" : fallback;
}

function trackingAttrs(name, title = name) {
  return {
    "data-goatcounter-click": name,
    "data-goatcounter-title": title,
    "data-track-click": name,
  };
}

function slugifyLabel(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

const COUNTER_NAMESPACE = "marcho-portfolio-zenwaku";
const COUNTER_BASE_URL = "https://api.counterapi.dev/v1";
const TRACKING_SUMMARY = [
  ["portfolio-visit", "Portfolio visits"],
  ["qr-scan", "QR scans"],
  ["click-hero-case-studies", "Hero case studies CTA"],
  ["click-hero-decks", "Hero decks CTA"],
  ["click-hero-contact", "Hero contact CTA"],
  ["click-contact-email", "Email clicks"],
  ["click-contact-whatsapp", "WhatsApp clicks"],
  ...nav.map(([, id]) => [`click-nav-${id}`, `Navigation: ${id}`]),
  ...data.slides.map((item) => [`click-deck-${slugifyLabel(item.title)}`, `Deck: ${item.title}`]),
  ...data.projects.map((item) => [`click-project-${slugifyLabel(item.title)}`, `Project: ${item.title}`]),
  ...data.articles.map((item) => [`click-article-${slugifyLabel(item.title)}`, `Article: ${item.title}`]),
  ...(data.infographics || []).map((item) => [`click-infographic-${slugifyLabel(item.title)}`, `Infographic: ${item.title}`]),
  ...data.videos.map((item) => [`click-video-${slugifyLabel(item.title)}`, `Video: ${item.title}`]),
];

function counterUrl(name, action = "") {
  const safeName = slugifyLabel(name) || "event";
  const suffix = action ? `/${action}` : "";
  return `${COUNTER_BASE_URL}/${COUNTER_NAMESPACE}/${safeName}${suffix}`;
}

function counterValue(payload) {
  return payload?.value ?? payload?.count ?? payload?.data ?? 0;
}

function isLivePortfolioHost() {
  return window.location.hostname === "zenwaku.github.io";
}

function useAnalytics() {
  useEffect(() => {
    const goatcounterUrl = import.meta.env.VITE_GOATCOUNTER_URL || data.tracking?.goatcounterUrl;
    if (!goatcounterUrl || document.querySelector("script[data-goatcounter]")) return;

    const script = document.createElement("script");
    script.async = true;
    script.src = "https://gc.zgo.at/count.js";
    script.dataset.goatcounter = goatcounterUrl;
    document.head.appendChild(script);
  }, []);
}

function useCounterTracking() {
  useEffect(() => {
    if (!isLivePortfolioHost()) return undefined;

    const bump = (name) => {
      const queue = (window.__portfolioCounterBeacons ||= []);
      const beacon = new Image();
      const cleanup = () => {
        const index = queue.indexOf(beacon);
        if (index >= 0) queue.splice(index, 1);
      };
      beacon.onload = cleanup;
      beacon.onerror = cleanup;
      queue.push(beacon);
      beacon.src = `${counterUrl(name, "up")}?t=${Date.now()}`;
    };

    const params = new URLSearchParams(window.location.search);
    bump("portfolio-visit");
    if (params.get("utm_source") === "qr") bump("qr-scan");

    const onClick = (event) => {
      const target = event.target.closest("[data-track-click]");
      if (!target) return;
      bump(`click-${target.dataset.trackClick}`);
    };

    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);
}

function useTrackingMode() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setEnabled(params.get("tracking") === "1" || window.location.hash === "#tracking");
  }, []);

  return enabled;
}

function useViewportWidth() {
  const [width, setWidth] = useState(() => window.innerWidth);

  useEffect(() => {
    let frame = 0;
    const onResize = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setWidth(window.innerWidth));
    };

    onResize();
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return width;
}

function useReveal() {
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll("[data-reveal]"));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("has-entered");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0, rootMargin: "0px 0px -22px 0px" },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);
}

function useScrollProgress() {
  const bar = useRef(null);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const height = document.documentElement.scrollHeight - window.innerHeight;
      if (bar.current) bar.current.style.transform = `scaleX(${height <= 0 ? 0 : Math.max(0, Math.min(1, window.scrollY / height))})`;
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener("scroll", onScroll, { passive: true });
    const observer = new ResizeObserver(onScroll);
    observer.observe(document.body);
    onScroll();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);
  return bar;
}

function textBlock(text) {
  return String(text || "")
    .split(/\n{2,}/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function prepareProjectSrcDoc(html) {
  const metaTag = '<meta name="referrer" content="no-referrer">';
  if (/<head[^>]*>/i.test(html)) {
    return html.replace(/<head([^>]*)>/i, `<head$1>${metaTag}`);
  }
  return `<!doctype html><html><head>${metaTag}</head><body>${html}</body></html>`;
}

function App() {
  useAnalytics();
  useCounterTracking();
  useReveal();
  const progress = useScrollProgress();
  const trackingMode = useTrackingMode();
  const [modal, setModal] = useState(null);
  const modalTrigger = useRef(null);
  const closeModal = useCallback(() => setModal(null), []);
  const showModal = (item) => {
    modalTrigger.current = document.activeElement;
    setModal(item);
  };
  const modalOpen = Boolean(modal);
  useEffect(() => {
    if (!modalOpen && modalTrigger.current) {
      modalTrigger.current.focus({ preventScroll: true });
      modalTrigger.current = null;
    }
  }, [modalOpen]);

  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    if (!window.location.hash) {
      window.scrollTo({ top: 0, left: 0 });
    }
  }, []);

  useEffect(() => {
    const protectedSelector = "[data-protected-media]";
    const blockContext = (event) => {
      if (event.target.closest(protectedSelector)) event.preventDefault();
    };
    const blockDrag = (event) => {
      if (event.target.closest(protectedSelector)) event.preventDefault();
    };
    const blockShortcuts = (event) => {
      const key = event.key.toLowerCase();
      if ((event.ctrlKey || event.metaKey) && ["s", "p", "u"].includes(key)) {
        event.preventDefault();
      }
    };
    document.addEventListener("contextmenu", blockContext);
    document.addEventListener("dragstart", blockDrag);
    document.addEventListener("keydown", blockShortcuts);
    return () => {
      document.removeEventListener("contextmenu", blockContext);
      document.removeEventListener("dragstart", blockDrag);
      document.removeEventListener("keydown", blockShortcuts);
    };
  }, []);

  const openPdf = (item, collection, index, collectionLabel) => {
    showModal({ type: "pdf", item, collection, index, collectionLabel });
  };
  const openProject = (item) => showModal({ type: "project", item });

  return (
    <>
      <div inert={Boolean(modal)}>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <SiteChrome progress={progress} />
      <main id="main-content" tabIndex={-1}>
        <Hero />
        <SelectedWork openPdf={openPdf} />
        <ScientificDecks openPdf={openPdf} />
        <HiringFitSnapshot />
        <MedicalAffairsReadiness />
        <AIEvidenceWorkflow />
        <CaseStudies openProject={openProject} />
        <ArticlesSection onOpen={(article) => showModal({ type: "article", item: article })} />
        <MedicalCommunicationLab
          onOpenImage={(item, collection, index, collectionLabel) => showModal({ type: "image", item, collection, index, collectionLabel })}
        />
        <CredentialsSection onOpen={(cert, index, collection) => showModal({ type: mediaItemType(cert), item: cert, collection, index, collectionLabel: "Certificate" })} />
        <ContactSection />
        {trackingMode ? <TrackingSnapshot /> : null}
      </main>
      </div>
      <MediaModal modal={modal} onClose={closeModal} setModal={setModal} />
    </>
  );
}

function SiteChrome({ progress }) {
  return (
    <header className="site-chrome">
      <a className="wordmark" href="#top" aria-label="Back to top">
        <strong>Marcho<span>.</span></strong>
      </a>
      <nav aria-label="Primary navigation">
        {[["Work", "work"], ["Profile", "fit"], ["Methods", "readiness"]].map(([label, id]) => (
          <a key={id} href={`#${id}`} {...trackingAttrs(`nav-${id}`, `Navigation: ${label}`)}>
            {label}
          </a>
        ))}
      </nav>
      <a className="header-contact" href="#contact" {...trackingAttrs("nav-contact", "Navigation: Contact")}>
        Contact <ArrowUpRight size={15} aria-hidden="true" />
      </a>
      <div className="progress-shell" aria-hidden="true"><div ref={progress} /></div>
    </header>
  );
}

function Hero() {
  const [Scene, setScene] = useState(null);
  const [sceneOn, setSceneOn] = useState(false);
  const [sceneError, setSceneError] = useState(false);
  const unavailable = useCallback(() => {
    setSceneOn(false);
    setSceneError(true);
  }, []);

  async function toggleScene() {
    if (sceneOn) return setSceneOn(false);
    if (Scene) return setSceneOn(true);
    setSceneOn(true);
    try {
      const { default: component } = await import("./EvidenceScene.jsx");
      setScene(() => component);
    } catch {
      unavailable();
    }
  }

  return (
    <section className={`hero section-band${sceneOn ? " scene-on" : ""}`} id="top" aria-labelledby="hero-title">
      <div className="hero-stage" aria-hidden="true">
        <picture className="hero-still">
          <source media="(max-width: 760px)" srcSet={assetUrl("editorial/evidence-hero-mobile.webp")} />
          <img src={assetUrl("editorial/evidence-hero.webp")} width="1440" height="960" alt="" fetchPriority="high" />
        </picture>
        {sceneOn && Scene ? <Scene onError={unavailable} /> : null}
      </div>
      <div className="hero-copy">
        <p className="hero-identity">Medical Doctor <span aria-hidden="true">/</span> {data.profile.location}</p>
        <h1 id="hero-title"><span className="kinetic-line"><span>{data.profile.name}<i>.</i></span></span></h1>
        <p className="hero-lead"><span className="kinetic-line"><span>Evidence in practice.</span></span></p>
        <p className="hero-support">I review clinical evidence and turn it into scientific decks, product training, and education for healthcare professionals and the public.</p>
        <p className="hero-role">Medical Scientific &amp; Product Trainer <span>at PT Novell Pharmaceutical Laboratories</span></p>
        <div className="hero-actions" aria-label="Primary actions">
          <a className="button primary" href="#work" {...trackingAttrs("hero-decks", "Hero: View Scientific Work")}>
            View scientific work <ArrowDown size={17} aria-hidden="true" />
          </a>
          <a className="button ghost" href={emailHref()} {...trackingAttrs("hero-contact", "Hero: Contact Me")}>
            Contact me <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        </div>
      </div>
      {sceneError ? <span className="scene-toggle" role="status">3D unavailable</span> : (
        <button className="scene-toggle" type="button" onClick={toggleScene} aria-pressed={sceneOn}>
          {sceneOn && !Scene ? "Loading 3D" : sceneOn ? "Show still" : "Explore 3D"}
          {sceneOn ? <X size={15} aria-hidden="true" /> : <ArrowUpRight size={15} aria-hidden="true" />}
        </button>
      )}
    </section>
  );
}

function SelectedWork({ openPdf }) {
  const deck = data.slides.find((item) => item.title.startsWith("Update on the Management of NSAID")) || data.slides[0];
  return (
    <section className="section-band work-section" id="work" aria-labelledby="work-title">
      <div className="work-intro" data-reveal>
        <div>
          <p className="section-kicker">Portfolio</p>
          <h2 id="work-title">Selected work.</h2>
        </div>
        <nav aria-label="Work collections">
          <a href="#decks" {...trackingAttrs("nav-decks")}>Scientific decks <ArrowDown size={15} /></a>
          <a href="#case-studies" {...trackingAttrs("hero-case-studies", "View Education Case Studies")}>Interactive education <ArrowDown size={15} /></a>
          <a href="#articles" {...trackingAttrs("nav-articles")}>Articles <ArrowDown size={15} /></a>
          <a href="#lab" {...trackingAttrs("nav-lab")}>Communication lab <ArrowDown size={15} /></a>
          <a href="#credentials" {...trackingAttrs("nav-credentials")}>Credentials <ArrowDown size={15} /></a>
        </nav>
      </div>
      <button className="featured-work" onClick={() => openPdf(deck, data.slides, data.slides.indexOf(deck), "Scientific Deck")} {...trackingAttrs(`deck-${slugifyLabel(deck.title)}`, `Scientific deck: ${deck.title}`)} data-reveal>
        <div className="featured-art"><img src={assetUrl(deck.thumb)} alt="" width="800" height="450" loading="lazy" {...protectedMediaProps} /></div>
        <div className="featured-text">
          <p className="section-kicker">Featured deck</p>
          <h3>{deck.title}</h3>
          <p>{deck.therapeuticArea} <span aria-hidden="true">/</span> {deck.pages} pages</p>
          <span className="text-action">View deck <ArrowUpRight size={18} /></span>
        </div>
      </button>
      <dl className="work-metrics" aria-label="Career totals" data-reveal>
        {data.careerMetrics.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>
    </section>
  );
}

function SectionHeader({ id, kicker, title, text }) {
  return (
    <div className="section-header" data-reveal>
      <div className="section-kicker">
        <span>{kicker}</span>
      </div>
      <h2 id={id}>{title}</h2>
      {text ? <p>{text}</p> : null}
    </div>
  );
}

function HiringFitSnapshot() {
  const fit = data.hiringFit || fallbackHiringFit;
  const portrait = data.profileMedia?.portrait;

  return (
    <section className="section-band fit-section" id="fit" aria-labelledby="fit-title">
      <SectionHeader
        id="fit-title"
        kicker="Profile"
        title="Where I Fit Best"
        text="I started in general practice. Today, I bring that clinical perspective to evidence review, scientific communication, and product training in pharma."
      />
      <div className="fit-layout">
        <div className="fit-grid" data-reveal>
          {fit.map((item, index) => {
            const Icon = fitIcons[index % fitIcons.length];
            return (
              <article className="fit-card" key={item.title}>
                <Icon size={24} />
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            );
          })}
        </div>
        <aside className="at-glance-card" data-reveal>
          {portrait ? <img src={assetUrl(portrait.preview || portrait.file)} alt="Marcho professional portrait" loading="lazy" {...protectedMediaProps} /> : null}
          <div>
            <span>Marcho</span>
            <h3>Medical Doctor</h3>
          </div>
          <dl>
            <div>
              <dt>Current role</dt>
              <dd>Medical Scientific &amp; Product Trainer</dd>
            </div>
            <div>
              <dt>Organization</dt>
              <dd>PT Novell Pharmaceutical Laboratories</dd>
            </div>
            <div>
              <dt>Location</dt>
              <dd>{data.profile.location}</dd>
            </div>
          </dl>
        </aside>
      </div>
      <div className="experience" data-reveal>
        <h3>Clinical &amp; pharma experience</h3>
        <ol>{data.profile.experience.map(({ role, company, period, focus }) => (
          <li key={company}><span>{period.replace(" - ", " to ").replace("Now", "Present")}</span><div><h4>{role}</h4><p>{company}</p></div><p>{focus.join(", ")}</p></li>
        ))}</ol>
      </div>
      <SkillEvidence />
    </section>
  );
}

function SkillEvidence() {
  const groupIcons = [Stethoscope, Presentation, PenTool, BrainCircuit, UsersRound];
  return (
    <details className="skill-evidence" data-reveal>
      <summary>Clinical, scientific &amp; digital skills</summary>
      <div className="skill-group-grid">
        {(data.profile.skillGroups || []).map((group, index) => {
          const Icon = groupIcons[index % groupIcons.length];
          return (
            <article className="skill-group" key={group.title}>
              <Icon size={22} />
              <h4>{group.title}</h4>
              <p>{group.pitch}</p>
              <ul>
                {group.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          );
        })}
      </div>
      <div className="soft-skill-row" aria-label="Soft skills">
        {(data.profile.softSkills || []).map((skill) => (
          <span key={skill}>{skill}</span>
        ))}
      </div>
    </details>
  );
}

function MedicalAffairsReadiness() {
  const pillars = data.medicalAffairsReadiness || [];
  const fieldMoments = data.profileMedia?.fieldMoments || [];

  return (
    <section className="section-band readiness-section" id="readiness" aria-labelledby="readiness-title">
      <SectionHeader
        id="readiness-title"
        kicker="Methods"
        title="Medical Affairs readiness"
        text="I start with what the evidence can support. The audience and the purpose of the conversation determine how I present it."
      />
      <div className="readiness-grid" data-reveal>
        {pillars.map((pillar, index) => {
          const Icon = readinessIcons[index % readinessIcons.length];
          return (
            <article className="readiness-card" key={pillar.title}>
              <Icon size={22} />
              <h3>{pillar.title}</h3>
              <p>{pillar.text}</p>
            </article>
          );
        })}
      </div>
      {fieldMoments.length ? (
        <div className="field-proof-grid" data-reveal>
          {fieldMoments.map((moment) => (
            <article className="field-proof" key={moment.title}>
              <img src={assetUrl(moment.preview || moment.file)} alt={moment.title} loading="lazy" {...protectedMediaProps} />
              <span>{moment.title}</span>
            </article>
          ))}
        </div>
      ) : null}
    </section>
  );
}

function CaseStudies({ openProject }) {
  const cases = useMemo(
    () => data.projects.map((item, index) => ({ ...item, caseIndex: index })),
    [],
  );

  return (
    <section className="section-band case-section public-education-section" id="case-studies" aria-labelledby="case-title">
      <SectionHeader
        id="case-title"
        kicker="Public education"
        title="Interactive education"
        text="Three original, Indonesian-language experiences for parents, caregivers, and general readers."
      />
      <div className="case-grid public-education-grid" data-reveal>
        {cases.map((item) => (
          <article className="case-card public-education-card" key={item.file}>
            <div className="case-media project-case-media">
              <img src={assetUrl(`editorial/${item.file.split("/").pop().replace(/\.html$/, ".webp")}`)} alt={`Opening screen of ${item.title}`} width="800" height="503" loading="lazy" {...protectedMediaProps} />
            </div>
            <div className="case-body">
              <div className="case-meta">
                <span>{item.therapeuticArea || "Public education"}</span>
              </div>
              <h3>{item.title}</h3>
              <p>{["A parent-facing guide to DHA, EPA, and AA in childhood nutrition.", "An explainer on childhood gut health and probiotics for caregivers.", "A visual introduction to everyday preventive health for general readers."][item.caseIndex]}</p>
              <button
                className="button small"
                onClick={() => openProject(item)}
                {...trackingAttrs(`project-${slugifyLabel(item.title)}`, `Interactive education: ${item.title}`)}
              >
                Open project <ArrowUpRight size={16} aria-hidden="true" />
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function AIEvidenceWorkflow() {
  const workflow = data.profile.aiWorkflow;
  if (!workflow) return null;

  return (
    <section className="section-band ai-section" id="ai-workflow" aria-labelledby="ai-title">
      <SectionHeader
        id="ai-title"
        kicker="Research workflow"
        title="AI-assisted evidence review"
        text="I use AI to find and organize literature faster. I check the sources and make the final call on what the evidence supports."
      />
      <img className="workflow-art" src={assetUrl("editorial/evidence-detail.webp")} alt="" width="960" height="640" loading="lazy" />
      <div className="ai-workflow-grid" data-reveal>
        {workflow.steps.map((step, index) => {
          const Icon = aiIcons[index % aiIcons.length];
          return (
            <article className="ai-step" key={step.label}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <Icon size={24} />
              <h3>{step.label}</h3>
              {step.tools ? <p className="tool-line">{step.tools}</p> : null}
              <p>{step.text}</p>
            </article>
          );
        })}
      </div>
      <div className="compliance-note" data-reveal>
        <ShieldCheck size={24} />
        <p>{workflow.complianceNote}</p>
      </div>
    </section>
  );
}

function ScientificDecks({ openPdf }) {
  const [query, setQuery] = useState("");
  const [area, setArea] = useState("All");
  const areas = useMemo(() => ["All", ...Array.from(new Set(data.slides.map((slide) => slide.therapeuticArea || "Medical education")))], []);
  const filteredSlides = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return data.slides.filter((slide) => {
      const matchesArea = area === "All" || slide.therapeuticArea === area;
      const haystack = `${slide.title} ${slide.therapeuticArea} ${slide.outputType}`.toLowerCase();
      return matchesArea && (!needle || haystack.includes(needle));
    });
  }, [area, query]);

  return (
    <section className="section-band decks-section" id="decks" aria-labelledby="decks-title">
      <SectionHeader
        id="decks-title"
        kicker="Scientific library"
        title="Scientific decks"
        text={`${data.slides.length} selected presentations from my working library.`}
      />
      <div className="deck-tools" data-reveal>
        <label className="search-field">
          <Search size={18} />
          <span className="sr-only">Search scientific decks</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search deck title or area" />
        </label>
        <label className="area-filter"><span className="sr-only">Therapeutic area</span><select value={area} onChange={(event) => setArea(event.target.value)}>
          {areas.map((item) => <option key={item} value={item}>{item === "All" ? "All therapeutic areas" : item}</option>)}
        </select></label>
        <span className="result-count" role="status">{filteredSlides.length} of {data.slides.length} decks</span>
      </div>
      <div className="deck-grid" data-reveal>
        {filteredSlides.map((slide) => {
          const index = data.slides.findIndex((item) => item.file === slide.file);
          return (
            <button
              className={`deck-card ${slide.featured ? "is-featured" : ""}`}
              key={slide.file}
              onClick={() => openPdf(slide, data.slides, index, "Scientific Deck")}
              {...trackingAttrs(`deck-${slugifyLabel(slide.title)}`, `Scientific deck: ${slide.title}`)}
            >
              <img src={assetUrl(slide.thumb)} alt={`${slide.title} deck preview`} loading="lazy" {...protectedMediaProps} />
              <div>
                <span>{slide.outputType || "Scientific deck"}</span>
                {slide.featured ? <em>Featured</em> : null}
              </div>
              <h3>{slide.title}</h3>
              <p>{slide.therapeuticArea}</p>
              <small>{slide.pages} pages</small>
            </button>
          );
        })}
      </div>
      {!filteredSlides.length ? <p className="empty-state">No deck matches that filter yet.</p> : null}
    </section>
  );
}

function ArticlesSection({ onOpen }) {
  return (
    <section className="section-band articles-section" id="articles" aria-labelledby="articles-title">
      <SectionHeader
        id="articles-title"
        kicker="Writing"
        title="Evidence-based healthcare articles"
        text="I write about health for readers without a medical background, with references they can follow."
      />
      <div className="article-grid" data-reveal>
        {data.articles.map((article) => (
          <button
            className="article-card"
            key={article.title}
            onClick={() => onOpen(article)}
            {...trackingAttrs(`article-${slugifyLabel(article.title)}`, `Article: ${article.title}`)}
          >
            <img src={assetUrl(article.posterPreview || article.poster)} alt={`${article.title} poster`} loading="lazy" {...protectedMediaProps} />
            <div>
              <span>{article.topic || "Health education"}</span>
              <h3>{article.title}</h3>
              <p>{article.audience}</p>
              <small>{article.evidenceStyle || "Review-backed"}</small>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}

function MedicalCommunicationLab({ onOpenImage }) {
  const design = data.designs.find((item) => item.kind === "pdf") || data.designs[0];
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(design?.pages || 1);
  const [zoom, setZoom] = useState(1);
  const [activeVideo, setActiveVideo] = useState(0);
  const [videoUnlocked, setVideoUnlocked] = useState(false);
  const video = data.videos[activeVideo];
  const videoPoster = assetUrl(`editorial/${video?.title.startsWith("Lyric") ? "lyric" : "education"}-video.webp`);
  const infographics = data.infographics || [];

  useEffect(() => {
    setPage(1);
    setZoom(1);
    setPageCount(design?.pages || 1);
  }, [design?.file, design?.pages]);

  useEffect(() => {
    if (page > pageCount) setPage(pageCount);
  }, [page, pageCount]);

  if (!design && !video && !infographics.length) return null;
  const zoomPercent = Math.round(zoom * 100);

  return (
    <section className="section-band lab-section" id="lab" aria-labelledby="lab-title">
      <SectionHeader
        id="lab-title"
        kicker="Visual education"
        title="Medical Communication Lab"
        text="I use carousels, infographics, and video to make health topics easier to understand outside the clinic."
      />
      <div className="lab-grid">
        {design ? (
          <article className="design-lab" data-reveal>
            <div className="lab-panel-heading">
              <div>
                <span>{design.outputType || "Public education carousel"}</span>
                <h3>{design.title}</h3>
              </div>
              <BadgeCheck size={22} />
            </div>
            <div className="pdf-controls compact">
              <button onClick={() => setPage((value) => Math.max(1, value - 1))} disabled={page <= 1} {...trackingAttrs("design-pdf-prev-page", "Design PDF: previous page")}>
                <ChevronLeft size={18} />
                Page
              </button>
              <span>{page} / {pageCount}</span>
              <button onClick={() => setPage((value) => Math.min(pageCount, value + 1))} disabled={page >= pageCount} {...trackingAttrs("design-pdf-next-page", "Design PDF: next page")}>
                Page
                <ChevronRight size={18} />
              </button>
              <button onClick={() => setZoom((value) => Math.max(0.75, value - 0.25))} disabled={zoom <= 0.75} aria-label="Zoom out" {...trackingAttrs("design-pdf-zoom-out", "Design PDF: zoom out")}>
                <Minus size={18} />
              </button>
              <span>{zoomPercent}%</span>
              <button onClick={() => setZoom((value) => Math.min(2.5, value + 0.25))} disabled={zoom >= 2.5} aria-label="Zoom in" {...trackingAttrs("design-pdf-zoom-in", "Design PDF: zoom in")}>
                <Plus size={18} />
              </button>
            </div>
            <PdfCanvas file={design.file} page={page} zoom={zoom} maxWidth={980} minHeight={320} lazy onPageCount={setPageCount} />
            <div className="pdf-page-strip" aria-label="Carousel pages">
              {Array.from({ length: pageCount }, (_, index) => index + 1).map((pageNumber) => (
                <button key={pageNumber} className={pageNumber === page ? "is-active" : ""} onClick={() => setPage(pageNumber)} {...trackingAttrs(`design-pdf-page-${pageNumber}`, `Design PDF: page ${pageNumber}`)}>
                  {pageNumber}
                </button>
              ))}
            </div>
          </article>
        ) : null}
        {video ? (
          <article className="video-lab" data-reveal>
            <div className="lab-panel-heading">
              <div>
                <span>Medical education video</span>
                <h3>{video.title}</h3>
              </div>
              <Video size={22} />
            </div>
            <div className="video-list" aria-label="Select video">
              {data.videos.map((item, index) => (
                <button
                  key={item.file}
                  className={index === activeVideo ? "is-active" : ""}
                  onClick={() => {
                    setActiveVideo(index);
                    setVideoUnlocked(false);
                  }}
                  {...trackingAttrs(`video-${slugifyLabel(item.title)}`, `Video: ${item.title}`)}
                >
                  <CirclePlay size={20} />
                  <span>{item.title}</span>
                </button>
              ))}
            </div>
            <div className="video-frame">
              {videoUnlocked ? (
                <video
                  key={video.file}
                  src={assetUrl(video.file)}
                  poster={videoPoster}
                  controls
                  controlsList="nodownload noplaybackrate noremoteplayback"
                  disablePictureInPicture
                  disableRemotePlayback
                  preload="none"
                  autoPlay
                  playsInline
                  {...protectedMediaProps}
                />
              ) : (
                <button className="video-placeholder" onClick={() => setVideoUnlocked(true)} {...trackingAttrs(`video-play-${slugifyLabel(video.title)}`, `Video play: ${video.title}`)}>
                  <img src={videoPoster} alt="" width="720" height="405" loading="lazy" />
                  <CirclePlay size={46} aria-hidden="true" />
                  <span>Play {video.title}</span>
                </button>
              )}
            </div>
          </article>
        ) : null}
        <CommunicationCollection
          className="infographic-lab"
          title="Evidence-Based Infographics"
          text="Large-format public education visuals for emergency signs, first aid, fever pattern recognition, sunscreen, and nutrition limits."
          items={infographics}
          shape="infographic"
          collectionLabel="Infographic"
          trackingPrefix="infographic"
          onOpen={onOpenImage}
        />
      </div>
    </section>
  );
}

function CommunicationCollection({ title, text, items, shape, collectionLabel, trackingPrefix, onOpen, className = "" }) {
  if (!items?.length) return null;

  return (
    <article className={`communication-panel ${shape ? `is-${shape}` : ""} ${className}`} data-reveal>
      <div className="communication-panel-copy">
        <span>{collectionLabel}</span>
        <h3>{title}</h3>
        <p>{text}</p>
      </div>
      <div className={`media-rail ${shape ? `is-${shape}` : ""}`} aria-label={title}>
        {items.map((item, index) => (
          <button
            className="media-card"
            key={item.file}
            onClick={() => onOpen(item, items, index, collectionLabel)}
            {...trackingAttrs(`${trackingPrefix}-${slugifyLabel(item.title)}`, `${collectionLabel}: ${item.title}`)}
          >
            <img src={assetUrl(item.preview || item.file)} alt={item.title} loading="lazy" {...protectedMediaProps} />
            <span>{item.outputType || item.type}</span>
            <strong>{item.title}</strong>
          </button>
        ))}
      </div>
    </article>
  );
}

function CredentialsSection({ onOpen }) {
  const featured = data.certificates.filter((cert) => cert.group === "featured");
  const additional = data.certificates.filter((cert) => cert.group !== "featured");
  const all = data.certificates;

  return (
    <section className="section-band credentials-section" id="credentials" aria-labelledby="credentials-title">
      <SectionHeader
        id="credentials-title"
        kicker="Education &amp; training"
        title="Credentials"
      />
      <div className="featured-credentials" data-reveal>
        <article className="credential-card education-card">
          <GraduationCap size={28} />
          <span>Featured Credential</span>
          <h3>Medical Doctor / Medical Education</h3>
          <p>Faculty of Medicine, clinical clerkship, and GP experience form the clinical base behind the portfolio.</p>
        </article>
        {featured.map((cert) => {
          const index = all.findIndex((item) => item.file === cert.file);
          return (
            <button className="credential-card" key={cert.file} onClick={() => onOpen(cert, index, all)} {...trackingAttrs(`certificate-${slugifyLabel(cert.title)}`, `Certificate: ${cert.title}`)}>
              <img src={assetUrl(cert.preview)} alt={`${cert.title} certificate preview`} loading="lazy" {...protectedMediaProps} />
              <span>{cert.credentialFocus}</span>
              <h3>{cert.title}</h3>
            </button>
          );
        })}
      </div>
      {additional.length ? (
        <div className="additional-credentials" data-reveal>
          <div>
            <span>Additional Certifications</span>
            <p>Occupational safety, business, accounting, and other supporting credentials.</p>
          </div>
          <div className="credential-rail">
            {additional.map((cert) => {
              const index = all.findIndex((item) => item.file === cert.file);
              return (
                <button className="mini-cert-card" key={cert.file} onClick={() => onOpen(cert, index, all)} {...trackingAttrs(`certificate-${slugifyLabel(cert.title)}`, `Certificate: ${cert.title}`)}>
                  <img src={assetUrl(cert.preview)} alt={`${cert.title} certificate preview`} loading="lazy" {...protectedMediaProps} />
                  <span>{cert.title}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </section>
  );
}

function ContactSection() {
  const whatsapp = data.profile.phone?.replace(/^0/, "62") || "";

  return (
    <footer className="section-band contact-section" id="contact">
      <div data-reveal>
        <p className="eyebrow">Contact</p>
        <h2>Let&rsquo;s talk medical affairs.</h2>
        <p>
          I&rsquo;m open to Medical Scientific and Medical Affairs roles, as well as work in medical review, product training, and AI-assisted evidence workflows.
        </p>
      </div>
      <div className="contact-side" data-reveal>
        <div className="contact-actions">
          <a className="button primary" href={emailHref()} {...trackingAttrs("contact-email", "Contact: email")}>
            <Mail size={18} />
            Email Me
          </a>
          <a className="button secondary" href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer" {...trackingAttrs("contact-whatsapp", "Contact: WhatsApp")}>
            <Phone size={18} />
            WhatsApp Me
          </a>
          <a className="button ghost" href="#top" {...trackingAttrs("contact-back-to-top", "Contact: back to top")}>
            <ArrowUp size={18} />
            Back to Top
          </a>
        </div>
      </div>
    </footer>
  );
}

function TrackingSnapshot() {
  const [stats, setStats] = useState([]);
  const [status, setStatus] = useState("Loading tracking snapshot...");

  useEffect(() => {
    let cancelled = false;
    const fallbackRows = TRACKING_SUMMARY.map(([key, label]) => ({
      key,
      label,
      value: null,
      url: counterUrl(key),
    }));

    async function loadStats() {
      setStatus("Loading tracking snapshot...");
      try {
        const rows = await Promise.all(
          TRACKING_SUMMARY.map(async ([key, label]) => {
            const response = await fetch(counterUrl(key), { cache: "no-store" });
            if (!response.ok) return { key, label, value: 0, url: counterUrl(key) };
            const payload = await response.json();
            return { key, label, value: counterValue(payload), url: counterUrl(key) };
          }),
        );
        if (!cancelled) {
          setStats(rows);
          setStatus("");
        }
      } catch {
        if (!cancelled) {
          setStats(fallbackRows);
          setStatus("Tracking is wired. If this browser cannot read the public API directly, open the raw counter links below.");
        }
      }
    }

    loadStats();
    return () => {
      cancelled = true;
    };
  }, []);

  const topClicks = stats
    .filter((item) => item.key.startsWith("click-"))
    .sort((a, b) => (b.value || 0) - (a.value || 0))
    .slice(0, 8);

  return (
    <section className="section-band tracking-section" id="tracking">
      <SectionHeader
        kicker="QR Tracking"
        title="Tracking snapshot for the portfolio QR and key clicks."
        text="This lightweight view reads public counters for the GitHub Pages portfolio, including visits from the QR campaign URL and the highest-signal click areas."
      />
      <div className="tracking-panel" data-reveal>
        {status ? <p className="viewer-status">{status}</p> : null}
        <div className="tracking-cards">
          {stats.slice(0, 8).map((item) => (
            <article key={item.key}>
              <span>{item.label}</span>
              {item.value === null ? (
                <a href={item.url} target="_blank" rel="noreferrer">Open</a>
              ) : (
                <strong>{item.value}</strong>
              )}
            </article>
          ))}
        </div>
        <div className="tracking-list">
          <h3>Top click areas</h3>
          {topClicks.length ? (
            topClicks.map((item) => (
              <div key={item.key}>
                <span>{item.label}</span>
                {item.value === null ? (
                  <a href={item.url} target="_blank" rel="noreferrer">Open</a>
                ) : (
                  <strong>{item.value}</strong>
                )}
              </div>
            ))
          ) : (
            <p>No click counters yet.</p>
          )}
        </div>
      </div>
    </section>
  );
}

function MediaModal({ modal, onClose, setModal }) {
  const closeButton = useRef(null);
  const dialogRef = useRef(null);
  const open = Boolean(modal);
  useEffect(() => {
    if (!open) return;
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
      if (event.key !== "Tab") return;
      const focusable = [...dialogRef.current.querySelectorAll("button:not(:disabled):not([tabindex='-1']), a[href], iframe, video[controls]")]
        .filter((element) => element.getClientRects().length);
      const first = focusable[0];
      const last = focusable.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    document.body.classList.add("modal-open");
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.classList.remove("modal-open");
    };
  }, [open, onClose]);
  useEffect(() => {
    if (open && !dialogRef.current.contains(document.activeElement)) closeButton.current?.focus({ preventScroll: true });
  }, [open, modal?.type]);

  if (!modal) return null;

  const label = modal.type === "pdf"
    ? "PDF Viewer"
    : modal.type === "article"
      ? "Article Reader"
      : modal.type === "project"
        ? modal.item?.type === "HTML Reel" ? "Interactive Reel" : "Interactive Case"
        : "Media Viewer";

  return (
    <div className="modal-backdrop" ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <button className="modal-scrim" tabIndex={-1} onClick={onClose} aria-label="Close modal" />
      <div className={`modal-panel ${modal.type}`}>
        <div className="modal-topbar">
          <div>
            <span>{label}</span>
            <h2 id="modal-title">{modal.item.title}</h2>
          </div>
          <button ref={closeButton} onClick={onClose} aria-label="Close">
            <X size={22} />
          </button>
        </div>
        {modal.type === "pdf" ? (
          <PdfViewer modal={modal} setModal={setModal} />
        ) : modal.type === "article" ? (
          <ArticleReader article={modal.item} />
        ) : modal.type === "project" ? (
          <ProjectViewer project={modal.item} />
        ) : (
          <ImageViewer modal={modal} setModal={setModal} />
        )}
      </div>
    </div>
  );
}

function ProjectViewer({ project }) {
  const [projectHtml, setProjectHtml] = useState("");
  const [status, setStatus] = useState("Loading interactive case...");

  useEffect(() => {
    let cancelled = false;
    setProjectHtml("");
    setStatus("Loading interactive case...");

    fetch(assetUrl(project.file), { cache: "force-cache" })
      .then((response) => {
        if (!response.ok) throw new Error(`Project failed to load (${response.status})`);
        return response.text();
      })
      .then((html) => {
        if (cancelled) return;
        setProjectHtml(prepareProjectSrcDoc(html));
        setStatus("");
      })
      .catch((error) => {
        if (!cancelled) {
          setProjectHtml("<!doctype html><html><body></body></html>");
          setStatus(`Interactive project could not be loaded. ${error.message}`);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [project.file]);

  return (
    <div className="project-viewer">
      {status ? <p className="viewer-status">{status}</p> : null}
      <iframe
        key={project.file}
        title={project.title}
        srcDoc={projectHtml}
        loading="lazy"
        sandbox="allow-scripts allow-same-origin"
        referrerPolicy="no-referrer"
        {...protectedMediaProps}
      />
    </div>
  );
}

function PdfCanvas({ file, page, zoom = 1, maxWidth = 1040, minHeight = 0, lazy = false, onPageCount }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const viewportWidth = useViewportWidth();
  const [isReady, setIsReady] = useState(!lazy);
  const [documentState, setDocumentState] = useState(null);
  const [status, setStatus] = useState(lazy ? "PDF preview will load here." : "Loading PDF...");

  useEffect(() => {
    if (!lazy) {
      setIsReady(true);
      return undefined;
    }

    const node = wrapRef.current;
    if (!node) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsReady(true);
          observer.disconnect();
        }
      },
      { rootMargin: "640px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [lazy]);

  useEffect(() => {
    if (!isReady) return undefined;

    let cancelled = false;
    let loadingTask;
    setStatus("Loading PDF...");

    async function loadPdf() {
      try {
        const [pdfjsLib, workerModule] = await Promise.all([
          import("pdfjs-dist"),
          import("pdfjs-dist/build/pdf.worker.mjs?url"),
        ]);
        if (cancelled) return;
        pdfjsLib.GlobalWorkerOptions.workerSrc = workerModule.default;
        loadingTask = pdfjsLib.getDocument(assetUrl(file));
        const pdf = await loadingTask.promise;
        if (!cancelled) setDocumentState({ file, pdf });
      } catch (error) {
        if (!cancelled) setStatus(`This PDF could not be opened. ${error.message}`);
      }
    }
    loadPdf();
    return () => {
      cancelled = true;
      loadingTask?.destroy().catch(() => {});
    };
  }, [file, isReady]);

  useEffect(() => {
    if (documentState?.file !== file) return;
    const { pdf } = documentState;
    onPageCount?.(pdf.numPages);
    let cancelled = false;
    let renderTask;

    async function renderPdf() {
      setStatus("Rendering page...");
      try {
        const currentPage = Math.min(page, pdf.numPages);
        const pdfPage = await pdf.getPage(currentPage);
        const canvas = canvasRef.current;
        if (cancelled || !canvas) return;

        const context = canvas.getContext("2d");
        const parent = canvas.parentElement;
        const padding = parent ? getComputedStyle(parent) : null;
        const horizontalPadding = padding ? parseFloat(padding.paddingLeft) + parseFloat(padding.paddingRight) : 0;
        const parentWidth = Math.min((parent?.clientWidth || maxWidth) - horizontalPadding, maxWidth);
        const baseViewport = pdfPage.getViewport({ scale: 1 });
        const fitScale = parentWidth / baseViewport.width;
        const readableMinHeight = viewportWidth < 520 && minHeight ? Math.min(minHeight, 220) : minHeight;
        const heightScale = readableMinHeight ? readableMinHeight / baseViewport.height : 0;
        const scale = Math.min(3.4, Math.max(fitScale, heightScale) * zoom);
        const viewport = pdfPage.getViewport({ scale });
        const pixelRatio = Math.min(window.devicePixelRatio || 1, 2, 4000 / Math.max(viewport.width, viewport.height));

        canvas.style.width = `${Math.ceil(viewport.width)}px`;
        canvas.style.height = `${Math.ceil(viewport.height)}px`;
        canvas.width = Math.ceil(viewport.width * pixelRatio);
        canvas.height = Math.ceil(viewport.height * pixelRatio);
        context.clearRect(0, 0, canvas.width, canvas.height);
        renderTask = pdfPage.render({ canvasContext: context, viewport, transform: [pixelRatio, 0, 0, pixelRatio, 0, 0] });
        await renderTask.promise;
        if (!cancelled) setStatus("");
      } catch (error) {
        if (!cancelled) setStatus(`This PDF preview could not be rendered in the browser. ${error.message}`);
      }
    }

    renderPdf();
    return () => {
      cancelled = true;
      if (renderTask) renderTask.cancel();
    };
  }, [documentState, file, page, zoom, maxWidth, minHeight, onPageCount, viewportWidth]);

  return (
    <div className="pdf-canvas-wrap" ref={wrapRef}>
      {status ? <p className="viewer-status" role="status">{status}</p> : null}
      <canvas ref={canvasRef} role="img" aria-label={`PDF page ${page}`} {...protectedMediaProps} />
    </div>
  );
}

function PdfViewer({ modal, setModal }) {
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(modal.item.pages || 1);
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    setPage(1);
    setZoom(1);
    setPageCount(modal.item.pages || 1);
  }, [modal.item.file, modal.item.pages]);

  useEffect(() => {
    if (page > pageCount) setPage(pageCount);
  }, [page, pageCount]);

  const canGoPrevItem = modal.collection && modal.index > 0;
  const canGoNextItem = modal.collection && modal.index < modal.collection.length - 1;
  const collectionLabel = modal.collectionLabel || "Item";
  const zoomPercent = Math.round(zoom * 100);

  return (
    <div className="pdf-viewer">
      <div className="pdf-controls">
        <button onClick={() => setPage((value) => Math.max(1, value - 1))} disabled={page <= 1} {...trackingAttrs("pdf-prev-page", "PDF viewer: previous page")}>
          <ChevronLeft size={18} />
          Page
        </button>
        <span>{page} / {pageCount}</span>
        <button onClick={() => setPage((value) => Math.min(pageCount, value + 1))} disabled={page >= pageCount} {...trackingAttrs("pdf-next-page", "PDF viewer: next page")}>
          Page
          <ChevronRight size={18} />
        </button>
        <button onClick={() => setZoom((value) => Math.max(0.75, value - 0.25))} disabled={zoom <= 0.75} aria-label="Zoom out" {...trackingAttrs("pdf-zoom-out", "PDF viewer: zoom out")}>
          <Minus size={18} />
        </button>
        <span>{zoomPercent}%</span>
        <button onClick={() => setZoom((value) => Math.min(2.5, value + 0.25))} disabled={zoom >= 2.5} aria-label="Zoom in" {...trackingAttrs("pdf-zoom-in", "PDF viewer: zoom in")}>
          <Plus size={18} />
        </button>
        {modal.collection ? (
          <>
            <button
              onClick={() => moveMediaItem(modal, -1, setModal)}
              disabled={!canGoPrevItem}
              {...trackingAttrs(`pdf-prev-${slugifyLabel(collectionLabel)}`, `PDF viewer: previous ${collectionLabel}`)}
            >
              <ChevronLeft size={18} />
              {collectionLabel}
            </button>
            <button
              onClick={() => moveMediaItem(modal, 1, setModal)}
              disabled={!canGoNextItem}
              {...trackingAttrs(`pdf-next-${slugifyLabel(collectionLabel)}`, `PDF viewer: next ${collectionLabel}`)}
            >
              {collectionLabel}
              <ChevronRight size={18} />
            </button>
          </>
        ) : null}
      </div>
      <PdfCanvas file={modal.item.file} page={page} zoom={zoom} maxWidth={1040} onPageCount={setPageCount} />
    </div>
  );
}

function ArticleReader({ article }) {
  const paragraphs = textBlock(article.body);
  return (
    <div className="article-reader">
      {article.poster ? <img src={assetUrl(article.poster)} alt={`${article.title} poster`} {...protectedMediaProps} /> : null}
      <article>
        <p className="reader-meta">{article.topic} | {article.evidenceStyle}</p>
        <h3>{article.title}</h3>
        {paragraphs.map((paragraph, index) => (
          <p key={`${paragraph}-${index}`}>{paragraph}</p>
        ))}
      </article>
    </div>
  );
}

function moveMediaItem(modal, offset, setModal) {
  const index = modal.index + offset;
  const item = modal.collection?.[index];
  if (item) setModal({ ...modal, type: mediaItemType(item, modal.type), item, index });
}

function ImageViewer({ modal, setModal }) {
  const item = modal.item;
  const canGoPrevItem = modal.collection && modal.index > 0;
  const canGoNextItem = modal.collection && modal.index < modal.collection.length - 1;
  const collectionLabel = modal.collectionLabel || "Image";

  return (
    <div className="image-viewer">
      {modal.collection ? (
        <div className="image-controls">
          <button
            onClick={() => moveMediaItem(modal, -1, setModal)}
            disabled={!canGoPrevItem}
            {...trackingAttrs(`image-prev-${slugifyLabel(collectionLabel)}`, `Image viewer: previous ${collectionLabel}`)}
          >
            <ChevronLeft size={18} />
            {collectionLabel}
          </button>
          <span>{modal.index + 1} / {modal.collection.length}</span>
          <button
            onClick={() => moveMediaItem(modal, 1, setModal)}
            disabled={!canGoNextItem}
            {...trackingAttrs(`image-next-${slugifyLabel(collectionLabel)}`, `Image viewer: next ${collectionLabel}`)}
          >
            {collectionLabel}
            <ChevronRight size={18} />
          </button>
        </div>
      ) : null}
      <img src={assetUrl(item.file)} alt={item.title} {...protectedMediaProps} />
    </div>
  );
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
