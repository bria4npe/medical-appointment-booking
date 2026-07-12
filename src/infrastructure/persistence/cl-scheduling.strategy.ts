import { Schedule } from "../../domain/entities/schedule.entity";
import { IAppointmentSqlRepository } from "../../domain/repositories/appointment-sql-repository.interface";
import { ISchedulingStrategy } from "../../domain/strategies/scheduling-strategy.interface";

export class ClSchedulingStrategy implements ISchedulingStrategy {
  constructor(private readonly sqlRepository: IAppointmentSqlRepository) {}

  async process(schedule: Schedule): Promise<void> {
    await this.sqlRepository.insert({
      insuredId: schedule.insuredId,
      scheduleId: schedule.scheduleId,
      centerId: schedule.centerId,
      specialtyId: schedule.specialtyId,
      medicId: schedule.medicId,
      appointmentDate: schedule.date,
    });
  }
}
