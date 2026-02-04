import { NextResponse } from "next/server";
import type { Application } from "@/app/types/catalog";
import {
  readApplications,
  writeApplications,
  generateId,
} from "@/lib/applications";

export async function GET() {
  try {
    const applications = await readApplications();
    return NextResponse.json(applications);
  } catch (error) {
    console.error("GET /api/applications:", error);
    return NextResponse.json(
      { error: "Error al leer las aplicaciones" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Omit<Application, "id">;
    const { name, appUrl, repoUrl, docsUrl } = body;
    if (!name || typeof name !== "string" || name.trim() === "") {
      return NextResponse.json(
        { error: "El nombre es obligatorio" },
        { status: 400 }
      );
    }
    const applications = await readApplications();
    const newApp: Application = {
      id: generateId(),
      name: (name as string).trim(),
      appUrl: typeof appUrl === "string" ? appUrl : "",
      repoUrl: typeof repoUrl === "string" ? repoUrl : "",
      docsUrl: typeof docsUrl === "string" ? docsUrl : "",
    };
    applications.push(newApp);
    await writeApplications(applications);
    return NextResponse.json(newApp);
  } catch (error) {
    console.error("POST /api/applications:", error);
    return NextResponse.json(
      { error: "Error al crear la aplicación" },
      { status: 500 }
    );
  }
}
