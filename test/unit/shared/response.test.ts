import { errorResponse, html, ok } from "../../../src/shared/http/response";
import { InvalidInsuredIdError } from "../../../src/shared/errors/domain-error";

describe("ok", () => {
  it("devuelve 200 y el body serializado por defecto", () => {
    const result = ok({ foo: "bar" });
    expect(result.statusCode).toBe(200);
    expect(result.headers).toMatchObject({ "Content-Type": "application/json" });
    expect(JSON.parse(result.body)).toEqual({ foo: "bar" });
  });

  it("acepta un statusCode custom", () => {
    const result = ok({ foo: "bar" }, 202);
    expect(result.statusCode).toBe(202);
  });
});

describe("html", () => {
  it("devuelve 200 con Content-Type text/html por defecto", () => {
    const result = html("<h1>hola</h1>");
    expect(result.statusCode).toBe(200);
    expect(result.headers).toMatchObject({ "Content-Type": "text/html" });
    expect(result.body).toBe("<h1>hola</h1>");
  });

  it("acepta un statusCode custom", () => {
    const result = html("<h1>hola</h1>", 404);
    expect(result.statusCode).toBe(404);
  });
});

describe("errorResponse", () => {
  it("usa el statusCode y el mensaje del DomainError", () => {
    const result = errorResponse(new InvalidInsuredIdError("123"));
    expect(result.statusCode).toBe(400);
    expect(JSON.parse(result.body)).toEqual({
      message: 'insuredId inválido: "123". Debe tener exactamente 5 dígitos.',
    });
  });

  it("devuelve 500 genérico para errores no controlados", () => {
    const spy = jest.spyOn(console, "error").mockImplementation(() => undefined);

    const result = errorResponse(new Error("boom"));

    expect(result.statusCode).toBe(500);
    expect(JSON.parse(result.body)).toEqual({ message: "Error interno del servidor." });
    expect(spy).toHaveBeenCalled();

    spy.mockRestore();
  });
});
