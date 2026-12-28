// Iconos del escritorio, dibujados a mano en SVG.
const f = (d, c, x = '') => `<path d="${d}" fill="${c}" ${x}/>`, r = (x, y, w, h, c, q = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${c}"/>`, l = (d, c, w = 2) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const I = {
  inicio: r(2, 3, 9, 8.5, 'currentColor') + r(12.5, 2, 9.5, 9.5, 'currentColor') + r(2, 13, 9, 8.5, 'currentColor') + r(12.5, 13, 9.5, 9.5, 'currentColor'),
  carpeta: f('M2 5h7l2 2h11v13H2z', '#e8a33a') + f('M2 9h20v11H2z', '#ffd36b'),
  equipo: r(2, 4, 20, 13, '#3a7fc1', 1) + r(3.5, 5.5, 17, 10, '#9fd4ff') + r(9, 17, 6, 2.5, '#8c98a5') + r(6, 19.5, 12, 1.5, '#b9c3cd'),
  doc: f('M5 2h10l4 4v16H5z', '#fff') + f('M15 2v4h4z', '#b9c7d6') + r(7.5, 9, 9, 1.3, '#2b6cb0') + r(7.5, 12, 9, 1.3, '#8fa3b8') + r(7.5, 15, 6, 1.3, '#8fa3b8'),
  imagen: r(2, 4, 20, 16, '#e9f3fb', 1) + r(3.5, 5.5, 17, 13, '#6bb7ea') + f('M3.5 18.5 9 11l4 5 2.5-3 5 5.5z', '#2c7a4b') + '<circle cx="16.5" cy="9" r="1.8" fill="#ffd34d"/>',
  web: '<circle cx="12" cy="12" r="10" fill="#1f7fd1"/>' + l('M2.5 12h19M12 2.2c-5.5 6-5.5 13.5 0 19.6 5.5-6 5.5-13.5 0-19.6', '#d9efff', 1.4),
  correo: r(2, 5, 20, 14, '#1f7fd1', 1) + l('m3 6.5 9 7 9-7', '#fff', 1.6),
  terminal: r(2, 4, 20, 16, '#0c2a4d', 1) + l('m5.5 9 3.5 3-3.5 3M11.5 15.5h6', '#fff', 1.7),
  config: '<circle cx="12" cy="12" r="6.2" fill="none" stroke="currentColor" stroke-width="3"/>' + l('M12 1.8v3M12 19.2v3M1.8 12h3M19.2 12h3M4.8 4.8l2.1 2.1M17.1 17.1l2.1 2.1M19.2 4.8l-2.1 2.1M6.9 17.1l-2.1 2.1', 'currentColor', 2.6),
  tareas: r(2, 3, 20, 18, '#e9eef3', 1) + l('M4 14h3l2-6 3 10 2.5-7 1.5 3h4', '#1f8a5b', 1.7),
  calc: r(4, 2, 16, 20, '#47525e', 1.5) + r(6, 4, 12, 4.5, '#bfe3ff') + [0, 1, 2].map(y => [0, 1, 2].map(x => r(6 + x * 4.4, 11 + y * 3.4, 3, 2.2, x === 2 ? '#4aa3e8' : '#dfe6ec')).join('')).join(''),
  notas: r(4, 3, 16, 19, '#cfe8fb', 1) + r(4, 3, 16, 3.5, '#3c8dcc') + [9, 12, 15, 18].map(y => r(6.5, y, 11, 1.1, '#5c7f9a')).join(''),
  paint: f('M12 3C6 3 2 7 2 12s4 8 8 8c2.5 0 1.5-2.5 2.5-3.5S22 17 22 11 17 3 12 3z', '#f3e3c8') + [['7', '9', '#e2483d'], ['12', '7', '#2f86d6'], ['17', '10', '#f2b632'], ['6.5', '14', '#3aa655']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="1.9" fill="${c}"/>`).join(''),
  minas: r(2, 2, 20, 20, '#c3cad1', 1) + '<circle cx="12" cy="12" r="5" fill="#20252b"/>' + l('M12 4.5v15M4.5 12h15M6.7 6.7l10.6 10.6M17.3 6.7 6.7 17.3', '#20252b', 1.5) + '<circle cx="10.4" cy="10.4" r="1.3" fill="#fff"/>',
  papelera: f('M5 7h14l-1.5 15h-11z', '#d5e6f2') + r(4, 5, 16, 2, '#9db7ca') + l('M9 10l.6 9M12 10v9M15 10l-.6 9', '#7f9db3', 1.2),
  persona: '<circle cx="12" cy="8" r="4.5" fill="currentColor"/>' + f('M3 22c0-6 4-8.5 9-8.5s9 2.5 9 8.5z', 'currentColor'),
  apagar: l('M7 5.5a8.5 8.5 0 1 0 10 0M12 2v9', 'currentColor', 2.2), lupa: '<circle cx="10" cy="10" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/>' + l('m15 15 6 6', 'currentColor'),
  volumen: f('M2 9h4l6-5v16l-6-5H2z', 'currentColor') + l('M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13', 'currentColor', 1.8), red: l('M2 9a14 14 0 0 1 20 0M5.5 13a9 9 0 0 1 13 0M9 16.8a4 4 0 0 1 6 0', 'currentColor') + '<circle cx="12" cy="20" r="1.5" fill="currentColor"/>',
};
export const icon = (k, c = '') => `<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true">${I[k] ?? I.doc}</svg>`;
