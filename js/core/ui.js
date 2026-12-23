const svg = (d, fill) => `<svg viewBox="0 0 24 24" aria-hidden="true" ${fill ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"'}>${d}</svg>`;
export const icon = {
  play: svg('<path d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l11-6.8a.8.8 0 0 0 0-1.4l-11-6.8A.8.8 0 0 0 8 5.2z"/>', 1),
  mic: svg('<rect x="8.5" y="2.5" width="7" height="12" rx="3.5" fill="currentColor"/><path d="M5 11.5a7 7 0 0 0 14 0M12 18.5v3M8.5 21.5h7"/>'),
  close: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
  check: svg('<path d="M4.5 12.5l5 5 10-11"/>'),
  cross: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
  chevron: svg('<path d="M9 5l7 7-7 7"/>'),
  grid: svg('<rect x="3" y="3" width="8" height="8" rx="2.4"/><rect x="13" y="3" width="8" height="8" rx="2.4"/><rect x="3" y="13" width="8" height="8" rx="2.4"/><rect x="13" y="13" width="8" height="8" rx="2.4"/>', 1),
  car: svg('<path fill-rule="evenodd" d="M7.2 4h9.6a2.6 2.6 0 0 1 2.5 1.8l1.2 3.9A3 3 0 0 1 22 12.3V19a1.5 1.5 0 0 1-1.5 1.5h-1A1.5 1.5 0 0 1 18 19v-1H6v1a1.5 1.5 0 0 1-1.5 1.5h-1A1.5 1.5 0 0 1 2 19v-6.7a3 3 0 0 1 1.5-2.6l1.2-3.9A2.6 2.6 0 0 1 7.2 4zm.300 2-1 3.3h11l-1-3.3zM6 12.2a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm12 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z"/>', 1),
  sliders: svg('<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/>'),
};
export const logo = (b, alt = '') => `<img src="${b.file}" alt="${alt}" draggable="false">`;
export const wait = ms => new Promise(r => setTimeout(r, ms));
