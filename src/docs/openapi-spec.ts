export const openApiSpec = {
  openapi: "3.0.3",
  info: {
    title: "Medical Appointment Booking API",
    description:
      'API de agendamiento de citas médicas para asegurados (PE / CL). No existe una tabla de appointments separada: el estado del agendamiento vive en el schedule mismo, con status "created" -> "pending" -> "completed".\n',
    version: "1.0.0",
  },
  servers: [
    {
      url: "https://x5zae3ivk1.execute-api.us-east-1.amazonaws.com",
    },
  ],
  tags: [
    {
      name: "Health",
      description: "Estado de la API.",
    },
    {
      name: "Schedules",
      description: "Selección del espacio de agendamiento.",
    },
    {
      name: "Appointments",
      description: "Registro y consulta de agendamientos.",
    },
  ],
  paths: {
    "/health": {
      get: {
        tags: ["Health"],
        summary: "Health check",
        description: "Endpoint para verificar que la API está desplegada y respondiendo.",
        responses: {
          "200": {
            description: "La API está funcionando.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    status: {
                      type: "string",
                      example: "ok",
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    "/schedules": {
      post: {
        tags: ["Schedules"],
        summary: 'Crea un "espacio" de agendamiento',
        description:
          'Registra la combinación centro médico + especialidad + médico + fecha/hora elegida por el asegurado en la web, asociada a su insuredId y countryISO, con status inicial "created", y devuelve el scheduleId generado.\n',
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/CreateScheduleRequest",
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Espacio creado",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/CreateScheduleResponse",
                },
              },
            },
          },
          "400": {
            $ref: "#/components/responses/BadRequest",
          },
        },
      },
    },
    "/appointments": {
      post: {
        tags: ["Appointments"],
        summary: "Registra la petición de agendamiento",
        description:
          'Valida que el scheduleId exista, que pertenezca al insuredId y countryISO indicados, y que su status siga en "created". Si todo pasa, cambia el status del schedule a "pending" y dispara el procesamiento asíncrono por país vía SNS. No hay una tabla de appointments separada: todo el estado vive en el schedule.\n',
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/CreateAppointmentRequest",
              },
            },
          },
        },
        responses: {
          "202": {
            description: "El agendamiento quedó en proceso.",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/CreateAppointmentResponse",
                },
              },
            },
          },
          "400": {
            $ref: "#/components/responses/BadRequest",
          },
          "403": {
            $ref: "#/components/responses/Forbidden",
          },
          "404": {
            $ref: "#/components/responses/NotFound",
          },
          "409": {
            $ref: "#/components/responses/Conflict",
          },
        },
      },
    },
    "/appointments/{insuredId}": {
      get: {
        tags: ["Appointments"],
        summary: "Lista los agendamientos de un asegurado",
        description:
          'Consulta directo appointments_pe y appointments_cl en MySQL (RDS). Como la fila en MySQL solo se inserta después de que appointment_pe/appointment_cl procesan la cola con éxito, un agendamiento cuyo schedule sigue en status "pending" NO aparece en este listado hasta que termine de procesarse de forma asíncrona.\n',
        parameters: [
          {
            name: "insuredId",
            in: "path",
            required: true,
            description: "Código del asegurado, 5 dígitos (puede tener ceros a la izquierda).",
            schema: {
              type: "string",
              pattern: "^\\d{5}$",
              example: "00123",
            },
          },
        ],
        responses: {
          "200": {
            description: "Listado de agendamientos ya procesados.",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: {
                    $ref: "#/components/schemas/Appointment",
                  },
                },
              },
            },
          },
          "400": {
            $ref: "#/components/responses/BadRequest",
          },
        },
      },
    },
  },
  components: {
    schemas: {
      CreateScheduleRequest: {
        type: "object",
        required: ["insuredId", "countryISO", "centerId", "specialtyId", "medicId", "date"],
        properties: {
          insuredId: {
            type: "string",
            pattern: "^\\d{5}$",
            example: "00123",
          },
          countryISO: {
            type: "string",
            enum: ["PE", "CL"],
            example: "PE",
          },
          centerId: {
            type: "integer",
            example: 4,
          },
          specialtyId: {
            type: "integer",
            example: 3,
          },
          medicId: {
            type: "integer",
            example: 4,
          },
          date: {
            type: "string",
            format: "date-time",
            example: "2026-09-30T12:30:00Z",
          },
        },
      },
      CreateScheduleResponse: {
        type: "object",
        properties: {
          scheduleId: {
            type: "integer",
            example: 100,
          },
        },
      },
      CreateAppointmentRequest: {
        type: "object",
        required: ["insuredId", "scheduleId", "countryISO"],
        properties: {
          insuredId: {
            type: "string",
            pattern: "^\\d{5}$",
            example: "00123",
          },
          scheduleId: {
            type: "integer",
            example: 100,
          },
          countryISO: {
            type: "string",
            enum: ["PE", "CL"],
            example: "PE",
          },
        },
      },
      CreateAppointmentResponse: {
        type: "object",
        properties: {
          scheduleId: {
            type: "integer",
            example: 100,
          },
          message: {
            type: "string",
            example: "El agendamiento está en proceso.",
          },
          status: {
            type: "string",
            enum: ["pending"],
          },
        },
      },
      Appointment: {
        type: "object",
        description:
          "Fila combinada de appointments_pe / appointments_cl en MySQL. El appointmentId acá es el id autoincremental de la fila en MySQL.\n",
        properties: {
          appointmentId: {
            type: "integer",
            example: 1,
          },
          scheduleId: {
            type: "integer",
            example: 100,
          },
          countryISO: {
            type: "string",
            enum: ["PE", "CL"],
          },
          centerId: {
            type: "integer",
            example: 4,
          },
          specialtyId: {
            type: "integer",
            example: 3,
          },
          medicId: {
            type: "integer",
            example: 4,
          },
          appointmentDate: {
            type: "string",
            format: "date-time",
          },
          status: {
            type: "string",
            example: "completed",
          },
          created: {
            type: "string",
            format: "date-time",
          },
        },
      },
    },
    responses: {
      BadRequest: {
        description: "Error de validación.",
        content: {
          "application/json": {
            schema: {
              type: "object",
              properties: {
                message: {
                  type: "string",
                },
              },
            },
          },
        },
      },
      NotFound: {
        description: "El recurso referenciado no existe.",
        content: {
          "application/json": {
            schema: {
              type: "object",
              properties: {
                message: {
                  type: "string",
                },
              },
            },
          },
        },
      },
      Forbidden: {
        description: "El scheduleId no pertenece al insuredId o countryISO indicados.",
        content: {
          "application/json": {
            schema: {
              type: "object",
              properties: {
                message: {
                  type: "string",
                },
              },
            },
          },
        },
      },
      Conflict: {
        description: 'El scheduleId ya no está en status "created" (ya fue agendado).',
        content: {
          "application/json": {
            schema: {
              type: "object",
              properties: {
                message: {
                  type: "string",
                },
              },
            },
          },
        },
      },
    },
  },
} as const;
