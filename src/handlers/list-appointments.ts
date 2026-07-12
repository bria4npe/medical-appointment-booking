import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { ListAppointmentsUseCase } from "../application/list-appointments.use-case";
import { MySqlAppointmentQueryRepository } from "../infrastructure/persistence/mysql-appointment-query.repository";
import { errorResponse, ok } from "../shared/http/response";

const useCase = new ListAppointmentsUseCase(new MySqlAppointmentQueryRepository());

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  try {
    const insuredId = event.pathParameters?.insuredId || "";
    const appointments = await useCase.execute(insuredId);

    return ok(appointments);
  } catch (error) {
    return errorResponse(error);
  }
};
