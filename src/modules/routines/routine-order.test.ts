import { describe, expect, it } from "vitest";
import { moveItemInOrder } from "./routine-order";

const ORDER = ["a", "b", "c"];

describe("moveItemInOrder", () => {
  it("sube un elemento intercambiándolo con el anterior", () => {
    expect(moveItemInOrder(ORDER, "b", "up")).toEqual(["b", "a", "c"]);
  });

  it("baja un elemento intercambiándolo con el siguiente", () => {
    expect(moveItemInOrder(ORDER, "b", "down")).toEqual(["a", "c", "b"]);
  });

  it("no mueve elementos que ya están en el extremo", () => {
    expect(moveItemInOrder(ORDER, "a", "up")).toBeNull();
    expect(moveItemInOrder(ORDER, "c", "down")).toBeNull();
  });

  it("devuelve null si el elemento no pertenece a la rutina", () => {
    expect(moveItemInOrder(ORDER, "z", "up")).toBeNull();
  });

  it("no modifica el orden original", () => {
    moveItemInOrder(ORDER, "b", "up");
    expect(ORDER).toEqual(["a", "b", "c"]);
  });
});
