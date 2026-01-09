"use client";

import { useEffect, useState } from "react";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

export default function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      // @ts-ignore - iOS Safari legacy
      window.navigator.standalone === true;
    setIsStandalone(standalone);

    const dismissedFlag = localStorage.getItem("pwa_install_dismissed") === "1";
    setDismissed(dismissedFlag);

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  if (isStandalone || dismissed) return null;

  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);

  return (
    <div
      style={{
        position: "fixed",
        left: 12,
        right: 12,
        bottom: 12,
        background: "white",
        border: "1px solid #e5e7eb",
        borderRadius: 14,
        padding: 12,
        boxShadow: "0 8px 20px rgba(0,0,0,0.08)",
        zIndex: 9999,
      }}
    >
      <div style={{ fontWeight: 900, marginBottom: 6 }}>홈 화면에 추가하면 앱처럼 사용 가능해요</div>

      {isIOS ? (
        <div style={{ fontSize: 13, color: "#374151", lineHeight: 1.4 }}>
          iPhone/iPad: Safari에서 <b>공유</b> 버튼 → <b>홈 화면에 추가</b>를 눌러주세요.
        </div>
      ) : deferredPrompt ? (
        <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
          <button
            onClick={async () => {
              await deferredPrompt.prompt();
              setDeferredPrompt(null);
            }}
            style={{
              flex: 1,
              padding: "10px 12px",
              borderRadius: 12,
              border: "none",
              background: "#2563eb",
              color: "white",
              fontWeight: 900,
              cursor: "pointer",
            }}
          >
            설치하기
          </button>
          <button
            onClick={() => {
              localStorage.setItem("pwa_install_dismissed", "1");
              setDismissed(true);
            }}
            style={{
              padding: "10px 12px",
              borderRadius: 12,
              border: "1px solid #d1d5db",
              background: "white",
              fontWeight: 800,
              cursor: "pointer",
            }}
          >
            닫기
          </button>
        </div>
      ) : (
        <div style={{ fontSize: 13, color: "#374151" }}>
          Android/Chrome: 브라우저 메뉴에서 <b>앱 설치</b> 또는 <b>홈 화면에 추가</b>를 선택하세요.
        </div>
      )}
    </div>
  );
}
