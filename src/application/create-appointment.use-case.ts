import { Schedule } from "../domain/entities/schedule.entity";
import { IScheduleEventPublisher } from "../domain/ports/schedule-event-publisher.interface";
import { IScheduleRepository } from "../domain/repositories/schedule-repository.interface";
import {
  ScheduleAlreadyBookedError,
  ScheduleCountryMismatchError,
  ScheduleNotFoundError,
  ScheduleOwnershipMismatchError,
} from "../shared/errors/domain-error";
import {
  assertValidCountryISO,
  assertValidInsuredId,
  assertValidScheduleId,
} from "../shared/validation/validators";

export interface CreateAppointmentInput {
  insuredId: string;
  scheduleId: number;
  countryISO: string;
}

export class CreateAppointmentUseCase {
  constructor(
    private readonly scheduleRepository: IScheduleRepository,
    private readonly eventPublisher: IScheduleEventPublisher,
  ) {}

  async execute(input: CreateAppointmentInput): Promise<Schedule> {
    assertValidInsuredId(input.insuredId);
    assertValidCountryISO(input.countryISO);
    assertValidScheduleId(input.scheduleId);

    const schedule = await this.scheduleRepository.findById(input.scheduleId);
    if (!schedule) {
      throw new ScheduleNotFoundError(input.scheduleId);
    }

    if (schedule.insuredId !== input.insuredId) {
      throw new ScheduleOwnershipMismatchError(input.scheduleId, input.insuredId);
    }

    if (schedule.countryISO !== input.countryISO) {
      throw new ScheduleCountryMismatchError(input.scheduleId, input.countryISO);
    }

    if (schedule.status !== "created") {
      throw new ScheduleAlreadyBookedError(input.scheduleId);
    }

    await this.scheduleRepository.updateStatus(input.scheduleId, "pending");
    const updatedSchedule = schedule.withStatus("pending");

    await this.eventPublisher.publishScheduled(updatedSchedule);

    return updatedSchedule;
  }
}
