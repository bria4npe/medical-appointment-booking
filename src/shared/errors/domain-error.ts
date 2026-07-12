export class DomainError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number = 400,
  ) {
    super(message);
    this.name = "DomainError";
  }
}

export class InvalidInsuredIdError extends DomainError {
  constructor(insuredId: string) {
    super(`insuredId inválido: "${insuredId}". Debe tener exactamente 5 dígitos.`);
    this.name = "InvalidInsuredIdError";
  }
}

export class InvalidCountryISOError extends DomainError {
  constructor(countryISO: string) {
    super(`countryISO inválido: "${countryISO}". Solo se acepta "PE" o "CL".`);
    this.name = "InvalidCountryISOError";
  }
}

export class InvalidScheduleInputError extends DomainError {
  constructor(field: string, value: unknown) {
    super(`Valor inválido para "${field}": ${JSON.stringify(value)}.`);
    this.name = "InvalidScheduleInputError";
  }
}

export class ScheduleNotFoundError extends DomainError {
  constructor(scheduleId: number) {
    super(`No existe un schedule con scheduleId=${scheduleId}.`, 404);
    this.name = "ScheduleNotFoundError";
  }
}

export class ScheduleAlreadyBookedError extends DomainError {
  constructor(scheduleId: number) {
    super(`El scheduleId=${scheduleId} ya tiene un appointment registrado.`, 409);
    this.name = "ScheduleAlreadyBookedError";
  }
}

export class ScheduleOwnershipMismatchError extends DomainError {
  constructor(scheduleId: number, insuredId: string) {
    super(`El scheduleId=${scheduleId} no pertenece al insuredId="${insuredId}".`, 403);
    this.name = "ScheduleOwnershipMismatchError";
  }
}

export class ScheduleCountryMismatchError extends DomainError {
  constructor(scheduleId: number, countryISO: string) {
    super(`El scheduleId=${scheduleId} no corresponde al countryISO="${countryISO}".`, 403);
    this.name = "ScheduleCountryMismatchError";
  }
}
