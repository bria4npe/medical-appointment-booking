import { Schedule } from "../entities/schedule.entity";

export interface IScheduleEventPublisher {
  publishScheduled(schedule: Schedule): Promise<void>;
}
