import { EventBridgeClient, PutEventsCommand } from "@aws-sdk/client-eventbridge";
import {
  IConfirmationPublisher,
  ScheduleConfirmedEvent,
} from "../../domain/ports/confirmation-publisher.interface";
import { env } from "../config/env";

const eventBridgeClient = new EventBridgeClient({ region: env.awsRegion });

export const SCHEDULE_CONFIRMED_DETAIL_TYPE = "ScheduleConfirmed";
export const SCHEDULE_CONFIRMED_SOURCE = "medical-appointment-booking";

export class EventBridgeConfirmationPublisher implements IConfirmationPublisher {
  async publishConfirmed(event: ScheduleConfirmedEvent): Promise<void> {
    await eventBridgeClient.send(
      new PutEventsCommand({
        Entries: [
          {
            EventBusName: env.eventBusName,
            Source: SCHEDULE_CONFIRMED_SOURCE,
            DetailType: SCHEDULE_CONFIRMED_DETAIL_TYPE,
            Detail: JSON.stringify(event),
          },
        ],
      }),
    );
  }
}
