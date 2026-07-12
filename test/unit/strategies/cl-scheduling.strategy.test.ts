import { Schedule } from "../../../src/domain/entities/schedule.entity";
import {
  AppointmentSqlRecord,
  IAppointmentSqlRepository,
} from "../../../src/domain/repositories/appointment-sql-repository.interface";
import { ClSchedulingStrategy } from "../../../src/infrastructure/persistence/cl-scheduling.strategy";

describe("ClSchedulingStrategy", () => {
  it("inserta en el repositorio SQL los datos del schedule", async () => {
    const sqlRepository: jest.Mocked<IAppointmentSqlRepository> = {
      insert: jest.fn(async (_record: AppointmentSqlRecord) => undefined),
    };
    const strategy = new ClSchedulingStrategy(sqlRepository);

    const schedule = Schedule.create({
      scheduleId: 200,
      insuredId: "00456",
      countryISO: "CL",
      centerId: 1,
      specialtyId: 2,
      medicId: 7,
      date: "2026-10-01T09:00:00Z",
    });

    await strategy.process(schedule);

    expect(sqlRepository.insert).toHaveBeenCalledWith({
      insuredId: "00456",
      scheduleId: 200,
      centerId: 1,
      specialtyId: 2,
      medicId: 7,
      appointmentDate: "2026-10-01T09:00:00Z",
    });
  });
});
