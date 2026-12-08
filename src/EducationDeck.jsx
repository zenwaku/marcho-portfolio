import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, List, Pause, Play } from "lucide-react";
import { educationFor } from "./data/education.js";
import { educationSlides } from "./data/educationSlides.js";
import "./education.css";

export default function EducationDeck({ project, assetUrl }) {
  const { theme } = educationFor(project);
  const slides = educationSlides[theme];
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [contents, setContents] = useState(false);
  const [referencing, setReferencing] = useState(false);
  const viewport = useRef(null);
  const touch = useRef(null);
  const deck = useRef(null);
  const [visible, setVisible] = useState(true);
  const slide = slides[index];
  const cover = index === 0;
  const sources = !slide.source ? [] : Array.isArray(slide.source[0]) ? slide.source : [slide.source];
  const layout = cover ? "cover" : ["portrait", "plate", "spread"][index % 3];

  function go(next) {
    setIndex(Math.max(0, Math.min(slides.length - 1, next)));
    setContents(false);
    setReferencing(false);
  }

  useEffect(() => {
    viewport.current?.scrollTo({ top: 0, behavior: "instant" });
    if (navigator.connection?.saveData) return;
    const next = slides[index + 1];
    if (next) new Image().src = assetUrl(`education/${theme}/${next.art}.webp`);
  }, [index, slides, theme, assetUrl]);

  useEffect(() => {
    const sync = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || contents || referencing) return;
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      setIndex((current) => Math.max(0, Math.min(slides.length - 1, {
        ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: slides.length - 1,
      }[event.key])));
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [contents, referencing, slides.length]);

  return (
    <div className={`education-deck theme-${theme}`} lang="id" ref={deck} data-paused={paused || !visible}>
      <div className="edu-viewport" ref={viewport} onTouchStart={(event) => {
        if (event.target.closest("a, button") || event.touches.length !== 1) { touch.current = null; return; }
        const { clientX, clientY } = event.touches[0];
        touch.current = [clientX, clientY];
      }} onTouchEnd={(event) => {
        if (!touch.current) return;
        const { clientX, clientY } = event.changedTouches[0];
        const dx = clientX - touch.current[0];
        const dy = clientY - touch.current[1];
        touch.current = null;
        if (Math.abs(dx) > 65 && Math.abs(dx) > 2 * Math.abs(dy)) go(index + (dx < 0 ? 1 : -1));
      }} onTouchCancel={() => { touch.current = null; }}>
        <section key={index} className={`edu-slide edu-${layout}`} aria-labelledby="edu-heading" data-art={slide.art}>
          <div className="edu-copy">
            <h3 id="edu-heading"><span>{slide.title}</span></h3>
            {cover ? <p className="edu-byline">dr. Marcho</p> : null}
            {!cover && slide.text ? <p className="edu-text">{slide.text}</p> : null}
            {slide.facts ? <dl className="edu-facts">{slide.facts.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl> : null}
            {!slide.text && !cover ? <ul className="edu-sources">{sources.map(([label, link]) => <li key={link}><a target="_blank" rel="noreferrer" href={link}>{label}</a></li>)}</ul> : null}
          </div>
          <div className="edu-photo" aria-hidden="true">
            <img src={assetUrl(`education/${theme}/${slide.art}.webp`)} alt="" draggable="false" decoding="async" />
          </div>
        </section>
      </div>
      <p className="sr-only" role="status">{slide.title}</p>
      <div className="edu-tools" aria-label="Navigasi materi">
        <div className="edu-tools-secondary">
          <button type="button" title="Daftar topik" aria-label="Daftar topik" aria-expanded={contents} aria-controls="edu-contents" onClick={() => {setContents(!contents); setReferencing(false);}}><List size={20} /></button>
          <button type="button" className="edu-motion" title={paused ? "Lanjutkan animasi" : "Jeda animasi"} aria-label={paused ? "Lanjutkan animasi" : "Jeda animasi"} onClick={() => setPaused(!paused)}>{paused ? <Play size={18} /> : <Pause size={18} />}</button>
          {sources.length && slide.text ? <button type="button" className="edu-reference" aria-expanded={referencing} aria-controls="edu-references" onClick={() => {setReferencing(!referencing); setContents(false);}}>Referensi <ArrowDown size={13} /></button> : null}
        </div>
        <div className="edu-step">
          <button type="button" title="Sebelumnya" aria-label="Sebelumnya" disabled={index === 0} onClick={() => go(index - 1)}><ArrowLeft size={21} /></button>
          <button type="button" title="Selanjutnya" aria-label="Selanjutnya" disabled={index === slides.length - 1} onClick={() => go(index + 1)}><ArrowRight size={21} /></button>
        </div>
      </div>
      {contents ? <nav id="edu-contents" className="edu-popup" aria-label="Daftar topik">
        <ul>{slides.map((item, number) => <li key={item.title}><button type="button" aria-current={index === number ? "step" : undefined} onClick={() => { go(number); deck.current.querySelector('.edu-tools-secondary button')?.focus(); }}>{item.title}</button></li>)}</ul>
      </nav> : null}
      {referencing ? <div id="edu-references" className="edu-popup edu-reference-popup"><ul className="edu-sources">{sources.map(([label, link]) => <li key={link}><a target="_blank" rel="noreferrer" href={link}>{label}</a></li>)}</ul></div> : null}
    </div>
  );
}
