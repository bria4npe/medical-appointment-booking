import { Schedule } from "../entities/schedule.entity";

export interface ISchedulingStrategy {
  process(schedule: Schedule): Promise<void>;
}
