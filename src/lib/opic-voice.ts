// ============================================================
// 오픽 연습용 브라우저 기능: 읽어 주기 / 녹음 + 글로 바꾸기 / 녹음 보관
// 녹음은 서버로 보내지 않고 이 기기 브라우저(IndexedDB)에만 둔다
// ============================================================

// 아이폰은 마이크를 쓴 뒤 소리가 작아지거나 안 날 수 있어서, 읽어 줄 때와 녹음할 때 상태를 나눈다 (사파리에만 있는 기능)
function setAudioSession(type: "playback" | "auto") {
  const session = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
  if (!session) return;
  try { session.type = type; } catch { /* 지원하지 않는 버전 */ }
}

// ---------- 영어로 읽어 주기 ----------
let speaking: SpeechSynthesisUtterance | null = null; // 읽는 도중 메모리에서 지워지지 않게 잡아 둔다
let speakTimer: ReturnType<typeof setTimeout> | undefined;
let cancelledAt = 0;
const CANCEL_GAP = 300;

export function say(text: string, rate = 0.85) {
  if (!("speechSynthesis" in window)) return;
  stopSaying();
  setAudioSession("playback");

  const u = new SpeechSynthesisUtterance(text);
  const voices = speechSynthesis.getVoices().filter((v) => v.lang.replace("_", "-") === "en-US");
  u.voice = voices.find((v) => /Samantha|Google US English/.test(v.name)) ?? voices[0] ?? null;
  u.lang = "en-US";
  u.rate = rate;
  speaking = u;
  u.onend = () => { if (speaking === u) speaking = null; };

  const speak = () => {
    speechSynthesis.resume(); // 마이크 때문에 멈춘 상태로 남아 있을 때
    speechSynthesis.speak(u);
  };
  // 사파리는 cancel() 바로 뒤의 speak()까지 취소해 버린다 (WebKit 191745). 방금 멈췄을 때만 잠깐 기다린다
  const gap = cancelledAt + CANCEL_GAP - Date.now();
  if (gap > 0) speakTimer = setTimeout(speak, gap);
  else speak();
}

export function stopSaying() {
  if (!("speechSynthesis" in window)) return;
  clearTimeout(speakTimer);
  if (speechSynthesis.speaking || speechSynthesis.pending) {
    speechSynthesis.cancel();
    cancelledAt = Date.now();
  }
  speaking = null;
}

// ---------- 녹음 + 글로 바꾸기 ----------
// 아이폰에서 둘이 동시에 안 될 수 있어서 하나만 쓰는 방식도 고를 수 있다
export type VoiceMode = "both" | "text" | "audio";

export interface VoiceResult {
  text: string;
  secs: number;
  audio: Blob | null;
}

export interface VoiceSession {
  stop: () => Promise<VoiceResult>;
}

// TypeScript 기본 타입에 없는 음성 인식 API (쓰는 부분만)
interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}
type RecognitionClass = new () => Recognition;

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const MAX_RESTARTS = 60;

function startRecognition() {
  const w = window as unknown as { SpeechRecognition?: RecognitionClass; webkitSpeechRecognition?: RecognitionClass };
  const Recognition = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  if (!Recognition) return null;

  let active = true, failed = false, fixed = "", current = "", restarts = 0;
  const text = () => `${fixed} ${current}`.replace(/\s+/g, " ").trim();
  const sr = new Recognition();
  sr.lang = "en-US";
  sr.continuous = true;
  sr.interimResults = true;

  const ended = new Promise<void>((done) => {
    sr.onresult = (e) => { current = Array.from(e.results, (r) => r[0].transcript).join(" "); };
    sr.onerror = (e) => { if (e.error !== "no-speech" && e.error !== "aborted") failed = true; };
    // 잠깐 조용하면 저절로 끝나므로, 말하는 중이면 다시 켠다
    sr.onend = () => {
      fixed = text();
      current = "";
      if (!active || failed || ++restarts > MAX_RESTARTS) return done();
      setTimeout(() => {
        if (!active) return done();
        try { sr.start(); } catch { done(); }
      }, 200);
    };
    try { sr.start(); } catch { done(); }
  });

  return {
    async stop() {
      active = false;
      try { sr.stop(); } catch { /* 이미 끝난 경우 */ }
      await Promise.race([ended, wait(2500)]);
      return text();
    },
  };
}

export async function startVoice(mode: VoiceMode): Promise<VoiceSession> {
  stopSaying();
  setAudioSession("auto"); // 녹음이 되던 원래 상태로
  const startedAt = Date.now();
  const recognition = mode === "audio" ? null : startRecognition();

  let stream: MediaStream | null = null;
  let recorder: MediaRecorder | null = null;
  const chunks: Blob[] = [];
  if (mode !== "text") {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      recorder = new MediaRecorder(stream);
      recorder.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
      recorder.start();
    } catch (e) {
      stream?.getTracks().forEach((t) => t.stop());
      await recognition?.stop();
      throw e;
    }
  }

  return {
    async stop() {
      const secs = Math.round((Date.now() - startedAt) / 1000);
      let audio: Blob | null = null;
      if (recorder) {
        const r = recorder;
        if (r.state !== "inactive") {
          const stopped = new Promise<void>((done) => { r.onstop = () => done(); });
          r.stop();
          await Promise.race([stopped, wait(2500)]);
        }
        if (chunks.length) audio = new Blob(chunks, { type: r.mimeType || "audio/mp4" });
      }
      const text = (await recognition?.stop()) ?? "";
      stream?.getTracks().forEach((t) => t.stop());
      return { text, secs, audio };
    },
  };
}

// ---------- 녹음 보관 (이 기기에만) ----------
let dbPromise: Promise<IDBDatabase> | null = null;

function openAudioDb() {
  dbPromise ??= new Promise((ok, no) => {
    const req = indexedDB.open("opic-audio", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("audio");
    req.onsuccess = () => ok(req.result);
    req.onerror = () => { dbPromise = null; no(req.error); };
  });
  return dbPromise;
}

async function audioStore<T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const tx = (await openAudioDb()).transaction("audio", mode);
  const req = run(tx.objectStore("audio"));
  return new Promise((ok, no) => {
    tx.oncomplete = () => ok(req.result);
    tx.onerror = tx.onabort = () => no(tx.error);
  });
}

export type AudioSlot = "first" | "second";
const key = (id: number, slot: AudioSlot) => `${id}-${slot}`;

// 녹음 보관에 실패해도 글 기록은 남으므로 연습은 계속한다
export async function keepAudio(id: number, slot: AudioSlot, blob: Blob | null) {
  if (blob) await audioStore("readwrite", (s) => s.put(blob, key(id, slot))).catch(() => {});
}
export async function loadAudio(id: number, slot: AudioSlot): Promise<Blob | null> {
  return (await audioStore<Blob | undefined>("readonly", (s) => s.get(key(id, slot))).catch(() => null)) ?? null;
}
export async function dropAudio(id: number) {
  await audioStore("readwrite", (s) => s.delete(key(id, "first"))).catch(() => {});
  await audioStore("readwrite", (s) => s.delete(key(id, "second"))).catch(() => {});
}
