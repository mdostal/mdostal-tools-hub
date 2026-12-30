"use client";

import { useEffect } from "react";

const KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY;
const HOST = process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com";

/**
 * Page views and tool-link clicks, with nothing stored on the visitor's device: `persistence: "memory"`
 * means no cookie and no localStorage, so there is nothing to ask consent for. Off when
 * NEXT_PUBLIC_POSTHOG_KEY is unset (every fork) and for visitors who send Global Privacy Control.
 */
export default function Analytics() {
  useEffect(() => {
    if (!KEY || (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl) return;
    let cancelled = false;
    let onClick: ((e: MouseEvent) => void) | undefined;
    void import("posthog-js").then(({ default: posthog }) => {
      if (cancelled) return;
      posthog.init(KEY, {
        api_host: HOST,
        persistence: "memory",
        person_profiles: "identified_only",
        capture_pageview: "history_change",
        capture_pageleave: true,
        autocapture: false,
        disable_session_recording: true,
        disable_surveys: true,
      });
      onClick = (e) => {
        const a = e.target instanceof Element ? e.target.closest("a[href]") : null;
        if (!(a instanceof HTMLAnchorElement) || !/^https?:$/.test(a.protocol)) return;
        const from = location.pathname.match(/^\/t\/([^/]+)/)?.[1] ?? null;
        const opened = a.origin === location.origin ? a.pathname.match(/^\/(?!t\/)([^/]+)\/?$/)?.[1] : undefined;
        if (a.origin === location.origin && !opened) return;
        posthog.capture("tool_link_clicked", { tool: opened ?? from, to: opened ? "app" : a.hostname }, { transport: "sendBeacon" });
      };
      document.addEventListener("click", onClick, true);
    });
    return () => {
      cancelled = true;
      if (onClick) document.removeEventListener("click", onClick, true);
    };
  }, []);
  return null;
}
