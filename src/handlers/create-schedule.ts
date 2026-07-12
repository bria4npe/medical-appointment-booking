import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { CreateScheduleUseCase } from "../application/create-schedule.use-case";
import { DynamoDbScheduleRepository } from "../infrastructure/persistence/dynamodb-schedule.repository";
import { errorResponse, ok } from "../shared/http/response";

const useCase = new CreateScheduleUseCase(new DynamoDbScheduleRepository());

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  try {
    const body = JSON.parse(event.body || "{}");

    const schedule = await useCase.execute({
      insuredId: body.insuredId,
      countryISO: body.countryISO,
      centerId: Number(body.centerId),
      specialtyId: Number(body.specialtyId),
      medicId: Number(body.medicId),
      date: body.date,
    });

    return ok({ scheduleId: schedule.scheduleId }, 201);
  } catch (error) {
    return errorResponse(error);
  }
};
