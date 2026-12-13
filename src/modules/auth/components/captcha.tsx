"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getMessages } from "@/i18n";
import { TURNSTILE_SCRIPT_URL } from "../constants";

interface TurnstileApi {
  render: (container: HTMLElement, options: Record<string, unknown>) => string;
  reset: (widgetId: string) => void;
  remove: (widgetId: string) => void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";
const TURNSTILE_LANGUAGE = "es";
const SCRIPT_POLL_INTERVAL_MS = 100;

let scriptLoading: Promise<void> | undefined;

function loadTurnstileScript(): Promise<void> {
  scriptLoading ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = TURNSTILE_SCRIPT_URL;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("captcha script failed"));
    document.head.appendChild(script);
  });
  return scriptLoading;
}

// CAPTCHA opcional (Cloudflare Turnstile): solo se activa si hay clave pública configurada.
export function useCaptcha() {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | undefined>(undefined);
  const [token, setToken] = useState<string>();
  const isRequired = TURNSTILE_SITE_KEY !== "";

  useEffect(() => {
    if (!isRequired) return;
    let isActive = true;
    let pollTimer: ReturnType<typeof setInterval> | undefined;
    loadTurnstileScript()
      .then(() => {
        pollTimer = setInterval(() => {
          if (!isActive || !window.turnstile || !containerRef.current) return;
          clearInterval(pollTimer);
          widgetIdRef.current = window.turnstile.render(containerRef.current, {
            sitekey: TURNSTILE_SITE_KEY,
            language: TURNSTILE_LANGUAGE,
            callback: (newToken: string) => setToken(newToken),
            "expired-callback": () => setToken(undefined),
            "error-callback": () => setToken(undefined),
          });
        }, SCRIPT_POLL_INTERVAL_MS);
      })
      .catch(() => setToken(undefined));
    return () => {
      isActive = false;
      clearInterval(pollTimer);
      if (widgetIdRef.current) window.turnstile?.remove(widgetIdRef.current);
    };
  }, [isRequired]);

  const reset = useCallback(() => {
    setToken(undefined);
    if (widgetIdRef.current) window.turnstile?.reset(widgetIdRef.current);
  }, []);

  const widget = isRequired ? (
    <div>
      <p className="sr-only">{getMessages().auth.captchaLabel}</p>
      <div ref={containerRef} />
    </div>
  ) : null;

  return { token, isRequired, isReady: !isRequired || Boolean(token), reset, widget };
}
