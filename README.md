# Compañía de Buses

Frontend en Angular para gestionar una compañía de buses: usuarios, flota (buses, asientos y mantenimientos), viajes, choferes y tripulación. Consume la API REST [`company-api`](https://github.com/zmkest/bus_company_api) (NestJS + Prisma + PostgreSQL).

<table>
  <tr>
    <td width="33%"><img src="https://res.cloudinary.com/drk0mjrwn/image/upload/v1796078629/b9645518-92a6-49e2-8baf-8f65c5aa4dff.png" alt="Captura 1" width="100%"/></td>
    <td width="33%"><img src="https://res.cloudinary.com/drk0mjrwn/image/upload/v1796078704/c5d9d66e-3d78-4146-b6ff-5fe62981013d.png" alt="Captura 2" width="100%"/></td>
    <td width="33%"><img src="https://res.cloudinary.com/drk0mjrwn/image/upload/v1796078768/eb167c40-4faa-4755-af03-2da3ef753094.png" alt="Captura 3" width="100%"/></td>
  </tr>
  <tr>
    <td width="33%"><img src="https://res.cloudinary.com/drk0mjrwn/image/upload/v1796078842/d32a2b65-b5e5-45de-9a0e-f4e978ebff87.png" alt="Captura 4" width="100%"/></td>
    <td width="33%"><img src="https://res.cloudinary.com/drk0mjrwn/image/upload/v1796079718/5625ff3e-a383-4cef-a83e-112845a12261.png" alt="Captura 5" width="100%"/></td>
    <td width="33%"><img src="https://res.cloudinary.com/drk0mjrwn/image/upload/v1796079757/d397934d-772b-4f5f-bf16-75810e2aa1d4.png" alt="Captura 6" width="100%"/></td>
  </tr>
</table>

## Funcionalidades

- **Autenticación**
  - Inicio de sesión con JWT. El refresh token viaja en una cookie HTTP-only y se renueva automáticamente.
  - Registro.
  - Recuperar y restablecer contraseña (enlace por correo con token).
  - Perfil del usuario y cambio de contraseña.
  - Rutas protegidas por sesión y por rol.
- **Usuarios** (ADMIN)
  - Listado paginado con búsqueda.
  - Crear y editar usuarios.
  - Activar o desactivar y eliminar usuarios.
- **Flota > Buses** (ADMIN)
  - CRUD de buses con búsqueda y paginación.
  - Tarjetas con el total de buses y el conteo por estado.
  - Cambio de estado con reglas de transición. Pasar a mantenimiento abre un registro de mantenimiento.
- **Flota > Historial**
  - Historial paginado de cambios de estado, con filtros por estado de origen y destino.
  - Enlace al mantenimiento relacionado.
- **Flota > Disponibles**
  - Buses disponibles y sin viajes que se crucen con un rango de fecha y hora.
- **Flota > Asientos**
  - Tabla de buses con su número de asientos.
  - Al seleccionar un bus se muestra su mapa de asientos (vista horizontal) debajo de la tabla. Desde ahí se puede:
    - crear asientos en lote (2 a 80),
    - agregar un asiento,
    - marcar un asiento como operativo o no operativo,
    - reducir asientos.
- **Flota > Mantenimiento**
  - Listado con búsqueda por placa o tipo y filtro por rango de fechas, y estadísticas por tipo y estado.
  - Detalle, edición, completar y cancelar.
  - Los mantenimientos ya cerrados solo permiten editar el costo y la descripción.
- **Flota > Costos**
  - Reporte de costos de mantenimiento por bus y rango de fechas.
- **Red y horario > Terminales** (ADMIN y OPERATOR)
  - Listado paginado con búsqueda por terminal o ciudad y orden por nombre.
  - Crear terminales eligiendo la ciudad.
  - Editar y eliminar (solo ADMIN). No se puede eliminar un terminal que usan rutas.
- **Red y horario > Rutas** (ADMIN y OPERATOR)
  - Listado paginado con filtro por ciudad de origen y de destino, y orden por ID, distancia o duración.
  - Detalle con los terminales y las frecuencias de la ruta.
  - Crear rutas eligiendo ciudad y terminal de origen y de destino (solo ADMIN).
  - Editar distancia y duración, y eliminar (solo ADMIN). No se puede eliminar una ruta con frecuencias o viajes.
  - Crear frecuencias desde el detalle de la ruta: hora de salida, días de operación y precio base (solo ADMIN). No se permiten dos frecuencias de la misma ruta a la misma hora en un mismo día: el formulario lo avisa antes de enviar.
- **Red y horario > Frecuencias** (ADMIN y OPERATOR)
  - Listado paginado con filtro por ruta, día de la semana y estado, y orden por ID, hora de salida o precio base.
  - Detalle con la ruta, la hora de llegada estimada, los días de operación y los viajes generados.
  - Editar hora de salida, días de operación y precio base (solo ADMIN). La ruta no se puede cambiar.
  - Activar o desactivar frecuencias desde el listado (solo ADMIN).
  - Eliminar frecuencias (solo ADMIN). Los viajes ya generados se conservan sin la frecuencia.
- **Viajes** (ADMIN y OPERATOR)
  - Listado paginado con filtro por ruta, estado, placa del bus, viajes sin bus y rango de fechas de salida, y orden por ID, salida o precio.
  - Crear un viaje a mano eligiendo ruta, fecha y hora de salida, bus y precio. Muestra la llegada estimada según la duración de la ruta y la API rechaza buses fuera de servicio, con otro viaje en ese horario o que no estén en el terminal de origen.
  - Generar viajes desde las frecuencias activas para un rango de hasta 31 días, opcionalmente de una sola ruta. Los viajes que ya existen se omiten y el bus se asigna según la rotación; al terminar se muestra cuántos se crearon, cuántos quedaron con bus y por qué otros quedaron sin bus.
- **Viajes > Rotaciones** (ADMIN y OPERATOR)
  - Listado paginado con filtro por bus y estado, y orden por ID, nombre o fecha de creación.
  - Detalle con el bus, los viajes generados y el ciclo semanal agrupado por día: hora de salida y llegada, ruta y frecuencia de cada tramo, marcando las frecuencias inactivas.
  - Editar el nombre y los tramos. Solo se envía lo que cambió; los viajes futuros que ya no coinciden con los tramos dejan de pertenecer a la rotación y se avisa cuántos fueron.
  - Activar o desactivar rotaciones desde el listado. Al generar viajes solo se usan las rotaciones activas, y la API no deja activar una rotación cuyo bus ya pertenece a otra rotación activa.
  - Crear rotaciones con nombre, bus opcional y sus tramos (día de la semana + frecuencia activa que opere ese día). El formulario avisa de tramos repetidos y la API valida que el ciclo encadene terminales con el margen mínimo entre llegada y salida, que ningún tramo esté en otra rotación y que el bus no tenga otra rotación activa.

## Tecnologías

- **Angular 22**
  - Componentes standalone y carga diferida por ruta.
  - Signals y `rxResource`.
  - `withComponentInputBinding`, para que los filtros y la paginación vivan en la URL.
- **TypeScript 6** y **RxJS 7**
- **Tailwind CSS 3** para los estilos.
- **pnpm** como gestor de paquetes.

## Requisitos

- Node.js compatible con Angular 22.
- pnpm.
- [`company-api`](https://github.com/zmkest/bus_company_api) corriendo y accesible; por defecto en `http://localhost:3000/api`.

## Instalación

1. Clona el repositorio:

   ```bash
   git clone https://github.com/zmkest/Compania-de-Buses.git
   cd Compania-de-Buses
   ```

2. Instala las dependencias:

   ```bash
   pnpm install
   ```

3. Configura la URL de la API en `src/environments/` si no usas la de por defecto:

   | Archivo                      | Uso        | `apiUrl`                    |
   | ---------------------------- | ---------- | --------------------------- |
   | `environment.development.ts` | `ng serve` | `http://localhost:3000/api` |
   | `environment.ts`             | `ng build` | `http://localhost:3000/api` |

4. Levanta la aplicación:

   ```bash
   pnpm start
   ```

   La aplicación queda disponible en `http://localhost:4200`.

## Scripts

| Comando      | Descripción                                      |
| ------------ | ------------------------------------------------ |
| `pnpm start` | Servidor de desarrollo (`ng serve`).             |
| `pnpm build` | Build de producción en `dist/`.                  |
| `pnpm watch` | Build de desarrollo que se regenera con cambios. |
| `pnpm test`  | Pruebas unitarias.                               |

## Estructura

```text
src/app/
├── core/                  # Singletons de la app
│   ├── auth/              # AuthService, guards, interceptor de auth, roles y modelo de usuario
│   ├── errors/            # AppError y ErrorHandler global
│   ├── http/              # Interceptor de errores y respuesta paginada
│   ├── notifications/     # Toasts
│   └── routing/           # Helpers para query params
├── layout/                # Shell de la app (admin) y menú lateral filtrado por rol
├── shared/                # Componentes (search-box), utilidades y validadores reutilizables
└── features/              # Un dominio por carpeta, como en company-api
    ├── identity/          # auth (login, registro, contraseña), profile, users
    ├── fleet/             # buses (estado, historial, disponibilidad), seats, maintenances
    ├── network/           # cities, terminals y routes (Red y horario)
    └── operations/        # trips (Viajes)
```

Cada feature guarda juntos sus componentes, su servicio HTTP y sus DTOs/enums. Lo que usa más de un dominio va en `shared/` o `core/`.

## Roles

La API define los roles `ADMIN`, `OPERATOR`, `SELLER`, `DRIVER` y `PASSENGER`. Hoy las secciones de **Usuarios** y **Flota** del frontend solo están habilitadas para `ADMIN`.
