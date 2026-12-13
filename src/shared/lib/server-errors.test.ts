import { afterEach, describe, expect, it, vi } from "vitest";
import { toActionErrorState } from "./server-errors";
import { ServiceError } from "./service-error";

describe("toActionErrorState", () => {
  afterEach(() => vi.restoreAllMocks());

  it("usa el mensaje específico del motivo cuando existe y conserva el motivo", () => {
    const error = new ServiceError("invalid_input", { reason: "custom" });
    expect(toActionErrorState("test", error, { custom: "Mensaje propio" })).toEqual({
      status: "error",
      message: "Mensaje propio",
      fieldErrors: undefined,
      reason: "custom",
    });
  });

  it("traduce errores esperados sin registrarlos", () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const state = toActionErrorState("test", new ServiceError("rate_limited"));
    expect(state.status).toBe("error");
    expect(state.message).toMatch(/demasiadas solicitudes/i);
    expect(log).not.toHaveBeenCalled();
  });

  it("registra errores inesperados sin exponer su detalle al usuario", () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const state = toActionErrorState("test", new Error("detalle interno de la base"));
    expect(state.message).not.toContain("detalle interno");
    expect(log).toHaveBeenCalledOnce();
  });
});
