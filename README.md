# medical-appointment-booking

Backend serverless para agendamiento de citas médicas, en PE y CL.

## Arquitectura

Clean Architecture, con cuatro capas:

- **`src/domain`** entidad `Schedule`, interfaces de repositorio y de mensajería, y la interfaz de Strategy.
- **`src/application`** casos de uso.
- **`src/infrastructure`** implementaciones concretas: DynamoDB, MySQL, SNS, SQS, EventBridge, Secrets Manager.
- **`src/handlers`** entry points de cada Lambda.

Patrones de diseño usados:

- **Strategy** (`PeSchedulingStrategy` / `ClSchedulingStrategy`) para el procesamiento distinto por país.
- **Repository** para abstraer DynamoDB y MySQL detrás de interfaces, permitiendo testear los casos de uso sin AWS real.

## Flujo

`POST /schedules` el asegurado crea el schedule (centro, especialidad, médico, fecha), junto con su `insuredId` y `countryISO`. Se guarda en DynamoDB con `status: "created"` y devuelve el `scheduleId` generado.

`POST /appointments` el asegurado presiona "Agendar". Manda  `{insuredId, scheduleId, countryISO}` y valida, en orden: que el `scheduleId` exista, que pertenezca a ese mismo `insuredId`, que el `countryISO` coincida con el del schedule, y que su `status` siga en `created` (un schedule solo puede agendarse una vez). Si todo pasa, cambia el `status` a `pending` y dispara el flujo asíncrono del punto 4 del enunciado:

1. `appointment` cambia el schedule a `pending` en DynamoDB y publica a SNS.
2. SNS filtra por `countryISO` (atributo de mensaje) hacia `SQS_PE` o `SQS_CL`.
3. `appointment_pe` / `appointment_cl` consumen su cola, buscan el `Schedule` completo por `scheduleId` en DynamoDB, e insertan la fila completa en su RDS (`appointments_pe` / `appointments_cl`).
4. Publican la confirmación a EventBridge, que la enruta a un SQS de confirmación.
5. `appointment` consume ese SQS y cambia el schedule a `status: "completed"` en DynamoDB.

`GET /appointments/{insuredId}` consulta `appointments_pe`/`appointments_cl` en RDS.

## Estructura

```bash
src/
  domain/            entidad Schedule, interfaces de repositorio, puertos, strategy
  application/        casos de uso
  infrastructure/
    persistence/       DynamoDB, MySQL, strategies PE/CL
    messaging/          SNS, EventBridge
    config/              env vars, clientes AWS, conexión MySQL
  handlers/            entry points de cada Lambda
  shared/               errores de dominio, validadores, helpers HTTP
test/unit/             tests con Jest, mockeando las interfaces
docs/swagger.yaml       documentación OpenAPI de la API
serverless.yml          toda la infra (API Gateway, Lambdas, DynamoDB, SNS, SQS, EventBridge)
```

## Requisitos

- Node.js 24
- Cuenta de AWS con credenciales configuradas (`aws configure`)

## Instalación

```bash
npm install
npx serverless login
```

## Deploy

```bash
npm run deploy:dev
```

## Tests

```bash
npm test
npm run test:coverage
```

## Documentación de la API

Spec OpenAPI 3.0 en [`docs/swagger.yaml`](./docs/swagger.yaml). Se puede visualizar pegando el contenido en [editor.swagger.io](https://editor.swagger.io), o directamente en el deploy: `GET /docs` sirve Swagger UI.
