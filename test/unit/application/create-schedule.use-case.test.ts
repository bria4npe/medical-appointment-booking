import { Schedule } from "../../../src/domain/entities/schedule.entity";
import { IScheduleRepository } from "../../../src/domain/repositories/schedule-repository.interface";
import { CreateScheduleUseCase } from "../../../src/application/create-schedule.use-case";
import {
  InvalidCountryISOError,
  InvalidInsuredIdError,
  InvalidScheduleInputError,
} from "../../../src/shared/errors/domain-error";

function buildRepositoryFake(): jest.Mocked<IScheduleRepository> {
  return {
    create: jest.fn(async (params) => Schedule.create({ scheduleId: 100, ...params })),
    findById: jest.fn(),
    updateStatus: jest.fn(),
  };
}

describe("CreateScheduleUseCase", () => {
  it("crea el schedule y devuelve el scheduleId generado por el repositorio", async () => {
    const repository = buildRepositoryFake();
    const useCase = new CreateScheduleUseCase(repository);

    const result = await useCase.execute({
      insuredId: "00123",
      countryISO: "PE",
      centerId: 4,
      specialtyId: 3,
      medicId: 4,
      date: "2026-09-30T12:30:00Z",
    });

    expect(result.scheduleId).toBe(100);
    expect(repository.create).toHaveBeenCalledWith({
      insuredId: "00123",
      countryISO: "PE",
      centerId: 4,
      specialtyId: 3,
      medicId: 4,
      date: "2026-09-30T12:30:00Z",
    });
  });

  it("rechaza un insuredId que no tiene 5 dígitos", async () => {
    const repository = buildRepositoryFake();
    const useCase = new CreateScheduleUseCase(repository);

    await expect(
      useCase.execute({
        insuredId: "123",
        countryISO: "PE",
        centerId: 4,
        specialtyId: 3,
        medicId: 4,
        date: "2026-09-30T12:30:00Z",
      }),
    ).rejects.toBeInstanceOf(InvalidInsuredIdError);

    expect(repository.create).not.toHaveBeenCalled();
  });

  it("rechaza un countryISO distinto de PE o CL", async () => {
    const repository = buildRepositoryFake();
    const useCase = new CreateScheduleUseCase(repository);

    await expect(
      useCase.execute({
        insuredId: "00123",
        countryISO: "AR",
        centerId: 4,
        specialtyId: 3,
        medicId: 4,
        date: "2026-09-30T12:30:00Z",
      }),
    ).rejects.toBeInstanceOf(InvalidCountryISOError);

    expect(repository.create).not.toHaveBeenCalled();
  });

  it("rechaza el input sin llamar al repositorio cuando los campos numéricos no son válidos", async () => {
    const repository = buildRepositoryFake();
    const useCase = new CreateScheduleUseCase(repository);

    await expect(
      useCase.execute({
        insuredId: "00123",
        countryISO: "PE",
        centerId: NaN,
        specialtyId: NaN,
        medicId: NaN,
        date: "123123" as unknown as string,
      }),
    ).rejects.toThrow(InvalidScheduleInputError);

    expect(repository.create).not.toHaveBeenCalled();
  });
});
