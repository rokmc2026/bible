"use client";

import { useState } from "react";

const PW = "10041004";

export default function AuthGate({ children }: { children: React.ReactNode }) {
  const [authed, setAuthed] = useState(false);
  const [pw, setPw] = useState("");

  if (!authed) {
    return (
      <main style={{ maxWidth: 560, margin: "0 auto", padding: 16 }}>
        <div
          style={{
            marginTop: 40,
            background: "white",
            border: "1px solid #e5e7eb",
            borderRadius: 14,
            padding: 16,
            boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
          }}
        >
          <div style={{ fontSize: 18, fontWeight: 900 }}>비밀번호 입력</div>
          <div style={{ marginTop: 6, fontSize: 13, color: "#6b7280" }}>
            접속할 때마다 비밀번호를 입력해야 합니다.
          </div>

          <input
            type="password"
            inputMode="numeric"
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            placeholder="비밀번호"
            style={{
              marginTop: 12,
              width: "100%",
              padding: 12,
              border: "1px solid #d1d5db",
              borderRadius: 12,
              fontSize: 16,
              outline: "none",
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                if (pw === PW) setAuthed(true);
                else alert("비밀번호가 올바르지 않습니다.");
              }
            }}
          />

          <button
            onClick={() => {
              if (pw === PW) setAuthed(true);
              else alert("비밀번호가 올바르지 않습니다.");
            }}
            style={{
              marginTop: 12,
              width: "100%",
              padding: "12px 12px",
              borderRadius: 12,
              border: "none",
              background: "#111827",
              color: "white",
              fontWeight: 900,
              cursor: "pointer",
            }}
          >
            로그인
          </button>

          <div style={{ marginTop: 10, fontSize: 12, color: "#6b7280", lineHeight: 1.5 }}>
            * 브라우저에 저장하지 않습니다. 새로고침/재접속 시 다시 입력해야 합니다.
          </div>
        </div>
      </main>
    );
  }

  return <>{children}</>;
}
