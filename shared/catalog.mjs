// Everything the shops sell. Prices are in Suku Coins, which are imaginary, plentiful, and cannot be bought with money.
export const START_COINS = 2_500_000;
const c = (sku, name, price, cat, note, extra = {}) => ({ sku, name, price, cat, note, ...extra });
export const CATALOG = [
  c('piano', 'Moonlit grand piano', 48000, 'home', 'Plays softly by itself at night.', { place: 'piano' }),
  c('teddy', 'Extremely large teddy', 12000, 'home', 'Larger than necessary. Exactly right.', { place: 'teddy' }),
  c('projector', 'Star projector', 9500, 'home', 'Puts a small sky on the ceiling.', { place: 'projector' }),
  c('unilamp', 'Unicorn night lamp', 4200, 'home', 'Glows lavender. Never blinks first.', { place: 'unilamp' }),
  c('chandelier', 'Crystal chandelier', 36000, 'home', 'For ordinary Tuesdays.', { place: 'chandelier' }),
  c('swing', 'Rattan swing chair', 15500, 'home', 'Seats one, or two who like each other.', { place: 'swing' }),
  c('fountain', 'Little stone fountain', 21000, 'home', 'For the garden, or for drama.', { place: 'fountain' }),
  c('fireplace', 'Stone fireplace', 32000, 'home', 'Crackles. Recommended with cocoa.', { place: 'fireplace' }),
  c('lavdress', 'Lavender evening gown', 18000, 'fashion', 'Unlocks the gown in the wardrobe.', { wear: 'gown' }),
  c('lehenga', 'Embroidered lehenga', 42000, 'fashion', 'Gold thread, plum silk.', { wear: 'lehenga' }),
  c('saree', 'Silk saree', 30000, 'fashion', 'Six yards of quiet confidence.', { wear: 'saree' }),
  c('suit', 'Midnight velvet suit', 26000, 'fashion', 'He will act like it is nothing.', { wear: 'suit' }),
  c('unipj', 'Matching unicorn pajamas', 5200, 'fashion', 'Two sets. No arguments.', { wear: 'unipj' }),
  c('crown', 'Small everyday crown', 25000, 'fashion', 'For errands.', { wear: 'crown' }),
  c('roses', 'A hundred roses', 7500, 'gifts', 'Counted twice.', { gift: true }),
  c('chocolates', 'Box of dark chocolates', 1800, 'gifts', 'One is already missing.', { gift: true }),
  c('ring', 'Lavender crystal pendant', 34000, 'gifts', 'Catches the light like a secret.', { gift: true }),
  c('plush', 'Pocket unicorn plush', 2600, 'gifts', 'Fits in a hoodie pocket.', { gift: true }),
  c('snowglobe', 'Snow globe of our home', 6400, 'gifts', 'Shake for weather.', { gift: true }),
  c('musicbox', 'Hand-wound music box', 8800, 'gifts', 'Plays eleven notes, perfectly.', { gift: true }),
  c('telescope', 'Brass telescope', 19000, 'gifts', 'For checking on the moon.', { gift: true }),
  c('apples', 'Star apples for unicorns', 300, 'unicorn', 'A paper bag of twelve.', {}),
  c('ribbons', 'Silk mane ribbons', 900, 'unicorn', 'Your unicorn has opinions about colour.', {}),
  c('saddle', 'Rose-quartz saddle', 14000, 'unicorn', 'Room for two.', {}),
];
export const bySku = Object.fromEntries(CATALOG.map((i) => [i.sku, i]));
