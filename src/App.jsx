import { useState, useEffect, useRef, useCallback } from "react";

// ---------- Sonidos (WebAudio, sin librerías) ----------
let audioCtx = null;
function getCtx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return audioCtx;
}
function tone(freqStart, freqEnd, dur, type = "sine", vol = 0.12, delay = 0) {
  try {
    const ctx = getCtx();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    const t0 = ctx.currentTime + delay;
    o.frequency.setValueAtTime(freqStart, t0);
    if (freqEnd !== freqStart) o.frequency.linearRampToValueAtTime(freqEnd, t0 + dur);
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    o.connect(g);
    g.connect(ctx.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
  } catch (e) {}
}
const playNewMessage = () => { tone(880, 880, 0.12); tone(1174, 1174, 0.16, "sine", 0.12, 0.09); };
const playSignIn = () => [523, 659, 784].forEach((f, i) => tone(f, f, 0.3, "sine", 0.1, i * 0.12));

// Zumbido: traqueteo grave y vibrante, recreación sintetizada del clásico "brrrr"
function playNudge() {
  try {
    const ctx = getCtx();
    const t0 = ctx.currentTime;
    const dur = 0.55;
    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    const g = ctx.createGain();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    o1.type = "sawtooth"; o1.frequency.setValueAtTime(132, t0); o1.frequency.linearRampToValueAtTime(110, t0 + dur);
    o2.type = "square"; o2.frequency.setValueAtTime(98, t0);
    lfo.type = "square"; lfo.frequency.value = 27; // vibración rápida
    lfoGain.gain.value = 0.085;
    g.gain.setValueAtTime(0.11, t0);
    g.gain.setValueAtTime(0.11, t0 + dur - 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    lfo.connect(lfoGain); lfoGain.connect(g.gain);
    o1.connect(g); o2.connect(g); g.connect(ctx.destination);
    [o1, o2, lfo].forEach((o) => { o.start(t0); o.stop(t0 + dur + 0.05); });
  } catch (e) {}
}
function playWinkSound(kind) {
  switch (kind) {
    case "soft": [440, 554, 659, 880].forEach((f, i) => tone(f, f, 0.25, "sine", 0.09, i * 0.09)); break;
    case "whoosh": tone(900, 120, 0.6, "sawtooth", 0.08); break;
    case "bounce": [300, 500, 300, 600, 300, 750].forEach((f, i) => tone(f, f, 0.1, "triangle", 0.11, i * 0.11)); break;
    case "clap": [0, 0.12, 0.24, 0.36, 0.48].forEach((d) => tone(1200, 800, 0.06, "square", 0.07, d)); break;
    case "party": [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, f, 0.14, "triangle", 0.09, i * 0.08)); break;
    case "rain": [0, 0.15, 0.3, 0.45, 0.6, 0.75].forEach((d, i) => tone(200 - i * 15, 150 - i * 15, 0.12, "sine", 0.07, d)); break;
    default: playNewMessage();
  }
}

// ---------- Emoticonos clásicos ----------
const EMOTICONS = [
  { code: ":)", emoji: "🙂" }, { code: ":D", emoji: "😃" }, { code: ":(", emoji: "🙁" },
  { code: ";)", emoji: "😉" }, { code: ":P", emoji: "😛" }, { code: ":O", emoji: "😮" },
  { code: ":S", emoji: "😖" }, { code: ":'(", emoji: "😢" }, { code: "(H)", emoji: "😎" },
  { code: "(Y)", emoji: "👍" }, { code: "(N)", emoji: "👎" }, { code: "(L)", emoji: "❤️" },
  { code: "(U)", emoji: "💔" }, { code: "(K)", emoji: "💋" }, { code: "(F)", emoji: "🌹" },
  { code: "(*)", emoji: "⭐" }, { code: "(8)", emoji: "🎵" }, { code: "(C)", emoji: "☕" },
  { code: "(B)", emoji: "🍺" }, { code: "(^)", emoji: "🎂" }, { code: ":@", emoji: "😠" },
  { code: "(6)", emoji: "😈" }, { code: "(A)", emoji: "😇" }, { code: "(Z)", emoji: "🚶" },
];
function renderEmoticons(text) {
  let out = text;
  const sorted = [...EMOTICONS].sort((a, b) => b.code.length - a.code.length);
  sorted.forEach(({ code, emoji }) => { out = out.split(code).join(emoji); });
  return out;
}

// ---------- Avatares ----------
const AVATARS = ["🧑", "👩", "👨", "👧", "🐱", "🐶", "🐼", "🦊", "🐸", "🐢", "🦄", "👽", "🤖", "😎", "🎧", "⚽", "🌻", "🍄", "🔥", "🌙"];

// ---------- Temas de color ----------
const THEMES = {
  azul: { name: "Azul clásico", bar: ["#2A63C8", "#1A4FB0", "#3E7CE0"], border: "#16408c", panel: "#EBF3FB", line: "#c8d8ec", accent: "#1a3faa", header: ["#ffffff", "#dcebfb"], desk: ["#5A88CE", "#7FADE3", "#A8C8EC"], tool: ["#f4f8fd", "#dce8f6"], side: ["#f8fbff", "#e6effa"] },
  oliva: { name: "Verde oliva", bar: ["#7A9A3D", "#5C7A24", "#8FB050"], border: "#4a6318", panel: "#F0F4E4", line: "#cfdab0", accent: "#3d6b00", header: ["#ffffff", "#e7efd2"], desk: ["#8CA55A", "#A8BE78", "#C6D6A0"], tool: ["#f6f9ec", "#e4edd0"], side: ["#fafcf2", "#edf3dc"] },
  plata: { name: "Plata", bar: ["#8B97A6", "#6B7784", "#A2AEBC"], border: "#59636e", panel: "#F1F3F6", line: "#cfd6dd", accent: "#44505c", header: ["#ffffff", "#e4e8ee"], desk: ["#8F9AA8", "#ADB8C4", "#CBD3DC"], tool: ["#f6f8fa", "#e3e8ee"], side: ["#fafbfc", "#eceff3"] },
  naranja: { name: "Atardecer", bar: ["#E08430", "#C2620C", "#F09A48"], border: "#9c4e08", panel: "#FCF1E2", line: "#eed4b2", accent: "#b05500", header: ["#ffffff", "#fbe6cc"], desk: ["#E09A54", "#EDB578", "#F7D2A4"], tool: ["#fdf6ea", "#f7e4c8"], side: ["#fffaf2", "#faecd8"] },
  rosa: { name: "Rosa 2004", bar: ["#D96BA5", "#B84784", "#E88CBB"], border: "#96336a", panel: "#FBEAF3", line: "#ecc6da", accent: "#b0005a", header: ["#ffffff", "#f8dcea"], desk: ["#D989B2", "#E5A8C6", "#F0C8DB"], tool: ["#fcf1f7", "#f5dcea"], side: ["#fef7fb", "#f8e6f0"] },
  morado: { name: "Morado", bar: ["#7C5CC9", "#5B3BA8", "#9377D9"], border: "#472c87", panel: "#F1ECFB", line: "#d6c9ee", accent: "#5a2ca0", header: ["#ffffff", "#e6dcf7"], desk: ["#8A70C6", "#A791D6", "#C6B6E6"], tool: ["#f6f2fc", "#e8def6"], side: ["#faf7fe", "#efe8f9"] },
};

// ---------- Guiños (animaciones a pantalla completa) ----------
const WINKS = [
  { id: "corazones", name: "Lluvia de corazones", icon: "❤️", mode: "rise", emojis: ["❤️", "💖", "💕", "💘"], count: 14, sound: "soft" },
  { id: "fuego", name: "Bola de fuego", icon: "☄️", mode: "cross", emojis: ["☄️"], count: 1, sound: "whoosh" },
  { id: "risa", name: "Ataque de risa", icon: "😂", mode: "pop", emojis: ["😂"], count: 1, sound: "bounce" },
  { id: "aplausos", name: "Ovación", icon: "👏", mode: "row", emojis: ["👏"], count: 5, sound: "clap" },
  { id: "beso", name: "Beso gigante", icon: "💋", mode: "pop", emojis: ["💋"], count: 1, sound: "soft" },
  { id: "fiesta", name: "Fiesta sorpresa", icon: "🎉", mode: "fall", emojis: ["🎉", "🎊", "✨", "🎈"], count: 16, sound: "party" },
  { id: "lluvia", name: "Tormenta", icon: "🌧️", mode: "fall", emojis: ["💧", "🌧️", "⚡"], count: 16, sound: "rain" },
  { id: "rock", name: "Rockero", icon: "🎸", mode: "cross", emojis: ["🎸"], count: 1, sound: "whoosh" },
];
const winkById = (id) => WINKS.find((w) => w.id === id);

function makeParticles(wink) {
  const parts = [];
  for (let i = 0; i < wink.count; i++) {
    const emoji = wink.emojis[i % wink.emojis.length];
    if (wink.mode === "rise") {
      parts.push({ emoji, style: { left: `${5 + Math.random() * 88}%`, bottom: "-12%", fontSize: 22 + Math.random() * 22, animation: `winkRise ${1.6 + Math.random() * 1.1}s ease-in forwards`, animationDelay: `${Math.random() * 0.8}s` } });
    } else if (wink.mode === "fall") {
      parts.push({ emoji, style: { left: `${5 + Math.random() * 88}%`, top: "-12%", fontSize: 20 + Math.random() * 20, animation: `winkFall ${1.5 + Math.random() * 1.2}s ease-in forwards`, animationDelay: `${Math.random() * 0.8}s` } });
    } else if (wink.mode === "cross") {
      parts.push({ emoji, style: { left: "-15%", top: `${25 + Math.random() * 40}%`, fontSize: 64, animation: "winkCross 1.4s ease-in forwards" } });
    } else if (wink.mode === "pop") {
      parts.push({ emoji, style: { left: "50%", top: "45%", fontSize: 30, animation: "winkPop 2s ease-out forwards" } });
    } else if (wink.mode === "row") {
      parts.push({ emoji, style: { left: `${18 + i * 14}%`, top: "45%", fontSize: 42, animation: "winkBounce 1.6s ease-in-out forwards", animationDelay: `${i * 0.12}s` } });
    }
  }
  return parts;
}

const STATUSES = [
  { id: "online", label: "En línea", icon: "🟢" },
  { id: "busy", label: "Ocupado", icon: "🔴" },
  { id: "away", label: "Ausente", icon: "🟡" },
  { id: "brb", label: "Vuelvo enseguida", icon: "🟡" },
  { id: "lunch", label: "Salí a comer", icon: "🍽️" },
];

const NICK_COLORS = ["#1a3faa", "#b0005a", "#00702a", "#8a2be2", "#c05000", "#006a8e", "#7a0000", "#3d6b00"];
function colorForNick(nick) {
  let h = 0;
  for (let i = 0; i < nick.length; i++) h = (h * 31 + nick.charCodeAt(i)) & 0xffff;
  return NICK_COLORS[h % NICK_COLORS.length];
}

function sanitizeRoom(r) {
  const clean = r.trim().toLowerCase().replace(/\s+/g, "-").replace(/[/\\'"]/g, "").slice(0, 30);
  return clean || "general";
}
const MAX_MSGS = 120;
const fmtTime = (ts) => new Date(ts).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
const newId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

export default function MensajeroRetro() {
  const [screen, setScreen] = useState("login");
  const [nick, setNick] = useState("");
  const [personalMsg, setPersonalMsg] = useState("");
  const [status, setStatus] = useState("online");
  const [avatar, setAvatar] = useState("🧑");
  const [themeId, setThemeId] = useState("azul");
  const [roomInput, setRoomInput] = useState("");
  const [room, setRoom] = useState("general");
  const [messages, setMessages] = useState([]);
  const [contacts, setContacts] = useState({});
  const [draft, setDraft] = useState("");
  const [shaking, setShaking] = useState(false);
  const [showEmotis, setShowEmotis] = useState(false);
  const [showWinks, setShowWinks] = useState(false);
  const [showThemes, setShowThemes] = useState(false);
  const [showAvatars, setShowAvatars] = useState(false);
  const [activeWink, setActiveWink] = useState(null);
  const [lastNudge, setLastNudge] = useState(0);
  const [lastWinkSent, setLastWinkSent] = useState(0);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState("");
  const [isMobile, setIsMobile] = useState(false);
  const [showContacts, setShowContacts] = useState(false);

  const seenIds = useRef(new Set());
  const scrollRef = useRef(null);
  const inputRef = useRef(null);
  const winkTimer = useRef(null);
  const lastTypingSent = useRef(0);
  const nickRef = useRef(""); nickRef.current = nick;
  const statusRef = useRef("online"); statusRef.current = status;
  const pmsgRef = useRef(""); pmsgRef.current = personalMsg;
  const avatarRef = useRef("🧑"); avatarRef.current = avatar;
  const roomRef = useRef("general"); roomRef.current = room;

  const T = THEMES[themeId] || THEMES.azul;

  const msgKey = () => `retro-chat:${roomRef.current}:mensajes`;
  const presKey = () => `retro-chat:${roomRef.current}:presencia`;

  // ---------- Detección de móvil ----------
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 640px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // ---------- Almacenamiento compartido ----------
  const readMessages = useCallback(async () => {
    try {
      const res = await window.storage.get(msgKey(), true);
      return res ? JSON.parse(res.value) : [];
    } catch (e) { return []; }
  }, []);

  const writeMessages = useCallback(async (msgs) => {
    try {
      await window.storage.set(msgKey(), JSON.stringify(msgs.slice(-MAX_MSGS)), true);
    } catch (e) { setError("No se pudo enviar. Inténtalo de nuevo."); }
  }, []);

  const readPresence = useCallback(async () => {
    try {
      const res = await window.storage.get(presKey(), true);
      return res ? JSON.parse(res.value) : {};
    } catch (e) { return {}; }
  }, []);

  const writePresence = useCallback(async (patch) => {
    try {
      const pres = await readPresence();
      const mine = pres[nickRef.current] || {};
      pres[nickRef.current] = { ...mine, status: statusRef.current, msg: pmsgRef.current, avatar: avatarRef.current, lastSeen: Date.now(), ...patch };
      Object.keys(pres).forEach((k) => { if (Date.now() - pres[k].lastSeen > 60000) delete pres[k]; });
      await window.storage.set(presKey(), JSON.stringify(pres), true);
      setContacts(pres);
    } catch (e) {}
  }, [readPresence]);

  const appendMessage = useCallback(async (msg) => {
    const msgs = await readMessages();
    msgs.push(msg);
    const trimmed = msgs.slice(-MAX_MSGS);
    setMessages(trimmed);
    trimmed.forEach((m) => seenIds.current.add(m.id));
    await writeMessages(trimmed);
  }, [readMessages, writeMessages]);

  // ---------- Reproducir un guiño ----------
  const triggerWink = useCallback((winkId) => {
    const wink = winkById(winkId);
    if (!wink) return;
    if (winkTimer.current) clearTimeout(winkTimer.current);
    setActiveWink({ wink, particles: makeParticles(wink), key: Math.random() });
    playWinkSound(wink.sound);
    winkTimer.current = setTimeout(() => setActiveWink(null), 2800);
  }, []);

  // ---------- Sondeo ----------
  useEffect(() => {
    if (screen !== "chat") return;
    let alive = true;

    const poll = async () => {
      const [msgs, pres] = await Promise.all([readMessages(), readPresence()]);
      if (!alive) return;
      setContacts(pres);
      const news = msgs.filter((m) => !seenIds.current.has(m.id));
      if (news.length > 0) {
        news.forEach((m) => seenIds.current.add(m.id));
        setMessages(msgs);
        const foreign = news.filter((m) => m.nick !== nickRef.current);
        const nudges = foreign.filter((m) => m.type === "nudge");
        const winks = foreign.filter((m) => m.type === "wink");
        if (nudges.length > 0) {
          setShaking(true);
          playNudge();
          setTimeout(() => setShaking(false), 600);
        }
        if (winks.length > 0) {
          triggerWink(winks[winks.length - 1].winkId);
        }
        if (nudges.length === 0 && winks.length === 0 && foreign.some((m) => m.type === "msg")) {
          playNewMessage();
        }
      }
    };

    poll();
    writePresence({});
    const pi = setInterval(poll, 2500);
    const hi = setInterval(() => writePresence({}), 15000);
    return () => { alive = false; clearInterval(pi); clearInterval(hi); };
  }, [screen, readMessages, readPresence, writePresence, triggerWink]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  // ---------- Acciones ----------
  const signIn = async () => {
    const n = nick.trim();
    if (!n) { setError("Escribe un nombre para iniciar sesión."); return; }
    setError("");
    setConnecting(true);
    const r = sanitizeRoom(roomInput);
    setRoom(r);
    roomRef.current = r;
    playSignIn();
    await new Promise((res) => setTimeout(res, 900));
    await appendMessage({ id: newId(), type: "system", nick: n, text: `${n} ha iniciado sesión.`, ts: Date.now() });
    await writePresence({});
    setConnecting(false);
    setScreen("chat");
    setTimeout(() => inputRef.current && inputRef.current.focus(), 100);
  };

  const send = async () => {
    const t = draft.trim();
    if (!t) return;
    setDraft("");
    await appendMessage({ id: newId(), type: "msg", nick, avatar, color: colorForNick(nick), text: t, ts: Date.now() });
  };

  const onDraftChange = (v) => {
    setDraft(v);
    const now = Date.now();
    if (v && now - lastTypingSent.current > 2500) {
      lastTypingSent.current = now;
      writePresence({ typingAt: now });
    }
  };

  const sendNudge = async () => {
    const now = Date.now();
    if (now - lastNudge < 5000) return;
    setLastNudge(now);
    setShaking(true);
    playNudge();
    setTimeout(() => setShaking(false), 600);
    await appendMessage({ id: newId(), type: "nudge", nick, text: `${nick} te ha enviado un zumbido.`, ts: now });
  };

  const sendWink = async (winkId) => {
    const now = Date.now();
    if (now - lastWinkSent < 8000) return;
    setLastWinkSent(now);
    setShowWinks(false);
    triggerWink(winkId);
    const w = winkById(winkId);
    await appendMessage({ id: newId(), type: "wink", nick, winkId, text: `${nick} te ha enviado el guiño "${w.name}".`, ts: now });
  };

  const changeAvatar = (a) => {
    setAvatar(a);
    setShowAvatars(false);
    setTimeout(() => writePresence({}), 50);
  };

  const signOut = async () => {
    try {
      const pres = await readPresence();
      delete pres[nick];
      await window.storage.set(presKey(), JSON.stringify(pres), true);
    } catch (e) {}
    await appendMessage({ id: newId(), type: "system", nick, text: `${nick} ha cerrado sesión.`, ts: Date.now() });
    setScreen("login");
    setMessages([]);
    setContacts({});
    seenIds.current = new Set();
  };

  const insertEmoti = (code) => {
    setDraft((d) => d + " " + code);
    setShowEmotis(false);
    inputRef.current && inputRef.current.focus();
  };

  const closePanels = () => { setShowEmotis(false); setShowWinks(false); setShowThemes(false); setShowAvatars(false); };

  const curStatus = STATUSES.find((s) => s.id === status) || STATUSES[0];
  const onlineContacts = Object.entries(contacts).filter(([n]) => n !== nick);
  const typingUsers = onlineContacts
    .filter(([, info]) => info.typingAt && Date.now() - info.typingAt < 5000)
    .map(([n]) => n);
  const winkReady = Date.now() - lastWinkSent >= 8000;
  const nudgeReady = Date.now() - lastNudge >= 5000;

  // ---------- Estilos base (derivados del tema) ----------
  const S = {
    font: { fontFamily: "Tahoma, 'Segoe UI', Verdana, sans-serif", fontSize: 12 },
    titleBar: {
      background: `linear-gradient(to bottom, ${T.bar[0]} 0%, ${T.bar[1]} 8%, ${T.bar[2]} 40%, ${T.bar[0]} 88%, ${T.bar[1]} 100%)`,
      color: "#fff", padding: "5px 8px", display: "flex", alignItems: "center", justifyContent: "space-between",
      borderTopLeftRadius: isMobile ? 0 : 8, borderTopRightRadius: isMobile ? 0 : 8, textShadow: "1px 1px 1px rgba(0,0,0,0.5)",
      fontWeight: "bold", fontSize: 12, userSelect: "none",
    },
    winBtn: {
      width: 20, height: 18, borderRadius: 3, border: "1px solid rgba(255,255,255,0.6)",
      background: `linear-gradient(to bottom, ${T.bar[2]}, ${T.bar[1]})`, color: "#fff",
      fontSize: 10, lineHeight: "16px", textAlign: "center", marginLeft: 3, cursor: "default",
    },
    frame: {
      border: isMobile ? "none" : `1px solid ${T.border}`, borderRadius: isMobile ? 0 : 8, overflow: "hidden",
      boxShadow: "0 8px 30px rgba(0,0,50,0.35)", background: T.panel, width: "100%", maxWidth: isMobile ? "100%" : 760,
      display: "flex", flexDirection: "column",
    },
    btn: {
      fontFamily: "Tahoma, sans-serif", fontSize: 11, padding: "3px 14px",
      background: "linear-gradient(to bottom, #ffffff, #e3e9f3 45%, #cfd9ea)",
      border: "1px solid #7a96c2", borderRadius: 3, cursor: "pointer",
    },
    popover: {
      position: "absolute", bottom: "110%", left: 6, background: "#fff", border: `1px solid ${T.border}`,
      borderRadius: 4, boxShadow: "0 4px 14px rgba(0,0,0,0.25)", padding: 6, zIndex: 30,
    },
  };
  const toolBtn = { ...S.btn, padding: isMobile ? "8px 12px" : "2px 8px", fontSize: isMobile ? 18 : 14 };

  const globalCss = `
    @keyframes zumbido {
      0%,100% { transform: translate(0,0); } 10% { transform: translate(-6px,-4px); }
      20% { transform: translate(6px,4px); } 30% { transform: translate(-6px,4px); }
      40% { transform: translate(6px,-4px); } 50% { transform: translate(-5px,-3px); }
      60% { transform: translate(5px,3px); } 70% { transform: translate(-4px,3px); }
      80% { transform: translate(4px,-3px); } 90% { transform: translate(-2px,2px); }
    }
    .zumbando { animation: zumbido 0.55s linear; }
    @keyframes winkRise { from { transform: translateY(0) rotate(-8deg); opacity: 1; } to { transform: translateY(-520px) rotate(10deg); opacity: 0; } }
    @keyframes winkFall { from { transform: translateY(0) rotate(8deg); opacity: 1; } to { transform: translateY(520px) rotate(-12deg); opacity: 0; } }
    @keyframes winkCross { 0% { transform: translateX(0) scale(0.7) rotate(0deg); opacity: 1; } 100% { transform: translateX(110vw) scale(1.6) rotate(25deg); opacity: 0; } }
    @keyframes winkPop {
      0% { transform: translate(-50%,-50%) scale(0.2); opacity: 0; }
      20% { transform: translate(-50%,-50%) scale(3.2); opacity: 1; }
      40% { transform: translate(-50%,-50%) scale(2.6); }
      60% { transform: translate(-50%,-50%) scale(3.0); }
      80% { transform: translate(-50%,-50%) scale(2.8); opacity: 1; }
      100% { transform: translate(-50%,-50%) scale(3.4); opacity: 0; }
    }
    @keyframes winkBounce {
      0% { transform: translateY(0) scale(0.4); opacity: 0; }
      25% { transform: translateY(-40px) scale(1.2); opacity: 1; }
      50% { transform: translateY(0) scale(1); }
      70% { transform: translateY(-24px) scale(1.1); }
      100% { transform: translateY(0) scale(1); opacity: 0; }
    }
    @media (prefers-reduced-motion: reduce) {
      .zumbando, .wink-particle { animation: none !important; }
    }
    .msgarea::-webkit-scrollbar { width: 14px; }
    .msgarea::-webkit-scrollbar-track { background: #f0f4fa; border-left: 1px solid ${T.line}; }
    .msgarea::-webkit-scrollbar-thumb { background: #b8c8dd; border: 1px solid #8898b2; border-radius: 7px; }
  `;

  const avatarBadge = (size, emoji) => ({
    width: size, height: size, borderRadius: 6,
    background: "radial-gradient(circle at 35% 30%, #9fd06a, #4E9A2E)",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: size * 0.55, border: "2px solid #fff", boxShadow: "0 1px 4px rgba(0,0,0,0.25)", flexShrink: 0,
  });

  // ================= INICIO DE SESIÓN =================
  if (screen === "login") {
    return (
      <div style={{ ...S.font, minHeight: isMobile ? "100dvh" : "100vh", background: `linear-gradient(160deg, ${T.desk[0]} 0%, ${T.desk[1]} 45%, ${T.desk[2]} 100%)`, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
        <div style={{ ...S.frame, maxWidth: 390, border: `1px solid ${T.border}`, borderRadius: 8 }}>
          <div style={{ ...S.titleBar, borderTopLeftRadius: 8, borderTopRightRadius: 8 }}>
            <span>💬 Mensajero Retro</span>
            <div style={{ display: "flex" }}>
              <div style={S.winBtn}>─</div>
              <div style={S.winBtn}>□</div>
              <div style={{ ...S.winBtn, background: "linear-gradient(to bottom, #f19a7e, #d0491b)" }}>✕</div>
            </div>
          </div>
          <div style={{ padding: 24, textAlign: "center", background: `linear-gradient(to bottom, ${T.header[0]}, ${T.header[1]})` }}>
            <div style={{ ...avatarBadge(96, avatar), margin: "0 auto 6px", borderRadius: "50%", border: "3px solid #fff" }}>
              {avatar}
            </div>
            <button onClick={() => setShowAvatars((v) => !v)} style={{ border: "none", background: "none", color: T.accent, textDecoration: "underline", cursor: "pointer", fontSize: 11, marginBottom: 10, fontFamily: "Tahoma, sans-serif" }}>
              Cambiar imagen para mostrar
            </button>
            {showAvatars && (
              <div style={{ display: "grid", gridTemplateColumns: `repeat(5, ${isMobile ? 48 : 42}px)`, gap: 4, justifyContent: "center", marginBottom: 12, background: "#fff", border: `1px solid ${T.line}`, borderRadius: 4, padding: 6 }}>
                {AVATARS.map((a) => (
                  <button key={a} onClick={() => changeAvatar(a)} aria-label={`Avatar ${a}`} style={{ border: a === avatar ? `2px solid ${T.accent}` : "1px solid transparent", background: "transparent", fontSize: isMobile ? 26 : 22, cursor: "pointer", borderRadius: 4, padding: 3 }}>
                    {a}
                  </button>
                ))}
              </div>
            )}
            <div style={{ fontSize: 14, fontWeight: "bold", color: T.accent, marginBottom: 16 }}>
              Inicia sesión para conversar
            </div>

            <div style={{ textAlign: "left", marginBottom: 10 }}>
              <label style={{ display: "block", marginBottom: 3, color: "#333" }}>Nombre o apodo:</label>
              <input
                value={nick}
                onChange={(e) => setNick(e.target.value.slice(0, 24))}
                onKeyDown={(e) => e.key === "Enter" && signIn()}
                placeholder="tu_apodo_2004"
                style={{ ...S.font, width: "100%", boxSizing: "border-box", padding: isMobile ? "8px 6px" : "5px 6px", border: "1px solid #7a96c2", borderRadius: 3, fontSize: isMobile ? 16 : 12 }}
              />
            </div>
            <div style={{ textAlign: "left", marginBottom: 10 }}>
              <label style={{ display: "block", marginBottom: 3, color: "#333" }}>Mensaje personal (opcional):</label>
              <input
                value={personalMsg}
                onChange={(e) => setPersonalMsg(e.target.value.slice(0, 60))}
                placeholder="~*~ escuchando música ~*~"
                style={{ ...S.font, width: "100%", boxSizing: "border-box", padding: isMobile ? "8px 6px" : "5px 6px", border: "1px solid #7a96c2", borderRadius: 3, fontStyle: "italic", fontSize: isMobile ? 16 : 12 }}
              />
            </div>
            <div style={{ textAlign: "left", marginBottom: 10 }}>
              <label style={{ display: "block", marginBottom: 3, color: "#333" }}>Sala privada (opcional):</label>
              <input
                value={roomInput}
                onChange={(e) => setRoomInput(e.target.value.slice(0, 30))}
                onKeyDown={(e) => e.key === "Enter" && signIn()}
                placeholder="p. ej. andres-y-marta"
                style={{ ...S.font, width: "100%", boxSizing: "border-box", padding: isMobile ? "8px 6px" : "5px 6px", border: "1px solid #7a96c2", borderRadius: 3, fontSize: isMobile ? 16 : 12 }}
              />
              <div style={{ fontSize: 10, color: "#777", marginTop: 3 }}>
                Quien escriba exactamente el mismo nombre de sala entrará en tu conversación. Déjalo vacío para la sala general.
              </div>
            </div>
            <div style={{ textAlign: "left", marginBottom: 18 }}>
              <label style={{ display: "block", marginBottom: 3, color: "#333" }}>Iniciar sesión como:</label>
              <select value={status} onChange={(e) => setStatus(e.target.value)} style={{ ...S.font, width: "100%", padding: "4px", border: "1px solid #7a96c2", borderRadius: 3 }}>
                {STATUSES.map((s) => (
                  <option key={s.id} value={s.id}>{s.icon} {s.label}</option>
                ))}
              </select>
            </div>

            {error && <div style={{ color: "#b00", marginBottom: 10 }}>{error}</div>}

            <button onClick={signIn} disabled={connecting} style={{ ...S.btn, padding: "6px 30px", fontWeight: "bold" }}>
              {connecting ? "Conectando..." : "Iniciar sesión"}
            </button>

            <div style={{ marginTop: 16, fontSize: 10, color: "#666", borderTop: `1px solid ${T.line}`, paddingTop: 10 }}>
              Los mensajes se guardan en una sala compartida: cualquiera que conozca el nombre de la sala podrá leerlos. No escribas datos personales o confidenciales.
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ================= VENTANA DE CONVERSACIÓN =================
  return (
    <div style={{ ...S.font, minHeight: isMobile ? "100dvh" : "100vh", background: `linear-gradient(160deg, ${T.desk[0]} 0%, ${T.desk[1]} 45%, ${T.desk[2]} 100%)`, display: "flex", alignItems: isMobile ? "stretch" : "center", justifyContent: "center", padding: isMobile ? 0 : 12 }}>
      <style>{globalCss}</style>

      <div className={shaking ? "zumbando" : ""} style={{ ...S.frame, height: isMobile ? "100dvh" : "auto" }} role="application" aria-label="Ventana de conversación">
        {/* Barra de título */}
        <div style={S.titleBar}>
          <span>💬 Conversación — Sala: {room}</span>
          <div style={{ display: "flex" }}>
            <div style={S.winBtn}>─</div>
            <div style={S.winBtn}>□</div>
            <button onClick={signOut} title="Cerrar sesión" style={{ ...S.winBtn, background: "linear-gradient(to bottom, #f19a7e, #d0491b)", cursor: "pointer", padding: 0 }}>✕</button>
          </div>
        </div>

        {/* Barra de menú */}
        <div style={{ background: T.panel, borderBottom: `1px solid ${T.line}`, padding: "3px 10px", display: "flex", gap: 14, color: "#333", fontSize: 11 }}>
          <span>Archivo</span><span>Editar</span><span>Acciones</span><span>Herramientas</span><span>Ayuda</span>
        </div>

        {/* Cabecera de usuario */}
        <div style={{ background: `linear-gradient(to bottom, ${T.header[0]}, ${T.header[1]})`, padding: "8px 12px", borderBottom: `1px solid ${T.line}`, display: "flex", alignItems: "center", gap: 10, position: "relative" }}>
          <button
            onClick={() => { closePanels(); setShowAvatars(true); }}
            title="Cambiar imagen para mostrar"
            aria-label="Cambiar avatar"
            style={{ ...avatarBadge(44, avatar), cursor: "pointer", padding: 0 }}
          >
            {avatar}
          </button>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: "bold", color: colorForNick(nick), whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {nick} <span style={{ fontWeight: "normal", color: "#555" }}>({curStatus.label})</span>
            </div>
            <div style={{ fontStyle: "italic", color: "#777", fontSize: 11, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {personalMsg || "<Escribe un mensaje personal>"}
            </div>
          </div>

          {showAvatars && (
            <div style={{ position: "absolute", top: "100%", left: 8, background: "#fff", border: `1px solid ${T.border}`, borderRadius: 4, boxShadow: "0 4px 14px rgba(0,0,0,0.25)", padding: 6, display: "grid", gridTemplateColumns: `repeat(5, ${isMobile ? 48 : 40}px)`, gap: 3, zIndex: 50 }}>
              {AVATARS.map((a) => (
                <button key={a} onClick={() => changeAvatar(a)} aria-label={`Avatar ${a}`} style={{ border: a === avatar ? `2px solid ${T.accent}` : "1px solid transparent", background: "transparent", fontSize: isMobile ? 26 : 21, cursor: "pointer", borderRadius: 4, padding: 3 }}>
                  {a}
                </button>
              ))}
            </div>
          )}

          {isMobile && (
            <button onClick={() => setShowContacts((v) => !v)} aria-label="Ver quién está en la sala" style={{ ...S.btn, marginLeft: "auto", padding: "6px 10px", fontSize: 13, flexShrink: 0 }}>
              👥 {onlineContacts.length + 1}
            </button>
          )}
          <select
            aria-label="Cambiar estado"
            value={status}
            onChange={(e) => { setStatus(e.target.value); setTimeout(() => writePresence({}), 50); }}
            style={{ ...S.font, marginLeft: isMobile ? 6 : "auto", padding: isMobile ? 6 : 3, border: "1px solid #7a96c2", borderRadius: 3, fontSize: 11, maxWidth: isMobile ? 110 : "none", flexShrink: 0 }}
          >
            {STATUSES.map((s) => (
              <option key={s.id} value={s.id}>{s.icon} {s.label}</option>
            ))}
          </select>
        </div>

        <div style={{ display: "flex", flex: 1, minHeight: 0, height: isMobile ? "auto" : 430, position: "relative" }}>
          {/* Zona de mensajes */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
            <div style={{ position: "relative", flex: 1, minHeight: 0 }}>
              <div ref={scrollRef} className="msgarea" style={{ position: "absolute", inset: 0, overflowY: "auto", background: "#fff", padding: "8px 12px" }} aria-live="polite">
                {messages.length === 0 && (
                  <div style={{ color: "#999", fontStyle: "italic", marginTop: 8 }}>
                    Todavía no hay mensajes en esta sala. Comparte el nombre de la sala («{room}») con quien quieras hablar.
                  </div>
                )}
                {messages.map((m) => {
                  if (m.type === "system") {
                    return (
                      <div key={m.id} style={{ color: "#888", fontSize: 11, margin: "6px 0", fontStyle: "italic" }}>
                        • {m.text} <span style={{ color: "#bbb" }}>({fmtTime(m.ts)})</span>
                      </div>
                    );
                  }
                  if (m.type === "nudge") {
                    return (
                      <div key={m.id} style={{ color: "#b05000", fontSize: 11, margin: "8px 0", fontWeight: "bold", borderTop: "1px dashed #e0c0a0", borderBottom: "1px dashed #e0c0a0", padding: "4px 0" }}>
                        🔔 {m.nick === nick ? "Has enviado un zumbido." : m.text} <span style={{ fontWeight: "normal", color: "#bbb" }}>({fmtTime(m.ts)})</span>
                      </div>
                    );
                  }
                  if (m.type === "wink") {
                    const w = winkById(m.winkId);
                    return (
                      <div key={m.id} style={{ color: "#5a2ca0", fontSize: 11, margin: "8px 0", borderTop: "1px dashed #cdb8ec", borderBottom: "1px dashed #cdb8ec", padding: "4px 0" }}>
                        {w ? w.icon : "✨"} <b>{m.nick === nick ? `Has enviado el guiño "${w ? w.name : ""}".` : m.text}</b>{" "}
                        <button onClick={() => triggerWink(m.winkId)} style={{ border: "none", background: "none", color: T.accent, textDecoration: "underline", cursor: "pointer", fontSize: 11, padding: 0 }}>
                          Reproducir
                        </button>{" "}
                        <span style={{ color: "#bbb" }}>({fmtTime(m.ts)})</span>
                      </div>
                    );
                  }
                  return (
                    <div key={m.id} style={{ margin: "7px 0" }}>
                      <div style={{ color: m.color || colorForNick(m.nick), fontSize: 11 }}>
                        {m.avatar ? <span style={{ marginRight: 3 }}>{m.avatar}</span> : null}
                        <b>{m.nick}</b> dice: <span style={{ color: "#bbb", fontSize: 10 }}>({fmtTime(m.ts)})</span>
                      </div>
                      <div style={{ color: "#000", paddingLeft: 14, wordBreak: "break-word" }}>
                        {renderEmoticons(m.text)}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Capa de guiños */}
              {activeWink && (
                <div key={activeWink.key} style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none", zIndex: 20 }} aria-hidden="true">
                  {activeWink.particles.map((p, i) => (
                    <span key={i} className="wink-particle" style={{ position: "absolute", ...p.style }}>{p.emoji}</span>
                  ))}
                </div>
              )}
            </div>

            {/* Indicador de escritura */}
            <div style={{ background: "#fff", borderTop: "1px solid #eee", padding: "2px 12px", fontSize: 10, color: "#888", fontStyle: "italic", height: 16 }}>
              {typingUsers.length === 1 && `${typingUsers[0]} está escribiendo un mensaje...`}
              {typingUsers.length > 1 && "Varias personas están escribiendo..."}
            </div>

            {/* Barra de herramientas */}
            <div style={{ background: `linear-gradient(to bottom, ${T.tool[0]}, ${T.tool[1]})`, borderTop: `1px solid ${T.line}`, padding: "4px 8px", display: "flex", gap: 6, alignItems: "center", position: "relative" }}>
              <button title="Emoticonos" onClick={() => { const v = showEmotis; closePanels(); setShowEmotis(!v); }} style={toolBtn} aria-label="Elegir emoticono">🙂</button>
              <button title="Guiños (animaciones)" onClick={() => { const v = showWinks; closePanels(); setShowWinks(!v); }} style={toolBtn} aria-label="Enviar guiño animado">✨</button>
              <button title="Enviar un zumbido" onClick={sendNudge} style={{ ...toolBtn, opacity: nudgeReady ? 1 : 0.5 }} aria-label="Enviar zumbido">🔔</button>
              <button title="Cambiar los colores de la conversación" onClick={() => { const v = showThemes; closePanels(); setShowThemes(!v); }} style={toolBtn} aria-label="Cambiar tema de color">🎨</button>
              <span style={{ color: "#888", fontSize: 10, marginLeft: 4 }}>
                {!nudgeReady ? "Espera antes de otro zumbido..." : !winkReady ? "Espera antes de otro guiño..." : ""}
              </span>

              {showEmotis && (
                <div style={{ ...S.popover, display: "grid", gridTemplateColumns: `repeat(6, ${isMobile ? 42 : 30}px)`, gap: 2 }}>
                  {EMOTICONS.map((e) => (
                    <button key={e.code} onClick={() => insertEmoti(e.code)} title={e.code} style={{ border: "none", background: "transparent", fontSize: isMobile ? 22 : 17, cursor: "pointer", borderRadius: 3, padding: isMobile ? 4 : 2 }}>
                      {e.emoji}
                    </button>
                  ))}
                </div>
              )}

              {showWinks && (
                <div style={{ ...S.popover, width: 220 }}>
                  <div style={{ fontSize: 10, fontWeight: "bold", color: T.accent, marginBottom: 4, padding: "0 2px" }}>
                    Guiños — se reproducen en la pantalla de todos
                  </div>
                  {WINKS.map((w) => (
                    <button
                      key={w.id}
                      onClick={() => sendWink(w.id)}
                      disabled={!winkReady}
                      style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", border: "none", background: "transparent", cursor: winkReady ? "pointer" : "default", padding: isMobile ? "9px 4px" : "4px 4px", borderRadius: 3, fontSize: isMobile ? 12 : 11, fontFamily: "Tahoma, sans-serif", opacity: winkReady ? 1 : 0.45, textAlign: "left" }}
                    >
                      <span style={{ fontSize: 18 }}>{w.icon}</span> {w.name}
                    </button>
                  ))}
                </div>
              )}

              {showThemes && (
                <div style={{ ...S.popover, width: 190 }}>
                  <div style={{ fontSize: 10, fontWeight: "bold", color: T.accent, marginBottom: 4, padding: "0 2px" }}>
                    Color de la conversación
                  </div>
                  {Object.entries(THEMES).map(([id, th]) => (
                    <button
                      key={id}
                      onClick={() => { setThemeId(id); setShowThemes(false); }}
                      style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", border: "none", background: id === themeId ? T.panel : "transparent", cursor: "pointer", padding: isMobile ? "9px 4px" : "5px 4px", borderRadius: 3, fontSize: isMobile ? 12 : 11, fontFamily: "Tahoma, sans-serif", textAlign: "left" }}
                    >
                      <span style={{ width: 16, height: 16, borderRadius: 3, background: `linear-gradient(to bottom, ${th.bar[2]}, ${th.bar[1]})`, border: `1px solid ${th.border}`, flexShrink: 0 }} />
                      {th.name} {id === themeId ? "✓" : ""}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Zona de escritura */}
            <div style={{ background: T.panel, borderTop: `1px solid ${T.line}`, padding: 8, display: "flex", gap: 8 }}>
              <textarea
                ref={inputRef}
                value={draft}
                onChange={(e) => onDraftChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
                }}
                placeholder="Escribe un mensaje... (:) o (L) se convierten solos)"
                rows={2}
                aria-label="Escribe tu mensaje"
                style={{ ...S.font, flex: 1, resize: "none", padding: 6, border: "1px solid #7a96c2", borderRadius: 3, fontSize: isMobile ? 16 : 12 }}
              />
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <button onClick={send} style={{ ...S.btn, fontWeight: "bold", flex: 1, padding: isMobile ? "10px 16px" : "3px 14px", fontSize: isMobile ? 13 : 11 }}>Enviar</button>
              </div>
            </div>
          </div>

          {/* Panel de contactos */}
          <div style={{
            width: isMobile ? 220 : 170,
            borderLeft: `1px solid ${T.line}`,
            background: isMobile ? T.side[0] : `linear-gradient(to bottom, ${T.side[0]}, ${T.side[1]})`,
            display: isMobile && !showContacts ? "none" : "flex",
            flexDirection: "column", flexShrink: 0,
            ...(isMobile ? { position: "absolute", top: 0, right: 0, bottom: 0, zIndex: 40, boxShadow: "-4px 0 14px rgba(0,0,0,0.3)" } : {}),
          }}>
            <div style={{ padding: "6px 10px", fontWeight: "bold", color: T.accent, borderBottom: `1px solid ${T.line}`, fontSize: 11, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span>En esta conversación</span>
              {isMobile && (
                <button onClick={() => setShowContacts(false)} aria-label="Cerrar panel de contactos" style={{ border: "none", background: "none", cursor: "pointer", fontSize: 14, color: T.accent, padding: "2px 6px" }}>✕</button>
              )}
            </div>
            <div style={{ overflowY: "auto", flex: 1, padding: "4px 0" }}>
              <div style={{ padding: "4px 10px", display: "flex", gap: 6, alignItems: "center" }}>
                <span style={{ fontSize: 14 }}>{avatar}</span>
                <span style={{ fontSize: 9 }}>{curStatus.icon}</span>
                <span style={{ color: colorForNick(nick), fontWeight: "bold", fontSize: 11, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{nick} (tú)</span>
              </div>
              {onlineContacts.length === 0 && (
                <div style={{ padding: "8px 10px", color: "#999", fontSize: 10, fontStyle: "italic" }}>
                  Nadie más en la sala «{room}». Dile a alguien que abra la aplicación y escriba este mismo nombre de sala.
                </div>
              )}
              {onlineContacts.map(([n, info]) => {
                const st = STATUSES.find((s) => s.id === info.status) || STATUSES[0];
                return (
                  <div key={n} style={{ padding: "4px 10px" }}>
                    <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                      <span style={{ fontSize: 14 }}>{info.avatar || "🧑"}</span>
                      <span style={{ fontSize: 9 }}>{st.icon}</span>
                      <span style={{ color: colorForNick(n), fontWeight: "bold", fontSize: 11, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{n}</span>
                    </div>
                    {info.msg && (
                      <div style={{ fontStyle: "italic", color: "#888", fontSize: 10, paddingLeft: 20, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {info.msg}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <div style={{ borderTop: `1px solid ${T.line}`, padding: "6px 10px", fontSize: 10, color: "#777" }}>
              Se actualiza cada pocos segundos
            </div>
          </div>
        </div>

        {/* Barra de estado */}
        <div style={{ background: T.panel, borderTop: `1px solid ${T.line}`, padding: "3px 10px", fontSize: 10, color: "#666", display: "flex", justifyContent: "space-between" }}>
          <span>Conectado como {nick} · Sala: {room}</span>
          <span>{onlineContacts.length + 1} persona{onlineContacts.length !== 0 ? "s" : ""} en línea</span>
        </div>
      </div>
    </div>
  );
}
