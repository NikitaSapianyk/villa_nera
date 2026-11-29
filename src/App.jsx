import React, { useState, useEffect, useCallback, createContext, useContext } from "react";
import { BrowserRouter, Routes, Route, Link, NavLink, useLocation } from "react-router-dom";
import { LANGS, T, DISHES } from "./i18n.js";
import "./App.css";
import "./extra.css";

const photos = {
  hero: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=2200&q=90",
  pasta: "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=1000&q=85",
  pizza: "https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=1000&q=85",
  interior: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1400&q=85",
  dessert: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=1000&q=85",
  burrata: "https://images.unsplash.com/photo-1608039829572-78524f79c4c7?auto=format&fit=crop&w=1000&q=85",
  wine: "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=1200&q=85",
  dining: "https://images.unsplash.com/photo-1515003197210-e0cd7187c7b4?auto=format&fit=crop&w=1400&q=85",
  chef: "https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=1200&q=85",
  table: "https://images.unsplash.com/photo-1515669097368-22e68427d265?auto=format&fit=crop&w=1400&q=85",
};

const menuMeta = [
  { cat: "antipasti", price: 16, image: photos.burrata, veg: true },
  { cat: "antipasti", price: 19, image: photos.dining },
  { cat: "pasta", price: 28, image: photos.pasta, veg: true },
  { cat: "pasta", price: 24, image: photos.pasta, veg: true },
  { cat: "pizza", price: 20, image: photos.pizza, veg: true },
  { cat: "pizza", price: 23, image: photos.pizza, hot: true },
  { cat: "dolci", price: 13, image: photos.dessert, veg: true },
  { cat: "dolci", price: 12, image: photos.dessert, veg: true },
];
const CATS = ["all", "antipasti", "pasta", "pizza", "dolci"];
const galleryImages = [photos.interior, photos.pasta, photos.wine, photos.pizza, photos.dining, photos.dessert];
const TIMES = ["12:00", "12:30", "13:00", "13:30", "14:00", "18:00", "18:30", "19:00", "19:30", "20:00", "20:30", "21:00"];

/* ---------- i18n ---------- */
const LangCtx = createContext(null);
const useT = () => useContext(LangCtx);

function LangProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try {
      const saved = localStorage.getItem("vn-lang");
      if (LANGS.some((l) => l.code === saved)) return saved;
    } catch {}
    const nav = (navigator.language || "en").slice(0, 2);
    return LANGS.some((l) => l.code === nav) ? nav : "en";
  });
  const idx = LANGS.findIndex((l) => l.code === lang);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = "Villa Nera — Cucina · Vino · Amore";
    try { localStorage.setItem("vn-lang", lang); } catch {}
  }, [lang]);

  const t = useCallback((k) => (T[k] ? T[k][idx] : k), [idx]);
  const dish = (i) => ({ name: DISHES[i][0], description: DISHES[i][1][idx] });
  return <LangCtx.Provider value={{ lang, setLang, t, dish }}>{children}</LangCtx.Provider>;
}

/* Heading: "line1|line2" -> plain lines + italic last line */
function H({ k, as: Tag = "h2" }) {
  const { t } = useT();
  const parts = t(k).split("|");
  return (
    <Tag>
      {parts.slice(0, -1).map((p, i) => <React.Fragment key={i}>{p}<br /></React.Fragment>)}
      <i>{parts[parts.length - 1]}</i>
    </Tag>
  );
}

function Eyebrow({ k, className = "" }) {
  const { t } = useT();
  return <span className={`eyebrow ${className}`}>{t(k)}</span>;
}

/* ---------- helpers ---------- */
function useOpenNow() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const calc = () => {
      const p = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Rome", weekday: "short", hour: "numeric", hour12: false }).formatToParts(new Date());
      const day = p.find((x) => x.type === "weekday").value;
      const hour = parseInt(p.find((x) => x.type === "hour").value, 10) % 24;
      setOpen(day !== "Mon" && hour >= 12 && hour < 23);
    };
    calc();
    const id = setInterval(calc, 60000);
    return () => clearInterval(id);
  }, []);
  return open;
}

function ScrollEffects() {
  const { pathname } = useLocation();
  const { lang } = useT();
  useEffect(() => { window.scrollTo({ top: 0, behavior: "smooth" }); }, [pathname]);
  useEffect(() => {
    const els = document.querySelectorAll(".reveal:not(.in)");
    if (!("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("in")); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [pathname, lang]);
  return null;
}

function BackToTop() {
  const { t } = useT();
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => setShow(window.scrollY > 700);
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <button className={`to-top ${show ? "show" : ""}`} aria-label={t("foot.top")} onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>↑</button>
  );
}

function LangSwitch() {
  const { lang, setLang, t } = useT();
  return (
    <div className="lang" role="group" aria-label={t("lang")}>
      {LANGS.map((l) => (
        <button key={l.code} className={lang === l.code ? "on" : ""} onClick={() => setLang(l.code)} title={l.name} aria-pressed={lang === l.code}>{l.label}</button>
      ))}
    </div>
  );
}

function ButtonLink({ to, children, light = false }) {
  return <Link to={to} className={`btn ${light ? "btn-light" : ""}`}>{children}<span>↗</span></Link>;
}

/* ---------- layout ---------- */
function Header() {
  const { t } = useT();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 30);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const links = [["/", "nav.home"], ["/menu", "nav.menu"], ["/story", "nav.story"], ["/gallery", "nav.gallery"]];

  return (
    <header className={`header ${scrolled ? "scrolled" : ""}`}>
      <Link to="/" className="brand" onClick={() => setOpen(false)}>
        <span className="brand-main">VILLA NERA</span>
        <span className="brand-sub">{t("brand.sub")}</span>
      </Link>
      <button className="mobile-toggle" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>{open ? "✕" : "☰"}</button>
      <nav className={`nav ${open ? "nav-open" : ""}`}>
        {links.map(([to, k]) => (
          <NavLink key={to} to={to} end={to === "/"} onClick={() => setOpen(false)}>{t(k)}</NavLink>
        ))}
        <LangSwitch />
        <Link to="/reservations" className="nav-reserve" onClick={() => setOpen(false)}>{t("nav.book")} <span>↗</span></Link>
      </nav>
    </header>
  );
}

function Footer() {
  const { t } = useT();
  return (
    <footer className="footer">
      <div className="footer-top">
        <div>
          <div className="brand-main footer-brand">VILLA NERA</div>
          <div className="brand-sub">{t("brand.sub")}</div>
        </div>
        <p>{t("foot.tag")}</p>
      </div>
      <div className="footer-grid">
        <div>
          <span className="footer-label">{t("foot.visit")}</span>
          <p>Via della Dolce Vita 18</p>
          <p>Florence, Italy</p>
          <a href="tel:+390551234567">+39 055 123 4567</a>
        </div>
        <div>
          <span className="footer-label">{t("foot.hours")}</span>
          <p>{t("hours.short")} · 12:00 — 23:00</p>
          <p>{t("hours.mon")}</p>
        </div>
        <div>
          <span className="footer-label">{t("foot.follow")}</span>
          <a href="https://instagram.com" target="_blank" rel="noreferrer">Instagram ↗</a>
          <a href="https://facebook.com" target="_blank" rel="noreferrer">Facebook ↗</a>
        </div>
      </div>
      <div className="footer-bottom"><span>{t("foot.made")}</span><span>BUONA VITA. BUON CIBO.</span></div>
    </footer>
  );
}

/* ---------- pages ---------- */
function Home() {
  const { t, dish } = useT();
  const open = useOpenNow();
  return (
    <>
      <section className="home-hero" style={{ backgroundImage: `url(${photos.hero})` }}>
        <div className="hero-shade" />
        <div className="hero-content">
          <span className={`status ${open ? "is-open" : ""}`}><i />{open ? t("open.now") : t("open.closed")}</span>
          <Eyebrow k="hero.eyebrow" className="hero-eyebrow" />
          <H k="hero.title" as="h1" />
          <p>{t("hero.text")}</p>
          <div className="hero-buttons">
            <ButtonLink to="/menu" light>{t("hero.cta")}</ButtonLink>
            <Link to="/reservations" className="hero-text-link">{t("hero.reserve")}</Link>
          </div>
        </div>
        <div className="hero-bottom">
          <span>43°46' N — 11°15' E</span>
          <span>{t("hero.city")}</span>
          <span className="scroll-cue">{t("hero.scroll")}</span>
        </div>
      </section>

      <section className="intro-section">
        <div className="intro-left reveal"><Eyebrow k="intro.eyebrow" /><H k="intro.title" /></div>
        <div className="intro-right reveal d1">
          <p>{t("intro.p1")}</p><p>{t("intro.p2")}</p>
          <ButtonLink to="/story">{t("intro.cta")}</ButtonLink>
        </div>
      </section>

      <section className="featured">
        <div className="featured-image reveal">
          <img src={photos.pasta} alt="" loading="lazy" />
          <span className="image-caption">{t("feat.cap")}</span>
        </div>
        <div className="featured-copy reveal d1">
          <Eyebrow k="feat.eyebrow" /><H k="feat.title" />
          <p>{t("feat.text")}</p>
          <ButtonLink to="/menu">{t("feat.cta")}</ButtonLink>
        </div>
      </section>

      <section className="home-menu">
        <div className="section-heading reveal">
          <Eyebrow k="fav.eyebrow" /><H k="fav.title" /><p>{t("fav.sub")}</p>
        </div>
        <div className="home-dishes">
          {[0, 2, 4].map((i, n) => (
            <article key={i} className={`home-dish reveal d${n}`}>
              <div className="home-dish-image"><img src={menuMeta[i].image} alt={dish(i).name} loading="lazy" /></div>
              <div className="home-dish-meta"><h3>{dish(i).name}</h3><span>€{menuMeta[i].price}</span></div>
              <p>{dish(i).description}</p>
            </article>
          ))}
        </div>
        <div className="center-button"><ButtonLink to="/menu">{t("fav.cta")}</ButtonLink></div>
      </section>

      <section className="quote-banner" style={{ backgroundImage: `url(${photos.wine})` }}>
        <div className="quote-overlay" />
        <div className="quote-text reveal"><Eyebrow k="quote.eyebrow" /><H k="quote.title" /></div>
      </section>

      <section className="home-reservation reveal">
        <Eyebrow k="hres.eyebrow" /><H k="hres.title" />
        <ButtonLink to="/reservations">{t("hres.cta")}</ButtonLink>
      </section>
    </>
  );
}

function Banner({ img, e, title, sub, extra = "" }) {
  const { t } = useT();
  return (
    <section className={`page-banner ${extra}`} style={{ backgroundImage: `url(${img})` }}>
      <div className="hero-shade" />
      <div className="page-banner-content">
        <Eyebrow k={e} /><H k={title} as="h1" />
        {sub && <p>{t(sub)}</p>}
      </div>
    </section>
  );
}

function MenuPage() {
  const { t, dish } = useT();
  const [category, setCategory] = useState("all");
  const [vegOnly, setVegOnly] = useState(false);
  const items = menuMeta
    .map((m, i) => ({ ...m, i, ...dish(i) }))
    .filter((m) => (category === "all" || m.cat === category) && (!vegOnly || m.veg));

  return (
    <main className="inner-page">
      <Banner img={photos.dining} e="menu.eyebrow" title="menu.title" sub="menu.sub" />
      <section className="menu-page-content">
        <div className="menu-intro reveal"><Eyebrow k="menu.e2" /><H k="menu.t2" /><p>{t("menu.p2")}</p></div>
        <div className="menu-tabs">
          {CATS.map((c) => (
            <button key={c} onClick={() => setCategory(c)} className={category === c ? "selected" : ""}>{t(`cat.${c}`)}</button>
          ))}
        </div>
        <label className="veg-toggle">
          <input type="checkbox" checked={vegOnly} onChange={(e) => setVegOnly(e.target.checked)} />
          <span>{t("menu.veg")}</span>
        </label>
        <div className="menu-cards">
          {items.map((it) => (
            <article key={it.i} className="menu-card reveal">
              <img src={it.image} alt={it.name} loading="lazy" />
              <div className="menu-card-content">
                <div className="menu-card-title"><h3>{it.name}</h3><span>€{it.price}</span></div>
                <p>{it.description}</p>
                <div className="menu-card-foot">
                  <span className="menu-card-category">{t(`cat.${it.cat}`)}</span>
                  {it.veg && <span className="tag">🌿 {t("tag.v")}</span>}
                  {it.hot && <span className="tag">🌶 {t("tag.hot")}</span>}
                </div>
              </div>
            </article>
          ))}
        </div>
        <p className="menu-note">{t("menu.note")}</p>
      </section>
    </main>
  );
}

function StoryPage() {
  const { t } = useT();
  return (
    <main className="inner-page story-page">
      <Banner img={photos.interior} e="story.eyebrow" title="story.title" />
      <section className="story-intro">
        <div className="story-title reveal"><Eyebrow k="story.e2" /><H k="story.t2" /></div>
        <div className="story-copy reveal d1"><p>{t("story.p1")}</p><p>{t("story.p2")}</p></div>
      </section>
      <section className="story-photo reveal">
        <img src={photos.chef} alt="" loading="lazy" />
        <div className="story-photo-caption">{t("story.cap")}</div>
      </section>
      <section className="values">
        {[1, 2, 3].map((n) => (
          <div className={`value reveal d${n - 1}`} key={n}>
            <span>0{n}</span><h3>{t(`val${n}.t`)}</h3><p>{t(`val${n}.p`)}</p>
          </div>
        ))}
      </section>
      <section className="story-end reveal">
        <H k="story.end" />
        <ButtonLink to="/reservations">{t("story.cta")}</ButtonLink>
      </section>
    </main>
  );
}

function GalleryPage() {
  const { t } = useT();
  const [sel, setSel] = useState(null);
  const n = galleryImages.length;

  useEffect(() => {
    if (sel === null) return;
    const key = (e) => {
      if (e.key === "Escape") setSel(null);
      if (e.key === "ArrowRight") setSel((s) => (s + 1) % n);
      if (e.key === "ArrowLeft") setSel((s) => (s - 1 + n) % n);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", key);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", key); };
  }, [sel, n]);

  return (
    <main className="inner-page gallery-page">
      <Banner img={photos.wine} e="gal.eyebrow" title="gal.title" />
      <section className="gallery-content">
        <div className="gallery-heading reveal"><Eyebrow k="gal.e2" /><H k="gal.t2" /></div>
        <div className="gallery-grid">
          {galleryImages.map((src, i) => (
            <button type="button" className={`gallery-item gallery-${i + 1} reveal`} key={src} onClick={() => setSel(i)}>
              <img src={src} alt={`${t("gal.alt")} ${i + 1}`} loading="lazy" />
              <span>VILLA NERA · {String(i + 1).padStart(2, "0")}</span>
            </button>
          ))}
        </div>
      </section>
      {sel !== null && (
        <div className="lightbox" role="dialog" aria-modal="true" onClick={() => setSel(null)}>
          <button className="lb-close" aria-label={t("close")} onClick={() => setSel(null)}>✕</button>
          <button className="lb-nav prev" aria-label="Previous" onClick={(e) => { e.stopPropagation(); setSel((sel - 1 + n) % n); }}>←</button>
          <img src={galleryImages[sel]} alt={`${t("gal.alt")} ${sel + 1}`} onClick={(e) => e.stopPropagation()} />
          <button className="lb-nav next" aria-label="Next" onClick={(e) => { e.stopPropagation(); setSel((sel + 1) % n); }}>→</button>
        </div>
      )}
    </main>
  );
}

function ReservationPage() {
  const { t } = useT();
  const [sent, setSent] = useState(null);
  const today = new Date().toISOString().split("T")[0];

  const submit = (e) => {
    e.preventDefault();
    setSent(Object.fromEntries(new FormData(e.currentTarget)));
  };

  return (
    <main className="inner-page reservation-page">
      <Banner img={photos.table} e="res.eyebrow" title="res.title" sub="res.sub" />
      <section className="reservation-content">
        <div className="reservation-details reveal">
          <Eyebrow k="res.e2" /><H k="res.t2" />
          <p>{t("res.p")}</p>
          <div className="detail-block"><span>{t("res.addr")}</span><p>Via della Dolce Vita 18<br />Florence, Italy</p></div>
          <div className="detail-block"><span>{t("res.hours")}</span><p>{t("hours.days")}<br />12:00 – 23:00</p></div>
          <div className="detail-block"><span>{t("res.phone")}</span><p><a href="tel:+390551234567">+39 055 123 4567</a></p></div>
        </div>

        <div className="reservation-form-wrap reveal d1">
          {sent ? (
            <div className="reservation-success">
              <span className="success-icon">✳</span>
              <h2>{t("ok.title")}</h2>
              <p>{t("ok.text")}</p>
              <p className="summary">{sent.name} · {sent.date} · {sent.time} · {sent.guests}</p>
              <button className="btn" onClick={() => setSent(null)}>{t("ok.again")} ↗</button>
            </div>
          ) : (
            <form className="reservation-form" onSubmit={submit}>
              <Eyebrow k="form.eyebrow" />
              <h3>{t("form.title")}</h3>
              <label>{t("form.name")}<input name="name" placeholder={t("form.name.ph")} autoComplete="name" required /></label>
              <div className="form-two">
                <label>{t("form.email")}<input name="email" type="email" placeholder="you@example.com" autoComplete="email" required /></label>
                <label>{t("form.phone")}<input name="phone" type="tel" placeholder="+48 000 000 000" autoComplete="tel" required /></label>
              </div>
              <div className="form-two">
                <label>{t("form.date")}<input name="date" type="date" min={today} required /></label>
                <label>{t("form.time")}
                  <select name="time" defaultValue="" required>
                    <option value="" disabled>{t("form.time.ph")}</option>
                    {TIMES.map((x) => <option key={x}>{x}</option>)}
                  </select>
                </label>
              </div>
              <label>{t("form.guests")}
                <select name="guests" defaultValue="2" required>
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <option key={n} value={n}>{n} {n === 1 ? t("form.g1") : t("form.g2")}</option>)}
                </select>
              </label>
              <label>{t("form.notes")}<textarea name="notes" placeholder={t("form.notes.ph")} rows="3" /></label>
              <button type="submit" className="btn reservation-submit">{t("form.send")} <span>↗</span></button>
              <p className="form-disclaimer">{t("form.disc")}</p>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}

function NotFound() {
  const { t } = useT();
  return <div className="not-found"><h1>404</h1><p>{t("nf.text")}</p><ButtonLink to="/">{t("nf.cta")}</ButtonLink></div>;
}

export default function App() {
  return (
    <LangProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <ScrollEffects />
        <Header />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/menu" element={<MenuPage />} />
          <Route path="/story" element={<StoryPage />} />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/reservations" element={<ReservationPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        <Footer />
        <BackToTop />
      </BrowserRouter>
    </LangProvider>
  );
}
