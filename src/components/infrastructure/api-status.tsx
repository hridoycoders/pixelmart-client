"use client";

import { useEffect, useState } from "react";
import { apiBaseUrl } from "@/lib/site";

type ProbeState =
  | { phase: "checking" }
  | { phase: "reachable"; database: string }
  | { phase: "unreachable" };

const databaseLabels: Record<string, string> = {
  connected: "connected",
  disconnected: "disconnected",
  not_configured: "not configured",
};

const badgeStyles: Record<ProbeState["phase"], string> = {
  checking: "bg-muted text-muted-foreground",
  reachable: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  unreachable: "bg-red-500/10 text-red-700 dark:text-red-400",
};

const dotStyles: Record<ProbeState["phase"], string> = {
  checking: "bg-muted-foreground",
  reachable: "bg-emerald-500",
  unreachable: "bg-red-500",
};

function parseHealthResponse(payload: unknown): { database: string } | null {
  if (typeof payload !== "object" || payload === null) {
    return null;
  }

  const { success, data } = payload as {
    success?: unknown;
    data?: { status?: unknown; database?: unknown };
  };

  if (success !== true || data?.status !== "ok" || typeof data.database !== "string") {
    return null;
  }

  return { database: data.database };
}

/**
 * Minimal infrastructure-only connectivity check between the Client and the
 * configured Express API. It intentionally performs no authentication.
 */
export function ApiStatus() {
  const [probe, setProbe] = useState<ProbeState>({ phase: "checking" });

  useEffect(() => {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 5000);
    let active = true;

    async function checkApi() {
      try {
        const response = await fetch(`${apiBaseUrl}/api/health`, {
          method: "GET",
          headers: { Accept: "application/json" },
          credentials: "include",
          cache: "no-store",
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Unexpected API health status: ${response.status}`);
        }

        const health = parseHealthResponse(await response.json());
        if (!health) {
          throw new Error("Unexpected API health response shape");
        }

        if (active) {
          setProbe({ phase: "reachable", database: health.database });
        }
      } catch {
        if (active) {
          setProbe({ phase: "unreachable" });
        }
      } finally {
        window.clearTimeout(timeoutId);
      }
    }

    void checkApi();

    return () => {
      active = false;
      controller.abort();
      window.clearTimeout(timeoutId);
    };
  }, []);

  const databaseDetail =
    probe.phase === "reachable"
      ? (databaseLabels[probe.database] ?? probe.database)
      : null;

  return (
    <div className="mt-4 rounded-xl border border-border/70 bg-muted/35 p-3.5">
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-xs font-medium">
          <span className={`size-1.5 rounded-full ${dotStyles[probe.phase]}`} aria-hidden="true" />
          Client ↔ API connectivity
        </p>
        <span
          role="status"
          aria-live="polite"
          className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${badgeStyles[probe.phase]}`}
        >
          {probe.phase === "checking"
            ? "Checking…"
            : probe.phase === "reachable"
              ? "Reachable"
              : "Unreachable"}
        </span>
      </div>
      <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
        {probe.phase === "reachable" ? (
          <>
            Server responded from <span className="font-mono">{apiBaseUrl}</span>. Database:{" "}
            {databaseDetail}.
          </>
        ) : probe.phase === "checking" ? (
          <>
            Checking <span className="font-mono">{apiBaseUrl}/api/health</span>…
          </>
        ) : (
          <>
            No response from <span className="font-mono">{apiBaseUrl}/api/health</span>. Start the
            API server or check <span className="font-mono">NEXT_PUBLIC_API_URL</span>.
          </>
        )}
      </p>
    </div>
  );
}
