import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import "./methods-illustration.css";

function Platform() {
  return <>
    <path d="M-84 0 0 41 84 0v10L0 51l-84-41Z" fill="#426455" />
    <path d="M0 41 84 0v10L0 51Z" fill="#304a3f" />
    <path d="M-84 0 0-41 84 0 0 41Z" fill="#628375" />
    <path d="M-69 0 0-34 69 0 0 34Z" fill="none" stroke="#91aa97" />
  </>;
}

export default function MethodsIllustration() {
  const figure = useRef(null);
  const [inView, setInView] = useState(false);
  const [paused, setPaused] = useState(false);
  const [pageVisible, setPageVisible] = useState(() => !document.hidden);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(figure.current);
    const sync = () => setPageVisible(!document.hidden);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return (
    <figure className="methods-illustration" ref={figure} data-running={inView && pageVisible && !paused}>
      <div className="methods-visual">
        <svg viewBox="0 0 680 239" aria-hidden="true" focusable="false">
          <path d="M181 163h102m114 0h102" stroke="#89a393" strokeDasharray="3 6" strokeWidth="1.5" />
          <path className="methods-transfer methods-transfer-first" d="M182 159l7 4-7 4-7-4Z" fill="#d6ed97" />
          <path className="methods-transfer methods-transfer-second" d="M398 159l7 4-7 4-7-4Z" fill="#d6ed97" />

          <g transform="translate(124 168)">
            <Platform />
            <path d="m-60-4 58-34 63 29-60 35Z" fill="#334e41" opacity=".5" />
            <path d="m-52-19 54-32 52 25v11L0 17l-52-25Z" fill="#b2c1ae" />
            <path d="M0 6 54-26v11L0 17Z" fill="#839e8c" />
            <path d="m-52-19 54-32 52 25L0 6Z" fill="#e5eadd" />
            <path d="m-52-36 54-32 52 25L0-11Z" fill="#f7f8f3" />
            <path className="methods-highlight" d="m-32-33 32-19 10 5-32 19Z" fill="#c2d976" />
            <path d="m-42-35 42-25m-25 35 42-25m-33 30 36-21m-27 25 24-14" stroke="#496659" strokeWidth="1.6" />
          </g>

          <g transform="translate(340 168)">
            <Platform />
            <path d="m-54-6 51-27 55 26L0 22Z" fill="#334e41" opacity=".5" />
            <path d="m-44-14 44-24 44 21v8L0 16-44-6Z" fill="#dbe7d9" />
            <path d="M0 8 44-17v8L0 16Z" fill="#9db4a1" />
            <path d="M12-15v-15l13-10v-21L4-72v-15l36 18v35L25-22Z" fill="#c1d2bf" />
            <path d="M25-22v-15l13-10v-18l-13-7 15 3v35Z" fill="#819f8a" />
            <path d="m-27-32 25-14 34 15L6-16Z" fill="#314a3f" />
            <g className="methods-specimen">
              <path d="m-20-34 15-8 22 10-15 9Z" fill="#d6ed97" />
              <path d="m-10-33 5-3 7 3-5 3Z" fill="#5b7740" />
            </g>
            <path d="m-9-83 15-8 15 8-15 9Z" fill="#f5f7ee" />
            <path d="m-9-83 15 9 15-9-10 25-15 8-12-7Z" fill="#dce7d8" />
            <path d="m-4-50 10-24 15-9-10 25Z" fill="#a7bda9" />
            <path d="m-13-55 9 5 10-6-4 10-10 6-8-4Z" fill="#182f26" />
          </g>

          <g transform="translate(555 168)">
            <Platform />
            <path d="m-53-3 45-26 60 25L4 24Z" fill="#334e41" opacity=".5" />
            <path d="m-14-4 23-13 28 14L15 10Z" fill="#a0b8a5" />
            <path d="M0-37 13-45l3 36L3-1Z" fill="#e0eadd" />
            <path d="m-49-95 92-31 6 5v66L-43-23l-6-5Z" fill="#abc3af" />
            <path d="M-43-90 49-121v66l-92 32Z" fill="#e8eee3" />
            <path d="M-36-85 42-111v51l-78 26Z" fill="#29483b" />
            <path d="M-27-51v-26m0 26 57-19" stroke="#7e9c89" strokeWidth="1.4" />
            <path d="m-23-58 14-13 11 2 21-20 8-2" fill="none" stroke="#85a088" strokeWidth="2" strokeLinejoin="round" />
            <path className="methods-trace" pathLength="100" d="m-23-58 14-13 11 2 21-20 8-2" fill="none" stroke="#d6ed97" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </svg>
        <button type="button" className="methods-motion-toggle" title={paused ? "Play animation" : "Pause animation"} aria-label={paused ? "Play animation" : "Pause animation"} onClick={() => setPaused(!paused)}>
          {paused ? <Play size={17} /> : <Pause size={17} />}
        </button>
      </div>
      <figcaption>
        <span>Review the evidence</span>
        <span>Interpret the findings</span>
        <span>Share what matters</span>
      </figcaption>
    </figure>
  );
}
