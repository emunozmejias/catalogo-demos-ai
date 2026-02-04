import { NextResponse } from "next/server";
import type { Application } from "@/app/types/catalog";
import { readApplications, writeApplications } from "@/lib/applications";

type RouteParams = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const body = (await request.json()) as Omit<Application, "id">;
    const { name, appUrl, repoUrl, docsUrl } = body;
    if (!name || typeof name !== "string" || name.trim() === "") {
      return NextResponse.json(
        { error: "El nombre es obligatorio" },
        { status: 400 }
      );
    }
    const applications = await readApplications();
    const index = applications.findIndex((a) => a.id === id);
    if (index === -1) {
      return NextResponse.json(
        { error: "Aplicación no encontrada" },
        { status: 404 }
      );
    }
    applications[index] = {
      ...applications[index],
      name: (name as string).trim(),
      appUrl: typeof appUrl === "string" ? appUrl : applications[index].appUrl,
      repoUrl: typeof repoUrl === "string" ? repoUrl : applications[index].repoUrl,
      docsUrl: typeof docsUrl === "string" ? docsUrl : applications[index].docsUrl,
    };
    await writeApplications(applications);
    return NextResponse.json(applications[index]);
  } catch (error) {
    console.error("PUT /api/applications/[id]:", error);
    return NextResponse.json(
      { error: "Error al actualizar la aplicación" },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const applications = await readApplications();
    const filtered = applications.filter((a) => a.id !== id);
    if (filtered.length === applications.length) {
      return NextResponse.json(
        { error: "Aplicación no encontrada" },
        { status: 404 }
      );
    }
    await writeApplications(filtered);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/applications/[id]:", error);
    return NextResponse.json(
      { error: "Error al eliminar la aplicación" },
      { status: 500 }
    );
  }
}
