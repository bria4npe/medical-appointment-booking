import { Schedule } from "../../../src/domain/entities/schedule.entity";
import {
  AppointmentSqlRecord,
  IAppointmentSqlRepository,
} from "../../../src/domain/repositories/appointment-sql-repository.interface";
import { PeSchedulingStrategy } from "../../../src/infrastructure/persistence/pe-scheduling.strategy";

describe("PeSchedulingStrategy", () => {
  it("inserta en el repositorio SQL los datos del schedule", async () => {
    const sqlRepository: jest.Mocked<IAppointmentSqlRepository> = {
      insert: jest.fn(async (_record: AppointmentSqlRecord) => undefined),
    };
    const strategy = new PeSchedulingStrategy(sqlRepository);

    const schedule = Schedule.create({
      scheduleId: 100,
      insuredId: "00123",
      countryISO: "PE",
      centerId: 4,
      specialtyId: 3,
      medicId: 4,
      date: "2026-09-30T12:30:00Z",
    });

    await strategy.process(schedule);

    expect(sqlRepository.insert).toHaveBeenCalledWith({
      insuredId: "00123",
      scheduleId: 100,
      centerId: 4,
      specialtyId: 3,
      medicId: 4,
      appointmentDate: "2026-09-30T12:30:00Z",
    });
  });
});
