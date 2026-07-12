import { IConfirmationPublisher } from "../domain/ports/confirmation-publisher.interface";
import { IScheduleRepository } from "../domain/repositories/schedule-repository.interface";
import { ISchedulingStrategy } from "../domain/strategies/scheduling-strategy.interface";
import { ScheduleNotFoundError } from "../shared/errors/domain-error";

export interface ProcessAppointmentInput {
  scheduleId: number;
}

export class ProcessAppointmentUseCase {
  constructor(
    private readonly scheduleRepository: IScheduleRepository,
    private readonly schedulingStrategy: ISchedulingStrategy,
    private readonly confirmationPublisher: IConfirmationPublisher,
  ) {}

  async execute(input: ProcessAppointmentInput): Promise<void> {
    const schedule = await this.scheduleRepository.findById(input.scheduleId);
    if (!schedule) {
      throw new ScheduleNotFoundError(input.scheduleId);
    }

    await this.schedulingStrategy.process(schedule);

    await this.confirmationPublisher.publishConfirmed({
      scheduleId: input.scheduleId,
    });
  }
}
