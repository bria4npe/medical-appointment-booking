import {
  AppointmentSqlRecord,
  IAppointmentSqlRepository,
} from "../../domain/repositories/appointment-sql-repository.interface";
import { getMySqlPool } from "../config/mysql-connection";

export class MySqlAppointmentSqlRepository implements IAppointmentSqlRepository {
  constructor(private readonly tableName: string) {}

  async insert(record: AppointmentSqlRecord): Promise<void> {
    const pool = await getMySqlPool();

    await pool.execute(
      `INSERT INTO ${this.tableName}
        (insured_id, schedule_id, center_id, specialty_id, medic_id, appointment_date)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        record.insuredId,
        record.scheduleId,
        record.centerId,
        record.specialtyId,
        record.medicId,
        record.appointmentDate,
      ],
    );
  }
}
