import { Schedule } from "../../../src/domain/entities/schedule.entity";

describe("Schedule", () => {
  const baseParams = {
    scheduleId: 1,
    insuredId: "00123",
    countryISO: "PE" as const,
    centerId: 4,
    specialtyId: 3,
    medicId: 4,
    date: "2026-09-30T12:30:00Z",
  };

  it("create() arranca en estado created", () => {
    const schedule = Schedule.create(baseParams);
    expect(schedule.status).toBe("created");
    expect(schedule.createdAt).toBe(schedule.updatedAt);
  });

  it("fromPersistence() reconstruye el entity con los props tal cual", () => {
    const props = {
      ...baseParams,
      status: "pending" as const,
      createdAt: "2026-01-01T00:00:00Z",
      updatedAt: "2026-01-02T00:00:00Z",
    };

    const schedule = Schedule.fromPersistence(props);

    expect(schedule).toMatchObject(props);
  });

  it("withStatus() devuelve una nueva instancia con el status y updatedAt actualizados", () => {
    const schedule = Schedule.create(baseParams);
    const updated = schedule.withStatus("completed");

    expect(updated).not.toBe(schedule);
    expect(updated.status).toBe("completed");
    expect(updated.scheduleId).toBe(schedule.scheduleId);
    expect(schedule.status).toBe("created");
  });
});
