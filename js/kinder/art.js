// Bilder der Themen. Schrift der Klötze ist die Schreiblernschrift der App.
const car = `<svg class="art" viewBox="0 0 320 190" aria-hidden="true">
  <ellipse cx="160" cy="178" rx="142" ry="9" fill="#000" opacity=".18"/>
  <rect x="38" y="138" width="42" height="40" rx="12" fill="#1c1c1e"/><rect x="240" y="138" width="42" height="40" rx="12" fill="#1c1c1e"/>
  <path d="M84 24c4-11 12-16 24-16h104c12 0 20 5 24 16l18 48H66z" fill="#e0a800"/>
  <path d="M96 30c2-6 6-9 13-9h102c7 0 11 3 13 9l14 40H82z" fill="#17324d"/>
  <path d="M112 21h34L118 70H86z" fill="#fff" opacity=".16"/>
  <rect x="36" y="62" width="30" height="16" rx="8" fill="#e0a800"/><rect x="254" y="62" width="30" height="16" rx="8" fill="#e0a800"/>
  <path d="M30 104c0-22 16-36 38-36h184c22 0 38 14 38 36v36c0 10-7 16-16 16H46c-9 0-16-6-16-16z" fill="#ffcc00"/>
  <path d="M30 128h260v12c0 10-7 16-16 16H46c-9 0-16-6-16-16z" fill="#e0a800"/>
  <circle cx="66" cy="104" r="17" fill="#fff"/><circle cx="66" cy="104" r="10" fill="#cfe8ff"/><circle cx="254" cy="104" r="17" fill="#fff"/><circle cx="254" cy="104" r="10" fill="#cfe8ff"/>
  <rect x="98" y="134" width="124" height="12" rx="6" fill="#1c1c1e" opacity=".75"/>
  <circle cx="160" cy="98" r="30" fill="#fff"/><text x="160" y="112" text-anchor="middle" font-size="40" font-weight="800" fill="#0a5fd1">?</text></svg>`;

const block = (x, y, r, char, face, side) => `<g transform="translate(${x} ${y}) rotate(${r})">
  <rect x="-41" y="-35" width="82" height="82" rx="17" fill="${side}"/><rect x="-41" y="-41" width="82" height="82" rx="17" fill="${face}"/>
  <text y="20" text-anchor="middle" font-family="Andika, sans-serif" font-size="58" font-weight="700" fill="#fff">${char}</text></g>`;
const blocks = (a, b, c) => `<svg class="art" viewBox="0 0 320 190" aria-hidden="true">
  <ellipse cx="160" cy="178" rx="128" ry="9" fill="#000" opacity=".18"/>
  ${block(103, 130, 0, a, '#d98e00', '#a86c00')}${block(213, 130, 0, b, '#1f7ae0', '#0f55a6')}${block(160, 47, -7, c, '#1f8a3b', '#12602a')}</svg>`;

export const art = { autos: car, alphabet: blocks('B', 'C', 'A'), zahlen: blocks('2', '3', '1') };
