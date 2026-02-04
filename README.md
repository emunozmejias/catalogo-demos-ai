# Catálogo de aplicaciones AI

Aplicación web que sirve como **catálogo centralizado** de aplicaciones y demos de inteligencia artificial. Permite listar cada aplicación con su nombre, ver la aplicación desplegada en un iframe, y acceder con un clic al repositorio de código y a la documentación de arquitectura (se abren en nueva pestaña). Incluye gestión completa del catálogo: **añadir**, **editar** y **eliminar** aplicaciones. Los datos se persisten en un archivo JSON en el repositorio (`data/applications.json`).

---

## Despliegue con Docker

### Requisitos

- [Docker](https://docs.docker.com/get-docker/)
- [Docker Compose](https://docs.docker.com/compose/install/) (v2)

### Compilar y levantar la aplicación

Desde la raíz del proyecto:

```bash
docker compose up -d --build
```

La aplicación queda disponible en **http://localhost** (puerto **80** del host).

### Comandos útiles

| Comando | Descripción |
|--------|-------------|
| `docker compose up -d --build` | Construir la imagen y levantar el contenedor en segundo plano |
| `docker compose down` | Detener y eliminar el contenedor |
| `docker compose logs -f catalogo-demos-ai` | Ver los logs del servicio |
| `docker compose build` | Solo compilar la imagen sin levantar |

### Persistencia de datos

El catálogo se guarda en el archivo `data/applications.json`. En Docker se usa un volumen nombrado (`catalog-data`) montado en `/app/data`, de modo que los datos se conservan al parar o eliminar el contenedor. La primera vez que se arranca, se copia un archivo inicial de aplicaciones de ejemplo si el volumen está vacío.

### Puerto

El contenedor expone la aplicación en el puerto **3000** internamente; Docker Compose mapea el **puerto 80** del host al 3000 del contenedor. Para usar otro puerto en el host, edita `docker-compose.yml` y cambia por ejemplo a `"8080:3000"`.

---

## Desarrollo local

Requiere **Node.js 20.x** (recomendado 20.19.6; ver `.nvmrc`).

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000). Los cambios en el código se reflejan al guardar.

---

Para más detalle sobre la arquitectura, lenguajes y frameworks, ver [ARQUITECTURA.md](./ARQUITECTURA.md).
