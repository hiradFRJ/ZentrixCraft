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
            <div className="art-logo"><IslandScene /></div>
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
function IslandScene() {
  return <svg className="island-scene" viewBox="0 0 760 620" role="img" aria-label="Floating Minecraft-inspired island with a house, block trees and a waterfall">
    <defs>
      <linearGradient id="zcGrass" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#d2ff88"/><stop offset=".48" stopColor="#75d451"/><stop offset="1" stopColor="#278b59"/></linearGradient>
      <linearGradient id="zcDirt" x1="0" y1="0" x2="0.8" y2="1"><stop stopColor="#a96c45"/><stop offset="1" stopColor="#583d39"/></linearGradient>
      <linearGradient id="zcStone" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#e4edf0"/><stop offset=".48" stopColor="#91a8b5"/><stop offset="1" stopColor="#4a6478"/></linearGradient>
      <linearGradient id="zcWater" x1="0" y1="0" x2="1" y2="0"><stop stopColor="#d4ffff"/><stop offset=".45" stopColor="#2ed8f2"/><stop offset="1" stopColor="#068dcc"/></linearGradient>
      <linearGradient id="zcWood" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#ffd49a"/><stop offset="1" stopColor="#a8663d"/></linearGradient>
      <linearGradient id="zcLeaf" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#c1fa70"/><stop offset="1" stopColor="#29954c"/></linearGradient>
      <filter id="zcShadow"><feGaussianBlur stdDeviation="18"/></filter>
      <filter id="zcGlow"><feGaussianBlur stdDeviation="8"/></filter>
    </defs>
    <ellipse cx="385" cy="540" rx="245" ry="31" fill="#04c8f0" opacity=".22" filter="url(#zcShadow)"/>
    <g opacity=".36" fill="#1b5b7c">
      <path d="m75 262 93-116 78 116Z"/><path d="m520 220 107-139 91 139Z"/><path d="m180 300 84-94 72 94Z"/>
    </g>
    <g opacity=".45" fill="none" stroke="#1dbce1" strokeWidth="2"><path d="M75 175h70m-35-35v70"/><path d="M635 330h48m-24-24v48"/></g>
    <g transform="translate(88 0)">
      <path d="m124 346 238-139 282 145-244 141Z" fill="url(#zcGrass)" stroke="#d7ff9f" strokeWidth="4"/>
      <path d="m124 346 276 147v65L124 413Z" fill="#8dbe5d"/>
      <path d="m400 493 244-141v69L400 558Z" fill="#4a984d"/>
      <path d="m124 413 276 145 244-137-44 78-198 116-207-108Z" fill="url(#zcDirt)"/>
      <path d="m191 455 209 110v49L191 505Z" fill="url(#zcStone)"/>
      <path d="m400 565 198-114v51L400 620Z" fill="#698596"/>
      <path d="m249 484 75 40v45l-75-40Z" fill="#c6d6d8"/><path d="m472 526 76-44v48l-76 44Z" fill="#9cafb9"/>
      <path d="m334 533 66 35v50l-66-35Z" fill="#dbe8e9"/><path d="m400 568 62-36v50l-62 38Z" fill="#8da5b3"/>
      <path d="m501 494 21-12v108l-21 12Z" fill="url(#zcWater)" opacity=".95"/>
      <path d="m511 492 7-4v126l-7 4Z" fill="#d2ffff" opacity=".8"/>
      <path d="m521 498 5-3v91l-5 3Z" fill="#21c7ee" opacity=".8"/>
      <path d="m523 589 22 17-22 12-22-12Z" fill="#24d8f6" opacity=".55" filter="url(#zcGlow)"/>
      <path d="m124 346 238-139 282 145-244 141Z" fill="none" stroke="#d9ffad" strokeWidth="3" opacity=".8"/>
      <path d="m164 370 86-50 47 25-87 50Z" fill="#5bb64f" opacity=".7"/>
      <path d="m440 410 77-45 47 25-77 45Z" fill="#2f944b" opacity=".8"/>
      <path d="m320 468 80 42 39-23-80-43Z" fill="#e8c182" opacity=".92"/>
      <path d="m359 449 80 42 22-13-80-42Z" fill="#f3d9a7" opacity=".9"/>
      <path d="m400 430 80 42 20-12-80-42Z" fill="#f4d8a1" opacity=".9"/>
      <g transform="translate(285 0)">
        <path d="m-18 280 88-51 108 57-91 53Z" fill="url(#zcWood)" stroke="#80553c" strokeWidth="3"/>
        <path d="m-18 280 105 59v80l-105-58Z" fill="#e6e9df"/>
        <path d="m87 339 91-53v81l-91 52Z" fill="#aab9bc"/>
        <path d="m-36 278 101-59 130 69-104 60Z" fill="#a95e36"/>
        <path d="m-20 267 84-49 111 59-85 49Z" fill="#d49459"/>
        <path d="m-36 278 16-11 110 59v18Z" fill="#75492f"/>
        <path d="m64 326 101-58 17 10-118 68Z" fill="#75492f"/>
        <path d="m7 271 53-31 63 33-54 32Z" fill="#f6c982"/>
        <path d="m7 271 62 34v15l-62-34Z" fill="#9d603d"/>
        <path d="m69 305 54-32v15l-54 32Z" fill="#805035"/>
        <rect x="17" y="350" width="31" height="66" rx="1" fill="#684633"/>
        <rect x="112" y="353" width="39" height="34" fill="#244d68" stroke="#f4d39e" strokeWidth="5"/>
        <path d="M117 358h29v24h-29Z" fill="#35c9e6" opacity=".8"/>
        <path d="M129 358v24m-12-12h29" stroke="#c7edee" strokeWidth="2" opacity=".75"/>
        <path d="m21 335 13-7 14 8v14l-14 8-13-8Z" fill="#d9f1e7"/>
        <path d="m159 318 17-10 15 9v20l-16 9-16-9Z" fill="#d6e5e3"/>
      </g>
      <g>
        <path d="M212 339v-112h23v112Z" fill="#795038"/>
        <path d="m150 226 74-82 84 80-83 44Z" fill="url(#zcLeaf)"/>
        <path d="m167 205 57-65 66 64-66 35Z" fill="#8de15a"/>
        <path d="m187 180 37-45 43 44-43 23Z" fill="#c0f56f"/>
        <path d="m150 226 75 42v17l-75-42Z" fill="#277c43"/>
        <path d="m225 268 83-44v18l-83 43Z" fill="#237b45"/>
        <path d="m173 249 31-18 24 13-32 19Z" fill="#b9f16a"/>
      </g>
      <g>
        <path d="M555 349V245h21v104Z" fill="#725039"/>
        <path d="m504 246 63-75 72 75-72 38Z" fill="#3ba34e"/>
        <path d="m518 224 49-58 54 57-54 31Z" fill="#70ca50"/>
        <path d="m538 198 29-34 34 34-34 19Z" fill="#c7f775"/>
        <path d="m504 246 63 38v18l-63-38Z" fill="#267b47"/>
        <path d="m567 284 72-38v18l-72 38Z" fill="#226b42"/>
      </g>
      <g fill="#bdf36e"><path d="m137 350 22-13 25 13-24 14Z"/><path d="m466 365 24-14 26 14-26 15Z"/><path d="m305 218 19-11 23 12-22 13Z"/></g>
      <g fill="#45b85a"><path d="m275 420 23-14 25 14-25 15Z"/><path d="m574 403 25-14 24 14-24 14Z"/><path d="m165 405 17-10 23 12-23 13Z"/></g>
    </g>
    <g fill="#13c5e8" opacity=".9"><path d="m112 116 11-27 11 27-11 27Z"/><path d="m653 172 8-20 8 20-8 20Z"/></g>
    <g fill="none" stroke="#55dcf5" strokeWidth="2" opacity=".7"><path d="M62 452h54m-27-27v54"/><path d="M673 434h36m-18-18v36"/></g>
    <circle cx="158" cy="96" r="3" fill="#b4faff"/><circle cx="620" cy="82" r="3" fill="#b4faff"/><circle cx="699" cy="294" r="2" fill="#b4faff"/>
  </svg>;
}
function PageIntro({kicker,title,body}:{kicker:string;title:string;body:string}) { return <div className="page-intro"><span className="eyebrow"><i/>{kicker}</span><h1>{title}</h1><p>{body}</p></div>; }
function InfoCard({n,title,body}:{n:string;title:string;body:string}) { return <article className="info-card"><small>{n} / ZENTRIX GUIDE</small><h3>{title}</h3><p>{body}</p></article>; }
export default App;
