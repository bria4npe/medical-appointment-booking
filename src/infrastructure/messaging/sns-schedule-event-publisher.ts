import { PublishCommand, SNSClient } from "@aws-sdk/client-sns";
import { Schedule } from "../../domain/entities/schedule.entity";
import { IScheduleEventPublisher } from "../../domain/ports/schedule-event-publisher.interface";
import { env } from "../config/env";

const snsClient = new SNSClient({ region: env.awsRegion });

export class SnsScheduleEventPublisher implements IScheduleEventPublisher {
  async publishScheduled(schedule: Schedule): Promise<void> {
    await snsClient.send(
      new PublishCommand({
        TopicArn: env.snsTopicArn,
        Message: JSON.stringify({
          scheduleId: schedule.scheduleId,
          insuredId: schedule.insuredId,
          countryISO: schedule.countryISO,
        }),
        MessageAttributes: {
          countryISO: {
            DataType: "String",
            StringValue: schedule.countryISO,
          },
        },
      }),
    );
  }
}
