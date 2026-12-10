import { useEffect, useState, type FormEvent } from "react";
import BrandMark from "./components/BrandMark";
import { getServerStatus, serverAddress, submitFeedback, type ServerStatus } from "./lib/api";
import "./App.css";

type Language = "fa" | "en";
type Page = "home" | "server" | "world" | "community" | "faq";
const base = "/ZentrixCraft/";
const pageFromPath = (): Page => {
  const part = window.location.pathname.replace(/\/$/, "").split("/").pop();
  return (["server", "world", "community", "faq"].includes(part || "") ? part : "home") as Page;
};
const copy = {
  fa: {
    nav: ["خانه", "سرور", "دنیا", "جامعه", "سؤالات"], join: "ورود به سرور", tagline: "دنیای خودت را بساز",
    heroKicker: "یک ماجراجویی تازه شروع می‌شود", heroTitle: "ماجراجویی تو،\nاز اینجا شروع می‌شود.", heroBody: "ZentrixCraft جایی برای ساختن، کشف‌کردن و تجربه‌کردن ماینکرفت در کنار دیگر بازیکنان است.", explore: "راهنمای ورود", discover: "کشف دنیا",
    address: "آدرس سرور", copy: "کپی آدرس", copied: "کپی شد", status: "وضعیت سرور", waiting: "وضعیت در دسترس نیست", online: "آنلاین", offline: "آفلاین", players: "بازیکنان", version: "نسخه",
    serverTitle: "به ZentrixCraft بپیوند", serverIntro: "برای اتصال، آدرس سرور را کپی کن و در فهرست Multiplayer ماینکرفت اضافه کن.", steps: ["Minecraft Java را اجرا کن.", "وارد بخش Multiplayer شو.", "گزینه Add Server را انتخاب کن.", "آدرس زیر را وارد کن و به سرور بپیوند."], edition: "ادیشن و نسخه", editionBody: "سرور برای Minecraft Java در نظر گرفته شده است. نسخه‌های دقیق سازگار هنگام افتتاح اعلام می‌شوند.", gameplay: "گیم‌پلی", gameplayBody: "حالت‌های بازی، افزونه‌ها و امکانات اختصاصی پس از نهایی‌شدن تنظیمات رسمی معرفی خواهند شد.", rules: "قوانین پایه", rulesBody: "به بازیکنان احترام بگذار، از تقلب و آزار دیگران خودداری کن و مشکلات را از راه‌های رسمی گزارش بده.",
    worldTitle: "دنیایی برای ساختن", worldIntro: "هر ماجراجویی با یک ایده شروع می‌شود. اینجا می‌توانی بسازی، کشف کنی و لحظه‌های تازه‌ای رقم بزنی.", cards: [["خلاقیت بدون مرز","ایده‌هایت را به سازه‌ها و تجربه‌هایی به‌یادماندنی تبدیل کن."],["ماجراجویی گروهی","با بازیکنان دیگر همراه شو و تجربه‌های تازه بساز."],["رویدادهای اجتماعی","چالش‌ها و برنامه‌های اجتماعی در مسیر توسعه جامعه معرفی می‌شوند."],["فضای دوستانه","احترام متقابل و قوانین روشن، پایه‌های یک جامعه سالم‌اند."]],
    communityTitle: "جامعه را با هم می‌سازیم", communityBody: "ZentrixCraft برای اولین بازیکنان آماده می‌شود. پیشنهادها و ایده‌هایت کمک می‌کنند مسیر پروژه بهتر شکل بگیرد.", github: "مشاهده مخزن GitHub", feedbackTitle: "ایده‌ات را با ما به اشتراک بگذار", feedbackBody: "پیشنهاد کوتاهی برای بهترشدن ZentrixCraft بنویس. اطلاعات شخصی ارسال نکن.", placeholder: "پیشنهاد تو…", send: "ارسال پیشنهاد", sending: "در حال ارسال…", thanks: "پیشنهادت دریافت شد، ممنون!", error: "ارسال پیشنهاد فعلاً ممکن نیست.", faqTitle: "پاسخ پرسش‌های پرتکرار", questions: [["چطور وارد سرور شوم؟","آدرس سرور را در بخش Multiplayer ماینکرفت اضافه کن. راهنمای کامل در صفحه سرور قرار دارد."],["کدام نسخه پشتیبانی می‌شود؟","نسخه‌های دقیق و سازگاری کلاینت هنگام افتتاح رسمی اعلام می‌شود."],["آیا ورود رایگان است؟","در حال حاضر دسترسی پولی معرفی نشده است؛ هر تغییر احتمالی پیش از اجرا شفاف اعلام خواهد شد."],["خبرهای جدید را کجا ببینم؟","این سایت و مخزن GitHub پروژه منابع رسمی اطلاع‌رسانی هستند."]],
    footer: "ساخته‌شده برای لذت خلق‌کردن در کنار هم.", note: "ZentrixCraft محصول رسمی Minecraft نیست و وابسته به Mojang یا Microsoft نیست."
  },
  en: {
    nav: ["Home", "Server", "World", "Community", "FAQ"], join: "Join server", tagline: "MAKE YOUR WORLD",
    heroKicker: "A new adventure begins", heroTitle: "Your next adventure\nstarts right here.", heroBody: "ZentrixCraft is a place to build, explore, and experience Minecraft alongside other players.", explore: "How to join", discover: "Explore the world",
    address: "SERVER ADDRESS", copy: "Copy address", copied: "Copied", status: "SERVER STATUS", waiting: "Status unavailable", online: "Online", offline: "Offline", players: "Players", version: "Version",
    serverTitle: "Join ZentrixCraft", serverIntro: "Copy the server address and add it from Minecraft's Multiplayer menu.", steps: ["Launch Minecraft Java.", "Open Multiplayer.", "Choose Add Server.", "Enter the address below and join."], edition: "Edition & version", editionBody: "The server is planned for Minecraft Java. Exact compatible versions will be announced at launch.", gameplay: "Gameplay", gameplayBody: "Game modes, plugins, and custom features will be announced once configuration is finalized.", rules: "Community basics", rulesBody: "Respect other players, avoid cheating or harassment, and report issues through official channels.",
    worldTitle: "A world made to create", worldIntro: "Every adventure starts with an idea. Build, explore, and make new memories together.", cards: [["Room for creativity","Turn your ideas into builds and memorable experiences."],["Shared adventures","Team up with other players and discover new experiences."],["Community events","Challenges and community activities will be shared as the project grows."],["A welcoming space","Mutual respect and clear rules are the foundation of a healthy community."]],
    communityTitle: "Built together", communityBody: "ZentrixCraft is getting ready for its first players. Your ideas and feedback can help shape what comes next.", github: "View GitHub repository", feedbackTitle: "Share an idea", feedbackBody: "Send a short suggestion to help improve ZentrixCraft. Please don't include personal information.", placeholder: "Your suggestion…", send: "Send suggestion", sending: "Sending…", thanks: "Suggestion received. Thank you!", error: "Suggestions are temporarily unavailable.", faqTitle: "Frequently asked questions", questions: [["How do I join?","Add the server address from Minecraft's Multiplayer menu. Full steps are on the Server page."],["Which versions are supported?","Exact compatible versions will be announced at the official launch."],["Is it free to play?","No paid access is currently listed. Any future changes will be announced clearly in advance."],["Where can I get updates?","This website and the project's GitHub repository are official update sources."]],
    footer: "Built for the joy of making something together.", note: "Not an official Minecraft product. Not approved by or associated with Mojang or Microsoft."
  }
} as const;

function App() {
  const [language, setLanguage] = useState<Language>("fa");
  const [page, setPage] = useState<Page>(pageFromPath);
  const [menuOpen, setMenuOpen] = useState(false);
  const [status, setStatus] = useState<ServerStatus | null>(null);
  const [copied, setCopied] = useState(false);
  const [suggestion, setSuggestion] = useState("");
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState("");
  const t = copy[language];
  const rtl = language === "fa";

  useEffect(() => {
    const onPop = () => { setPage(pageFromPath()); window.scrollTo(0, 0); };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = rtl ? "rtl" : "ltr";
    const names = { home: "Home", server: "Server", world: "World", community: "Community", faq: "FAQ" };
    document.title = page === "home" ? "ZentrixCraft — Make Your World" : `${names[page]} | ZentrixCraft`;
  }, [page, language, rtl]);
  useEffect(() => {
    let active = true;
    const refresh = async () => { try { const result = await getServerStatus(); if (active) setStatus(result); } catch { if (active) setStatus(null); } };
    void refresh();
    const timer = window.setInterval(() => void refresh(), 30000);
    return () => { active = false; window.clearInterval(timer); };
  }, []);

  const navigate = (next: Page) => {
    const path = next === "home" ? base : `${base}${next}`;
    if (window.location.pathname !== path) window.history.pushState({}, "", path);
    setPage(next); setMenuOpen(false); window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); if (suggestion.trim().length < 10 || sending) return;
    setSending(true); setMessage("");
    try { await submitFeedback(suggestion.trim()); setSuggestion(""); setMessage(t.thanks); }
    catch { setMessage(t.error); } finally { setSending(false); }
  };
  const copyIp = async () => {
    try { await navigator.clipboard.writeText(serverAddress); setCopied(true); window.setTimeout(() => setCopied(false), 1600); } catch { setCopied(false); }
  };
  const statusText = !status?.configured ? t.waiting : status.online ? t.online : t.offline;

  return <div className="site-shell" dir={rtl ? "rtl" : "ltr"}>
    <header className="site-header">
      <button className="brand" onClick={() => navigate("home")} aria-label="ZentrixCraft home"><BrandMark size={39}/><span><b>ZENTRIX<span>CRAFT</span></b><small>{t.tagline}</small></span></button>
      <nav className={menuOpen ? "nav nav-open" : "nav"} aria-label="Main navigation">
        {(["home","server","world","community","faq"] as Page[]).map((item,i)=><button key={item} className={page===item?"active":""} onClick={()=>navigate(item)}>{t.nav[i]}</button>)}
      </nav>
      <div className="header-actions"><button className="language" onClick={()=>setLanguage(rtl?"en":"fa")}>{rtl?"EN":"فا"}</button><button className="button button-primary header-join" onClick={()=>navigate("server")}>{t.join} <span>↗</span></button><button className="menu-toggle" onClick={()=>setMenuOpen(v=>!v)} aria-label="Toggle menu">☰</button></div>
    </header>

    <main key={page} className="page-transition">
      {page==="home" && <>
        <section className="hero wrap">
          <div className="hero-copy">
            <span className="eyebrow"><i/>{t.heroKicker}</span>
            <h1>{t.heroTitle.split("\n").map((line,i)=><span key={i}>{line}{i===0?<br/>:null}</span>)}</h1>
            <p>{t.heroBody}</p>
            <div className="hero-actions">
              <button className="button button-primary" onClick={()=>navigate("server")}>{t.explore}<span className="button-arrow">↗</span></button>
              <button className="button button-ghost" onClick={()=>navigate("world")}>{t.discover}<span className="button-arrow">→</span></button>
            </div>
            <div className="hero-note"><span className="pulse-dot"/> {rtl?"در حال آماده‌سازی برای اولین بازیکنان":"Preparing for the first players"} <span className="hero-note-line"/></div>
            <div className="hero-micro"><span>01 <b>CREATE</b></span><span>02 <b>EXPLORE</b></span><span>03 <b>BELONG</b></span></div>
          </div>
          <div className="hero-art">
            <div className="scene-aura"/>
            <div className="scene-grid"/>
            <div className="scene-orbit orbit-one"/>
            <div className="scene-orbit orbit-two"/>
            <div className="scene-crosshair crosshair-one">✦</div>
            <div className="scene-crosshair crosshair-two">＋</div>
            <div className="hero-image-frame">
              <img
                className="hero-image"
                src="https://cdn.pixabay.com/photo/2016/11/29/18/20/minecraft-1870748_1280.png"
                alt="Minecraft-style mountain lake, island and shader landscape"
                fetchPriority="high"
                decoding="async"
              />
            </div>
            <span className="art-chip"><i/> ZENTRIX WORLD / 001</span>
            <span className="art-coordinate">SURVIVE · CREATE · EXPLORE</span>
          </div>
        </section>
        <section className="home-server wrap"><div><small>{t.address}</small><strong>{serverAddress}</strong></div><button className="copy-button" onClick={()=>void copyIp()}>{copied?t.copied:t.copy} <span>{copied?"✓":"▢"}</span></button><div className="status-block"><i className={status?.online?"online":""}/><div><small>{t.status}</small><strong>{statusText}</strong></div><span>{status?.configured?status.players?.online??"—":"—"} {t.players}</span></div></section>
        <section className="world-preview wrap">
          <div className="preview-heading"><div><span className="eyebrow"><i/> THE ZENTRIX EXPERIENCE</span><h2>{t.worldTitle}</h2><p>{t.worldIntro}</p></div><button className="text-button" onClick={()=>navigate("world")}>{t.discover} <span>↗</span></button></div>
          <div className="preview-grid">{t.cards.slice(0,3).map(([title,body],i)=><article className="preview-card" key={title}><span className="preview-index">0{i+1} / ZC</span><div className="preview-icon">{["✧","⌘","◈"][i]}</div><h3>{title}</h3><p>{body}</p><span className="preview-glow"/></article>)}</div>
        </section>
      </>}
      {page==="server" && <section className="content-page wrap"><PageIntro kicker="SERVER / 01" title={t.serverTitle} body={t.serverIntro}/><div className="ip-card"><div><small>{t.address}</small><strong>{serverAddress}</strong></div><button className="button button-primary" onClick={()=>void copyIp()}>{copied?t.copied:t.copy}　{copied?"✓":"▢"}</button></div><div className="steps-grid">{t.steps.map((step,i)=><article className="info-card" key={step}><small>STEP 0{i+1}</small><h3>{step}</h3></article>)}</div><div className="info-grid"><InfoCard n="01" title={t.edition} body={t.editionBody}/><InfoCard n="02" title={t.gameplay} body={t.gameplayBody}/><InfoCard n="03" title={t.rules} body={t.rulesBody}/></div><div className="status-wide"><i className={status?.online?"online":""}/><div><small>{t.status}</small><strong>{statusText}</strong></div><span>{t.version}: {status?.version||"—"}</span><span>{t.players}: {status?.players?.online??"—"}</span></div></section>}
      {page==="world" && <section className="content-page wrap"><PageIntro kicker="THE WORLD / 02" title={t.worldTitle} body={t.worldIntro}/><div className="world-grid">{t.cards.map(([title,body],i)=><article className="world-card" key={title}><span>0{i+1} / ZENTRIX</span><div className="world-symbol">{["✧","⌘","◷","◇"][i]}</div><h3>{title}</h3><p>{body}</p></article>)}</div></section>}
      {page==="community" && <section className="content-page wrap"><PageIntro kicker="COMMUNITY / 03" title={t.communityTitle} body={t.communityBody}/><a className="github-card" href="https://github.com/hiradFRJ/ZentrixCraft" target="_blank" rel="noreferrer"><span>⌘</span><div><small>OPEN SOURCE PROJECT</small><strong>{t.github}</strong></div><b>↗</b></a><section className="feedback"><div><span className="eyebrow"><i/> YOUR IDEAS MATTER</span><h2>{t.feedbackTitle}</h2><p>{t.feedbackBody}</p></div><form onSubmit={submit}><textarea value={suggestion} onChange={e=>setSuggestion(e.target.value.slice(0,1000))} placeholder={t.placeholder} minLength={10} maxLength={1000} required/><div><small>{suggestion.length}/1000</small><button className="button button-primary" disabled={sending||suggestion.trim().length<10}>{sending?t.sending:t.send} ↗</button></div>{message&&<p role="status">{message}</p>}</form></section></section>}
      {page==="faq" && <section className="content-page wrap"><PageIntro kicker="HELP / 04" title={t.faqTitle} body={rtl?"پاسخ پرسش‌های مهم درباره ورود و تجربه سرور.":"Quick answers about joining and the server experience."}/><div className="faq-list">{t.questions.map(([q,a],i)=><details className="faq-item" key={q}><summary><span>0{i+1}</span>{q}<b>＋</b></summary><p>{a}</p></details>)}</div></section>}
    </main>
    <footer className="footer wrap"><button className="brand footer-brand" onClick={()=>navigate("home")}><BrandMark size={34}/><span><b>ZENTRIX<span>CRAFT</span></b><small>{t.tagline}</small></span></button><p>{t.footer}</p><small>{t.note}</small><span>© {new Date().getFullYear()} ZENTRIXCRAFT</span></footer>
  </div>;
}
// Hero image source: Pixabay, Francois_Bellay, Pixabay Content License.
function PageIntro({kicker,title,body}:{kicker:string;title:string;body:string}) { return <div className="page-intro"><span className="eyebrow"><i/>{kicker}</span><h1>{title}</h1><p>{body}</p></div>; }
function InfoCard({n,title,body}:{n:string;title:string;body:string}) { return <article className="info-card"><small>{n} / ZENTRIX GUIDE</small><h3>{title}</h3><p>{body}</p></article>; }
export default App;
