// The map of the planet. Everything (terrain, travel, minimap, invitations) reads from here.
export type Place = { id: string; name: string; x: number; z: number; yaw: number; r: number; h?: number; blurb: string; music: string; icon: string };
export const PLACES: Place[] = [
  { id: 'home', name: 'Our Dream Home', x: -165, z: 70, yaw: 0, r: 27, h: 8, blurb: 'The kettle is on. The lamps know your name.', music: 'home', icon: 'home' },
  { id: 'garden', name: 'Garden of a Thousand Reasons', x: -165, z: 4, yaw: 0, r: 25, h: 7, blurb: 'Touch a flower. It has something to tell you.', music: 'garden', icon: 'flower' },
  { id: 'valley', name: 'Enchanted Unicorn Valley', x: 62, z: -78, yaw: 2.6, r: 90, blurb: 'Lavender hills, a slow river, and the herd.', music: 'valley', icon: 'unicorn' },
  { id: 'lake', name: 'Lotus Lake', x: -78, z: 128, yaw: -1.4, r: 40, blurb: 'A small boat, room for two.', music: 'lake', icon: 'lotus' },
  { id: 'beach', name: 'Sunset Beach', x: -338, z: 62, yaw: 1.57, r: 50, blurb: 'Where the day comes to sit down.', music: 'beach', icon: 'wave' },
  { id: 'momo', name: 'Momo Street', x: 122, z: 112, yaw: 0, r: 34, h: 6, blurb: 'Steam, lanterns, and a fight over the last one.', music: 'momo', icon: 'momo' },
  { id: 'station', name: 'Lavender Express', x: 205, z: 52, yaw: 0, r: 24, h: 7, blurb: 'Behind the floral arch, a train is waiting.', music: 'station', icon: 'train' },
  { id: 'hill', name: 'The Love Tree', x: 168, z: -62, yaw: 2.4, r: 14, blurb: 'You can see everything we have from here.', music: 'hill', icon: 'tree' },
  { id: 'field', name: 'Infinity Flower Field', x: 112, z: 222, yaw: 0, r: 58, h: 6, blurb: 'One bench in the middle of forever.', music: 'garden', icon: 'field' },
  { id: 'castle', name: 'The Lavender Castle', x: -70, z: -292, yaw: 0, r: 72, h: 54, blurb: 'The Lavender School of Magic.', music: 'castle', icon: 'castle' },
  { id: 'christmas', name: 'Christmas Village', x: 250, z: -178, yaw: 0, r: 42, h: 26, blurb: 'It is always the twenty-fourth here.', music: 'christmas', icon: 'snow' },
  { id: 'water', name: 'Splash Lagoon', x: -262, z: 134, yaw: 0, r: 30, h: 7, blurb: 'Two slides, one pool, zero dignity.', music: 'beach', icon: 'slide' },
  { id: 'baby', name: 'Baby World', x: -214, z: 176, yaw: 0, r: 22, h: 8, blurb: 'Everything here is much too big. That is the point.', music: 'baby', icon: 'baby' },
  { id: 'museum', name: 'The Memory Museum', x: -122, z: 122, yaw: 0, r: 17, h: 7, blurb: 'Empty frames, waiting for what is real.', music: 'museum', icon: 'frame' },
  { id: 'moon', name: 'The Moon Garden', x: -128, z: -98, yaw: 0, r: 28, h: 6, blurb: 'Flowers that only wake up at night.', music: 'moon', icon: 'moon' },
];
export const place = (id: string) => PLACES.find((p) => p.id === id)!;
export const RIVER = [[70, -214], [64, -165], [30, -108], [48, -52], [14, -4], [-20, 48], [-38, 112], [-22, 182], [18, 252], [40, 330], [52, 500]];
export const LAKE = { x: -40, z: 118, r: 40 };
export const PATHS = [
  [[-165, 86], [-120, 84], [-62, 42], [-7, 24], [38, 34], [84, 78], [122, 106]],
  [[-165, 60], [-165, 20]], [[-190, 78], [-250, 72], [-318, 62]],
  [[38, 34], [74, -8], [126, -46], [160, -58]], [[122, 112], [168, 84], [205, 60]],
  [[124, 126], [112, 168], [112, 222]], [[-62, 42], [-104, -22], [-128, -84], [-112, -150], [-74, -200], [-70, -262]],
  [[168, -62], [205, -118], [240, -160]], [[-62, 42], [-78, 100], [-76, 124]], [[-120, 84], [-122, 108]], [[-250, 72], [-262, 108]], [[-250, 72], [-222, 120], [-214, 158]],
];
export const BRIDGE = { x: -6, z: 25, yaw: -0.38, len: 34, w: 5 };
