export const DESKTOP_BOARD_LAYOUT = { columns: 12, rows: 10 };
export const MOBILE_BOARD_LAYOUT = { columns: 8, rows: 14 };

export function getPerimeterPosition(number, columns, rows) {
  const perimeterSize = (columns * 2) + ((rows - 2) * 2);

  if (number < 1 || number > perimeterSize) {
    throw new RangeError(`La casilla ${number} no pertenece a un circuito de ${perimeterSize} posiciones.`);
  }

  let offset = number - 1;

  if (offset < columns) {
    return { column: offset + 1, row: 1 };
  }

  offset -= columns;
  if (offset < rows - 2) {
    return { column: columns, row: offset + 2 };
  }

  offset -= rows - 2;
  if (offset < columns) {
    return { column: columns - offset, row: rows };
  }

  offset -= columns;
  return { column: 1, row: rows - 1 - offset };
}
