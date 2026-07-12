import { CountryISO, Schedule } from "../domain/entities/schedule.entity";
import { IScheduleRepository } from "../domain/repositories/schedule-repository.interface";
import {
  assertValidCountryISO,
  assertValidInsuredId,
  assertValidScheduleInput,
} from "../shared/validation/validators";

export interface CreateScheduleInput {
  insuredId: string;
  countryISO: string;
  centerId: number;
  specialtyId: number;
  medicId: number;
  date: string;
}

export class CreateScheduleUseCase {
  constructor(private readonly scheduleRepository: IScheduleRepository) {}

  async execute(input: CreateScheduleInput): Promise<Schedule> {
    assertValidInsuredId(input.insuredId);
    assertValidCountryISO(input.countryISO);
    assertValidScheduleInput(input);

    return this.scheduleRepository.create({
      insuredId: input.insuredId,
      countryISO: input.countryISO as CountryISO,
      centerId: input.centerId,
      specialtyId: input.specialtyId,
      medicId: input.medicId,
      date: input.date,
    });
  }
}
