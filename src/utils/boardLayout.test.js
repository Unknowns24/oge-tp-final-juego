import { describe, expect, it } from "vitest";
import {
  DESKTOP_BOARD_LAYOUT,
  getPerimeterPosition,
  MOBILE_BOARD_LAYOUT,
} from "./boardLayout";

function expectValidCircuit({ columns, rows }) {
  const positions = Array.from({ length: 40 }, (_, index) =>
    getPerimeterPosition(index + 1, columns, rows),
  );
  const uniquePositions = new Set(
    positions.map(({ column, row }) => `${column}:${row}`),
  );

  expect(uniquePositions.size).toBe(40);

  positions.forEach(({ column, row }) => {
    const isOnPerimeter =
      column === 1 || column === columns || row === 1 || row === rows;
    expect(isOnPerimeter).toBe(true);
  });

  positions.forEach((position, index) => {
    const next = positions[(index + 1) % positions.length];
    const distance =
      Math.abs(position.column - next.column) + Math.abs(position.row - next.row);
    expect(distance).toBe(1);
  });
}

describe("getPerimeterPosition", () => {
  it("distribuye las 40 casillas en el circuito de escritorio", () => {
    expectValidCircuit(DESKTOP_BOARD_LAYOUT);
  });

  it("mantiene el mismo recorrido continuo en el circuito movil", () => {
    expectValidCircuit(MOBILE_BOARD_LAYOUT);
  });
});
