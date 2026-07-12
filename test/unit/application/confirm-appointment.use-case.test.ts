import { ScheduleStatus } from "../../../src/domain/entities/schedule.entity";
import { IScheduleRepository } from "../../../src/domain/repositories/schedule-repository.interface";
import { ConfirmAppointmentUseCase } from "../../../src/application/confirm-appointment.use-case";

describe("ConfirmAppointmentUseCase", () => {
  it("actualiza el status del schedule a completed", async () => {
    const repository: jest.Mocked<IScheduleRepository> = {
      create: jest.fn(),
      findById: jest.fn(),
      updateStatus: jest.fn(async (_scheduleId: number, _status: ScheduleStatus) => undefined),
    };

    const useCase = new ConfirmAppointmentUseCase(repository);
    await useCase.execute(100);

    expect(repository.updateStatus).toHaveBeenCalledWith(100, "completed");
  });
});
