"use client";

import type { Application, ViewMode } from "@/app/types/catalog";

const VIEW_LABELS: Record<ViewMode, string> = {
  app: "Aplicación",
  info: "Información",
};

/** Hosts that block embedding in iframes (X-Frame-Options, CSP frame-ancestors). */
const EMBED_BLOCKED_HOSTS = [
  "github.com",
  "www.github.com",
  "github.io",
  "gitlab.com",
  "www.gitlab.com",
  "bitbucket.org",
  "docs.google.com",
  "drive.google.com",
  "notion.so",
  "www.notion.so",
];

function urlBlocksEmbed(url: string): boolean {
  try {
    const host = new URL(url).hostname.toLowerCase();
    return EMBED_BLOCKED_HOSTS.some(
      (blocked) => host === blocked || host.endsWith("." + blocked)
    );
  } catch {
    return false;
  }
}

interface ApplicationViewerProps {
  application: Application;
  viewMode: ViewMode;
  onViewChange: (mode: ViewMode) => void;
}

function LinkCard({
  title,
  url,
}: {
  title: string;
  url: string;
}) {
  if (!url || !url.trim()) {
    return (
      <div className="rounded-xl border border-zinc-200 bg-zinc-50/50 p-4 dark:border-zinc-700 dark:bg-zinc-800/50">
        <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
          {title}
        </p>
        <p className="mt-1 text-sm text-zinc-400 dark:text-zinc-500">
          No configurada
        </p>
      </div>
    );
  }
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex flex-col rounded-xl border border-zinc-200 bg-white p-4 transition-colors hover:border-blue-400 hover:bg-blue-50/50 dark:border-zinc-700 dark:bg-zinc-800 dark:hover:border-blue-500 dark:hover:bg-blue-950/30"
    >
      <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
        {title}
      </span>
      <span className="mt-1 truncate text-sm text-blue-600 hover:underline dark:text-blue-400">
        {url}
      </span>
      <span className="mt-2 inline-flex items-center gap-1 text-xs text-zinc-500 dark:text-zinc-400">
        Abrir en nueva pestaña
        <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
        </svg>
      </span>
    </a>
  );
}

export default function ApplicationViewer({
  application,
  viewMode,
  onViewChange,
}: ApplicationViewerProps) {
  const appUrl = application.appUrl;
  const useLinkFallback = appUrl && urlBlocksEmbed(appUrl);

  return (
    <div className="flex h-full flex-col rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-700 dark:bg-zinc-900">
      <div className="flex shrink-0 gap-1 border-b border-zinc-200 bg-zinc-50 p-2 dark:border-zinc-700 dark:bg-zinc-800">
        {(Object.keys(VIEW_LABELS) as ViewMode[]).map((mode) => (
          <button
            key={mode}
            type="button"
            onClick={() => onViewChange(mode)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              viewMode === mode
                ? "bg-white text-zinc-900 shadow dark:bg-zinc-700 dark:text-zinc-50"
                : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-700"
            }`}
          >
            {VIEW_LABELS[mode]}
          </button>
        ))}
      </div>
      <div className="relative min-h-0 flex-1 overflow-auto">
        {viewMode === "info" ? (
          <div className="flex flex-col gap-4 p-6">
            <LinkCard title="Repositorio" url={application.repoUrl} />
            <LinkCard title="Documentación" url={application.docsUrl} />
          </div>
        ) : !appUrl ? (
          <div className="flex h-full items-center justify-center text-zinc-500 dark:text-zinc-400">
            No hay URL configurada para la aplicación.
          </div>
        ) : useLinkFallback ? (
          <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
            <p className="max-w-md text-sm text-zinc-600 dark:text-zinc-400">
              Este sitio no permite mostrarse dentro de la página por seguridad. Puedes abrirlo en una nueva pestaña.
            </p>
            <a
              href={appUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              Abrir en nueva pestaña
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
            <a
              href={appUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="max-w-full truncate text-xs text-blue-600 hover:underline dark:text-blue-400"
              title={appUrl}
            >
              {appUrl}
            </a>
          </div>
        ) : (
          <iframe
            key={appUrl}
            src={appUrl}
            title={`${application.name} - Aplicación`}
            className="h-full w-full rounded-b-xl border-0"
            sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
          />
        )}
      </div>
    </div>
  );
}
