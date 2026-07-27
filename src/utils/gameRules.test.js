import { afterEach, describe, expect, it, vi } from "vitest";
import { rollDie } from "./gameRules";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("rollDie", () => {
  it("no devuelve una cara que ya salio en la ronda", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);

    expect(rollDie([1, 2, 3])).toBe(4);
  });

  it("elige uniformemente entre las caras disponibles", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.99);

    expect(rollDie([2, 4, 6])).toBe(5);
  });

  it("vuelve a habilitar todas las caras si no queda ninguna disponible", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);

    expect(rollDie([1, 2, 3, 4, 5, 6])).toBe(1);
  });
});
