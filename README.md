# Podcaster

Mini-aplicación para escuchar podcasts musicales: los 100 más populares de Apple, el detalle de cada
uno con sus episodios y un reproductor. Es una SPA hecha con TanStack Start, React y TypeScript. El servidor renderiza la estructura
común; los datos de podcasts se cargan en cliente para respetar su caché incluso al recargar.

- [Puesta en marcha](#puesta-en-marcha)
- [Tecnologías](#tecnologías)
- [Arquitectura](#arquitectura)
- [Estrategia de caché](#estrategia-de-caché)
- [Componentes y estado](#componentes-y-estado)
- [Estilos](#estilos)
- [Tests](#tests)
- [Interpretación del enunciado y límites](#interpretación-del-enunciado-y-límites)
- [Flujo de trabajo](#flujo-de-trabajo)

## Puesta en marcha

Requisitos: Node.js 22.18 o superior, pnpm 10 y, solo para los tests e2e, Google Chrome.

```bash
pnpm install
```

| Modo        | Comando      | URL                   | Assets                     |
| ----------- | ------------ | --------------------- | -------------------------- |
| Development | `pnpm dev`   | http://localhost:3000 | Sin minimizar              |
| Production  | `pnpm start` | http://localhost:4173 | Concatenados y minimizados |

`pnpm start` genera el build y lo sirve. Para hacerlo por separado: `pnpm build` y `pnpm preview`.

| Comando          | Qué hace                                                      |
| ---------------- | ------------------------------------------------------------- |
| `pnpm lint`      | Linter, formato e imports con Biome; falla también con avisos |
| `pnpm lint:fix`  | Aplica las correcciones seguras                               |
| `pnpm typecheck` | Comprueba los tipos                                           |
| `pnpm test`      | Tests unitarios y de componentes                              |
| `pnpm test:e2e`  | Tests e2e sobre el build de producción                        |

## Tecnologías

| Tecnología               | Por qué                                                                                    |
| ------------------------ | ------------------------------------------------------------------------------------------ |
| TanStack Start           | SSR de la estructura común y rutas de datos en cliente                                     |
| TypeScript               | Modo `strict` y opciones adicionales, como `noUncheckedIndexedAccess`                      |
| Vite                     | Servidor de desarrollo y build de producción                                               |
| CSS Modules              | CSS propio, sin librerías de componentes, con clases que no chocan                         |
| Biome                    | Linter y formatter en una sola herramienta y una sola configuración                        |
| Vitest y Testing Library | Tests rápidos que comprueban lo que ve el usuario                                          |
| Playwright               | Comprueba en Chrome lo que los tests unitarios no pueden: caché entre recargas, navegación |
| `sanitize-html`          | HTML de terceros seguro, con el mismo resultado en servidor y navegador                    |
| Zod (`zod/mini`)         | Valida las respuestas de Apple y define sus tipos                                          |

### Por qué TanStack Start y no Next.js

El requisito central es una SPA que guarda los datos en el cliente durante un día:

- Los loaders de TanStack Start se ejecutan en el navegador al navegar, así que pueden leer
  `localStorage` antes de pedir nada. Con el App Router de Next.js, la navegación pide por defecto
  los Server Components al servidor, y habría que llevar los datos a componentes de cliente.
- El router expone su estado global, que es justo lo que necesita el indicador de la cabecera.
- Las rutas, sus parámetros y los datos de los loaders están tipados de extremo a extremo.

A cambio, es un framework más joven y con menos comunidad.

## Arquitectura

```
src/
  domain/          Entidades y reglas puras: vigencia de los datos y filtrado.
  application/     Catálogo de podcasts (casos de uso) y los puertos que necesita.
  infrastructure/  Implementación de los puertos: API de Apple y almacenes.
  composition/     Único punto donde se eligen las implementaciones.
  ui/              Componentes, hooks, estilos y formato.
  routes/          Rutas: cargan los datos y se los pasan a la interfaz.
```

Es una arquitectura de puertos y adaptadores: las dependencias apuntan hacia el dominio, que no
conoce React, ni Apple, ni el navegador. La elegí porque los datos llegan de un servicio ajeno y se
guardan en dos sitios distintos según dónde se ejecute el código. Así, cada cambio afecta a una capa:

- **Otro proveedor de podcasts:** una nueva implementación de `PodcastSource`.
- **Otro almacén, como IndexedDB o Redis:** una nueva implementación de `SnapshotStore`. Al ser
  asíncronos, el puerto tendría que pasar a devolver promesas.
- **Otro formato de respuesta de Apple:** los esquemas y los mappers, porque sus tipos no salen de
  `infrastructure/apple`.

El catálogo recibe por parámetro el origen de datos, el almacén y el reloj (inversión de
dependencias), así que se prueba sin red, sin navegador y sin esperar un día.

## Estrategia de caché

1. Las rutas de inicio y detalle usan `ssr: false`: sus loaders consultan primero la caché del navegador,
   tanto en la entrada directa como en una recarga o navegación SPA.
2. El listado y cada detalle se guardan en `localStorage` con la fecha original de la petición.
3. Solo se consulta Apple si el recurso falta, es inválido o tiene más de 24 horas. Las llamadas
   simultáneas al mismo recurso comparten una petición; los errores no se guardan.

**Decisión sobre SSR:** el servidor no puede leer `localStorage`. Renderizar los datos en servidor
podría consultar Apple pese a existir una copia cliente vigente y sustituirla por datos distintos.
Se prioriza el requisito de caché: SSR se conserva para el documento y layout, pero no para el
contenido de podcasts. La primera visita necesita JavaScript y una carga en cliente; tampoco puede
resolverse en el servidor el estado HTTP 404 de un podcast o episodio inexistente (se muestra el aviso
en cliente con respuesta inicial 200). Las rutas desconocidas siguen respondiendo 404 en servidor.

**Almacenamiento bloqueado:** se protege incluso el acceso a `window.localStorage`, así como lectura,
escritura, enumeración y eliminación. Si no puede persistirse, se usa una caché en memoria durante la
vida del documento y se registra el error. En este caso una recarga pierde la caché: no es posible
prometer persistencia si el navegador la impide. Solo los errores de cuota provocan eliminación de
entradas propias, empezando por las más antiguas; otros errores no borran datos.

**Validación en tiempo de ejecución:** el JSON de Apple entra como `unknown` y se valida antes de
mapearlo con esquemas de Zod, de los que también salen los tipos. Se comprueban estructuras, campos
requeridos, identificadores, fechas, contadores y campos opcionales. Las respuestas incompatibles
fallan sin guardarse, y el error indica qué campo no es correcto. Un podcast del listado o un episodio
incorrecto se descarta con un aviso en la consola, sin afectar al resto; si lo son todos, se considera
un cambio de formato y falla la respuesta entera. Al leer una caché se valida
el timestamp y el contenido del recurso, incluida la coincidencia del ID del detalle con su clave.
Las entradas inválidas se tratan como ausentes y se reemplazan después de una respuesta válida.
Los campos opcionales ausentes de los episodios siguen admitiéndose.

La caché evita peticiones repetidas dentro de las 24 horas, también al recargar. El adaptador de
memoria sigue disponible para usos sin almacenamiento persistente, con un tamaño máximo.

## Componentes y estado

La división sigue una pregunta: ¿qué cambia junto? Cada componente tiene un motivo para cambiar.

- **`routes/`** conecta los datos con la interfaz. Es lo único que conoce el catálogo.
- **`ui/pages/`** compone cada vista a partir de piezas más pequeñas.
- **`ui/podcasts/` y `ui/episode/`** contienen esas piezas. Casi todas solo reciben props, así que se
  prueban y reutilizan sin preparar nada más.
- **`ui/layout/`** reúne lo común: cabecera, indicador de carga y tarjeta.

El detalle es una ruta padre con la barra lateral; la lista de episodios y el episodio son rutas
hijas. Al pasar de una a otra solo cambia el contenido.

**Estado:** el texto del filtro está en un contexto de React por encima de las rutas, para
conservarlo al volver de un podcast. Los datos remotos no se duplican en ningún estado: los entrega
el loader de cada ruta.

**Hooks propios:** `usePodcastFilter` une el texto del filtro con la regla de filtrado, y
`useIsNavigating` lee el estado del router para el indicador, sin que cada vista tenga que avisar.

## Estilos

- CSS escrito desde cero. Colores, espacios, tipografía y sombras son variables CSS definidas en
  `ui/styles/tokens.css`.
- Responsive desde 320 px.
- El azul es un tono más oscuro que el del diseño (`#3175b0` en lugar de `#337ab7`): el original no
  llega al contraste mínimo de WCAG AA sobre las filas grises de la tabla.

## Tests

- **Unitarios y de componentes:** filtro, caducidad, mappers, almacenes, sanitización y lo que ve el
  usuario en cada componente, buscado por su rol accesible.
- **E2E, sobre el build de producción:** las tres vistas, la estructura SSR, la navegación sin recarga, las
  peticiones que se evitan y el indicador de carga. En cada vista se exige además una consola
  limpia, ninguna infracción de accesibilidad (axe) y ningún desbordamiento horizontal.

Los e2e simulan Apple en el navegador y prohíben peticiones a Apple desde el servidor, para detectar
regresiones de SSR. Incluyen recargas de las tres rutas con caché vigente y almacenamiento bloqueado.
Los tests unitarios cubren respuestas y cachés malformadas, cuota y fallos de acceso y recuperación.
A cambio, no detectan un cambio en el formato de su API.

Ejemplo, la regla de la caché de un día:

```ts
test('requests again when more than a day has passed', async () => {
  const { catalog, source, clock } = setup();
  await catalog.getTopPodcasts();

  clock.advance(ONE_DAY_MS + 1);
  await catalog.getTopPodcasts();

  expect(source.fetchTopPodcasts).toHaveBeenCalledTimes(2);
});
```

## Interpretación del enunciado y límites

- **Acceso a Apple:** se llama directamente, porque ya responde con cabeceras CORS. AllOrigins, el
  proxy que sugiere el enunciado, devolvió errores 522 de forma intermitente durante el desarrollo.
- **Descripción del podcast:** el endpoint de detalle no la incluye, así que se toma del listado. Un
  podcast que no esté entre los 100 más populares se muestra sin ella.
- **Número de episodios:** es el total del podcast. La tabla contiene los 20 más recientes, el límite
  de la URL del enunciado, y lo indica.
- **Episodios antiguos:** Apple no permite consultar un episodio suelto. Cuando deja de estar entre
  esos 20, su dirección muestra un aviso y mantiene la barra lateral del podcast.
- **Título en la vista de episodio:** el texto pide el del podcast y el diseño muestra el del
  episodio. Se sigue el diseño; el del podcast está en la barra lateral.
- **HTML de las descripciones:** se interpreta después de pasar por una lista cerrada de etiquetas y
  atributos, porque lo escriben terceros.
- **Errores:** se muestran en la consola con su traza, y en pantalla solo un mensaje breve.

## Flujo de trabajo

- Una rama por etapa, integrada en `main` con un merge que conserva su historia, y commits con el
  formato [Conventional Commits](https://www.conventionalcommits.org/).
- La integración continua de GitHub Actions ejecuta linter, tipos y todos los tests.

| Tag      | Etapa                               |
| -------- | ----------------------------------- |
| `v0.1.0` | Base del proyecto                   |
| `v0.2.0` | Dominio, cliente de Apple y caché   |
| `v0.3.0` | Layout, cabecera e indicador        |
| `v0.4.0` | Vista principal                     |
| `v0.5.0` | Detalle de podcast                  |
| `v0.6.0` | Detalle de episodio                 |
| `v0.7.0` | Accesibilidad, responsive y calidad |
| `v1.0.0` | Entrega                             |
