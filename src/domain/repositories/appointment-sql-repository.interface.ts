export interface AppointmentSqlRecord {
  insuredId: string;
  scheduleId: number;
  centerId: number;
  specialtyId: number;
  medicId: number;
  appointmentDate: string;
}

export interface IAppointmentSqlRepository {
  insert(record: AppointmentSqlRecord): Promise<void>;
}
