import { RowDataPacket } from "mysql2/promise";
import { CountryISO } from "../../domain/entities/schedule.entity";
import {
  AppointmentQueryRecord,
  IAppointmentQueryRepository,
} from "../../domain/repositories/appointment-query-repository.interface";
import { getMySqlPool } from "../config/mysql-connection";

interface AppointmentRow extends RowDataPacket {
  id: number;
  schedule_id: number;
  country_iso: CountryISO;
  center_id: number;
  specialty_id: number;
  medic_id: number;
  appointment_date: string;
  status: string;
  created_at: string;
}

export class MySqlAppointmentQueryRepository implements IAppointmentQueryRepository {
  async findByInsuredId(insuredId: string): Promise<AppointmentQueryRecord[]> {
    const pool = await getMySqlPool();

    const [rows] = await pool.execute<AppointmentRow[]>(
      `SELECT id, schedule_id, 'PE' AS country_iso, center_id, specialty_id,
              medic_id, appointment_date, status, created_at
         FROM appointments_pe
        WHERE insured_id = ?
        UNION ALL
       SELECT id, schedule_id, 'CL' AS country_iso, center_id, specialty_id,
              medic_id, appointment_date, status, created_at
         FROM appointments_cl
        WHERE insured_id = ?
        ORDER BY created_at DESC`,
      [insuredId, insuredId],
    );

    return rows.map((row) => ({
      appointmentId: row.id,
      scheduleId: row.schedule_id,
      countryISO: row.country_iso,
      centerId: row.center_id,
      specialtyId: row.specialty_id,
      medicId: row.medic_id,
      appointmentDate: row.appointment_date,
      status: row.status,
      created: row.created_at,
    }));
  }
}
