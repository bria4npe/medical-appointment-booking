import {
  assertValidCountryISO,
  assertValidInsuredId,
  assertValidScheduleId,
  assertValidScheduleInput,
} from "../../../src/shared/validation/validators";
import {
  InvalidCountryISOError,
  InvalidInsuredIdError,
  InvalidScheduleInputError,
} from "../../../src/shared/errors/domain-error";

describe("assertValidInsuredId", () => {
  it("acepta un insuredId de 5 dígitos, incluso con ceros a la izquierda", () => {
    expect(() => assertValidInsuredId("00123")).not.toThrow();
  });

  it.each(["1234", "123456", "abcde", ""])("rechaza insuredId inválido: %s", (value) => {
    expect(() => assertValidInsuredId(value)).toThrow(InvalidInsuredIdError);
  });
});

describe("assertValidCountryISO", () => {
  it.each(["PE", "CL"])("acepta %s", (value) => {
    expect(() => assertValidCountryISO(value)).not.toThrow();
  });

  it.each(["AR", "US", ""])("rechaza %s", (value) => {
    expect(() => assertValidCountryISO(value)).toThrow(InvalidCountryISOError);
  });
});

describe("assertValidScheduleInput", () => {
  const validInput = { centerId: 4, specialtyId: 3, medicId: 4, date: "2026-09-30T12:30:00Z" };

  it("acepta un input válido", () => {
    expect(() => assertValidScheduleInput(validInput)).not.toThrow();
  });

  it.each(["centerId", "specialtyId", "medicId"])(
    "rechaza %s cuando no es un entero positivo (por ejemplo NaN de un string inválido)",
    (field) => {
      const input = { ...validInput, [field]: NaN };
      expect(() => assertValidScheduleInput(input)).toThrow(InvalidScheduleInputError);
    },
  );

  it.each([0, -1, 1.5])("rechaza centerId=%s", (value) => {
    const input = { ...validInput, centerId: value };
    expect(() => assertValidScheduleInput(input)).toThrow(InvalidScheduleInputError);
  });

  it("rechaza una date inválida", () => {
    const input = { ...validInput, date: "no-es-una-fecha" };
    expect(() => assertValidScheduleInput(input)).toThrow(InvalidScheduleInputError);
  });
});

describe("assertValidScheduleId", () => {
  it("acepta un scheduleId entero positivo", () => {
    expect(() => assertValidScheduleId(100)).not.toThrow();
  });

  it.each([NaN, 0, -1, 1.5])("rechaza scheduleId=%s", (value) => {
    expect(() => assertValidScheduleId(value)).toThrow(InvalidScheduleInputError);
  });
});
