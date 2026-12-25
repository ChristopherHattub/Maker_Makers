// Every page of the holiday kit: source name -> { theme, flat: outlines cut into plates, fonts: a sculpted page that also needs lettering, file: page name when it differs }.
const T = (theme, solid, flat = '', more = {}) => Object.fromEntries([...solid.split(' ').map((n) => [n, { theme, ...more[n] }]), ...flat.split(' ').map((n) => [n, { theme, flat: true, ...more[n] }])].filter(([n]) => n));
const HANUKKAH = { libs: ['hanukkah'] }, STICK = { libs: ['stickers'] }, HATS = { libs: ['hats'] }, PARTY = { libs: ['stickers', 'party'] }, PARTYTEXT = { ...PARTY, fonts: true }, CHARMS = { libs: ['stickers', 'treats'] };
export const PAGES = {
  ...T('halloween', 'ghost-builder pumpkin-plotter witch-hat skull-sculptor spider', '', { 'ghost-builder': STICK, 'pumpkin-plotter': STICK, 'witch-hat': STICK, 'skull-sculptor': HATS, spider: HATS }),
  ...T('christmas', 'holiday-tree gift-box-2 ornament-stacker holiday-tree-topper nutcracker gingerbread-house', 'snowflake', { 'holiday-tree': CHARMS, 'gingerbread-house': CHARMS, 'gift-box-2': { libs: ['stickers', 'treats'], fonts: true }, 'ornament-stacker': { libs: ['stickers', 'hats'] }, 'holiday-tree-topper': STICK, nutcracker: HATS }),
  ...T('hanukkah', 'dreidel-creator menorah-creator infinity-cube', 'gelt-chain menorah-gear-toy hanukkah-fidgets', { 'dreidel-creator': HANUKKAH, 'menorah-creator': HANUKKAH, 'infinity-cube': HANUKKAH, 'gelt-chain': HANUKKAH, 'menorah-gear-toy': { ...HANUKKAH, fonts: true }, 'hanukkah-fidgets': { ...HANUKKAH, fonts: true } }),
  ...T('newyear', 'confetti-cannon party-hat party-whistle', 'countdown-clock', { 'confetti-cannon': PARTY, 'party-hat': PARTYTEXT, 'party-whistle': PARTY }),
  ...T('valentines', '', 'conversation-hearts valentines-card'),
  ...T('easter', 'egg-decorator bunny-builder chick-hatcher flower-pot egg-basket', 'butterfly-wings', { 'egg-decorator': { libs: ['stickers', 'hats'] }, 'bunny-builder': { libs: ['stickers', 'hats'] }, 'chick-hatcher': { libs: ['stickers', 'hats'] }, 'flower-pot': PARTY, 'egg-basket': STICK, 'butterfly-wings': STICK }),
  ...T('birthday', 'cake-stacker pinata party-popper cupcake-maker birthday-crown', 'candle-number banner-letters', { 'cake-stacker': PARTYTEXT, 'cupcake-maker': PARTYTEXT, pinata: PARTY, 'party-popper': PARTY, 'birthday-crown': PARTYTEXT }),
  ...T('stpatricks', 'pot-of-gold leprechaun-hat', 'lucky-horseshoe clover-chain', { 'pot-of-gold': { libs: ['stickers', 'hats'] }, 'leprechaun-hat': STICK }),
  ...T('july4', '', 'firework-burst star-spangled-star', { 'firework-burst': { libs: ['july4'] }, 'star-spangled-star': { libs: ['july4'] } }),
  ...T('harvest', 'turkey-builder cornucopia acorn-pinecone-set scarecrow-stacker pumpkin-pie-slice', 'leaf-press gratitude-place-cards')
};
