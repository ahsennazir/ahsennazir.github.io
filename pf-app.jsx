/* ===== Ahsen Nazir Portfolio — app shell, reveal, tweaks ===== */

const ACCENTS = {
  Teal:   { a:"#2f7d6d", a2:"#4f9a89", ink:"#fbfaf6", soft:"rgba(47,125,109,.09)",  line:"rgba(47,125,109,.28)" },
  Violet: { a:"#5b4bc4", a2:"#7d70d6", ink:"#fbfaf6", soft:"rgba(91,75,196,.09)",   line:"rgba(91,75,196,.28)" },
  Amber:  { a:"#a86f12", a2:"#c48a2c", ink:"#fbfaf6", soft:"rgba(168,111,18,.09)",  line:"rgba(168,111,18,.28)" },
  Ice:    { a:"#2f6f9e", a2:"#4f8bb8", ink:"#fbfaf6", soft:"rgba(47,111,158,.09)",  line:"rgba(47,111,158,.28)" },
};

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "accent": "Teal",
  "motion": true,
  "grid": true
}/*EDITMODE-END*/;

function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal');
    const ob = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); ob.unobserve(e.target); } });
    }, { threshold: 0.14, rootMargin: '0px 0px -8% 0px' });
    els.forEach(el => ob.observe(el));
    return () => ob.disconnect();
  }, []);
}

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  useReveal();

  useEffect(() => {
    const p = ACCENTS[t.accent] || ACCENTS.Teal;
    const r = document.documentElement.style;
    r.setProperty('--accent', p.a);
    r.setProperty('--accent-2', p.a2);
    r.setProperty('--accent-ink', p.ink);
    r.setProperty('--accent-soft', p.soft);
    r.setProperty('--accent-line', p.line);
  }, [t.accent]);

  useEffect(() => {
    document.body.classList.toggle('no-motion', !t.motion);
  }, [t.motion]);

  useEffect(() => {
    document.querySelectorAll('.hero-grid').forEach(g => g.style.display = t.grid ? '' : 'none');
  }, [t.grid]);

  return (
    <React.Fragment>
      <Nav />
      <main>
        <Hero />
        <Ticker />
        <LexForge />
        <Projects />
        <Skills />
        <Pursuits />
        <Experience />
        <Contact />
      </main>

      <TweaksPanel>
        <TweakSection label="Accent" />
        <TweakColor label="Glow color" value={(ACCENTS[t.accent] || ACCENTS.Teal).a}
          options={Object.values(ACCENTS).map(p => p.a)}
          onChange={(v) => {
            const key = Object.keys(ACCENTS).find(k => ACCENTS[k].a === v) || 'Teal';
            setTweak('accent', key);
          }} />
        <TweakSection label="Motion" />
        <TweakToggle label="Animations" value={t.motion} onChange={(v) => setTweak('motion', v)} />
        <TweakToggle label="Hero grid" value={t.grid} onChange={(v) => setTweak('grid', v)} />
      </TweaksPanel>
    </React.Fragment>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
