// Marken in vier Paketen. `say` = Aussprache für die Sprachausgabe,
// `alt` = weitere Schreibweisen, wie die Spracherkennung sie bei Kindern liefert.
const b = (id, name, pack, alt = [], extra = {}) =>
  ({ id, name, pack, alt, file: `assets/logos/${id}.svg`, say: name, ...extra });

export const PACKS = [
  { id: 'strasse', name: 'Auf der Straße', color: 'blue' },
  { id: 'unterwegs', name: 'Weit gereist', color: 'teal' },
  { id: 'traum', name: 'Traumautos', color: 'orange' },
  { id: 'profi', name: 'Für Profis', color: 'indigo' },
];

export const BRANDS = [
  b('volkswagen', 'VW', 'strasse', ['volkswagen', 'v w', 'vau we', 'vau weh', 'fau we', 'fau weh', 'pfau weh', 'vauwe', 'folkswagen'], { say: 'Vau Weh' }),
  b('bmw', 'BMW', 'strasse', ['b m w', 'be em we', 'beemwe', 'bm we', 'be m w']),
  b('mercedes', 'Mercedes', 'strasse', ['mercedes benz', 'merzedes', 'mertsedes', 'benz', 'daimler', 'zedes']),
  b('audi', 'Audi', 'strasse', ['audis', 'audie', 'audy', 'auti', 'audio', 'howdy']),
  b('porsche', 'Porsche', 'strasse', ['porsch', 'borsche', 'porche', 'forsche', 'posche']),
  b('opel', 'Opel', 'strasse', ['opels', 'opl', 'obel', 'oppel', 'oper', 'pepel']),
  b('ford', 'Ford', 'strasse', ['fort', 'fords', 'vort', 'foad']),
  b('skoda', 'Škoda', 'strasse', ['scoda', 'koda', 'schkoda', 'skodar', 'skota', 'coda'], { say: 'Skoda' }),
  b('seat', 'Seat', 'strasse', ['siat', 'se at', 'ziat', 'sehat', 'seatt', 'ze at', 'seeat'], { say: 'Se-at' }),
  b('toyota', 'Toyota', 'strasse', ['tojota', 'toyoter', 'yota', 'jota']),
  b('fiat', 'Fiat', 'strasse', ['viat', 'fi at', 'fiats', 'fiert']),
  b('tesla', 'Tesla', 'strasse', ['tessla', 'teslar', 'teslas', 'desla', 'tezla']),

  b('renault', 'Renault', 'unterwegs', ['reno', 'renno', 'reno', 'rinno', 'renaud', 'reneau'], { say: 'Renault' }),
  b('peugeot', 'Peugeot', 'unterwegs', ['pöscho', 'pöjo', 'poscho', 'peugot', 'pösho', 'pojo', 'peujo']),
  b('citroen', 'Citroën', 'unterwegs', ['zitrön', 'sitroen', 'zitroen', 'citron', 'zitrone', 'citrone', 'sitro en']),
  b('dacia', 'Dacia', 'unterwegs', ['datscha', 'datscher', 'datschia', 'dazia', 'datsia', 'daccia', 'dacher'], { say: 'Datscha' }),
  b('hyundai', 'Hyundai', 'unterwegs', ['hundai', 'jundai', 'hiundai', 'hyunday', 'hündai', 'hunday', 'jundei', 'hun dai', 'hyon dai']),
  b('kia', 'Kia', 'unterwegs', ['kija', 'kiya', 'kias', 'ki a', 'gia', 'chia']),
  b('mazda', 'Mazda', 'unterwegs', ['masda', 'matsda', 'mazder', 'masta', 'matzda', 'mastda']),
  b('nissan', 'Nissan', 'unterwegs', ['nisan', 'nissen', 'missan']),
  b('honda', 'Honda', 'unterwegs', ['hondas', 'hunda', 'hondar', 'onda', 'hon da']),
  b('volvo', 'Volvo', 'unterwegs', ['wolvo', 'wolwo', 'volvos', 'folvo', 'wolfo', 'vollvo']),
  b('mini', 'Mini', 'unterwegs', ['minni', 'minis', 'mini cooper', 'minnie']),
  b('suzuki', 'Suzuki', 'unterwegs', ['susuki', 'zuzuki', 'sutsuki']),

  b('ferrari', 'Ferrari', 'traum', ['ferari', 'verrari', 'ferraris', 'errari']),
  b('lamborghini', 'Lamborghini', 'traum', ['lambo', 'lamborgini', 'lamborgino', 'lamburgini']),
  b('maserati', 'Maserati', 'traum', ['masarati', 'mazerati']),
  b('jaguar', 'Jaguar', 'traum', ['jaguare', 'yaguar', 'jagua', 'dschäguar', 'jagger']),
  b('bentley', 'Bentley', 'traum', ['bently', 'bentli', 'bentleys', 'pentley', 'bent li']),
  b('rollsroyce', 'Rolls-Royce', 'traum', ['rolls royce', 'rolls reus', 'rolls', 'rols reus', 'rolls rois', 'roll reus']),
  b('astonmartin', 'Aston Martin', 'traum', ['aston', 'eston martin', 'asten martin']),
  b('bugatti', 'Bugatti', 'traum', ['bugati', 'bogatti', 'pugatti']),
  b('mclaren', 'McLaren', 'traum', ['mc laren', 'mac laren', 'mäc laren', 'meck laren', 'mek laren', 'laren']),
  b('alfaromeo', 'Alfa Romeo', 'traum', ['alfa', 'alpha romeo', 'alpha', 'romeo']),
  b('lexus', 'Lexus', 'traum', ['leksus', 'lexos', 'lexxus', 'luxus']),
  b('landrover', 'Land Rover', 'traum', ['landrover', 'range rover', 'lend rover', 'land rower', 'rover']),

  b('smart', 'Smart', 'profi', ['smarts', 'smat', 'schmart', 'zmart'], { file: 'assets/logos/smart.png' }),
  b('cupra', 'Cupra', 'profi', ['kupra', 'cupa', 'kuppra', 'cobra', 'coupra', 'kubra']),
  b('mitsubishi', 'Mitsubishi', 'profi', ['mizubishi', 'mitsubischi', 'mitsu']),
  b('subaru', 'Subaru', 'profi', ['zubaru', 'subaro']),
  b('chevrolet', 'Chevrolet', 'profi', ['schevrolet', 'chevy', 'schewrolett', 'chevrolett', 'schefrolett', 'schewi'], { file: 'assets/logos/chevrolet.png' }),
  b('jeep', 'Jeep', 'profi', ['jeeps', 'jip', 'tschip', 'dschip', 'chip', 'gip']),
  b('polestar', 'Polestar', 'profi', ['pole star', 'polster', 'pol star', 'polstar', 'paulstar']),
  b('byd', 'BYD', 'profi', ['b y d', 'be ypsilon de', 'build your dreams', 'bi wai di', 'biwaidi'], { say: 'B Y D' }),
];

export const byId = Object.fromEntries(BRANDS.map(x => [x.id, x]));
