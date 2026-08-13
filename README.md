# Multigestión IA — Backend

Backend de **Multigestión IA**, una aplicación para asistir a organizadores de ferias municipales mediante gestión operativa e inteligencia artificial con orquestación multiagente.

El sistema permite administrar ferias, feriantes, puestos, inscripciones, asistencias e incidentes, y además ejecutar análisis de IA que generan recomendaciones sobre organización, riesgos, ocupación, conflictos, clima y distribución de puestos.

## Tecnologías

- **NestJS** — framework backend sobre Node.js.
- **TypeScript** — lenguaje principal.
- **TypeORM** — acceso y mapeo de datos.
- **PostgreSQL / Supabase** — base de datos.
- **Supabase Auth** — registro, confirmación por email y autenticación.
- **Groq API** — ejecución del modelo de IA.
- **Postman** — pruebas de endpoints.

## Arquitectura general

```text
Cliente / Frontend
       |
       v
    NestJS API
       |
       +----------------------+
       |                      |
       v                      v
 Lógica tradicional      Módulo de IA
       |                      |
       v                      v
 TypeORM / PostgreSQL   AiOrchestratorService
                              |
                  +-----------+-----------+
                  |           |           |
                  v           v           v
             CaptureAgent AnalyzerAgent PlannerAgent
                  |           |           |
                  |           +-----+-----+
                  |                 |
                  |                 v
                  |          EvaluatorAgent
                  |                 |
                  +-----------------+
                            |
                            v
                    Recomendaciones IA
                            |
                            v
                       Organizador
                   acepta / modifica /
                        rechaza
                            |
                            v
                      LearningAgent
                            |
                            v
                   Memoria persistente
```

## Módulos principales

### Autenticación

La autenticación utiliza **Supabase Auth**.

Funcionalidades:

- Registro con nombre, apellido, email y contraseña.
- Confirmación obligatoria del email.
- Login con email y contraseña.
- Reenvío del correo de confirmación.
- Obtención del usuario autenticado.
- Protección global de endpoints mediante Bearer Token.

Endpoints:

```text
POST /auth/register
POST /auth/login
POST /auth/resend-confirmation
GET  /auth/me
```

Los endpoints de negocio requieren:

```http
Authorization: Bearer ACCESS_TOKEN
```

### Feriantes

```text
GET    /feriantes
GET    /feriantes/:id
POST   /feriantes
PATCH  /feriantes/:id
DELETE /feriantes/:id
```

### Ferias

```text
GET    /ferias
GET    /ferias/:id
POST   /ferias
PATCH  /ferias/:id
DELETE /ferias/:id
```

### Puestos

```text
GET    /puestos
GET    /puestos/:id
POST   /puestos
PATCH  /puestos/:id
DELETE /puestos/:id
```

### Inscripciones

```text
GET    /inscripciones
GET    /inscripciones/:id
POST   /inscripciones
PATCH  /inscripciones/:id
DELETE /inscripciones/:id
```

### Asignaciones de puesto

Asigna un puesto a una inscripción. El backend valida que la inscripción y el puesto pertenezcan a la misma feria.

```text
GET    /asignaciones-puesto
GET    /asignaciones-puesto/:id
POST   /asignaciones-puesto
PATCH  /asignaciones-puesto/:id
DELETE /asignaciones-puesto/:id
```

### Asistencias

```text
GET    /asistencias
GET    /asistencias/:id
POST   /asistencias
PATCH  /asistencias/:id
DELETE /asistencias/:id
```

### Incidentes

```text
GET    /incidentes
GET    /incidentes/:id
POST   /incidentes
PATCH  /incidentes/:id
DELETE /incidentes/:id
```

## Módulo de Inteligencia Artificial

El módulo de IA utiliza una arquitectura multiagente coordinada por `AiOrchestratorService`.

### CaptureAgent

No utiliza un LLM. Obtiene desde PostgreSQL:

- datos de la feria;
- puestos;
- inscripciones;
- feriantes;
- asignaciones;
- asistencias;
- incidentes;
- ferias anteriores;
- historial de asistencia;
- decisiones y resultados de recomendaciones anteriores.

Su función es construir el contexto que utilizarán los demás agentes.

### AnalyzerAgent

Utiliza el modelo de IA mediante Groq. Analiza el contexto y detecta:

- riesgos;
- patrones;
- anomalías;
- posibles problemas de asistencia;
- información relevante de ocupación;
- una estimación orientativa de visitantes cuando existe histórico suficiente.

### PlannerAgent

Convierte el análisis en recomendaciones concretas para el organizador.

Tipos de recomendación:

```text
INASISTENCIA
REUBICACION
OCUPACION
CONFLICTO
CLIMA
ORGANIZACION
OTRO
```

### EvaluatorAgent

Revisa las recomendaciones generadas antes de presentarlas al usuario, buscando detectar recomendaciones sin respaldo suficiente y reducir posibles alucinaciones.

### LearningAgent

Implementa la memoria persistente del sistema. No reentrena el modelo.

Registra:

- si una recomendación fue aceptada;
- modificada;
- rechazada;
- el comentario del organizador;
- el resultado obtenido;
- si finalmente fue efectiva.

Esta información se incorpora al contexto de futuras ejecuciones de IA.

## Human-in-the-loop

Las recomendaciones de IA no se aplican automáticamente. El organizador conserva la decisión final y puede:

```text
ACEPTAR
MODIFICAR
RECHAZAR
```

## Endpoints de IA

### Ejecutar análisis

```http
POST /ia/analizar-feria/:feriaId
```

Body opcional:

```json
{
  "objetivo": "Analizar riesgo de inasistencia, conflictos y distribución de puestos"
}
```

Flujo:

```text
CaptureAgent
    ↓
AnalyzerAgent
    ↓
PlannerAgent
    ↓
EvaluatorAgent
    ↓
Recomendaciones
```

### Consultar ejecuciones

```text
GET /ia/ejecuciones
GET /ia/ejecuciones/:id
```

Cada ejecución conserva:

- objetivo;
- contexto utilizado;
- log de agentes;
- resultado;
- recomendaciones generadas.

### Registrar decisión humana

```http
PATCH /ia/recomendaciones/:id/decision
```

Ejemplo:

```json
{
  "estado": "ACEPTADA",
  "comentarioDecision": "Se aplicará la recomendación en la feria"
}
```

### Registrar resultado

```http
PATCH /ia/recomendaciones/:id/resultado
```

Ejemplo:

```json
{
  "resultadoObtenido": "La recomendación fue aplicada y no hubo conflictos.",
  "efectiva": true
}
```

## Base de datos

Tablas principales:

```text
usuarios
feriantes
ferias
puestos
inscripciones
asignaciones_puesto
asistencias
incidentes
ejecuciones_ia
recomendaciones_ia
```

La memoria persistente de la IA se encuentra principalmente en:

```text
ejecuciones_ia
recomendaciones_ia
```

## Variables de entorno

Crear un archivo `.env` en la raíz del proyecto.

```env
DATABASE_URL=postgresql://...

SUPABASE_URL=https://TU_PROJECT_REF.supabase.co
SUPABASE_PUBLISHABLE_KEY=TU_PUBLISHABLE_KEY

FRONTEND_URL=http://localhost:5173

GROQ_API_KEY=TU_GROQ_API_KEY
GROQ_MODEL=openai/gpt-oss-20b
```

> No subir `.env` al repositorio. Debe estar incluido en `.gitignore`.

## Instalación

Requisitos:

- Node.js 22 o compatible.
- npm.
- Proyecto Supabase configurado.
- API Key de Groq.

Instalar dependencias:

```bash
npm install
```

Ejecutar en desarrollo:

```bash
npm run start:dev
```

La API queda disponible por defecto en:

```text
http://localhost:3000
```

## Pruebas con Postman

El proyecto cuenta con una colección Postman para probar autenticación, CRUD del dominio y endpoints de IA.

Flujo recomendado:

```text
Login
  ↓
Crear feriante
  ↓
Crear feria
  ↓
Crear puesto
  ↓
Crear inscripción
  ↓
Asignar puesto
  ↓
Registrar asistencia / incidente
  ↓
Analizar feria con IA
  ↓
Aceptar / modificar / rechazar recomendación
  ↓
Registrar resultado
```

## Seguridad

Medidas implementadas:

- contraseñas administradas por Supabase Auth;
- confirmación de email;
- endpoints protegidos mediante JWT/Bearer Token;
- API Keys y credenciales almacenadas en variables de entorno;
- `.env` excluido del repositorio;
- validación de DTOs con `class-validator`;
- `whitelist` y rechazo de propiedades no esperadas mediante `ValidationPipe`;
- validación de relaciones de negocio antes de guardar datos;
- supervisión humana de las recomendaciones de IA;
- contexto enviado al modelo construido desde información controlada por el backend.

## CORS

El backend debe permitir el origen del frontend.

Ejemplo en `main.ts`:

```ts
app.enableCors({
  origin: process.env.FRONTEND_URL ?? 'http://localhost:5173',
  credentials: true,
});
```

En producción, `FRONTEND_URL` debe apuntar a la URL publicada del frontend.

## Estado actual

- [x] conexión con PostgreSQL/Supabase
- [x] autenticación
- [x] confirmación por email
- [x] endpoints protegidos
- [x] gestión de ferias
- [x] gestión de feriantes
- [x] gestión de puestos
- [x] inscripciones
- [x] asignaciones
- [x] asistencias
- [x] incidentes
- [x] integración con Groq
- [x] orquestación multiagente
- [x] memoria persistente
- [x] recomendaciones de IA
- [x] human-in-the-loop
- [x] logs de ejecuciones de IA

## Proyecto académico

Proyecto desarrollado para el curso **Inteligencia Artificial Aplicada a Organizaciones** de la **Universidad Tecnológica Nacional — Facultad Regional Buenos Aires**.

El objetivo es demostrar la implementación real de una aplicación inteligente con:

- orquestación agéntica;
- memoria persistente;
- ciclos de decisión;
- integración entre lógica tradicional e inteligencia artificial;
- supervisión humana sobre las decisiones propuestas por la IA.
