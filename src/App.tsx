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
        <section className="hero wrap"><div className="hero-copy"><span className="eyebrow"><i/>{t.heroKicker}</span><h1>{t.heroTitle.split("\n").map((line,i)=><span key={i}>{line}{i===0?<br/>:null}</span>)}</h1><p>{t.heroBody}</p><div className="hero-actions"><button className="button button-primary" onClick={()=>navigate("server")}>{t.explore} <span>↗</span></button><button className="button button-ghost" onClick={()=>navigate("world")}>{t.discover} <span>→</span></button></div><div className="hero-note"><span className="pulse-dot"/> {rtl?"در حال آماده‌سازی برای اولین بازیکنان":"Preparing for the first players"}</div></div><div className="hero-art"><div className="art-grid"/><div className="art-ring ring-a"/><div className="art-ring ring-b"/><div className="art-logo"><IslandScene /></div><span className="art-chip">SURVIVE · CREATE · EXPLORE</span><span className="art-spark">✦</span><span className="art-coordinate">ZC / 001</span></div></section>
        <section className="home-server wrap"><div><small>{t.address}</small><strong>{serverAddress}</strong></div><button className="copy-button" onClick={()=>void copyIp()}>{copied?t.copied:t.copy} <span>{copied?"✓":"▢"}</span></button><div className="status-block"><i className={status?.online?"online":""}/><div><small>{t.status}</small><strong>{statusText}</strong></div><span>{status?.configured?status.players?.online??"—":"—"} {t.players}</span></div></section>
        <section className="home-intro wrap"><span className="eyebrow"><i/> ZENTRIXCRAFT</span><h2>{t.worldTitle}</h2><p>{t.worldIntro}</p><button className="text-button" onClick={()=>navigate("world")}>{t.discover} ↗</button></section>
      </>}
      {page==="server" && <section className="content-page wrap"><PageIntro kicker="SERVER / 01" title={t.serverTitle} body={t.serverIntro}/><div className="ip-card"><div><small>{t.address}</small><strong>{serverAddress}</strong></div><button className="button button-primary" onClick={()=>void copyIp()}>{copied?t.copied:t.copy}　{copied?"✓":"▢"}</button></div><div className="steps-grid">{t.steps.map((step,i)=><article className="info-card" key={step}><small>STEP 0{i+1}</small><h3>{step}</h3></article>)}</div><div className="info-grid"><InfoCard n="01" title={t.edition} body={t.editionBody}/><InfoCard n="02" title={t.gameplay} body={t.gameplayBody}/><InfoCard n="03" title={t.rules} body={t.rulesBody}/></div><div className="status-wide"><i className={status?.online?"online":""}/><div><small>{t.status}</small><strong>{statusText}</strong></div><span>{t.version}: {status?.version||"—"}</span><span>{t.players}: {status?.players?.online??"—"}</span></div></section>}
      {page==="world" && <section className="content-page wrap"><PageIntro kicker="THE WORLD / 02" title={t.worldTitle} body={t.worldIntro}/><div className="world-grid">{t.cards.map(([title,body],i)=><article className="world-card" key={title}><span>0{i+1} / ZENTRIX</span><div className="world-symbol">{["✧","⌘","◷","◇"][i]}</div><h3>{title}</h3><p>{body}</p></article>)}</div></section>}
      {page==="community" && <section className="content-page wrap"><PageIntro kicker="COMMUNITY / 03" title={t.communityTitle} body={t.communityBody}/><a className="github-card" href="https://github.com/hiradFRJ/ZentrixCraft" target="_blank" rel="noreferrer"><span>⌘</span><div><small>OPEN SOURCE PROJECT</small><strong>{t.github}</strong></div><b>↗</b></a><section className="feedback"><div><span className="eyebrow"><i/> YOUR IDEAS MATTER</span><h2>{t.feedbackTitle}</h2><p>{t.feedbackBody}</p></div><form onSubmit={submit}><textarea value={suggestion} onChange={e=>setSuggestion(e.target.value.slice(0,1000))} placeholder={t.placeholder} minLength={10} maxLength={1000} required/><div><small>{suggestion.length}/1000</small><button className="button button-primary" disabled={sending||suggestion.trim().length<10}>{sending?t.sending:t.send} ↗</button></div>{message&&<p role="status">{message}</p>}</form></section></section>}
      {page==="faq" && <section className="content-page wrap"><PageIntro kicker="HELP / 04" title={t.faqTitle} body={rtl?"پاسخ پرسش‌های مهم درباره ورود و تجربه سرور.":"Quick answers about joining and the server experience."}/><div className="faq-list">{t.questions.map(([q,a],i)=><details className="faq-item" key={q}><summary><span>0{i+1}</span>{q}<b>＋</b></summary><p>{a}</p></details>)}</div></section>}
    </main>
    <footer className="footer wrap"><button className="brand footer-brand" onClick={()=>navigate("home")}><BrandMark size={34}/><span><b>ZENTRIX<span>CRAFT</span></b><small>{t.tagline}</small></span></button><p>{t.footer}</p><small>{t.note}</small><span>© {new Date().getFullYear()} ZENTRIXCRAFT</span></footer>
  </div>;
}
function IslandScene() {
  return <svg className="island-scene" viewBox="0 0 620 500" role="img" aria-label="Minecraft-inspired floating island with a small house and trees">
    <defs>
      <linearGradient id="grass" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#b8f06b"/><stop offset="1" stopColor="#3e9b46"/></linearGradient>
      <linearGradient id="stone" x1="0" y1="0" x2="0.8" y2="1"><stop stopColor="#dce8df"/><stop offset="1" stopColor="#657c8b"/></linearGradient>
      <linearGradient id="wood" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#f4c27a"/><stop offset="1" stopColor="#9b6039"/></linearGradient>
      <filter id="islandShadow"><feGaussianBlur stdDeviation="13"/></filter>
    </defs>
    <ellipse cx="314" cy="425" rx="205" ry="25" fill="#04c9ed" opacity=".16" filter="url(#islandShadow)"/>
    <path d="M92 235 286 125 518 235 315 350Z" fill="url(#grass)" stroke="#baf67c" strokeWidth="3"/>
    <path d="M92 235 315 350 315 405 92 292Z" fill="#6d9d4c"/>
    <path d="M315 350 518 235 518 292 315 405Z" fill="#477c42"/>
    <path d="M92 292 315 405 518 292 477 362 315 448 132 354Z" fill="url(#stone)"/>
    <path d="m132 354 183 94v-37l-183-92Z" fill="#c6d6d8"/><path d="m315 411 162-91v42l-162 86Z" fill="#819aa7"/>
    {Array.from({length:7},(_,i)=><path key={i} d={`M${145+i*48} ${327-i*10} l27 14 v25 l-27-14z`} fill={i%2?"#718b98":"#e4ece7"} opacity=".9"/>)}
    <path d="m220 215 85-49 107 53-87 51Z" fill="#f3f5ec"/><path d="m220 215 105 55v83l-105-56Z" fill="#d9e3df"/><path d="m325 270 87-51v81l-87 53Z" fill="#aebfc2"/>
    <path d="m207 218 101-59 125 63-104 61Z" fill="url(#wood)" stroke="#9d643e" strokeWidth="3"/>
    <path d="m207 218 122 65v17l-122-65Z" fill="#a86a3f"/><path d="m329 283 104-61v18l-104 60Z" fill="#865332"/>
    <path d="m257 198 52-31 63 32-53 31Z" fill="#f5d19b"/><path d="m257 198 62 32v15l-62-33Z" fill="#a76b43"/><path d="m319 230 53-31v15l-53 31Z" fill="#875331"/>
    <rect x="287" y="278" width="31" height="59" fill="#6d4938"/><rect x="338" y="285" width="34" height="30" fill="#294657"/><path d="m341 288 28 0v24h-28z" fill="#45c9e6" opacity=".6"/>
    <g><path d="M158 231v-83h18v83" fill="#765039"/><path d="m114 147 51-61 61 61-61 31Z" fill="#42a94c"/><path d="m124 129 40-48 47 48-47 25Z" fill="#76ce50"/><path d="m143 107 21-27 25 27-25 14Z" fill="#b7f36a"/></g>
    <g><path d="M427 226v-88h19v88" fill="#79513b"/><path d="m385 147 52-60 61 60-61 32Z" fill="#3c9848"/><path d="m395 128 42-49 47 49-47 25Z" fill="#6fc34d"/><path d="m414 105 23-28 25 28-25 14Z" fill="#b4ef69"/></g>
    <g fill="#4ab653"><path d="m102 236 28-17 32 17-31 18Z"/><path d="m449 237 27-16 31 16-31 18Z"/><path d="m250 149 25-15 29 15-29 17Z"/></g>
    <path d="M474 350v69" stroke="#1bc8e8" strokeWidth="5" strokeLinecap="round" opacity=".7"/>
    <path d="M90 237 286 125l232 110" fill="none" stroke="#d4ff9b" strokeWidth="3" opacity=".65"/>
  </svg>;
}
function PageIntro({kicker,title,body}:{kicker:string;title:string;body:string}) { return <div className="page-intro"><span className="eyebrow"><i/>{kicker}</span><h1>{title}</h1><p>{body}</p></div>; }
function InfoCard({n,title,body}:{n:string;title:string;body:string}) { return <article className="info-card"><small>{n} / ZENTRIX GUIDE</small><h3>{title}</h3><p>{body}</p></article>; }
export default App;
