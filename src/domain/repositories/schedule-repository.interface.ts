import { CountryISO, Schedule, ScheduleStatus } from "../entities/schedule.entity";

export interface IScheduleRepository {
  create(params: {
    insuredId: string;
    countryISO: CountryISO;
    centerId: number;
    specialtyId: number;
    medicId: number;
    date: string;
  }): Promise<Schedule>;
  findById(scheduleId: number): Promise<Schedule | null>;
  updateStatus(scheduleId: number, status: ScheduleStatus): Promise<void>;
}
