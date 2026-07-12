import { Schedule } from "../../../src/domain/entities/schedule.entity";
import { IScheduleEventPublisher } from "../../../src/domain/ports/schedule-event-publisher.interface";
import { IScheduleRepository } from "../../../src/domain/repositories/schedule-repository.interface";
import { CreateAppointmentUseCase } from "../../../src/application/create-appointment.use-case";
import {
  InvalidCountryISOError,
  InvalidInsuredIdError,
  InvalidScheduleInputError,
  ScheduleAlreadyBookedError,
  ScheduleCountryMismatchError,
  ScheduleNotFoundError,
  ScheduleOwnershipMismatchError,
} from "../../../src/shared/errors/domain-error";

function buildScheduleRepositoryFake(schedule: Schedule | null): jest.Mocked<IScheduleRepository> {
  return {
    create: jest.fn(),
    findById: jest.fn(async (_scheduleId: number) => schedule),
    updateStatus: jest.fn(async (_scheduleId: number, _status) => undefined),
  };
}

function buildPublisherFake(): jest.Mocked<IScheduleEventPublisher> {
  return { publishScheduled: jest.fn(async (_schedule: Schedule) => undefined) };
}

function buildSchedule(overrides: Partial<Parameters<typeof Schedule.create>[0]> = {}): Schedule {
  return Schedule.create({
    scheduleId: 100,
    insuredId: "00123",
    countryISO: "PE",
    centerId: 4,
    specialtyId: 3,
    medicId: 4,
    date: "2026-09-30T12:30:00Z",
    ...overrides,
  });
}

describe("CreateAppointmentUseCase", () => {
  it("marca el schedule como pending y publica el evento", async () => {
    const schedule = buildSchedule();
    const scheduleRepository = buildScheduleRepositoryFake(schedule);
    const publisher = buildPublisherFake();
    const useCase = new CreateAppointmentUseCase(scheduleRepository, publisher);

    const result = await useCase.execute({
      insuredId: "00123",
      scheduleId: 100,
      countryISO: "PE",
    });

    expect(result.status).toBe("pending");
    expect(scheduleRepository.updateStatus).toHaveBeenCalledWith(100, "pending");
    expect(publisher.publishScheduled).toHaveBeenCalledWith(
      expect.objectContaining({ scheduleId: 100, status: "pending" }),
    );
  });

  it("rechaza un insuredId que no tiene 5 dígitos", async () => {
    const useCase = new CreateAppointmentUseCase(
      buildScheduleRepositoryFake(buildSchedule()),
      buildPublisherFake(),
    );

    await expect(
      useCase.execute({ insuredId: "123", scheduleId: 100, countryISO: "PE" }),
    ).rejects.toBeInstanceOf(InvalidInsuredIdError);
  });

  it("rechaza un countryISO distinto de PE o CL", async () => {
    const useCase = new CreateAppointmentUseCase(
      buildScheduleRepositoryFake(buildSchedule()),
      buildPublisherFake(),
    );

    await expect(
      useCase.execute({ insuredId: "00123", scheduleId: 100, countryISO: "AR" }),
    ).rejects.toBeInstanceOf(InvalidCountryISOError);
  });

  it("rechaza un scheduleId inválido (NaN, cero o negativo)", async () => {
    const useCase = new CreateAppointmentUseCase(
      buildScheduleRepositoryFake(buildSchedule()),
      buildPublisherFake(),
    );

    await expect(
      useCase.execute({ insuredId: "00123", scheduleId: NaN, countryISO: "PE" }),
    ).rejects.toBeInstanceOf(InvalidScheduleInputError);
  });

  it("rechaza un scheduleId que no existe", async () => {
    const scheduleRepository = buildScheduleRepositoryFake(null);
    const publisher = buildPublisherFake();
    const useCase = new CreateAppointmentUseCase(scheduleRepository, publisher);

    await expect(
      useCase.execute({ insuredId: "00123", scheduleId: 999, countryISO: "PE" }),
    ).rejects.toBeInstanceOf(ScheduleNotFoundError);

    expect(scheduleRepository.updateStatus).not.toHaveBeenCalled();
    expect(publisher.publishScheduled).not.toHaveBeenCalled();
  });

  it("rechaza un scheduleId que pertenece a otro insuredId", async () => {
    const scheduleRepository = buildScheduleRepositoryFake(buildSchedule());
    const publisher = buildPublisherFake();
    const useCase = new CreateAppointmentUseCase(scheduleRepository, publisher);

    await expect(
      useCase.execute({ insuredId: "00999", scheduleId: 100, countryISO: "PE" }),
    ).rejects.toBeInstanceOf(ScheduleOwnershipMismatchError);

    expect(scheduleRepository.updateStatus).not.toHaveBeenCalled();
    expect(publisher.publishScheduled).not.toHaveBeenCalled();
  });

  it("rechaza un scheduleId que es de otro país", async () => {
    const scheduleRepository = buildScheduleRepositoryFake(buildSchedule());
    const publisher = buildPublisherFake();
    const useCase = new CreateAppointmentUseCase(scheduleRepository, publisher);

    await expect(
      useCase.execute({ insuredId: "00123", scheduleId: 100, countryISO: "CL" }),
    ).rejects.toBeInstanceOf(ScheduleCountryMismatchError);

    expect(scheduleRepository.updateStatus).not.toHaveBeenCalled();
    expect(publisher.publishScheduled).not.toHaveBeenCalled();
  });

  it("rechaza un scheduleId que ya no está en estado created", async () => {
    const schedule = buildSchedule().withStatus("pending");
    const scheduleRepository = buildScheduleRepositoryFake(schedule);
    const publisher = buildPublisherFake();
    const useCase = new CreateAppointmentUseCase(scheduleRepository, publisher);

    await expect(
      useCase.execute({ insuredId: "00123", scheduleId: 100, countryISO: "PE" }),
    ).rejects.toBeInstanceOf(ScheduleAlreadyBookedError);

    expect(scheduleRepository.updateStatus).not.toHaveBeenCalled();
    expect(publisher.publishScheduled).not.toHaveBeenCalled();
  });
});
