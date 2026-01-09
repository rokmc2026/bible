"use client";

import Papa from "papaparse";
import { useEffect, useMemo, useState } from "react";
import InstallPrompt from "./components/InstallPrompt";
import AuthGate from "./components/AuthGate";

type ReadingType = "chapter" | "chapter_range" | "verse_range";

type Reading = {
  date_et: string;
  book_code: string;
  book_kr: string;
  start_chap: string;
  start_verse?: string;
  end_chap: string;
  end_verse?: string;
  type: ReadingType;
  title?: string;
  note?: string;
};

const BASE_READ = "https://www.bskorea.or.kr/bible/korbibReadpage.php";
const BASE_LISTEN = "https://www.bskorea.or.kr/bible/listen.php";
const VERSION = "GAE";

// Google Sheet CSV URL (없으면 로컬 readings.csv 사용)
const SHEET_CSV_URL = process.env.NEXT_PUBLIC_SHEET_CSV_URL || "/readings.csv";

function getTodayET(): string {
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return fmt.format(new Date());
}

function formatRef(r: Reading): string {
  const sv = (r.start_verse ?? "").trim();
  const ev = (r.end_verse ?? "").trim();

  if (r.type === "chapter") return `${r.book_kr} ${r.start_chap}장`;
  if (r.type === "chapter_range") return `${r.book_kr} ${r.start_chap}–${r.end_chap}장`;

  if (r.start_chap === r.end_chap) {
    const a = `${r.book_kr} ${r.start_chap}:${sv || "1"}`;
    const b = ev ? `–${ev}` : "";
    return `${a}${b}`;
  }
  const a = `${r.book_kr} ${r.start_chap}:${sv || "1"}`;
  const b = `${r.end_chap}:${ev || ""}`.replace(/:$/, "");
  return `${a}–${b}`;
}

function buildReadUrl(r: Reading): string {
  const chap = r.start_chap;
  const sec = (r.start_verse ?? "1").toString().trim() || "1";

  const u = new URL(BASE_READ);
  u.searchParams.set("book", r.book_code);
  u.searchParams.set("chap", chap);
  u.searchParams.set("sec", sec);
  u.searchParams.set("version", VERSION);
  return u.toString();
}

function buildListenUrl(r: Reading, sex: "m" | "f"): string {
  const chap1 = r.start_chap;
  const chap2 = r.end_chap || r.start_chap;

  const u = new URL(BASE_LISTEN);
  u.searchParams.set("book", r.book_code);
  u.searchParams.set("chap", chap1);
  u.searchParams.set("chap2", chap2);
  u.searchParams.set("sex", sex);
  u.searchParams.set("version", VERSION);
  return u.toString();
}

function Card({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        background: "white",
        border: "1px solid #e5e7eb",
        borderRadius: 14,
        padding: 14,
        boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
        marginBottom: 12,
      }}
    >
      {children}
    </div>
  );
}

function ActionButton({
  onClick,
  children,
  dark,
}: {
  onClick: () => void;
  children: React.ReactNode;
  dark?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        width: "100%",
        textAlign: "center",
        padding: "12px 12px",
        borderRadius: 12,
        background: dark ? "#111827" : "#2563eb",
        color: "white",
        fontWeight: 800,
        border: "none",
        cursor: "pointer",
      }}
    >
      {children}
    </button>
  );
}


export default function HomePage() {
  const [readings, setReadings] = useState<Reading[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>(getTodayET());
  const [loading, setLoading] = useState(true);

  const [embedUrl, setEmbedUrl] = useState<string>("");
  const [embedTitle, setEmbedTitle] = useState<string>("");

  useEffect(() => {
    async function loadCsv() {
      try {
        const res = await fetch(SHEET_CSV_URL, { cache: "no-store" });
        const csv = await res.text();
        const parsed = Papa.parse<Reading>(csv, { header: true, skipEmptyLines: true });
        const rows = (parsed.data || []).filter((x) => x.date_et && x.book_code);
        setReadings(rows);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    loadCsv();
  }, []);

  
// autoPickSchedule: on first load, if selected date is not present in schedule,
// choose the nearest previous available date (or first available).
useEffect(() => {
  if (!readings.length) return;

  const today = getTodayET();

  // If today's schedule exists, go today.
  const hasToday = readings.some((r) => r.date_et === today);
  if (hasToday) {
    setSelectedDate(today);
    return;
  }

  // Otherwise choose nearest previous date
  const dates = Array.from(new Set(readings.map((r) => r.date_et).filter(Boolean))).sort();
  if (!dates.length) return;

  // find last date <= today
  let pick = dates[0];
  for (const d of dates) {
    if (d <= today) pick = d;
    else break;
  }
  setSelectedDate(pick);
}, [readings]);
const todayET = useMemo(() => getTodayET(), []);
  const reading = useMemo(() => readings.find((r) => r.date_et === selectedDate), [readings, selectedDate]);
const availableDates = useMemo(() => {
  const ds = readings.map((r) => r.date_et).filter(Boolean);
  // unique + sort YYYY-MM-DD
  return Array.from(new Set(ds)).sort();
}, [readings]);

const selectedIdx = useMemo(() => {
  if (!availableDates.length) return -1;
  return availableDates.indexOf(selectedDate);
}, [availableDates, selectedDate]);

const canPrev = selectedIdx > 0;
const canNext = selectedIdx >= 0 && selectedIdx < availableDates.length - 1;

function goPrev() {
  if (!canPrev) return;
  setSelectedDate(availableDates[selectedIdx - 1]);
  setEmbedUrl("");
}

function goNext() {
  if (!canNext) return;
  setSelectedDate(availableDates[selectedIdx + 1]);
  setEmbedUrl("");
}

function goToday() {
  const t = getTodayET();
  setSelectedDate(t);
  setEmbedUrl("");
}

  const introText = reading ? `오늘 묵상 본문은 ${formatRef(reading)}입니다. 말씀을 들어주세요.` : "";
  const isVerseRange = reading?.type === "verse_range";

  return (
    <AuthGate>
      <>
        <InstallPrompt />

      <main style={{ maxWidth: 560, margin: "0 auto", padding: 16 }}>
        <div style={{ marginBottom: 12, display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 12 }}>
          <div>
            <div style={ fontSize: 22, fontWeight: 900 }>필라델피아 영생장로교회 아침 묵상 ver1.0</div>
            <div style={{ fontSize: 13, color: "#6b7280", marginTop: 4 }}>
              날짜를 고르고 “듣기/읽기”를 눌러 바로 들으세요. (Eastern Time 기준)
            </div>
          </div>
        </div>

        <Card>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <div style={{ fontSize: 13, color: "#6b7280" }}>오늘(ET)</div>
            <div style={{ fontSize: 13, fontWeight: 800 }}>{todayET}</div>
          </div>

          <div style={{ marginTop: 12 }}>
            <div style={{ fontSize: 13, color: "#6b7280" }}>날짜 선택</div>
<div style={{ display: "flex", gap: 8, marginTop: 8 }}>
  <button
    onClick={goPrev}
    disabled={!canPrev}
    style={{
      flex: 1,
      padding: "10px 10px",
      borderRadius: 12,
      border: "1px solid #d1d5db",
      background: canPrev ? "white" : "#f3f4f6",
      fontWeight: 900,
      cursor: canPrev ? "pointer" : "not-allowed",
    }}
  >
    ◀ 전날
  </button>

  <button
    onClick={goToday}
    style={{
      flex: 1,
      padding: "10px 10px",
      borderRadius: 12,
      border: "1px solid #d1d5db",
      background: "white",
      fontWeight: 900,
      cursor: "pointer",
    }}
  >
    오늘
  </button>

  <button
    onClick={goNext}
    disabled={!canNext}
    style={{
      flex: 1,
      padding: "10px 10px",
      borderRadius: 12,
      border: "1px solid #d1d5db",
      background: canNext ? "white" : "#f3f4f6",
      fontWeight: 900,
      cursor: canNext ? "pointer" : "not-allowed",
    }}
  >
    다음날 ▶
  </button>
</div>

            <input
              type="date"
              value={selectedDate}
              onChange={(e) => { setSelectedDate(e.target.value); setEmbedUrl(""); }}
              style={{
                marginTop: 8,
                width: "100%",
                padding: 12,
                border: "1px solid #d1d5db",
                borderRadius: 12,
                fontSize: 16,
                outline: "none",
              }}
            />
          </div>

          {loading ? (
            <div style={{ marginTop: 12 }}>불러오는 중...</div>
          ) : !reading ? (
            <div style={{ marginTop: 12, color: "#b91c1c" }}>
              선택한 날짜 스케줄이 없습니다. (시트/CSV를 확인해 주세요)
            </div>
          ) : (
            <>
              <div style={{ marginTop: 14 }}>
                <div style={{ fontSize: 13, color: "#6b7280" }}>오늘 본문</div>
                <div style={{ fontSize: 18, fontWeight: 900, marginTop: 4 }}>{formatRef(reading)}</div>
                {reading.title ? (
                  <div style={{ fontSize: 14, marginTop: 4, color: "#374151" }}>{reading.title}</div>
                ) : null}

                <div style={{ fontSize: 13, color: "#6b7280", marginTop: 10 }}>도입(안내)</div>
                <div style={{ fontSize: 14, marginTop: 4 }}>{introText}</div>

                {isVerseRange ? (
                  <div style={{ fontSize: 12, color: "#6b7280", marginTop: 10 }}>
                    * “듣기”는 장 단위로 재생될 수 있습니다. — 범위는 위 표기를 참고해 주세요.
                  </div>
                ) : null}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 14 }}>
                <ActionButton onClick={() => { setEmbedTitle("남성 음성 듣기"); setEmbedUrl(buildListenUrl(reading, "m")); }}>남성 음성 듣기</ActionButton>
                <ActionButton onClick={() => { setEmbedTitle("여성 음성 듣기"); setEmbedUrl(buildListenUrl(reading, "f")); }}>여성 음성 듣기</ActionButton>
                <div style={{ gridColumn: "1 / span 2" }}>
                  <ActionButton onClick={() => { setEmbedTitle("본문 읽기"); setEmbedUrl(buildReadUrl(reading)); }} dark>
                    본문 읽기
                  </ActionButton>
                </div>
              </div>
{embedUrl ? (
  <div style={{ marginTop: 14 }}>
    <div style={{ fontSize: 13, color: "#6b7280", marginBottom: 8 }}>
      아래에서 바로 보기: <b style={{ color: "#111827" }}>{embedTitle}</b>
    </div>

    <div
      style={{
        background: "white",
        border: "1px solid #e5e7eb",
        borderRadius: 14,
        overflow: "hidden",
        boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 10 }}>
        <div style={{ fontSize: 12, color: "#6b7280" }}>
          * 일부 사이트는 보안정책으로 iframe 표시가 막힐 수 있어요. 그 경우 “새 창 열기”를 누르세요.
        </div>
        <button
          onClick={() => window.open(embedUrl, "_blank")}
          style={{
            padding: "8px 10px",
            borderRadius: 10,
            border: "1px solid #d1d5db",
            background: "white",
            fontWeight: 800,
            cursor: "pointer",
            fontSize: 12,
          }}
        >
          새 창 열기
        </button>
      </div>

      <iframe
        src={embedUrl}
        style={{ width: "100%", height: 520, border: "none" }}
        sandbox="allow-same-origin allow-scripts allow-forms allow-popups"
        referrerPolicy="no-referrer"
        title={embedTitle}
      />
    </div>
  </div>
) : null}
            </>
          )}
        </Card>

        <Card>
          <div style={{ fontSize: 14, fontWeight: 900 }}>구글시트 샘플</div>
          <div style={{ fontSize: 13, color: "#374151", marginTop: 8, lineHeight: 1.6 }}>
            시트 이름을 <b>readings</b>로 만들고, 아래 헤더를 A1에 붙여넣으세요:
            <div style={{ marginTop: 8, padding: 10, background: "#f3f4f6", borderRadius: 12, fontFamily: "monospace", fontSize: 12 }}>
              date_et,book_code,book_kr,start_chap,start_verse,end_chap,end_verse,type,title,note
            </div>
          </div>
        </Card>

        <div style={{ marginTop: 14, fontSize: 12, color: "#6b7280", textAlign: "center" }}>
          Developed by David Maeng
        </div>
      </main>
      </>
    </AuthGate>
  );
}
