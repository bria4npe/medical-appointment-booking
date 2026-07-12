import { CountryISO } from "../../domain/entities/schedule.entity";
import {
  InvalidCountryISOError,
  InvalidInsuredIdError,
  InvalidScheduleInputError,
} from "../errors/domain-error";

const INSURED_ID_REGEX = /^\d{5}$/;
const VALID_COUNTRIES: CountryISO[] = ["PE", "CL"];

export function assertValidInsuredId(insuredId: string): void {
  if (!INSURED_ID_REGEX.test(insuredId)) {
    throw new InvalidInsuredIdError(insuredId);
  }
}

export function assertValidCountryISO(countryISO: string): asserts countryISO is CountryISO {
  if (!VALID_COUNTRIES.includes(countryISO as CountryISO)) {
    throw new InvalidCountryISOError(countryISO);
  }
}

function assertPositiveInteger(field: string, value: unknown): void {
  if (typeof value !== "number" || !Number.isInteger(value) || value <= 0) {
    throw new InvalidScheduleInputError(field, value);
  }
}

export function assertValidScheduleInput(input: {
  centerId: number;
  specialtyId: number;
  medicId: number;
  date: string;
}): void {
  assertPositiveInteger("centerId", input.centerId);
  assertPositiveInteger("specialtyId", input.specialtyId);
  assertPositiveInteger("medicId", input.medicId);

  if (typeof input.date !== "string" || Number.isNaN(Date.parse(input.date))) {
    throw new InvalidScheduleInputError("date", input.date);
  }
}

export function assertValidScheduleId(scheduleId: number): void {
  assertPositiveInteger("scheduleId", scheduleId);
}
