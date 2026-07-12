import {
  AppointmentQueryRecord,
  IAppointmentQueryRepository,
} from "../domain/repositories/appointment-query-repository.interface";
import { assertValidInsuredId } from "../shared/validation/validators";

export class ListAppointmentsUseCase {
  constructor(private readonly appointmentQueryRepository: IAppointmentQueryRepository) {}

  async execute(insuredId: string): Promise<AppointmentQueryRecord[]> {
    assertValidInsuredId(insuredId);

    return this.appointmentQueryRepository.findByInsuredId(insuredId);
  }
}
