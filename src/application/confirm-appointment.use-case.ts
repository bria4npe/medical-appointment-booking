import { IScheduleRepository } from "../domain/repositories/schedule-repository.interface";

export class ConfirmAppointmentUseCase {
  constructor(private readonly scheduleRepository: IScheduleRepository) {}

  async execute(scheduleId: number): Promise<void> {
    await this.scheduleRepository.updateStatus(scheduleId, "completed");
  }
}
