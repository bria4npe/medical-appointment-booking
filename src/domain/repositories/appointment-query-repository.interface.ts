import { CountryISO } from "../entities/schedule.entity";

export interface AppointmentQueryRecord {
  appointmentId: number;
  scheduleId: number;
  countryISO: CountryISO;
  centerId: number;
  specialtyId: number;
  medicId: number;
  appointmentDate: string;
  status: string;
  created: string;
}

export interface IAppointmentQueryRepository {
  findByInsuredId(insuredId: string): Promise<AppointmentQueryRecord[]>;
}
