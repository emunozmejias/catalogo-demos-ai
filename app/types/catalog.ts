export type ViewMode = "app" | "info";

export interface Application {
  id: string;
  name: string;
  appUrl: string;
  repoUrl: string;
  docsUrl: string;
}

export const STORAGE_KEY = "catalogo-demos-ai-apps";

export const defaultApplications: Application[] = [
  {
    id: "1",
    name: "Demo Chat IA",
    appUrl: "https://chat.openai.com",
    repoUrl: "https://github.com/openai/chatgpt-demo",
    docsUrl: "https://platform.openai.com/docs",
  },
  {
    id: "2",
    name: "Ejemplo RAG",
    appUrl: "https://example.com/rag",
    repoUrl: "https://github.com/example/rag-demo",
    docsUrl: "https://example.com/docs/rag",
  },
];
