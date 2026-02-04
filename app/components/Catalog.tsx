"use client";

import { useCallback, useEffect, useState } from "react";
import type { Application, ViewMode } from "@/app/types/catalog";
import ApplicationCard from "./ApplicationCard";
import ApplicationForm from "./ApplicationForm";
import ApplicationViewer from "./ApplicationViewer";

const API_BASE = "/api/applications";

async function fetchApplications(): Promise<Application[]> {
  const res = await fetch(API_BASE);
  if (!res.ok) throw new Error("Error al cargar las aplicaciones");
  return res.json();
}

type FormState = { type: "new" } | { type: "edit"; app: Application } | null;

export default function Catalog() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("app");
  const [formState, setFormState] = useState<FormState>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetchApplications()
      .then((list) => {
        if (cancelled) return;
        setApplications(list);
        if (list.length > 0) setSelectedId(list[0].id);
      })
      .catch((e) => {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Error al cargar");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const selectedApp =
    applications.find((a) => a.id === selectedId) ?? applications[0] ?? null;
  if (selectedId && !selectedApp) setSelectedId(null);

  const handleSave = useCallback(
    async (data: Omit<Application, "id">) => {
      setError(null);
      try {
        if (formState?.type === "edit") {
          const res = await fetch(`${API_BASE}/${formState.app.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
          });
          if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.error ?? "Error al guardar");
          }
          const updated = (await res.json()) as Application;
          setApplications((prev) =>
            prev.map((a) => (a.id === updated.id ? updated : a))
          );
        } else {
          const res = await fetch(API_BASE, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
          });
          if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.error ?? "Error al crear");
          }
          const created = (await res.json()) as Application;
          setApplications((prev) => [...prev, created]);
          setSelectedId(created.id);
        }
        setFormState(null);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Error al guardar");
      }
    },
    [formState]
  );

  const handleDelete = useCallback(
    async (id: string) => {
      if (deleteConfirmId !== id) {
        setDeleteConfirmId(id);
        return;
      }
      setError(null);
      try {
        const res = await fetch(`${API_BASE}/${id}`, { method: "DELETE" });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.error ?? "Error al eliminar");
        }
        setApplications((prev) => prev.filter((a) => a.id !== id));
        if (selectedId === id) setSelectedId(applications[0]?.id ?? null);
        setDeleteConfirmId(null);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Error al eliminar");
      }
    },
    [deleteConfirmId, selectedId, applications]
  );

  const showFormModal = formState?.type === "new" && applications.length > 0;
  const showFormInMain =
    (formState?.type === "new" && applications.length === 0) ||
    formState?.type === "edit";

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-zinc-100 dark:bg-zinc-950">
        <p className="text-zinc-600 dark:text-zinc-400">Cargando catálogo...</p>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-zinc-100 dark:bg-zinc-950">
      <header className="shrink-0 border-b border-zinc-200 bg-white px-6 py-4 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
            Catálogo de aplicaciones AI
          </h1>
          <button
            type="button"
            onClick={() => setFormState({ type: "new" })}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-zinc-900"
          >
            + Nueva aplicación
          </button>
        </div>
        {error && (
          <div className="mx-auto mt-2 max-w-7xl rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300">
            {error}
          </div>
        )}
      </header>

      <div className="mx-auto flex w-full max-w-7xl flex-1 min-h-0 gap-6 p-6">
        <aside className="flex w-72 shrink-0 flex-col gap-3 overflow-y-auto">
          {applications.length === 0 ? (
            <p className="rounded-xl border border-dashed border-zinc-300 px-4 py-6 text-center text-sm text-zinc-500 dark:border-zinc-600 dark:text-zinc-400">
              No hay aplicaciones. Añade una con &quot;Nueva aplicación&quot;.
            </p>
          ) : (
            applications.map((app) => (
              <ApplicationCard
                key={app.id}
                application={app}
                isSelected={selectedId === app.id}
                onSelect={() => {
                  setSelectedId(app.id);
                  setDeleteConfirmId(null);
                }}
                onEdit={() => setFormState({ type: "edit", app })}
                onDelete={() => handleDelete(app.id)}
              />
            ))
          )}
          {deleteConfirmId && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 dark:border-amber-800 dark:bg-amber-950/30">
              <p className="mb-2 text-sm text-amber-800 dark:text-amber-200">
                ¿Eliminar esta aplicación?
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setDeleteConfirmId(null)}
                  className="rounded bg-zinc-200 px-2 py-1 text-sm dark:bg-zinc-700"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(deleteConfirmId)}
                  className="rounded bg-red-600 px-2 py-1 text-sm text-white hover:bg-red-700"
                >
                  Eliminar
                </button>
              </div>
            </div>
          )}
        </aside>

        <main className="min-w-0 flex-1 flex flex-col">
          {showFormInMain && (
            <div className="flex h-full flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-700 dark:bg-zinc-900">
              <h2 className="mb-4 text-lg font-medium text-zinc-900 dark:text-zinc-100">
                {formState?.type === "edit"
                  ? "Editar aplicación"
                  : "Nueva aplicación"}
              </h2>
              <ApplicationForm
                application={formState?.type === "edit" ? formState.app : null}
                onSave={handleSave}
                onCancel={() => setFormState(null)}
              />
            </div>
          )}

          {!showFormInMain && selectedApp && (
            <div className="h-full min-h-[400px]">
              <ApplicationViewer
                application={selectedApp}
                viewMode={viewMode}
                onViewChange={setViewMode}
              />
            </div>
          )}

          {!showFormInMain && !selectedApp && (
            <div className="flex h-full items-center justify-center rounded-xl border border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-900">
              <p className="text-zinc-500 dark:text-zinc-400">
                Añade una aplicación para verla aquí.
              </p>
            </div>
          )}
        </main>
      </div>

      {showFormModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="form-modal-title"
        >
          <div className="w-full max-w-md rounded-xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-700 dark:bg-zinc-900">
            <h2
              id="form-modal-title"
              className="mb-4 text-lg font-medium text-zinc-900 dark:text-zinc-100"
            >
              Nueva aplicación
            </h2>
            <ApplicationForm
              application={null}
              onSave={handleSave}
              onCancel={() => setFormState(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
