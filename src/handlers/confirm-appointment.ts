import { SQSEvent, SQSHandler } from "aws-lambda";
import { ConfirmAppointmentUseCase } from "../application/confirm-appointment.use-case";
import { DynamoDbScheduleRepository } from "../infrastructure/persistence/dynamodb-schedule.repository";

const useCase = new ConfirmAppointmentUseCase(new DynamoDbScheduleRepository());

export const handler: SQSHandler = async (event: SQSEvent): Promise<void> => {
  for (const record of event.Records) {
    const eventBridgeEvent = JSON.parse(record.body);
    const detail = eventBridgeEvent.detail;
    await useCase.execute(Number(detail.scheduleId));
  }
};
