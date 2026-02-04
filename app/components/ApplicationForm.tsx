"use client";

import type { Application } from "@/app/types/catalog";

interface ApplicationFormProps {
  application: Application | null;
  onSave: (app: Omit<Application, "id">) => void;
  onCancel: () => void;
}

export default function ApplicationForm({
  application,
  onSave,
  onCancel,
}: ApplicationFormProps) {
  const isEdit = application !== null;

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const name = (form.elements.namedItem("name") as HTMLInputElement).value.trim();
    const appUrl = (form.elements.namedItem("appUrl") as HTMLInputElement).value.trim();
    const repoUrl = (form.elements.namedItem("repoUrl") as HTMLInputElement).value.trim();
    const docsUrl = (form.elements.namedItem("docsUrl") as HTMLInputElement).value.trim();
    if (!name) return;
    onSave({ name, appUrl, repoUrl, docsUrl });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div>
        <label htmlFor="name" className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Nombre de la aplicación
        </label>
        <input
          id="name"
          name="name"
          type="text"
          required
          defaultValue={application?.name ?? ""}
          placeholder="Ej: Asistente RAG"
          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 placeholder-zinc-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
        />
      </div>
      <div>
        <label htmlFor="appUrl" className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          URL de la aplicación (desplegada)
        </label>
        <input
          id="appUrl"
          name="appUrl"
          type="url"
          defaultValue={application?.appUrl ?? ""}
          placeholder="https://..."
          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 placeholder-zinc-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
        />
      </div>
      <div>
        <label htmlFor="repoUrl" className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          URL del repositorio (GitHub)
        </label>
        <input
          id="repoUrl"
          name="repoUrl"
          type="url"
          defaultValue={application?.repoUrl ?? ""}
          placeholder="https://github.com/..."
          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 placeholder-zinc-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
        />
      </div>
      <div>
        <label htmlFor="docsUrl" className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          URL de documentación de arquitectura
        </label>
        <input
          id="docsUrl"
          name="docsUrl"
          type="url"
          defaultValue={application?.docsUrl ?? ""}
          placeholder="https://..."
          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 placeholder-zinc-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
        />
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
        >
          Cancelar
        </button>
        <button
          type="submit"
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-zinc-900"
        >
          {isEdit ? "Guardar cambios" : "Agregar aplicación"}
        </button>
      </div>
    </form>
  );
}
