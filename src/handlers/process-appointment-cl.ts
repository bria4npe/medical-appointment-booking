import { SQSEvent, SQSHandler } from "aws-lambda";
import { ProcessAppointmentUseCase } from "../application/process-appointment.use-case";
import { EventBridgeConfirmationPublisher } from "../infrastructure/messaging/eventbridge-confirmation-publisher";
import { ClSchedulingStrategy } from "../infrastructure/persistence/cl-scheduling.strategy";
import { MySqlAppointmentSqlRepository } from "../infrastructure/persistence/mysql-appointment-sql.repository";
import { DynamoDbScheduleRepository } from "../infrastructure/persistence/dynamodb-schedule.repository";
import { env } from "../infrastructure/config/env";

const useCase = new ProcessAppointmentUseCase(
  new DynamoDbScheduleRepository(),
  new ClSchedulingStrategy(new MySqlAppointmentSqlRepository(env.sqlTableName)),
  new EventBridgeConfirmationPublisher(),
);

export const handler: SQSHandler = async (event: SQSEvent): Promise<void> => {
  for (const record of event.Records) {
    const payload = JSON.parse(record.body);

    await useCase.execute({
      scheduleId: Number(payload.scheduleId),
    });
  }
};
