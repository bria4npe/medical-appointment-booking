import { Schedule } from "../../../src/domain/entities/schedule.entity";
import {
  IConfirmationPublisher,
  ScheduleConfirmedEvent,
} from "../../../src/domain/ports/confirmation-publisher.interface";
import { IScheduleRepository } from "../../../src/domain/repositories/schedule-repository.interface";
import { ISchedulingStrategy } from "../../../src/domain/strategies/scheduling-strategy.interface";
import { ProcessAppointmentUseCase } from "../../../src/application/process-appointment.use-case";
import { ScheduleNotFoundError } from "../../../src/shared/errors/domain-error";

function buildScheduleRepositoryFake(schedule: Schedule | null): jest.Mocked<IScheduleRepository> {
  return {
    create: jest.fn(),
    findById: jest.fn(async (_scheduleId: number) => schedule),
    updateStatus: jest.fn(),
  };
}

describe("ProcessAppointmentUseCase", () => {
  const schedule = Schedule.create({
    scheduleId: 100,
    insuredId: "00123",
    countryISO: "PE",
    centerId: 4,
    specialtyId: 3,
    medicId: 4,
    date: "2026-09-30T12:30:00Z",
  });

  it("busca el schedule, delega en la strategy, y publica la confirmacion", async () => {
    const scheduleRepository = buildScheduleRepositoryFake(schedule);
    const strategy: jest.Mocked<ISchedulingStrategy> = {
      process: jest.fn(async (_schedule: Schedule) => undefined),
    };
    const confirmationPublisher: jest.Mocked<IConfirmationPublisher> = {
      publishConfirmed: jest.fn(async (_event: ScheduleConfirmedEvent) => undefined),
    };

    const useCase = new ProcessAppointmentUseCase(
      scheduleRepository,
      strategy,
      confirmationPublisher,
    );

    await useCase.execute({ scheduleId: 100 });

    expect(strategy.process).toHaveBeenCalledWith(schedule);
    expect(confirmationPublisher.publishConfirmed).toHaveBeenCalledWith({
      scheduleId: 100,
    });
  });

  it("lanza ScheduleNotFoundError si el scheduleId no existe", async () => {
    const scheduleRepository = buildScheduleRepositoryFake(null);
    const strategy: jest.Mocked<ISchedulingStrategy> = {
      process: jest.fn(async (_schedule: Schedule) => undefined),
    };
    const confirmationPublisher: jest.Mocked<IConfirmationPublisher> = {
      publishConfirmed: jest.fn(async (_event: ScheduleConfirmedEvent) => undefined),
    };

    const useCase = new ProcessAppointmentUseCase(
      scheduleRepository,
      strategy,
      confirmationPublisher,
    );

    await expect(useCase.execute({ scheduleId: 999 })).rejects.toBeInstanceOf(
      ScheduleNotFoundError,
    );
    expect(strategy.process).not.toHaveBeenCalled();
    expect(confirmationPublisher.publishConfirmed).not.toHaveBeenCalled();
  });
});
