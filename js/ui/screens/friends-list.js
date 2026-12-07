/** One friend row, shared by the Send screen (interactive) and My Friends (read-only). */
export const friendRow = (name, orderIndex, readOnly) =>
  `<div class="friend ${orderIndex >= 0 ? "sel" : ""} ${readOnly ? "ro" : ""}" data-n="${name}"><div class="av">${name[0].toUpperCase()}</div><div class="nm">${name}</div><div class="ord">${orderIndex >= 0 ? "#" + (orderIndex + 1) : ""}</div></div>`;
