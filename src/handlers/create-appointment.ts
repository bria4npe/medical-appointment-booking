import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { CreateAppointmentUseCase } from "../application/create-appointment.use-case";
import { DynamoDbScheduleRepository } from "../infrastructure/persistence/dynamodb-schedule.repository";
import { SnsScheduleEventPublisher } from "../infrastructure/messaging/sns-schedule-event-publisher";
import { errorResponse, ok } from "../shared/http/response";

const useCase = new CreateAppointmentUseCase(
  new DynamoDbScheduleRepository(),
  new SnsScheduleEventPublisher(),
);

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  try {
    const body = JSON.parse(event.body || "{}");

    const schedule = await useCase.execute({
      insuredId: body.insuredId,
      scheduleId: Number(body.scheduleId),
      countryISO: body.countryISO,
    });

    return ok(
      {
        scheduleId: schedule.scheduleId,
        message: "El agendamiento está en proceso.",
        status: schedule.status,
      },
      202,
    );
  } catch (error) {
    return errorResponse(error);
  }
};
