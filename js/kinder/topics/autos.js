import { topic } from './topic.js';

// Marken in fünf Kategorien, in jeder von bekannt nach selten.
// `say` = Aussprache für die Sprachausgabe, falls sie vom Namen abweicht.
const b = (id, name, extra = {}) => ({ id, name, say: name, file: `assets/logos/${id}.svg`, ...extra });
const say = s => ({ say: s });
const png = id => ({ file: `assets/logos/${id}.png` });

const PACKS = [
  { id: 'strasse', name: 'Auf der Straße', color: 'blue', items: [
    b('volkswagen', 'VW', say('Vau Weh')), b('bmw', 'BMW'), b('mercedes', 'Mercedes'), b('audi', 'Audi'),
    b('porsche', 'Porsche'), b('opel', 'Opel'), b('ford', 'Ford'), b('skoda', 'Škoda', say('Skoda')),
    b('seat', 'Seat', say('Se-at')), b('cupra', 'Cupra'), b('mini', 'Mini'), b('smart', 'Smart'),
    b('toyota', 'Toyota'), b('fiat', 'Fiat'), b('renault', 'Renault'), b('peugeot', 'Peugeot'),
    b('citroen', 'Citroën'), b('dacia', 'Dacia', say('Datscha')), b('volvo', 'Volvo'), b('tesla', 'Tesla'),
    b('polestar', 'Polestar'),
  ] },
  { id: 'unterwegs', name: 'Weit gereist', color: 'teal', items: [
    b('hyundai', 'Hyundai'), b('kia', 'Kia'), b('mazda', 'Mazda'), b('nissan', 'Nissan'), b('honda', 'Honda'),
    b('suzuki', 'Suzuki'), b('mitsubishi', 'Mitsubishi'), b('subaru', 'Subaru'), b('lexus', 'Lexus'),
    b('mg', 'MG', say('Em Ge')), b('byd', 'BYD', say('B Y D')), b('daihatsu', 'Daihatsu'), b('infiniti', 'Infiniti'),
  ] },
  { id: 'traum', name: 'Traumautos', color: 'orange', items: [
    b('ferrari', 'Ferrari'), b('lamborghini', 'Lamborghini'), b('maserati', 'Maserati'), b('jaguar', 'Jaguar'),
    b('landrover', 'Land Rover'), b('bentley', 'Bentley'), b('rollsroyce', 'Rolls-Royce'), b('astonmartin', 'Aston Martin'),
    b('bugatti', 'Bugatti'), b('mclaren', 'McLaren'), b('alfaromeo', 'Alfa Romeo'), b('lotus', 'Lotus'),
    b('maybach', 'Maybach'), b('abarth', 'Abarth'), b('alpina', 'Alpina'), b('alpine', 'Alpine', say('Alpin')),
  ] },
  { id: 'profi', name: 'Für Profis', color: 'indigo', items: [
    b('jeep', 'Jeep'), b('chevrolet', 'Chevrolet'), b('dodge', 'Dodge'), b('ram', 'RAM', say('Ram')),
    b('cadillac', 'Cadillac'), b('hummer', 'Hummer'), b('gmc', 'GMC', say('G M C')), b('buick', 'Buick', say('Bjuick')),
    b('chrysler', 'Chrysler'), b('lincoln', 'Lincoln'), b('pontiac', 'Pontiac'),
    b('ds', 'DS', say('De Es')), b('lancia', 'Lancia', { say: 'Lantscha', ...png('lancia') }), b('saab', 'Saab'),
    b('rover', 'Rover', png('rover')), b('trabant', 'Trabant'),
  ] },
  { id: 'exoten', name: 'Exoten', color: 'pink', items: [
    b('genesis', 'Genesis'), b('ssangyong', 'SsangYong', say('Ssang Jong')), b('nio', 'NIO', say('Nio')), b('xpeng', 'Xpeng', say('X Peng')),
    b('leapmotor', 'Leapmotor', say('Liep Motor')), b('xiaomi', 'Xiaomi', say('Schaomi')), b('lada', 'Lada'), b('tata', 'Tata'),
    b('acura', 'Acura', say('Akura')), b('vinfast', 'VinFast', say('Winfast')), b('koenigsegg', 'Koenigsegg', say('Königsegg')), b('pagani', 'Pagani'),
    b('rimac', 'Rimac', say('Rimatz')), b('caterham', 'Caterham'), b('rivian', 'Rivian'), b('vauxhall', 'Vauxhall', say('Wocksholl')),
    b('daewoo', 'Daewoo', say('Däwu')), b('delorean', 'DeLorean'), b('tatra', 'Tatra', png('tatra')), b('holden', 'Holden'),
  ] },
];

export default topic({
  id: 'autos',
  name: 'Autos',
  about: 'Marken am Logo erkennen',
  allName: 'Alle Automarken',
  plural: 'Marken',
  ask: 'Welche Marke ist das?',
  store: 'cogni.automarken',
  packs: PACKS,
  face: b => `<img src="${b.file}" alt="" draggable="false">`,
});
