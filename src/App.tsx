import { useEffect, useState, type FormEvent } from "react";
import BrandMark from "./components/BrandMark";
import { getServerStatus, serverAddress, submitFeedback, type ServerStatus } from "./lib/api";
import "./App.css";

type Language = "en" | "fa";
type IconName = "sparkles" | "users" | "shield" | "calendar" | "arrow" | "copy" | "check" | "menu" | "globe" | "pickaxe";

const iconPaths: Record<IconName, string> = {
  sparkles: "M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3zm7 11 1.1 2.9L23 18l-2.9 1.1L19 22l-1.1-2.9L15 18l2.9-1.1L19 14zM5 2l1 2.5L8.5 5.5 6 6.5 5 9 4 6.5 1.5 5.5 4 4.5 5 2z",
  users: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m16 0v-2a4 4 0 0 0-3-3.87M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm13 10v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75",
  shield: "M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11zm-3-11 2 2 4-4",
  calendar: "M8 2v4m8-4v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z",
  arrow: "M7 17 17 7M7 7h10v10",
  copy: "M8 8V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-4M4 8h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2z",
  check: "m5 12 4 4L19 6",
  menu: "M4 7h16M4 12h16M4 17h16",
  globe: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zm-10-10h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z",
  pickaxe: "m14 7 3-3 6 6-3 3M2 22 14 10m-5-5 4-3 6 6-3 4m-9-3 5 5",
};

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d={iconPaths[name]} />
    </svg>
  );
}

const text = {
  en: {
    announcement: "A new world is taking shape",
    navHome: "Home", navWorld: "The world", navCommunity: "Community", navFaq: "FAQ",
    join: "Join the adventure", eyebrow: "MORE THAN A SERVER",
    titleA: "Build your", titleB: "next world.",
    intro: "A place for big ideas, unexpected adventures, and the friends you meet along the way.",
    explore: "Explore ZentrixCraft", discover: "Discover the world",
    address: "SERVER ADDRESS", coming: "IP announcement coming soon",
    copy: "Copy address", copied: "Copied!", live: "LIVE SERVER STATUS",
    waiting: "Waiting for server connection", online: "Online", offline: "Offline",
    unconfigured: "Not connected", players: "Players online", version: "Version",
    worldsEyebrow: "MADE FOR PLAYERS", worldsTitle: "Your world. Your way.",
    worldsIntro: "A thoughtful Minecraft experience built around the things that make every session worth coming back to.",
    survivalTitle: "Room to create", survivalBody: "Make a home, shape the landscape, and turn a small idea into something unforgettable.",
    communityTitle: "Better together", connectBody: "Meet other builders, share discoveries, and make the world feel a little less empty.",
    eventsTitle: "Always something new", eventsBody: "Community moments, creative challenges, and fresh reasons to jump back in.",
    safeTitle: "A world with care", safeBody: "Clear community guidelines and thoughtful moderation help keep the experience welcoming.",
    communityEyebrow: "FIND YOUR PEOPLE", communitySectionBody: "ZentrixCraft is being prepared for its first explorers. Follow the project and be part of what comes next.",
    feedbackTitle: "Help shape the world",
    feedbackBody: "Have an idea for ZentrixCraft? Send a short suggestion. Please do not include private or personal information.",
    placeholder: "Your suggestion…", send: "Send suggestion", sending: "Sending…",
    thanks: "Thanks! Your suggestion was received.",
    feedbackError: "The feedback service is not connected yet. Please try again later.",
    faqEyebrow: "GOOD TO KNOW", faqTitle: "A few quick answers.",
    q1: "How do I join ZentrixCraft?",
    a1: "The server address will be published here when the Minecraft server is ready. The Join button will become active at that time.",
    q2: "Which Minecraft edition is supported?",
    a2: "The exact edition and supported versions will be announced with the server details.",
    q3: "Is ZentrixCraft free to play?",
    a3: "The website does not currently list paid access or purchases. Any future store or payment feature will be clearly explained before launch.",
    q4: "Where can I get updates?",
    a4: "Check this page and the project's GitHub repository for official updates. Community links will be added when they are ready.",
    footerLine: "Built for the joy of making something together.",
    footerNote: "Not an official Minecraft product. Not approved by or associated with Mojang or Microsoft.",
    footerLinks: "Project links",
  },
  fa: {
    announcement: "یک دنیای تازه در حال شکل‌گیری است",
    navHome: "خانه", navWorld: "دنیای ما", navCommunity: "جامعه", navFaq: "سؤالات",
    join: "شروع ماجراجویی", eyebrow: "بیشتر از یک سرور",
    titleA: "دنیای بعدی‌ات را", titleB: "بساز.",
    intro: "جایی برای ایده‌های بزرگ، ماجراجویی‌های غیرمنتظره و دوستانی که در مسیر پیدا می‌کنی.",
    explore: "گشت‌وگذار در زنتریکس‌کرفت", discover: "دنیای ما را ببین",
    address: "آدرس سرور", coming: "آدرس سرور به‌زودی اعلام می‌شود",
    copy: "کپی آدرس", copied: "کپی شد!", live: "وضعیت زنده سرور",
    waiting: "در انتظار اتصال سرور", online: "آنلاین", offline: "آفلاین",
    unconfigured: "متصل نشده", players: "بازیکنان آنلاین", version: "نسخه",
    worldsEyebrow: "برای بازیکنان ساخته شده", worldsTitle: "دنیای تو، به روش تو.",
    worldsIntro: "تجربه‌ای بافکر از ماینکرفت که دور چیزهایی ساخته می‌شود که هر بار بازگشت به بازی را جذاب می‌کنند.",
    survivalTitle: "فضایی برای خلاقیت", survivalBody: "خانه‌ای بساز، منظره را تغییر بده و یک ایده کوچک را به چیزی فراموش‌نشدنی تبدیل کن.",
    communityTitle: "با هم بهتر است", connectBody: "با سازندگان دیگر آشنا شو، کشفیاتت را به اشتراک بگذار و دنیا را زنده‌تر کن.",
    eventsTitle: "همیشه اتفاق تازه‌ای هست", eventsBody: "لحظه‌های اجتماعی، چالش‌های خلاقانه و دلیل‌های تازه برای برگشتن به بازی.",
    safeTitle: "دنیایی با احترام", safeBody: "قوانین روشن و نظارت مسئولانه کمک می‌کنند فضا برای همه دوستانه بماند.",
    communityEyebrow: "آدم‌های خودت را پیدا کن",
    communitySectionBody: "زنتریکس‌کرفت برای اولین ماجراجویان آماده می‌شود. همراه پروژه باش و در آینده‌اش نقش داشته باش.",
    feedbackTitle: "در ساخت دنیا سهیم شو",
    feedbackBody: "ایده‌ای برای زنتریکس‌کرفت داری؟ پیشنهاد کوتاهی بفرست. لطفاً اطلاعات خصوصی یا شخصی ننویس.",
    placeholder: "پیشنهاد تو…", send: "ارسال پیشنهاد", sending: "در حال ارسال…",
    thanks: "ممنون! پیشنهادت دریافت شد.",
    feedbackError: "سرویس پیشنهادها هنوز متصل نشده است. بعداً دوباره امتحان کن.",
    faqEyebrow: "خوب است بدانید", faqTitle: "چند پاسخ کوتاه.",
    q1: "چطور به زنتریکس‌کرفت بپیوندم؟",
    a1: "وقتی سرور ماینکرفت آماده شد، آدرس آن همین‌جا منتشر می‌شود و دکمه ورود فعال خواهد شد.",
    q2: "کدام نسخه ماینکرفت پشتیبانی می‌شود؟",
    a2: "نسخه و نوع دقیق ماینکرفت هم‌زمان با جزئیات سرور اعلام خواهد شد.",
    q3: "بازی در زنتریکس‌کرفت رایگان است؟",
    a3: "در حال حاضر دسترسی پولی یا خریدی در سایت معرفی نشده است. هر قابلیت فروشگاهی یا پرداختی احتمالی پیش از شروع به‌روشنی توضیح داده می‌شود.",
    q4: "از کجا خبرهای جدید را دنبال کنم؟",
    a4: "برای خبرهای رسمی این صفحه و مخزن گیت‌هاب پروژه را دنبال کن. لینک‌های جامعه پس از آماده‌شدن اضافه می‌شوند.",
    footerLine: "ساخته‌شده برای لذت خلق‌کردن در کنار هم.",
    footerNote: "این محصول رسمی Minecraft نیست و مورد تأیید یا وابسته به Mojang یا Microsoft نیست.",
    footerLinks: "لینک‌های پروژه",
  },
} as const;

function App() {
  const [language, setLanguage] = useState<Language>("fa");
  const [menuOpen, setMenuOpen] = useState(false);
  const [serverStatus, setServerStatus] = useState<ServerStatus | null>(null);
  const [statusUnavailable, setStatusUnavailable] = useState(false);
  const [copied, setCopied] = useState(false);
  const [suggestion, setSuggestion] = useState("");
  const [sending, setSending] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const t = text[language];
  const isRtl = language === "fa";

  useEffect(() => {
    const route = window.location.pathname.replace(/\/$/, "").split("/").pop() || "";
    const routeTargets: Record<string, string> = {
      server: "server", world: "world", community: "community", faq: "faq",
    };
    const titles: Record<string, string> = {
      server: "Minecraft Server & How to Join",
      world: "Explore the ZentrixCraft World",
      community: "ZentrixCraft Community",
      faq: "ZentrixCraft FAQ",
    };
    document.title = (titles[route] ? titles[route] + " | " : "") + "ZentrixCraft";
    const target = routeTargets[route];
    if (target) window.setTimeout(() => document.getElementById(target)?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
  }, []);

  useEffect(() => {
    let mounted = true;
    const refresh = async () => {
      try {
        const nextStatus = await getServerStatus();
        if (mounted) {
          setServerStatus(nextStatus);
          setStatusUnavailable(nextStatus === null);
        }
      } catch {
        if (mounted) setStatusUnavailable(true);
      }
    };
    void refresh();
    const timer = window.setInterval(() => void refresh(), 30_000);
    return () => { mounted = false; window.clearInterval(timer); };
  }, []);

  const copyAddress = async () => {
    if (!serverAddress) return;
    try {
      await navigator.clipboard.writeText(serverAddress);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch { setCopied(false); }
  };

  const sendSuggestion = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (suggestion.trim().length < 10 || sending) return;
    setSending(true);
    setFeedbackMessage("");
    try {
      await submitFeedback(suggestion.trim());
      setSuggestion("");
      setFeedbackMessage(t.thanks);
    } catch {
      setFeedbackMessage(t.feedbackError);
    } finally { setSending(false); }
  };

  const statusLabel = !serverStatus
    ? statusUnavailable ? t.unconfigured : t.waiting
    : !serverStatus.configured ? t.unconfigured : serverStatus.online ? t.online : t.offline;
  const statusTone = serverStatus?.configured ? serverStatus.online ? "online" : "offline" : "pending";

  return (
    <div className={`site-shell ${isRtl ? "rtl" : "ltr"}`} dir={isRtl ? "rtl" : "ltr"} lang={language}>
      <div className="ambient ambient-one" /><div className="ambient ambient-two" />
      <header className="site-header">
        <a className="brand" href="/ZentrixCraft/" aria-label="ZentrixCraft home">
          <BrandMark size={42} />
          <span className="brand-copy"><strong>ZENTRIX<span>CRAFT</span></strong><small>MAKE YOUR WORLD</small></span>
        </a>
        <nav className={`main-nav ${menuOpen ? "nav-open" : ""}`} aria-label="Main navigation">
          <a onClick={() => setMenuOpen(false)} href="#home">{t.navHome}</a>
          <a onClick={() => setMenuOpen(false)} href="/ZentrixCraft/world">{t.navWorld}</a>
          <a onClick={() => setMenuOpen(false)} href="/ZentrixCraft/community">{t.navCommunity}</a>
          <a onClick={() => setMenuOpen(false)} href="/ZentrixCraft/faq">{t.navFaq}</a>
        </nav>
        <div className="header-actions">
          <button className="language-toggle" onClick={() => setLanguage(isRtl ? "en" : "fa")} aria-label={isRtl ? "Switch to English" : "تغییر زبان به فارسی"}>
            <Icon name="globe" size={17} /><span>{isRtl ? "EN" : "فا"}</span>
          </button>
          <a className="button button-small button-primary header-join" href="/ZentrixCraft/server">{t.join}<Icon name="arrow" size={15} /></a>
          <button className="mobile-menu" onClick={() => setMenuOpen((open) => !open)} aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen}>
            <Icon name="menu" size={22} />
          </button>
        </div>
      </header>

      <main>
        <section className="hero section-wrap" id="home">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-dot" />{t.eyebrow}</div>
            <h1>{t.titleA}<br /><span>{t.titleB}</span></h1>
            <p className="hero-description">{t.intro}</p>
            <div className="hero-actions">
              <a className="button button-primary" href="/ZentrixCraft/server">{t.explore}<Icon name="arrow" size={17} /></a>
              <a className="button button-quiet" href="/ZentrixCraft/world">{t.discover}<span className="button-play">↗</span></a>
            </div>
            <div className="hero-proof">
              <div className="proof-avatars" aria-hidden="true"><span>✦</span><span>◈</span><span>▧</span></div>
              <div><strong>{isRtl ? "یک ماجراجویی تازه" : "A fresh adventure"}</strong><small>{isRtl ? "در حال آماده‌سازی برای شروع" : "Getting ready for launch"}</small></div>
            </div>
          </div>
          <div className="hero-visual" aria-label="ZentrixCraft logo artwork">
            <div className="visual-orbit orbit-one" /><div className="visual-orbit orbit-two" /><div className="visual-grid" /><div className="visual-glow" />
            <div className="visual-logo"><BrandMark size={250} /></div>
            <span className="pixel pixel-a" /><span className="pixel pixel-b" /><span className="pixel pixel-c" />
            <span className="visual-tag tag-top"><i />{isRtl ? "ساخته‌شده برای خلاقیت" : "BUILT FOR CREATIVITY"}</span>
            <span className="visual-tag tag-bottom">ZC<span> / </span>001</span>
          </div>
        </section>

        <section className="server-panel section-wrap" id="server">
          <div className="server-main">
            <div className="server-icon"><Icon name="pickaxe" size={23} /></div>
            <div className="server-copy"><span className="section-kicker">{t.address}</span><strong className={serverAddress ? "server-ip" : "server-ip server-ip-muted"}>{serverAddress || t.coming}</strong></div>
            <button className="copy-button" onClick={() => void copyAddress()} disabled={!serverAddress}><Icon name={copied ? "check" : "copy"} size={17} />{copied ? t.copied : t.copy}</button>
          </div>
          <div className="server-divider" />
          <div className="server-live">
            <div className="live-heading"><span className={`status-indicator ${statusTone}`} /><div><span className="section-kicker">{t.live}</span><strong>{statusLabel}</strong></div></div>
            <div className="server-meta">
              <div><span>{t.players}</span><strong>{serverStatus?.configured ? serverStatus.players?.online ?? "—" : "—"}</strong></div>
              <div><span>{t.version}</span><strong>{serverStatus?.version || "—"}</strong></div>
            </div>
          </div>
        </section>

        <section className="server-details section-wrap" aria-labelledby="server-details-title">
          <div className="section-heading"><span className="eyebrow"><span className="eyebrow-dot" />{isRtl ? "اطلاعات رسمی سرور" : "SERVER GUIDE"}</span><h2 id="server-details-title">{isRtl ? "همه‌چیز درباره سرور" : "Everything about the server"}</h2><p>{isRtl ? "اطلاعات اتصال و راهنمای شروع؛ جزئیات تأییدنشده را حدس نمی‌زنیم و پس از نهایی‌شدن تنظیمات اعلام می‌کنیم." : "Connection details and a quick-start guide. Unconfirmed details will be published only after the server configuration is finalized."}</p></div>
          <div className="server-detail-grid">
            <article className="feature-card"><span className="feature-index">01 / ADDRESS</span><h3>{isRtl ? "آدرس اتصال" : "Server address"}</h3><p className="server-ip">MC.ZentrixCraft.iR</p><p>{isRtl ? "در Minecraft Java، بخش Multiplayer را باز کن، Add Server را بزن و آدرس را وارد کن." : "Open Minecraft Java, choose Multiplayer → Add Server, and enter the address above."}</p></article>
            <article className="feature-card"><span className="feature-index">02 / EDITION</span><h3>{isRtl ? "نسخه و ادیشن" : "Edition & version"}</h3><p>{isRtl ? "Minecraft Java؛ نسخه‌های دقیق و سازگاری کلاینت هنگام افتتاح رسمی اعلام می‌شود." : "Minecraft Java. Exact supported versions and client compatibility will be announced at launch."}</p></article>
            <article className="feature-card"><span className="feature-index">03 / GAMEPLAY</span><h3>{isRtl ? "سبک بازی" : "Gameplay"}</h3><p>{isRtl ? "مودها، حالت‌های بازی، اقتصاد و ویژگی‌های اختصاصی پس از تأیید تنظیمات معرفی می‌شوند." : "Game modes, plugins, economy, and custom features will be described once confirmed."}</p></article>
            <article className="feature-card"><span className="feature-index">04 / COMMUNITY</span><h3>{isRtl ? "قوانین و احترام" : "Rules & respect"}</h3><p>{isRtl ? "به بازیکنان احترام بگذار، از تقلب و آزار دوری کن و برای گزارش مشکل از راه‌های رسمی استفاده کن." : "Respect other players, avoid cheating or harassment, and use official channels to report issues."}</p></article>
          </div>
        </section>

        <section className="world-section section-wrap" id="world">
          <div className="section-heading">
            <span className="eyebrow"><span className="eyebrow-dot" />{t.worldsEyebrow}</span>
            <h2>{t.worldsTitle}</h2><p>{t.worldsIntro}</p>
          </div>
          <div className="feature-grid">
            <article className="feature-card feature-card-large">
              <div className="feature-icon"><Icon name="sparkles" size={22} /></div><span className="feature-index">01 / CREATE</span>
              <h3>{t.survivalTitle}</h3><p>{t.survivalBody}</p>
              <div className="feature-decoration terrain-decoration"><span /><span /><span /><span /><span /></div>
            </article>
            <article className="feature-card">
              <div className="feature-icon"><Icon name="users" size={22} /></div><span className="feature-index">02 / CONNECT</span>
              <h3>{t.communityTitle}</h3><p>{t.connectBody}</p>
              <div className="feature-decoration people-decoration"><span>✦</span><span>◈</span><span>✧</span></div>
            </article>
            <article className="feature-card">
              <div className="feature-icon"><Icon name="calendar" size={22} /></div><span className="feature-index">03 / PLAY</span>
              <h3>{t.eventsTitle}</h3><p>{t.eventsBody}</p>
              <div className="feature-decoration event-decoration"><span /><span /><span /></div>
            </article>
            <article className="feature-card feature-card-wide">
              <div className="feature-icon"><Icon name="shield" size={22} /></div><span className="feature-index">04 / RESPECT</span>
              <h3>{t.safeTitle}</h3><p>{t.safeBody}</p>
              <div className="feature-decoration shield-decoration"><Icon name="shield" size={75} /></div>
            </article>
          </div>
        </section>

        <section className="community-section section-wrap" id="community">
          <div className="community-art">
            <div className="community-ring" /><div className="community-mark"><BrandMark size={132} /></div>
            <span className="community-pixel pixel-d" /><span className="community-pixel pixel-e" />
          </div>
          <div className="community-copy">
            <span className="eyebrow"><span className="eyebrow-dot" />{t.communityEyebrow}</span>
            <h2>{t.communityTitle}</h2><p>{t.communitySectionBody}</p>
            <a className="text-link" href="https://github.com/hiradFRJ/ZentrixCraft" target="_blank" rel="noreferrer">
              {isRtl ? "مخزن گیت‌هاب پروژه" : "Explore the project on GitHub"}<Icon name="arrow" size={17} />
            </a>
          </div>
        </section>

        <section className="feedback-section section-wrap">
          <div className="feedback-copy">
            <span className="eyebrow"><span className="eyebrow-dot" />{isRtl ? "با هم بهترش می‌کنیم" : "BETTER, TOGETHER"}</span>
            <h2>{t.feedbackTitle}</h2><p>{t.feedbackBody}</p>
          </div>
          <form className="feedback-form" onSubmit={(event) => void sendSuggestion(event)}>
            <label className="visually-hidden" htmlFor="suggestion">{t.placeholder}</label>
            <textarea id="suggestion" value={suggestion} onChange={(event) => setSuggestion(event.target.value.slice(0, 1000))} placeholder={t.placeholder} minLength={10} maxLength={1000} rows={3} required />
            <div className="feedback-submit-row">
              <small>{suggestion.length}/1000</small>
              <button className="button button-primary" type="submit" disabled={sending || suggestion.trim().length < 10}>{sending ? t.sending : t.send}<Icon name="arrow" size={16} /></button>
            </div>
            {feedbackMessage && <p className="feedback-message" role="status">{feedbackMessage}</p>}
          </form>
        </section>

        <section className="faq-section section-wrap" id="faq">
          <div className="section-heading"><span className="eyebrow"><span className="eyebrow-dot" />{t.faqEyebrow}</span><h2>{t.faqTitle}</h2></div>
          <div className="faq-list">
            {[["q1", "a1"], ["q2", "a2"], ["q3", "a3"], ["q4", "a4"]].map(([question, answer]) => (
              <details className="faq-item" key={question}>
                <summary>{t[question as keyof typeof t]}<span className="faq-plus">+</span></summary>
                <p>{t[answer as keyof typeof t]}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className="site-footer section-wrap">
        <div className="footer-top">
          <a className="brand" href="/ZentrixCraft/"><BrandMark size={38} /><span className="brand-copy"><strong>ZENTRIX<span>CRAFT</span></strong><small>MAKE YOUR WORLD</small></span></a>
          <p>{t.footerLine}</p>
          <div className="footer-links"><span>{t.footerLinks}</span><a href="https://github.com/hiradFRJ/ZentrixCraft" target="_blank" rel="noreferrer">GitHub <Icon name="arrow" size={13} /></a><a href="#faq">{t.navFaq}</a></div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} ZentrixCraft</span><span>{t.footerNote}</span>
          <button className="back-top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>↑ <span>{isRtl ? "بازگشت به بالا" : "Back to top"}</span></button>
        </div>
      </footer>
    </div>
  );
}

export default App;
