# Podcaster

Mini-aplicación para escuchar podcasts musicales, con TanStack Start (SSR), React y TypeScript.

## Requisitos

- Node.js 22.18 o superior
- pnpm 10
- Google Chrome (solo para los tests e2e)

## Puesta en marcha

```bash
pnpm install
```

| Modo        | Comando      | URL                   | Assets                     |
| ----------- | ------------ | --------------------- | -------------------------- |
| Development | `pnpm dev`   | http://localhost:3000 | Sin minimizar              |
| Production  | `pnpm start` | http://localhost:4173 | Concatenados y minimizados |

## Calidad

| Comando          | Qué hace                                                      |
| ---------------- | ------------------------------------------------------------- |
| `pnpm lint`      | Linter, formato e imports con Biome; falla también con avisos |
| `pnpm lint:fix`  | Aplica las correcciones seguras                               |
| `pnpm typecheck` | Comprueba los tipos                                           |
| `pnpm test`      | Tests unitarios y de componentes (Vitest y Testing Library)   |
| `pnpm test:e2e`  | Tests e2e sobre el build de producción (Playwright)           |

## Arquitectura

```
src/
  domain/          Entidades y regla de vigencia de los datos. No depende de nada.
  application/     Catálogo de podcasts (casos de uso) y los puertos que necesita.
  infrastructure/  Implementación de los puertos: API de Apple y almacenes.
  composition/     Único punto donde se eligen las implementaciones.
  ui/              Componentes, estilos y formato.
  routes/          Rutas de TanStack Start.
```

Las dependencias apuntan hacia el dominio. El catálogo recibe por parámetro el origen de datos
(`PodcastSource`), el almacén (`SnapshotStore`) y el reloj, así que se prueba sin red, sin
navegador y sin esperar un día.

### Origen de datos

- Se llama directamente a Apple, que ya responde con cabeceras CORS. AllOrigins, el proxy que
  sugiere el enunciado, devolvió errores 522 de forma intermitente durante el desarrollo.
- El endpoint de detalle no incluye la descripción del podcast. Se toma del listado, por lo que un
  podcast que no esté entre los 100 más populares se muestra sin ella.
- `episodeCount` es el total de episodios del podcast. El listado contiene los 20 más recientes, el
  límite de la URL del enunciado.

- Un episodio solo se puede abrir mientras esté entre esos 20: Apple no permite consultarlo suelto.
  Si ya no está, se avisa y se mantiene la barra lateral del podcast.
- Las descripciones de episodios pueden traer HTML de terceros. Se interpretan después de pasar por
  una lista cerrada de etiquetas y atributos (`toSafeHtml`). Se usa `sanitize-html` porque da el
  mismo resultado en servidor y navegador; sanitizar es un problema de seguridad en el que no
  compensa una solución propia.

### Estrategia de caché

- El listado y cada detalle se guardan con la fecha en que se pidieron y solo se vuelven a pedir
  cuando ha pasado más de un día.
- En la primera carga responde el servidor con su propia caché. El navegador guarda esos datos con su
  fecha original, y en las navegaciones siguientes lee de `localStorage` sin pasar por el servidor.
- El almacén es un puerto con dos implementaciones: `localStorage` en el navegador y memoria, con
  tamaño limitado, en el servidor.
- Las peticiones simultáneas del mismo recurso comparten una única llamada.
- No se precargan podcasts al pasar el ratón: Apple limita las peticiones por minuto y recorrer el
  listado lanzaría decenas.
- No se guardan errores, listados vacíos ni podcasts inexistentes.
- Si `localStorage` se llena, se eliminan primero los datos más antiguos de la aplicación.

### Componentes y estado

- `pages/` compone cada vista y `podcasts/` contiene piezas que solo reciben props, fáciles de probar
  y reutilizar: `PodcastFilter`, `PodcastCard`, `PodcastSidebar`, `EpisodeTable`...
- Las rutas cargan los datos y se los pasan a la página, que no sabe de dónde salen.
- El detalle es una ruta padre con la barra lateral, y la lista de episodios y el episodio son rutas
  hijas. Al pasar de una a otra solo cambia el contenido.
- El texto del filtro está en un contexto de React (`PodcastFilterContext`) por encima de las rutas,
  para conservarlo al volver de un podcast. La regla de filtrado es una función pura del dominio.

### Estilos

- CSS escrito desde cero con CSS Modules: cada componente tiene su archivo y las clases no chocan.
- Colores, espacios, tipografía y sombras son variables CSS definidas en `ui/styles/tokens.css`.
- La carga de la cabecera se obtiene del estado del router mediante el hook `useIsNavigating`, así
  que cubre cualquier navegación sin que cada vista tenga que avisar.

- El azul es un tono más oscuro que el del diseño (`#3175b0` en lugar de `#337ab7`): el original no
  llega al contraste mínimo de WCAG AA sobre las filas grises de la tabla.

### Qué se prueba

- **Unitarios y de componentes:** filtro, caducidad, mappers, almacenes, sanitización y lo que ve el
  usuario en cada componente, buscado por su rol accesible.
- **E2E, sobre el build de producción:** las tres vistas, el SSR, la navegación sin recarga, las
  peticiones que se evitan y el indicador de carga. En cada vista se exige además una consola
  limpia, ninguna infracción de accesibilidad (axe) y ningún desbordamiento desde 320 px.

### Ejemplo de test

```ts
test('requests again when more than a day has passed', async () => {
  const { catalog, source, clock } = setup();
  await catalog.getTopPodcasts();

  clock.advance(ONE_DAY_MS + 1);
  await catalog.getTopPodcasts();

  expect(source.fetchTopPodcasts).toHaveBeenCalledTimes(2);
});
```
