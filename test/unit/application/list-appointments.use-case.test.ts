import {
  AppointmentQueryRecord,
  IAppointmentQueryRepository,
} from "../../../src/domain/repositories/appointment-query-repository.interface";
import { ListAppointmentsUseCase } from "../../../src/application/list-appointments.use-case";
import { InvalidInsuredIdError } from "../../../src/shared/errors/domain-error";

function buildRepositoryFake(
  records: AppointmentQueryRecord[],
): jest.Mocked<IAppointmentQueryRepository> {
  return {
    findByInsuredId: jest.fn(async (_insuredId: string) => records),
  };
}

const record: AppointmentQueryRecord = {
  appointmentId: 1,
  scheduleId: 100,
  countryISO: "PE",
  centerId: 4,
  specialtyId: 3,
  medicId: 4,
  appointmentDate: "2026-09-30T12:30:00Z",
  status: "completed",
  created: "2026-07-13T00:00:00Z",
};

describe("ListAppointmentsUseCase", () => {
  it("devuelve los appointments del insuredId dado", async () => {
    const repository = buildRepositoryFake([record]);
    const useCase = new ListAppointmentsUseCase(repository);

    const result = await useCase.execute("00123");

    expect(result).toEqual([record]);
    expect(repository.findByInsuredId).toHaveBeenCalledWith("00123");
  });

  it("rechaza un insuredId invalido", async () => {
    const useCase = new ListAppointmentsUseCase(buildRepositoryFake([]));

    await expect(useCase.execute("abc")).rejects.toBeInstanceOf(InvalidInsuredIdError);
  });
});
