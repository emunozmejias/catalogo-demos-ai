# ARQUITECTURA — Catálogo de aplicaciones AI

## 1. Objetivo de la aplicación

**Catálogo de aplicaciones AI** es una aplicación web que permite:

- **Centralizar** en un único lugar las aplicaciones y demos de inteligencia artificial del equipo o de un proyecto.
- **Listar** cada aplicación con su nombre y acceso a:
  - La **aplicación desplegada** (vista embebida o enlace).
  - Enlaces al **repositorio de código** y a la **documentación de arquitectura**, que se abren en nueva pestaña.
- **Gestionar** el catálogo: **añadir**, **editar** y **eliminar** aplicaciones.
- **Persistir** los datos en un archivo JSON en el repositorio, versionable con Git y desplegable con Docker.

La aplicación está pensada para equipos que mantienen varias demos o apps AI y quieren un punto de acceso único con información y enlaces a cada una.

---

## 2. Componentes de la arquitectura

### 2.1. Vista general

```
┌─────────────────────────────────────────────────────────────────┐
│                        NAVEGADOR (cliente)                       │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  Página Next.js (React)                                    │  │
│  │  • Catalog (lista + formularios + visor)                   │  │
│  │  • ApplicationCard, ApplicationForm, ApplicationViewer     │  │
│  └───────────────────────────────────────────────────────────┘  │
│                              │                                  │
│                              │ fetch /api/applications           │
│                              ▼                                  │
└──────────────────────────────┼──────────────────────────────────┘
                               │
┌──────────────────────────────┼──────────────────────────────────┐
│                        SERVIDOR (Next.js)                        │
│  ┌──────────────────────────▼──────────────────────────────┐   │
│  │  API Routes (App Router)                                  │   │
│  │  GET/POST /api/applications   PUT/DELETE /api/.../[id]   │   │
│  └──────────────────────────┬──────────────────────────────┘   │
│                              │                                  │
│  ┌──────────────────────────▼──────────────────────────────┐   │
│  │  lib/applications.ts (lectura/escritura JSON)            │   │
│  └──────────────────────────┬──────────────────────────────┘   │
│                              │                                  │
└──────────────────────────────┼──────────────────────────────────┘
                               │
                               ▼
                    data/applications.json
```

### 2.2. Capas y responsabilidades

| Capa | Ubicación | Responsabilidad |
|------|-----------|-----------------|
| **Presentación** | `app/components/`, `app/page.tsx`, `app/layout.tsx` | UI React: lista, formularios, pestañas Aplicación / Información. |
| **Enrutado y API** | `app/api/applications/` | Rutas HTTP para listar, crear, actualizar y eliminar aplicaciones. |
| **Lógica de datos** | `lib/applications.ts` | Leer y escribir el archivo JSON; generar IDs. |
| **Persistencia** | `data/applications.json` | Almacén de las aplicaciones del catálogo. |
| **Tipos** | `app/types/catalog.ts` | Modelo de datos (Application, ViewMode) compartido entre cliente y servidor. |

### 2.3. Componentes de la interfaz

- **`Catalog.tsx`**  
  Contenedor principal: carga las aplicaciones vía API, mantiene el estado (selección, formulario, confirmación de borrado) y orquesta lista, formulario y visor.

- **`ApplicationCard.tsx`**  
  Representa una aplicación en la lista; permite seleccionarla, editar y eliminar.

- **`ApplicationForm.tsx`**  
  Formulario reutilizable para crear y editar (nombre, URL de la app, URL del repositorio, URL de documentación).

- **`ApplicationViewer.tsx`**  
  Área de contenido con dos pestañas:
  - **Aplicación:** iframe con la URL desplegada o fallback “Abrir en nueva pestaña” si el sitio no permite embedding.
  - **Información:** enlaces al repositorio y a la documentación que se abren en nueva pestaña.

### 2.4. API (App Router)

- **`GET /api/applications`**  
  Devuelve el listado completo de aplicaciones desde `data/applications.json`.

- **`POST /api/applications`**  
  Crea una nueva aplicación (body: `name`, `appUrl`, `repoUrl`, `docsUrl`), la persiste en el JSON y devuelve la aplicación creada.

- **`PUT /api/applications/[id]`**  
  Actualiza la aplicación con el `id` indicado y guarda los cambios en el JSON.

- **`DELETE /api/applications/[id]`**  
  Elimina la aplicación del JSON.

Todas las rutas usan `lib/applications.ts` para leer y escribir el archivo.

### 2.5. Persistencia

- **Archivo:** `data/applications.json` (array de objetos con `id`, `name`, `appUrl`, `repoUrl`, `docsUrl`).
- **Lectura/escritura:** solo en el servidor, vía `readApplications()` y `writeApplications()` en `lib/applications.ts`.
- El archivo se versiona en el repositorio y, en Docker, se puede montar un volumen en `/app/data` para persistir entre despliegues.

### 2.6. Despliegue (Docker)

- **Dockerfile:** build multi-etapa con Node 20.19.6 (Alpine), salida `standalone` de Next.js y usuario no root (`nextjs`).
- **docker-entrypoint.sh:** opcionalmente copia datos iniciales al volumen y ajusta permisos antes de arrancar el servidor.
- **docker-compose.yml:** construye la imagen, expone el puerto 80 del host hacia el 3000 del contenedor y monta un volumen para `data`.

---

## 3. Lenguajes y frameworks

### 3.1. Lenguajes

| Lenguaje | Uso en el proyecto |
|----------|---------------------|
| **TypeScript** | Todo el código de aplicación: componentes React, API routes, lib, tipos. Tipado estático y mejor autocompletado y refactor. |
| **JavaScript (config)** | Configuración (por ejemplo `next.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`) donde se usa TS/JS. |
| **CSS** | Estilos globales en `app/globals.css`; el resto de estilos se hace con utilidades de Tailwind. |
| **Shell** | `docker-entrypoint.sh` para la fase de arranque del contenedor. |

### 3.2. Entorno de ejecución

| Herramienta | Versión | Rol |
|-------------|---------|-----|
| **Node.js** | 20.19.6 | Entorno de ejecución del servidor Next.js y de los scripts de build (definido en `engines` y `.nvmrc`). |

### 3.3. Frameworks y bibliotecas principales

| Tecnología | Versión | Rol |
|------------|---------|-----|
| **Next.js** | 16.1.6 | Framework full-stack: renderizado React, enrutado (App Router), API Routes, build y servidor. |
| **React** | 19.2.3 | Biblioteca de UI: componentes, estado y ciclo de vida en el cliente. |
| **React DOM** | 19.2.3 | Renderizado de React en el navegador. |

### 3.4. Estilos y herramientas de desarrollo

| Tecnología | Versión | Rol |
|------------|---------|-----|
| **Tailwind CSS** | ^4 | Framework de utilidades CSS (clases en el JSX). |
| **PostCSS** | vía @tailwindcss/postcss ^4 | Integración de Tailwind en el pipeline de CSS. |
| **ESLint** | ^9 | Linting del código. |
| **eslint-config-next** | 16.1.6 | Reglas y configuración recomendadas para Next.js. |

### 3.5. Tipado y compilación

| Tecnología | Versión | Rol |
|------------|---------|-----|
| **TypeScript** | ^5 | Compilación y comprobación de tipos. |
| **@types/node** | ^20 | Tipos para la API de Node.js. |
| **@types/react** / **@types/react-dom** | ^19 | Tipos para React y React DOM. |

### 3.6. Contenedores

| Herramienta | Uso |
|-------------|-----|
| **Docker** | Imagen con Node 20.19.6 Alpine, build standalone y servidor Next.js. |
| **Docker Compose** | Definición del servicio, puerto 80 y volumen para los datos del catálogo. |

---

## 4. Resumen técnico

- **Frontend:** React 19 + TypeScript, con componentes en `app/components/` y estilos con Tailwind CSS 4.
- **Backend:** Next.js 16 (App Router), con API en `app/api/applications/` y lógica de datos en `lib/applications.ts`.
- **Persistencia:** archivo JSON en `data/applications.json`, editable desde la API y versionable en Git.
- **Runtime:** Node.js 20.19.6.
- **Despliegue:** Docker (Dockerfile + docker-compose), exponiendo el servicio en el puerto 80 del host.

Este documento describe la arquitectura actual del **Catálogo de aplicaciones AI** y sirve como referencia para mantenimiento, onboarding y futuras extensiones (por ejemplo, otra capa de persistencia o autenticación).
