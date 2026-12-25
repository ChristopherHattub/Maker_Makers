// Slot registry. Add a generator by adding an entry to GENERATORS with the next free slot number.
const MIN_SLOTS = 40; // internal lookup table size only; the homepage shows filled slots, not empty ones
const GRID_COLUMNS = 4;

const GENERATORS = [
  {
    slot: 1,
    title: 'Ghost Builder',
    bundle: 'halloween',
    category: 'SPOOKY // FIGURES',
    thumbnailUrl: 'assets/thumbnails/ghost-builder.svg',
    programUrl: 'programs/ghost-builder.html',
    description: 'Parametric ghost with folds, arms, a face and embossed stamps and carved jack-o-lantern faces. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 2,
    title: 'Pumpkin Plotter',
    bundle: 'halloween',
    category: 'SPOOKY // HARVEST',
    thumbnailUrl: 'assets/thumbnails/pumpkin-plotter.svg',
    programUrl: 'programs/pumpkin-plotter.html',
    description: 'Parametric pumpkin with adjustable ribs, texture, a curly stem, an optional hollow inside and embossed stamps and carved jack-o-lantern faces. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 5,
    title: 'Witch Hat',
    bundle: 'halloween',
    category: 'SPOOKY // HEADWEAR',
    thumbnailUrl: 'assets/thumbnails/witch-hat.svg',
    programUrl: 'programs/witch-hat.html',
    description: 'Parametric witch hat with adjustable cone height, swoop, lean and floppy tip, a curled or wavy brim, a raised hat band and a flat solid or hollow underside. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 7,
    title: 'Skull Sculptor',
    bundle: 'halloween',
    category: 'SPOOKY // BONES',
    thumbnailUrl: 'assets/thumbnails/skull-sculptor.svg',
    programUrl: 'programs/skull-sculptor.html',
    description: 'A smooth sculpted skull with real cheekbones and jaw. Choose round, heart, star, sleepy or square sockets, six kinds of teeth, glowing eyes and an open jaw, then dress it as a sugar skull, a pirate, a cracked relic or a king. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 3,
    title: 'Spider',
    bundle: 'halloween',
    category: 'SPOOKY // CREATURES',
    thumbnailUrl: 'assets/thumbnails/spider.svg',
    programUrl: 'programs/spider.html',
    description: 'A cute round spider with big shiny eyes. Pick a round, long or pointy body, a heart, star, hourglass, skull, striped or spotted back, a witch hat, bow or top hat, striped socks and a fuzzy coat, then set the legs, knees and extra eyes. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 6,
    title: 'Snowflake Studio',
    bundle: 'christmas',
    category: 'CHRISTMAS // ORNAMENTS',
    thumbnailUrl: 'assets/thumbnails/snowflake.svg',
    programUrl: 'programs/snowflake.html',
    description: 'Flat printable snowflake ornament: set the number and length of arms, add rows of branches, change the centre and arm tips, and add a hanging loop. A Styles tab of picture cards (fern, lace, crystal and more) sets a whole look. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 8,
    title: 'Holiday Tree',
    bundle: 'christmas',
    category: 'CHRISTMAS // TREES',
    thumbnailUrl: 'assets/thumbnails/holiday-tree.svg',
    programUrl: 'programs/holiday-tree.html',
    description: 'Tiered Christmas tree with adjustable height, width, tier count and wavy bough edges, a trunk, a snow base, baubles and a ball or star topper. Every bough has a self-supporting underside. A Styles tab of picture cards sets a whole look. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 10,
    title: 'Key Clicker',
    category: 'DESK // FIDGETS',
    thumbnailUrl: 'assets/thumbnails/key-clicker.svg',
    programUrl: 'programs/key-clicker.html',
    description: 'Pad of connected clicker buttons: pick how many (1 to 12), rows, button shape, body shape, keycap height and rounding, and type a character on every keycap. Optional switch socket under each key. Caps print flat beside the body with no supports. Paint body, caps and characters in the Color tool and export .STL.'
  },
  {
    slot: 11,
    title: 'Name Keychain',
    category: 'KEYCHAINS // PERSONAL',
    thumbnailUrl: 'assets/thumbnails/name-keychain.svg',
    programUrl: 'programs/name-keychain.html',
    description: 'Personalised name keychain: type one or two lines, pick a lettering style, plate shape, border and key ring hole, then tune size and thickness. Prints flat with no supports. Paint plate, border and letters in the Color tool and export .STL.'
  },
  {
    slot: 12,
    title: 'Image Clicker',
    category: 'FIDGET // CLICKERS',
    thumbnailUrl: 'assets/thumbnails/image-clicker.svg',
    programUrl: 'programs/image-clicker.html',
    description: 'Upload a PNG, JPG or SVG, or pick a shape, and turn it into a print-in-place fidget clicker: the picture becomes the button outline or is raised on a badge. Set button size, travel, hinge softness, housing wall and an optional keyring loop. Everything runs in your browser. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 13,
    title: 'Snowman Builder',
    category: 'CHRISTMAS // SNOWMAN',
    thumbnailUrl: 'assets/thumbnails/ornament-stacker.svg',
    programUrl: 'programs/ornament-stacker.html',
    description: 'A snowman-building game: start from a dressed snowman (classic, Santa, cowboy, party and more), pick one to four snowballs, then drag hats, faces, scarves, buttons, three kinds of arms and six kinds of mittens from a picture catalog onto the snowman, with a guide showing where each lands. Add as many as you like, paint parts in the Color tool and export .STL.'
  },
  {
    slot: 15,
    title: 'Pottery Wheel',
    category: 'POTTERY // WHEEL',
    thumbnailUrl: 'assets/thumbnails/pottery-wheel.svg',
    programUrl: 'programs/pottery-wheel.html',
    description: 'Spin a lump of clay on a wheel and mold it with the mouse or your finger: press, pinch, swell, smooth and pull it taller. Add throwing rings, fluting, facets and a mug handle, with an overhang limit that keeps it printable. Paint glaze in the Color tool and export .STL.'
  },
  {
    slot: 16,
    title: 'Gift Box',
    bundle: 'christmas',
    category: 'CHRISTMAS // GIFTS',
    thumbnailUrl: 'assets/thumbnails/gift-box-2.svg',
    programUrl: 'programs/gift-box-2.html',
    description: 'A working gift box with a lid that slips over a hollow box, shown in a cozy Christmas workshop with a turning table, fireplace, tree and falling snow. Ten presets plus square, round or hexagon shapes, wall, lid fit, ribbon bands and a classic, pom-pom or flat bow, then tap the box to stick on stars, hearts, trees and more, or your own words in ten font styles and any size. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 17,
    title: 'Turkey Builder',
    bundle: 'thanksgiving',
    category: 'FALL // FIGURES',
    thumbnailUrl: 'assets/thumbnails/turkey-builder.svg',
    programUrl: 'programs/turkey-builder.html',
    description: 'A plump cartoon turkey with a fan of up to three rows of feathers. Add a pilgrim hat, beanie or leaf crown, a scarf or bow tie, belly feathers and one of five color schemes, then set the plumpness, neck and feather spread. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 18,
    title: 'Cornucopia',
    bundle: 'thanksgiving',
    category: 'FALL // HARVEST',
    thumbnailUrl: 'assets/thumbnails/cornucopia.svg',
    programUrl: 'programs/cornucopia.html',
    description: 'A curled horn of plenty spilling pumpkins, apples, grapes, corn and more. Choose basket weave, rope coils, ribs or a smooth horn, add a bow and autumn leaves, and set the curl, the mouth and how full it is. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 19,
    title: 'Leaf Press Ornament',
    bundle: 'thanksgiving',
    category: 'FALL // LEAVES',
    thumbnailUrl: 'assets/thumbnails/leaf-press.svg',
    programUrl: 'programs/leaf-press.html',
    description: 'A maple, oak, birch, ginkgo or beech leaf with a full network of raised veins, as a hanging ornament, a coaster or a cookie stamp. Six autumn colors, two-tone leaves, jagged edges and vein sliders. Prints flat. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 20,
    title: 'Pumpkin Pie Slice',
    bundle: 'thanksgiving',
    category: 'FALL // KITCHEN',
    thumbnailUrl: 'assets/thumbnails/pumpkin-pie-slice.svg',
    programUrl: 'programs/pumpkin-pie-slice.html',
    description: 'A slice of pie that is a box with a lid, or a solid slice. Six pies (pumpkin, cherry, blueberry, apple, key lime, chocolate), five toppings such as whipped cream and lattice, and an optional smiling face. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 21,
    title: 'Acorn & Pinecone Set',
    bundle: 'thanksgiving',
    category: 'FALL // FOREST',
    thumbnailUrl: 'assets/thumbnails/acorn-pinecone-set.svg',
    programUrl: 'programs/acorn-pinecone-set.html',
    description: 'Acorns with scaled, knitted or smooth caps and pinecones with real rows of scales. Give them faces, leaves, frosted tips or hanging loops, and set how many of each and every size. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 22,
    title: 'Scarecrow Stacker',
    bundle: 'thanksgiving',
    category: 'FALL // FIGURES',
    thumbnailUrl: 'assets/thumbnails/scarecrow-stacker.svg',
    programUrl: 'programs/scarecrow-stacker.html',
    description: 'A friendly sack-faced scarecrow with straw cuffs. Pick patches, dungarees or a vest, a straw, floppy or top hat, a pumpkin head, a crow friend, and a hay bale or sprouting ground to stand on. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 23,
    title: 'Gratitude Place Cards',
    bundle: 'thanksgiving',
    category: 'FALL // TABLE',
    thumbnailUrl: 'assets/thumbnails/gratitude-place-cards.svg',
    programUrl: 'programs/gratitude-place-cards.html',
    description: 'Name cards for the Thanksgiving table: type the names, then pick a maple leaf, acorn, pumpkin, turkey, heart or wheat picture, a card shape, a border and colors. Each card stands in a slotted bar printed beside it. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 24,
    title: 'Countdown Clock Topper',
    bundle: 'newyear',
    category: 'NEW YEAR // COUNTDOWN',
    thumbnailUrl: 'assets/thumbnails/countdown-clock.svg',
    programUrl: 'programs/countdown-clock.html',
    description: 'A flat New Year clock face: drag the hands on a live clock to set the time, pick the year, then add ticks, numbers, a starburst and an optional cake stick or hang loop. Prints flat with no supports. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 25,
    title: 'Confetti Cannon',
    bundle: 'newyear',
    category: 'NEW YEAR // PARTY POPPER',
    thumbnailUrl: 'assets/thumbnails/confetti-cannon.svg',
    programUrl: 'programs/confetti-cannon.html',
    description: 'A party popper mid-pop, with stars, dots, hearts and streamers bursting out of the top. Choose the pattern, a smiling face, a round, star or cloud stand, and how high, wide and full the burst is. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 26,
    title: 'Party Hat Spinner',
    bundle: 'newyear',
    category: 'NEW YEAR // PARTY HATS',
    thumbnailUrl: 'assets/thumbnails/party-hat.svg',
    programUrl: 'programs/party-hat.html',
    description: 'A hollow cone party hat you decorate: paint raised and carved patterns on a wrap-around grid, mirror them around the hat, or click shapes straight onto it. Add a brim band and a pom-pom, point or flat top. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 27,
    title: 'Party Whistle',
    bundle: 'newyear',
    category: 'NEW YEAR // NOISE MAKERS',
    thumbnailUrl: 'assets/thumbnails/party-whistle.svg',
    programUrl: 'programs/party-whistle.html',
    description: 'A noise maker you blow into: a duct whistle with a tunable chamber length, air slot and window, plus party bands and a lanyard loop. Prints flat. Tune the sound with the sliders (the pitch depends on your printer, so test a few). Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 28,
    title: 'Conversation Hearts',
    bundle: 'valentines',
    category: "VALENTINE'S // CANDY",
    thumbnailUrl: 'assets/thumbnails/conversation-hearts.svg',
    programUrl: 'programs/conversation-hearts.html',
    description: 'Candy hearts, squares, rounds, ovals and stars with your own words on each one, fitted to the shape for you. Print them loose or joined in a row, with soft edges, an edge line, bold letters and a keychain loop. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 29,
    title: 'Valentine Card',
    bundle: 'valentines',
    category: "VALENTINE'S // CARDS",
    thumbnailUrl: 'assets/thumbnails/valentines-card.svg',
    programUrl: 'programs/valentines-card.html',
    description: 'A flat Valentine card with your own words, a heart picture (arrow, balloons, love letter and more), a border and a scalloped lace edge. It stands in a slotted foot printed beside it. Six color schemes. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 30,
    title: 'Egg Decorator',
    bundle: 'easter',
    category: 'EASTER // EGGS',
    thumbnailUrl: 'assets/thumbnails/egg-decorator.svg',
    programUrl: 'programs/egg-decorator.html',
    description: 'An Easter egg with raised folk flowers, stripes, waves, dots, hearts, stars or lattice in seven color schemes. Add a face, bunny ears or a bow, stand it in an egg cup or grass nest, and print it solid or hollow. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 31,
    title: 'Bunny Builder',
    bundle: 'easter',
    category: 'EASTER // BUNNIES',
    thumbnailUrl: 'assets/thumbnails/bunny-builder.svg',
    programUrl: 'programs/bunny-builder.html',
    description: 'A chubby sitting Easter bunny with big eyes. Ears up, floppy or lop, a carrot, egg, flower or heart to hold, a bow tie, scarf or waistcoat, a flower crown or top hat, and six fur colors. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 32,
    title: 'Chick Hatcher',
    bundle: 'easter',
    category: 'EASTER // HATCHING',
    thumbnailUrl: 'assets/thumbnails/chick-hatcher.svg',
    programUrl: 'programs/chick-hatcher.html',
    description: 'A baby peeking out of a cracked egg: a chick, dinosaur, turtle or duckling. Decorate the shell with dots, hearts, stars or zigzags, add a nest, a bow or a shell hat, and set the jagged edge and how far it peeks out. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 33,
    title: 'Flower Pot Planter',
    bundle: 'easter',
    category: 'SPRING // GARDEN',
    thumbnailUrl: 'assets/thumbnails/flower-pot.svg',
    programUrl: 'programs/flower-pot.html',
    description: 'A pot full of daisies, tulips, sunflowers, blossoms or cactus, or an empty pot with a drain hole for a real plant. Terracotta, round, fluted or woven pots, a smiling face, hearts or dots, and sliders for every size. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 34,
    title: 'Butterfly Wings',
    bundle: 'easter',
    category: 'SPRING // BUTTERFLIES',
    thumbnailUrl: 'assets/thumbnails/butterfly-wings.svg',
    programUrl: 'programs/butterfly-wings.html',
    description: 'A flat butterfly: drag the wing handles on a live canvas while the other wing mirrors, then add veins, a raised edge and spots by clicking the wings. Prints flat. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 35,
    title: 'Egg Hunt Basket',
    bundle: 'easter',
    category: 'EASTER // BASKETS',
    thumbnailUrl: 'assets/thumbnails/egg-basket.svg',
    programUrl: 'programs/egg-basket.html',
    description: 'A woven Easter basket in wicker, ribs or diamonds, round, bucket, square or oval. Fill it with grass and patterned eggs or leave it empty for real treats, with a rope handle and a bow. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 36,
    title: 'Cake Stacker',
    bundle: 'birthday',
    category: 'BIRTHDAY // CAKES',
    thumbnailUrl: 'assets/thumbnails/cake-stacker.svg',
    programUrl: 'programs/cake-stacker.html',
    description: 'Tiered birthday cake: drag each tier wider or taller in the Tiers tab, then add fluted sides, frosting drips, sprinkles, candle rings and a plate. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 37,
    title: 'Candle Number Topper',
    bundle: 'birthday',
    category: 'BIRTHDAY // CANDLES',
    thumbnailUrl: 'assets/thumbnails/candle-number.svg',
    programUrl: 'programs/candle-number.html',
    description: 'Chunky birthday numbers on cake spikes, with a bold outline. Fill them with stripes, dots, sprinkles or an inner line, and put a candle or a crown on top. Set the age, height, boldness and spikes. Prints flat. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 38,
    title: 'Pull-String Pinata',
    bundle: 'birthday',
    category: 'BIRTHDAY // PINATAS',
    thumbnailUrl: 'assets/thumbnails/pinata.svg',
    programUrl: 'programs/pinata.html',
    description: 'A hollow party pinata in two halves: choose a round, star or flower shape, add rows of tissue fringe, a hang loop and a pull tab, and pull the string to place the lid. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 40,
    title: 'Banner Letters',
    bundle: 'birthday',
    category: 'BIRTHDAY // BANNERS',
    thumbnailUrl: 'assets/thumbnails/banner-letters.svg',
    programUrl: 'programs/banner-letters.html',
    description: 'Type a message and get a party banner: pennant, swallowtail, round, square or scalloped flags on a drooping string, or loose flags with ribbon slots. Seven color themes, trim, and star or heart flags at the ends. Prints flat. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 41,
    title: 'Party Popper Spinner',
    bundle: 'birthday',
    category: 'BIRTHDAY // FIDGETS',
    thumbnailUrl: 'assets/thumbnails/party-popper.svg',
    programUrl: 'programs/party-popper.html',
    description: 'A print-in-place fidget: a confetti-finned ring spins on a cone and clicks over matching teeth as it turns. Set clicks per turn, click strength, fit gap and fins. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 42,
    title: 'Cupcake Maker',
    bundle: 'birthday',
    category: 'BIRTHDAY // CUPCAKES',
    thumbnailUrl: 'assets/thumbnails/cupcake-maker.svg',
    programUrl: 'programs/cupcake-maker.html',
    description: 'A fluted cupcake liner with a muffin top and a piped frosting swirl: set the turns, height and star nozzle, then add a cherry, candle, flag or sprinkles. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 43,
    title: 'Birthday Crown',
    bundle: 'birthday',
    category: 'BIRTHDAY // HATS',
    thumbnailUrl: 'assets/thumbnails/birthday-crown.svg',
    programUrl: 'programs/birthday-crown.html',
    description: 'A wearable birthday crown sized by head circumference: choose points, arches, castle or wave peaks, add jewels, band dots and a front plaque with the age. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 44,
    title: 'Gear Train Spinner',
    bundle: 'fidgets',
    category: 'DESK // FIDGETS',
    thumbnailUrl: 'assets/thumbnails/gear-train.svg',
    programUrl: 'programs/gear-train.html',
    description: 'A chain of meshing involute gears that each turn on their own pin, with an optional crank knob. Set the number of gears, teeth, tooth size and layout (line, zigzag or arc). Gears print already on their pins with cone-shaped pin heads, no supports. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 45,
    title: 'Fidget Slider',
    bundle: 'fidgets',
    category: 'DESK // FIDGETS',
    thumbnailUrl: 'assets/thumbnails/fidget-slider.svg',
    programUrl: 'programs/fidget-slider.html',
    description: 'A flared knob that slides along a dovetail track and clicks over ridges on the track walls. Set travel, click spacing, click strength, slot width and knob height. The slider prints already captured in its track on 45 degree flanks, no supports. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 46,
    title: 'Spinner Ring',
    bundle: 'fidgets',
    category: 'WEARABLE // FIDGETS',
    thumbnailUrl: 'assets/thumbnails/spinner-ring.svg',
    programUrl: 'programs/spinner-ring.html',
    description: 'A finger ring whose outer band spins around the inner band on a V rib, printed in place as one piece with no supports. Put raised text on the spinning band in 11 fonts, one of five relief patterns, or a shaped band. The Print tab plays a looping spin demo. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 47,
    title: 'Twisty Spiral Tower',
    bundle: 'fidgets',
    category: 'DESK // FIDGETS',
    thumbnailUrl: 'assets/thumbnails/spiral-tower.svg',
    programUrl: 'programs/spiral-tower.html',
    description: 'A tapered stack of polygon tiers that each spin freely on one central post, so one flick twists the tower into a spiral. Set tiers, shape (3 sides to round), size, taper, thickness and starting twist. Prints in place with a cone-shaped head on the post. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 48,
    title: 'Rattle Ball Cage',
    bundle: 'fidgets',
    category: 'DESK // FIDGETS',
    thumbnailUrl: 'assets/thumbnails/rattle-ball.svg',
    programUrl: 'programs/rattle-ball.html',
    description: 'A loose ball trapped inside a diamond-lattice lantern cage that prints with no supports. Set sides, tiers, cage size, bar thickness, ball size and rattle room. The ball stands on a short snap-off pin. The classic icosahedron, dodecahedron and other polyhedron cages are still there but need slicer supports. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 49,
    title: 'Chain-Link Fidget Chain',
    bundle: 'fidgets',
    category: 'DESK // FIDGETS',
    thumbnailUrl: 'assets/thumbnails/chain.svg',
    programUrl: 'programs/chain.html',
    description: 'Flat links that print already hooked together: each link is a frame at one end and a tent-shaped tunnel at the other. Set the number of links, width, thickness, looseness and an optional key ring. Prints flat with 45 degree tunnel roofs, no supports. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 50,
    title: 'Flip-Flop Flipper',
    bundle: 'fidgets',
    category: 'DESK // FIDGETS',
    thumbnailUrl: 'assets/thumbnails/flipper.svg',
    programUrl: 'programs/flipper.html',
    description: 'A kaleidocycle: a ring of six hinged tetrahedra with print-in-place pin hinges that turns itself inside out when you push it. Set piece length, slimness, hinge size, pin gap and the pose it prints in. Print it with supports under the three raised pieces and around the hinges. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 51,
    title: 'Pot of Gold',
    bundle: 'stpatricks',
    category: "ST PATRICK'S // GOLD",
    thumbnailUrl: 'assets/thumbnails/pot-of-gold.svg',
    programUrl: 'programs/pot-of-gold.html',
    description: 'A round cauldron heaped with gold coins, with a belt and buckle, a lucky clover or a smiling face on the front. Add a rainbow with clouds, spilled coins and handles, and set the size of the pot and the heap. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 52,
    title: 'Leprechaun Hat',
    bundle: 'stpatricks',
    category: "ST PATRICK'S // HATS",
    thumbnailUrl: 'assets/thumbnails/leprechaun-hat.svg',
    programUrl: 'programs/leprechaun-hat.html',
    description: 'A tall green hat with a curled brim, a band, a buckle and a clover, or a whole bearded gnome wearing it. Add a feather, a dent in the top and coins beside it, and set the crown, brim and band. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 53,
    title: 'Lucky Horseshoe',
    bundle: 'stpatricks',
    category: "ST PATRICK'S // LUCKY CHARMS",
    thumbnailUrl: 'assets/thumbnails/lucky-horseshoe.svg',
    programUrl: 'programs/lucky-horseshoe.html',
    description: 'A flat horseshoe with a fuller groove and square nail holes, dressed with one or three clovers and your own words. Open end up or down, hanging holes, and sliders for the band, the wrap and the nails. Prints flat. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 54,
    title: 'Clover Chain',
    bundle: 'stpatricks',
    category: "ST PATRICK'S // LUCKY CHARMS",
    thumbnailUrl: 'assets/thumbnails/clover-chain.svg',
    programUrl: 'programs/clover-chain.html',
    description: 'A row of three- or four-leaf clovers joined in one strip. Add veins or two-tone leaves, golden middles, stems, every-other colors and rings at the ends. Long chains fold back to fit the bed. Prints flat. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 55,
    title: 'Firework Burst',
    bundle: 'july4',
    category: "FOURTH OF JULY // FIREWORKS",
    thumbnailUrl: 'assets/thumbnails/firework-burst.svg',
    programUrl: 'programs/firework-burst.html',
    description: 'A flat firework of curling trails tipped with balls, stars, twinkles, hearts or drops, in one or more rings. Put a star, a dome or your own text in the middle, hang it from a loop or push it into a cake or plant pot on a stick. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 56,
    title: 'Star-Spangled Star',
    bundle: 'july4',
    category: "FOURTH OF JULY // STARS",
    thumbnailUrl: 'assets/thumbnails/star-spangled-star.svg',
    programUrl: 'programs/star-spangled-star.html',
    description: 'A Fourth of July star plaque in five designs: star and spangles, stars and stripes (straight or waving), all stripes, stars in stars, and a folded barn star. Set the points, roundness, border and hanging loop. Prints flat. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 57,
    title: 'Geo Vase',
    bundle: 'decor',
    category: 'HOME // VASES',
    thumbnailUrl: 'assets/thumbnails/geo-vase.svg',
    programUrl: 'programs/geo-vase.html',
    description: 'A hollow vase to dress up. Pick a finished look, then mix body shapes, surfaces, rims, feet and colours from picture cards, or press Surprise me. Fine tune height, widths, twist and wall thickness in the Parametric tab. The defaults and looks print with no supports. Unprinted so far.'
  },
  {
    slot: 58,
    title: 'Tea Light Lantern',
    bundle: 'decor',
    category: 'HOME // LIGHTING',
    thumbnailUrl: 'assets/thumbnails/tealight-lantern.svg',
    programUrl: 'programs/tealight-lantern.html',
    description: 'A lantern made for battery powered LED tea lights only, never a real flame. Pick a finished look or mix 18 cut-out patterns, body shapes, tops and colours from picture cards, and tap a wall to stamp words or symbols on it. Tap the lantern to light it on screen. The panel shows fire safety guidelines. The defaults and looks print with no supports. Unprinted so far.'
  },
  {
    slot: 59,
    title: 'Coaster Set',
    bundle: 'decor',
    category: 'HOME // TABLEWARE',
    thumbnailUrl: 'assets/thumbnails/coaster-set.svg',
    programUrl: 'programs/coaster-set.html',
    description: 'Coasters with a matching holder. Choose from 12 outlines, 22 raised patterns, 18 emblems and your own words, make every coaster the same or give each its own colour or pattern, and pick a cup, fence, posts or castle holder. Prints flat with no supports. Unprinted so far.'
  },
  {
    slot: 60,
    title: 'Photo Frame Maker',
    bundle: 'decor',
    category: 'HOME // PICTURE FRAMES',
    thumbnailUrl: 'assets/thumbnails/photo-frame.svg',
    programUrl: 'programs/photo-frame.html',
    description: 'A picture frame sized to your photo, with a pocket in the back. Mix 6 shapes, 15 mouldings, outer edges, line work, corner decorations and your own words from picture cards. Stands on a slot-in desk stand or hangs on a loop. The defaults and looks print with no supports. Unprinted so far.'
  },
  {
    slot: 63,
    title: 'Bookend Builder',
    bundle: 'decor',
    category: 'HOME // BOOKENDS',
    thumbnailUrl: 'assets/thumbnails/bookend-builder.svg',
    programUrl: 'programs/bookend-builder.html',
    description: 'Bookends with a picture: 12 panel scenes, or a dachshund, cats, a long-neck dinosaur, a steam train or an elephant split around your books. Pick the panel top, border, initials and colours from picture cards, as a pair or a single. The defaults and looks print with no supports. Unprinted so far.'
  },
  {
    slot: 64,
    title: 'Remote & Desk Caddy',
    bundle: 'organization',
    category: 'HOME // DESK and COUCH',
    thumbnailUrl: 'assets/thumbnails/remote-caddy.svg',
    programUrl: 'programs/remote-caddy.html',
    description: 'A caddy for remotes, phones, pens and glasses in twelve styles, with pockets sized to what you own, a front tray, a phone shelf, cable notches, 14 surfaces, rims and a name plate. Example remotes and phones show the fit on screen. Prints upright with no supports. Unprinted so far.'
  },
  {
    slot: 117,
    title: 'Cable Organizer',
    bundle: 'organization',
    category: 'HOME // CABLE MANAGEMENT',
    thumbnailUrl: 'assets/thumbnails/cable-organizer.svg',
    programUrl: 'programs/cable-organizer.html',
    description: 'Six kinds of cable tidies in sixteen styles: a desk pal that holds plugs, a clamp for the desk edge, an under-desk tray, a clip strip, single clips and cable winders. Set the cable thickness and the desk edge; each snap slot was tested with a cable of that size. Prints with no supports. Unprinted so far.'
  },
  {
    slot: 65,
    title: 'Tray Maker',
    bundle: 'organization',
    category: 'HOME // TRAYS',
    thumbnailUrl: 'assets/thumbnails/tray-maker.svg',
    programUrl: 'programs/tray-maker.html',
    description: 'Fourteen ready styles of trays and drawer bins: 13 cell layouts, 8 outlines, 14 surfaces, rims, handles, feet that stack and a name plate. Pick a look, then set the size to the drawer or desk. Every layout was tested by placing example items in it and lifting them out again. Prints flat with no supports. Unprinted so far.'
  },
  {
    slot: 66,
    title: 'Dice Tower',
    bundle: 'tabletop',
    category: 'TABLETOP // DICE',
    thumbnailUrl: 'assets/thumbnails/dice-tower.svg',
    programUrl: 'programs/dice-tower.html',
    description: 'A dice tower in twelve detailed styles: a weathered medieval keep with turrets, a classic cabinet, a tiled pagoda, a timbered tavern, a sci-fi reactor, a showcase with slits that let you watch the dice fall, a shipwreck, a giant mushroom, a stepped sun temple, a dragon keep, a library of books and a lighthouse. Dice drop through a flared mouth, tumble down zigzag ramps and roll out into a themed tray. Pick the die size, ramps, tray shape and the details of each style from pictures, then add stamps. Prints upright in one piece, designed to need no supports.'
  },
  {
    slot: 67,
    title: 'Dice Vault',
    bundle: 'tabletop',
    category: 'TABLETOP // DICE',
    thumbnailUrl: 'assets/thumbnails/dice-vault.svg',
    programUrl: 'programs/dice-vault.html',
    description: 'A lidded dice box in 12 themes, from treasure chest and spellbook to dungeon keep, dragon scales and sci-fi crate, with 18 emblems for the lid and front. Pick an open bay or round, hex, square and shaped pockets, the die size, depth and wall. Tap the box to open the lid on the dice inside. The lid prints beside the box with no supports. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 68,
    title: 'Custom Dice Maker',
    bundle: 'tabletop',
    category: 'TABLETOP // DICE',
    thumbnailUrl: 'assets/thumbnails/custom-dice.svg',
    programUrl: 'programs/custom-dice.html',
    description: 'A d4, d6, d8, d10, d12 or d20, or a full set of seven, in 12 finishes from royal gold frames and starry night to dragon scales, dungeon stone and honeycomb. Choose from 8 numeral styles, raised, engraved or inlaid numbers, pips and 18 emblems for the highest face, then tap the die to roll it. Prints with no supports on most finishes. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 69,
    title: 'Miniature Base',
    bundle: 'tabletop',
    category: 'TABLETOP // MINIATURES',
    thumbnailUrl: 'assets/thumbnails/miniature-base.svg',
    programUrl: 'programs/miniature-base.html',
    description: 'A round, square or oval miniature base with 13 sculpted grounds, from meadow and old town to lava, ice, swamp and sci-fi deck, plus scenery such as mushrooms, crystals, skulls and candles. Set the size, thickness, bevel, rim and an optional magnet pocket, and tap it to see a figure hop on. Prints flat with no supports; the magnet pocket roof is a short bridge. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 70,
    title: 'Hex Terrain Tile',
    bundle: 'tabletop',
    category: 'TABLETOP // TERRAIN',
    thumbnailUrl: 'assets/thumbnails/hex-terrain-tile.svg',
    programUrl: 'programs/hex-terrain-tile.html',
    description: 'A hexagon map tile with 16 landscapes in full colour: village, castle, forest, snowy peak, volcano, treasure island, desert, graveyard and more. Set the edge length, thickness, detail and rim, add magnet pockets at the corners or centre, and tap the tile to grow a map around it. Prints flat with no supports; magnet pocket roofs are short bridges. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 71,
    title: 'Card Deck Box',
    bundle: 'tabletop',
    category: 'TABLETOP // CARDS',
    thumbnailUrl: 'assets/thumbnails/card-deck-box.svg',
    programUrl: 'programs/card-deck-box.html',
    description: 'A deck box in 12 themes, from dragon tome and tarot case to dungeon tower and scaled deck, with 18 emblems for the front and lid. Set the card size, deck thickness, sleeve padding and clearance, choose upright or flat, and add a divider for two decks or a window in the lid. Tap it to open the lid and fan out a hand of cards. The lid prints beside the box with no supports. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 72,
    title: 'Game Piece Pawn',
    bundle: 'tabletop',
    category: 'TABLETOP // PIECES',
    thumbnailUrl: 'assets/thumbnails/game-pawn.svg',
    programUrl: 'programs/game-pawn.html',
    description: 'Board game pawns in 12 styles: classic, peg person, gem, wooden meeple, ghost, bone lord, robot, cat, slime, and little heroes you dress with hats, faces and held items to make wizards, knights, rogues, vikings and princesses. Make one or four team colours, set the height and size, and add a weight pocket. Tap the pawn to make it hop. Prints with no supports. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 73,
    title: 'Spinner Dial',
    bundle: 'tabletop',
    category: 'TABLETOP // BOARD GAME PARTS',
    thumbnailUrl: 'assets/thumbnails/spinner-dial.svg',
    programUrl: 'programs/spinner-dial.html',
    description: 'A game spinner with 2 to 12 wedges, 12 pointers from arrow and sword to rocket and dragon, 7 rims, 10 colour schemes and numbers, letters, suits or emblems on the wedges. Tap it to spin the pointer and see where it lands. Set the diameter, relief and pin clearance; the wheel, pointer and cap print flat side by side with no supports. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 74,
    title: 'Chess Piece Set',
    bundle: 'tabletop',
    category: 'TABLETOP // CHESS',
    thumbnailUrl: 'assets/thumbnails/chess-set.svg',
    programUrl: 'programs/chess-set.html',
    description: 'Pawn, rook, knight, bishop, queen and king in classic, modern, minimal, gothic, crystal, storybook heroes, castle siege or elven spiral themes, all six in a row or one at a time, with a sculpted horse, unicorn, dragon or sea horse as the knight. Set the head size, collar rings, king top, king height and base size, and add a weight pocket. Tap a piece to make a move. Prints upright with no supports. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 75,
    title: 'Character Standee',
    bundle: 'tabletop',
    category: 'TABLETOP // STANDEES',
    thumbnailUrl: 'assets/thumbnails/character-standee.svg',
    programUrl: 'programs/character-standee.html',
    description: 'A flat stand-up character on a slotted base: knight, wizard, rogue, monster, dragon, skeleton, elf, goblin, ghost, wizard cat, robot or slime king, in layers of colour, or a blank frame for your own art. Pick a card, arch, shield, hexagon, round or cut-out plate, a backdrop such as castle, forest or starry sky, and a decorated base. Tap the figure to hear from it. Prints flat with no supports. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 122,
    title: 'Gravity Walker',
    bundle: 'toys',
    category: 'TOYS // ACTION',
    thumbnailUrl: 'assets/thumbnails/gravity-walker.svg',
    programUrl: 'programs/gravity-walker.html',
    description: 'A toy that shuffles down a gentle ramp with no motor or batteries. The body has one fixed foot and two rear legs on print-in-place hinge pins that swing between stops, so it rocks from foot to foot; the ramp, with side rails at the slope you pick, prints in the same file. Choose a duck, robot or cat head, the leg length and the clearance. The legs and ramp print with no supports, but the round soles are shallow arcs, which a slicer lays down like any cylinder lying flat. The walk is checked in a simulation only and nothing has been printed: expect to tune the ramp slope (about 7 to 10 degrees). Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 101,
    title: 'Text Generator',
    bundle: 'personal',
    category: 'PERSONALISED // TEXT',
    thumbnailUrl: 'assets/thumbnails/text-generator.svg',
    programUrl: 'programs/text-generator.html',
    description: 'Type any text in 10 open-licence fonts and print it as a raised or engraved plaque (7 plate shapes, border, hanging hole), loose letters, a stepped shadowbox, or hollow LED channel letters. Tune size, spacing and boldness. Everything prints flat with no supports. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 102,
    title: 'Fancy Ring',
    bundle: 'jewelry',
    category: 'JEWELLERY // RINGS',
    thumbnailUrl: 'assets/thumbnails/fancy-ring.svg',
    programUrl: 'programs/fancy-ring.html',
    description: 'Design an engagement ring display prop in a jewellery-style studio: six real cuts with a carat slider, prong, bezel, halo and three stone settings, plain, tapered or split shank bands, US ring sizes, metal looks and an engraving inside the band. Prints as two glue-together halves plus the stone, with no supports on the default settings. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 103,
    title: 'Pin Maker',
    bundle: 'jewelry',
    category: 'WEARABLE // BADGES',
    thumbnailUrl: 'assets/thumbnails/pin-maker.svg',
    programUrl: 'programs/pin-maker.html',
    description: 'Turn a picture into a wearable badge pin. Choose a logo, drawing or photo (or a heart, star, shield, circle, tile or hexagon) and it is traced into the pin outline in your browser, with nothing uploaded. Set the size, plate thickness, border and raised rim, add a hanging hole, and use the Stamps tab for text and shapes that sit on the face. Flat back for gluing on a pin-back. Prints flat with no supports. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 104,
    title: 'Paper Towel Holder',
    bundle: 'organization',
    category: 'HOME // KITCHEN',
    thumbnailUrl: 'assets/thumbnails/paper-towel-holder.svg',
    programUrl: 'programs/paper-towel-holder.html',
    description: 'A counter stand with a base you can fill with sand, a rod that screws together from short pieces so it fits a small printer, and twelve toppers from a cactus to a crown, or an arm for the wall or under a cabinet. Sixteen styles, and the roll is shown at its real size. Prints with no supports. Unprinted so far.'
  },
  {
    slot: 105,
    title: 'Vehicle Generator',
    bundle: 'toys',
    category: 'TOYS // VEHICLES',
    thumbnailUrl: 'assets/thumbnails/vehicle-maker.svg',
    programUrl: 'programs/vehicle-maker.html',
    description: 'One generator for detailed rolling toy vehicles: sedan, sport sedan, hatchback, SUV, pickup and van, each modelled in Blender with panel lines, lamps and trim, plus four custom builds. Pick a ride in the Garage, then swap nine rims, five tires, bumpers, grille, fender flares, side steps, hood, spoilers and wings, roof gear, pickup bed, mirrors, exhaust and light shapes, tune the sizes with sliders, and tap the car to place any of 62 add-on parts. The four tires are fully round and print in place on hidden axle pins, so the car rolls. A thin grey shim holds the car at ride height; snap it off after printing. Wings and other fine details may need slicer supports, and the wheel tolerance is untested on a real printer. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 119,
    title: 'Headphone & Controller Stand',
    bundle: 'organization',
    category: 'GAMING // STANDS and MOUNTS',
    thumbnailUrl: 'assets/thumbnails/headphone-controller-stand.svg',
    programUrl: 'programs/headphone-controller-stand.html',
    description: 'A stand for headphones, one or two controllers, or both, with twelve figures from an arch to a skull, plus hooks for the wall and under the desk. The figures print lying on their side, so the layers run along the load, and plug into a patterned base. Every style was tested with example headphones and controllers. Prints with no supports. Unprinted so far.'
  },
  {
    slot: 114,
    title: 'Fidget Spinner',
    bundle: 'fidgets',
    category: 'FIDGETS // SPINNERS',
    thumbnailUrl: 'assets/thumbnails/fidget-spinner.svg',
    programUrl: 'programs/fidget-spinner.html',
    description: 'A personalised hand spinner in six styles (classic lobes, flower, star, gear, blade and disc) with 2 to 10 arms. The centre disc prints already captive in its ring and spins by hand, straight off the bed with no supports, or switch to a 608 skate bearing with two printed thumb pads. Add weight pockets for steel balls or bearings, or through holes, at the arm ends, choose a thumb dish, flat or dome hub, and type a name or initials that are raised on the arms. The print clearance is untested on a real printer. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 109,
    title: 'Marble Run',
    bundle: 'toys',
    category: 'TOYS // KINETIC',
    thumbnailUrl: 'assets/thumbnails/marble-run.svg',
    programUrl: 'programs/marble-run.html',
    description: 'A zigzag marble tower: balls roll down sloped tracks, drop through a gap onto the next track and collect in a ramp at the base. Set the marble size (steel or glass), the number of tracks, the width, the slope and the front lip, then open the Simulate tab to drop balls and watch the run work, or click a track to drop one there. Every track has a 45 degree underside, so the tower prints upright with no supports; the rolling is only simulated and untested on a real printer. Paint each track in the Color tool and export .STL.'
  },
  {
    slot: 200,
    title: 'Food Tower',
    bundle: 'toys',
    category: 'GAMES // STACKING',
    thumbnailUrl: 'assets/thumbnails/food-tower.svg',
    programUrl: 'programs/food-tower.html',
    description: 'A stacking game that ends in a 3D print. A chef hat swings burgers, donuts, cake, sushi and two dozen more foods over a plate; let go within four seconds and pile them as high as you can. Real physics lets them lean and topple, and the size, toppings, colors and landing spot change every time, so every tower is different. When you are done, set its size, add a name plaque and press Print to download your own tower as a colored .OBJ. Every food is flat, sturdy and beveled underneath, so towers print with few or no supports.'
  },
  {
    slot: 106,
    title: 'Console Faceplate',
    bundle: 'toys',
    category: 'GAMING // CONSOLE COVERS',
    thumbnailUrl: 'assets/thumbnails/console-faceplate.svg',
    programUrl: 'programs/console-faceplate.html',
    description: 'A decorative faceplate or cover panel at a fixed size: a small dock plate, a wide dock plate, a large side panel or a tall front plate (rough sizes of common game console covers, not affiliated with any console maker), with eight original designs for each: honeycomb, stripes, circuit traces, broken rings, pixel fade, mountains and sun, starburst, or a plain bezel. Set the plate thickness, rim, pattern size and height, and optionally cut vent slots. It prints flat with no supports. The console sizes are estimates, not measured, so test-print one before a long print; the PS5 panel and the Xbox front are larger than a small printer bed. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 121,
    title: 'Zoetrope',
    bundle: 'toys',
    category: 'TOYS // OPTICAL',
    thumbnailUrl: 'assets/thumbnails/zoetrope.svg',
    programUrl: 'programs/zoetrope.html',
    description: 'A spinning slotted drum that makes pictures move. The drum prints already sitting on its pin (a cone-headed pin, a small gap, no supports); flick it and look through the slots at the strip inside. Pick a running figure, flapping bird, bouncing ball or blooming flower, 6 to 16 frames, drum size, picture height and slot width, and print the picture strip flat in one to four pieces, or leave it off and draw your own. Prints with no supports; the gap under the drum is untested on a real printer. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 116,
    title: 'Wall Panel Maker',
    bundle: 'decor',
    category: 'WALL // DECOR',
    thumbnailUrl: 'assets/thumbnails/wall-panel.svg',
    programUrl: 'programs/wall-panel.html',
    description: 'A flat typography panel to hang on the wall, with real moving parts for to-do lists and progress tracking. Pick a finished look or layout from the picture cards, such as a week plan, shopping list, mood meter or welcome sign, then drag elements onto it from the Elements tab: text in seven fonts, sliding checkboxes, sliders, progress bars, turning dials, dividers and icons. The moving parts print in place, flat on the bed, with no supports; the clearances are untested on a real printer. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 115,
    title: 'Stamp Maker',
    bundle: 'personal',
    category: 'PERSONALISED // STAMPS',
    thumbnailUrl: 'assets/thumbnails/stamp-maker.svg',
    programUrl: 'programs/stamp-maker.html',
    description: 'Design a rubber-stamp style hand stamp: type your text in 10 open-licence fonts, add one of 18 icons (heart, paw, star, flower, cat and more), and pick a layout (icon above or beside the text, text only, icon only, or a round seal with text around the icon). Choose the plate shape and border; the design is mirrored for you. It prints design-up with a tapered one-piece grip underneath, so there are no supports and nothing to assemble: flip it over to stamp. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 111,
    title: 'Battery Dispenser',
    bundle: 'organization',
    category: 'HOME // ORGANISERS',
    thumbnailUrl: 'assets/thumbnails/battery-dispenser.svg',
    programUrl: 'programs/battery-dispenser.html',
    description: 'One to four lanes for AA, AAA, C, D, CR123A or 18650 batteries. They roll down one at a time and wait in the pocket at the front. Twelve styles with crests from cat ears to a castle, lane labels, a name plate, and a foot or screw holes for the wall. The stack and the way each battery leaves are checked for every size. Prints in one piece with no supports. Unprinted so far.'
  },
  {
    slot: 107,
    title: 'Holiday Tree Topper',
    bundle: 'christmas',
    category: 'CHRISTMAS // TREE DECOR',
    thumbnailUrl: 'assets/thumbnails/holiday-tree-topper.svg',
    programUrl: 'programs/holiday-tree-topper.html',
    description: 'A faceted crystal star (four or five points), heart or gem on a fluted bell that sits on a socket for the tree tip. Set the size, pointiness and puff, the tree tip width and the socket depth, and choose a smooth or fluted bell and a socket collar. The bell is printed in place on a captured post, so the topper spins on its socket with a 0.4 mm clearance you can change, or print it fixed. Every downward surface is 40 degrees or steeper from vertical; the bell\'s first layers bridge a 0.4 mm gap over a ledge. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 110,
    title: 'Energy Saber',
    bundle: 'toys',
    category: 'TOYS // COSPLAY',
    thumbnailUrl: 'assets/thumbnails/energy-saber.svg',
    programUrl: 'programs/energy-saber.html',
    description: 'A collapsible toy saber that extends like a telescope. A hollow hilt (pillar, spindle, tiered or orbit style, with grip rings) holds two to five nested blade tubes that print in place, collapsed, with a slide clearance all round and a 45 degree catch that stops each tube pulling out. Set tube count and length, blade width and tip, grip width and the print fit; a preview slider shows it extended, and a Hilt parts tab lets you tap bands, flanges, ribs, fins, studs and gems onto the hilt. No supports; the clearances are untested on a real printer. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 113,
    title: 'Gingerbread House',
    bundle: 'christmas',
    category: 'CHRISTMAS // HOUSES',
    thumbnailUrl: 'assets/thumbnails/gingerbread-house.svg',
    programUrl: 'programs/gingerbread-house.html',
    description: 'Decorate a gingerbread house: tap 38 candies, icing shapes, buttons, snowflakes and holiday treats in eight colors onto the walls, roof and snow, on a snowy night scene. It prints as one piece with nothing to assemble. Set the length, depth, wall height and roof pitch, pick a raised door or open doorway, one of five window shapes, a colour theme, roof and yard styles, tile rows on the roof, a chimney, gumdrops and a snow base with a scalloped edge. Print it hollow, so it stands over an LED tea light, or solid. The eaves sit on 45 degree corbels and every window top is pointed, so it prints with no supports. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 112,
    title: 'Pet Bowl Housing',
    bundle: 'organization',
    category: 'HOME // PET CARE',
    thumbnailUrl: 'assets/thumbnails/pet-bowl-housing.svg',
    programUrl: 'programs/pet-bowl-housing.html',
    description: 'A holder for the bowl you already have, one or two of them: type in its size and it drops in. Choose a low holder or a raised stand that can lean towards the pet, in eleven shapes such as a cat head, a bone, a fish or a paw, with the name on the front, emblems and a rim that catches spills. Sixteen styles. Prints with no supports. Unprinted so far.'
  },
  {
    slot: 76,
    title: 'Dino Builder',
    bundle: 'animals',
    category: 'ANIMALS // DINOSAURS',
    thumbnailUrl: 'assets/thumbnails/dino-builder.svg',
    programUrl: 'programs/dino-builder.html',
    description: 'A baby T-rex, stegosaurus, triceratops or long-neck with big sparkly eyes. Set the snout, fangs, horns, frill, back plates, tail spikes and markings, then dress it up with hats, glasses, scarves and more in the Dress Up tab, each with its own colours, or press Surprise me. It bounces and dances as you edit. Solid, with no joints. Unprinted so far.'
  },
  {
    slot: 77,
    title: 'Dragon Maker',
    bundle: 'animals',
    category: 'ANIMALS // FANTASY',
    thumbnailUrl: 'assets/thumbnails/dragon-maker.svg',
    programUrl: 'programs/dragon-maker.html',
    description: 'A chubby big-eyed dragon that sits, prowls, rears up or sleeps. Pick the wings, horns, back spikes, tail tip and tummy plates, then dress it up with hats, glasses, scarves and more in the Dress Up tab, each with its own colours, or press Surprise me. It bounces and dances as you edit. Solid, with no joints. Unprinted so far.'
  },
  {
    slot: 78,
    title: 'Cat Sculptor',
    bundle: 'animals',
    category: 'ANIMALS // PETS',
    thumbnailUrl: 'assets/thumbnails/cat-sculptor.svg',
    programUrl: 'programs/cat-sculptor.html',
    description: 'A big-eyed kitten that sits, stands, loafs, begs or curls up asleep. Choose the coat, from tuxedo to calico, ears, whiskers, cheeks and tail, then dress it up with hats, glasses, scarves and more in the Dress Up tab, each with its own colours, or press Surprise me. It bounces and dances as you edit. Solid, with no joints. Unprinted so far.'
  },
  {
    slot: 79,
    title: 'Dog Builder',
    bundle: 'animals',
    category: 'ANIMALS // PETS',
    thumbnailUrl: 'assets/thumbnails/dog-builder.svg',
    programUrl: 'programs/dog-builder.html',
    description: 'A big-eyed puppy that sits, stands, lies down, begs or curls up. Choose floppy or pointy ears, the snout, coat markings and tail, then dress it up with hats, glasses, scarves and more in the Dress Up tab, each with its own colours, or press Surprise me. It bounces and dances as you edit. Solid, with no joints. Unprinted so far.'
  },
  {
    slot: 80,
    title: 'Articulated Snake',
    bundle: 'animals',
    category: 'ANIMALS // FLEXI',
    thumbnailUrl: 'assets/thumbnails/flexi-snake.svg',
    programUrl: 'programs/flexi-snake.html',
    description: 'A print-in-place jointed snake with a wedge head and forked tongue: set length, thickness, wiggle and joint clearance. Prints with no supports. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 81,
    title: 'Flexi Fish',
    bundle: 'animals',
    category: 'ANIMALS // FLEXI',
    thumbnailUrl: 'assets/thumbnails/flexi-fish.svg',
    programUrl: 'programs/flexi-fish.html',
    description: 'A print-in-place jointed fish with a fan tail and fins: set length, body, fins, wiggle and joint clearance. Prints with no supports. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 82,
    title: 'Turtle & Tortoise',
    bundle: 'animals',
    category: 'ANIMALS // WILDLIFE',
    thumbnailUrl: 'assets/thumbnails/turtle-tortoise.svg',
    programUrl: 'programs/turtle-tortoise.html',
    description: 'A smiling turtle, tortoise or sea turtle with a patterned shell in plates, dots, hearts or a swirl, or an open shell that holds trinkets. Dress it up with hats, glasses, scarves and more in the Dress Up tab, each with its own colours, or press Surprise me. It bounces and dances as you edit. Solid, with no joints. Unprinted so far.'
  },
  {
    slot: 83,
    title: 'Owl Stacker',
    bundle: 'animals',
    category: 'ANIMALS // BIRDS',
    thumbnailUrl: 'assets/thumbnails/owl-stacker.svg',
    programUrl: 'programs/owl-stacker.html',
    description: 'A round-eyed owl, or a totem of two or three. Choose the kind, ear tufts, wing pose and feather marks, then dress up the one on top with hats, glasses, scarves and more in the Dress Up tab, each with its own colours, or press Surprise me. It bounces and dances as you edit. Solid, with no joints. Unprinted so far.'
  },
  {
    slot: 84,
    title: 'Penguin Pals',
    bundle: 'animals',
    category: 'ANIMALS // BIRDS',
    thumbnailUrl: 'assets/thumbnails/penguin-pals.svg',
    programUrl: 'programs/penguin-pals.html',
    description: 'A round penguin with a fluffy chick by its side. Pick a little blue, emperor, rockhopper or sky fairy penguin and wave its flippers, then dress it up with hats, glasses, scarves and more in the Dress Up tab, each with its own colours, or press Surprise me. It bounces and dances as you edit. Solid, with no joints. Unprinted so far.'
  },
  {
    slot: 85,
    title: 'Octopus & Squid',
    bundle: 'animals',
    category: 'ANIMALS // SEA LIFE',
    thumbnailUrl: 'assets/thumbnails/octopus-squid.svg',
    programUrl: 'programs/octopus-squid.html',
    description: 'A wide-eyed octopus, dumbo octopus or squid with 5 to 10 curling arms, suckers and skin markings. Dress it up with hats, glasses, scarves, arm warmers and more in the Dress Up tab, each with its own colours, or press Surprise me. It bounces and dances as you edit. Solid, with no joints. Unprinted so far.'
  },
  {
    slot: 86,
    title: 'Mushroom Critters',
    bundle: 'animals',
    category: 'ANIMALS // WOODLAND',
    thumbnailUrl: 'assets/thumbnails/mushroom-critters.svg',
    programUrl: 'programs/mushroom-critters.html',
    description: 'A mushroom gnome, a frog, a snail or a hedgehog. Change the spotted cap, the shell and the spines, then dress it up with hats, glasses, scarves and more in the Dress Up tab, each with its own colours, or press Surprise me. It bounces and dances as you edit. Solid, with no joints. Unprinted so far.'
  },
  {
    slot: 87,
    title: 'Shark Fin Trophy',
    bundle: 'animals',
    category: 'ANIMALS // SEA LIFE',
    thumbnailUrl: 'assets/thumbnails/shark-trophy.svg',
    programUrl: 'programs/shark-trophy.html',
    description: 'A grinning reef shark, great white, hammerhead or whale shark leaping or peeking out of the waves on a trophy base, or swimming along without one. Dress it up with hats, glasses, scarves and more in the Dress Up tab, each with its own colours, or press Surprise me. It bounces and dances as you edit. Solid, with no joints. Unprinted so far.'
  },
  {
    slot: 88,
    title: 'Elephant Builder',
    bundle: 'animals',
    category: 'ANIMALS // WILDLIFE',
    thumbnailUrl: 'assets/thumbnails/elephant-builder.svg',
    programUrl: 'programs/elephant-builder.html',
    description: 'A big-eared baby elephant or woolly mammoth that stands, sits or lies down, with its trunk down, up or curled. Set the tusks and ears, then dress it up with hats, glasses, scarves and more in the Dress Up tab, each with its own colours, or press Surprise me. It bounces and dances as you edit. Solid, with no joints. Unprinted so far.'
  },
  {
    slot: 89,
    title: 'Alien & Monster Maker',
    bundle: 'animals',
    category: 'ANIMALS // CREATURES',
    thumbnailUrl: 'assets/thumbnails/monster-maker.svg',
    programUrl: 'programs/monster-maker.html',
    description: 'Seven friendly monsters: gumdrop buddy, classic grey, saucer pilot, cyclops brute, slime blob, bug alien and yeti beast, with one to five eyes, horns, antennae, shaggy fur or tentacles. Dress it up with hats, glasses, scarves and more in the Dress Up tab, each with its own colours, or press Surprise me. It bounces and dances as you edit. Solid, with no joints. Unprinted so far.'
  },
  {
    slot: 90,
    title: 'Horse Builder',
    bundle: 'animals',
    category: 'ANIMALS // WILDLIFE',
    thumbnailUrl: 'assets/thumbnails/horse-builder.svg',
    programUrl: 'programs/horse-builder.html',
    description: 'A big-eyed horse, pony, unicorn or zebra that stands, lies down, rears or sits. Choose the mane, tail and markings, then dress it up with hats, glasses, scarves and more in the Dress Up tab, each with its own colours, or press Surprise me. It bounces and dances as you edit. Solid, with no joints. Unprinted so far.'
  },
  {
    slot: 127,
    title: 'Fox & Wolf',
    bundle: 'animals',
    category: 'ANIMALS // WILDLIFE',
    thumbnailUrl: 'assets/thumbnails/fox-wolf.svg',
    programUrl: 'programs/fox-wolf.html',
    description: 'A sitting or howling fox, wolf, fennec or arctic fox as a bust or a full body: pick fox, wolf or fennec ears, tail curl and size, and a smooth, soft or low-poly style. Prints with no supports. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 133,
    title: 'Peacock & Flamingo',
    bundle: 'animals',
    category: 'ANIMALS // DISPLAY BIRDS',
    thumbnailUrl: 'assets/thumbnails/peacock-flamingo.svg',
    programUrl: 'programs/peacock-flamingo.html',
    description: 'An elegant display bird on a pedestal: a peacock with a fanned tail (set the feather count, fan spread, feather length and width, and an oval, teardrop or round eye pattern, plus a crest) or a flamingo (stand on one leg or two, set the neck curve, leg length and beak bend). Round, hexagon or rounded-square pedestal, or none. The belly grows from the legs at 45 degrees and the fan is kept narrow enough to print with no supports. Unprinted. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 108,
    title: 'Nutcracker',
    bundle: 'christmas',
    category: 'CHRISTMAS // FIGURES',
    thumbnailUrl: 'assets/thumbnails/nutcracker.svg',
    programUrl: 'programs/nutcracker.html',
    description: 'A toy-soldier nutcracker standing on a plinth, with a working jaw that prints in place: the chin swings on two pins inside a bowl with a tolerance gap you set, no supports and no gluing. Pick a shako, crown or spike helmet, size the head, mouth, face and hat, and set the moustache and nose. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 120,
    title: 'Kalimba Maker',
    bundle: 'toys',
    category: 'MUSIC // INSTRUMENTS',
    thumbnailUrl: 'assets/thumbnails/kalimba-maker.svg',
    programUrl: 'programs/kalimba-maker.html',
    description: 'A thumb piano that prints in place as one piece: the tines are cut into the playing board and each one is worked out from the beam formula so it rings at its note. Pick the key and scale (major, minor, pentatonic or chromatic), up to 21 tines, the order, and the tine width, slit and thickness, and engrave note names on the board. The resonator walls lean in at 42 degrees and close into a roof with an open sound hole, so it prints with no supports. Click the board to hear each note. Tines are unprinted: calibrate the pitch with the stiffness slider. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 118,
    title: 'Self-Watering Planter',
    bundle: 'garden',
    category: 'GARDEN // PLANTERS',
    thumbnailUrl: 'assets/thumbnails/self-watering-planter.svg',
    programUrl: 'programs/self-watering-planter.html',
    description: 'A self-watering plant pot that prints assembled: a water pot, a planting insert that wicks water up, and a drainage saucer with a moat for overflow. Pick seven outlines (tapered, bowl, tulip, urn, barrel, hourglass), six shapes from above and eight wall styles (ribbed, scalloped, twisted, rings, waves, diamonds, pleated), then set the water space, the full-water overflow level, a fill window and the wick hole. The parts are printed in place with a small clearance and thin snap-off tacks (twist the pot once to free it); no supports. Unprinted. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 123,
    title: 'Bird House',
    bundle: 'garden',
    category: 'GARDEN // BUILDER',
    thumbnailUrl: 'assets/thumbnails/bird-house.svg',
    programUrl: 'programs/bird-house.html',
    description: 'A building game that ends in a real print. Drag rooms, towers, porches, gazebos and seed feeders onto a garden plot and stack them up to five floors high, hang balconies on the edges, pop on one of 14 roofs, cut bird doors, then stamp and drag 58 decorations: doors, windows, perches, plants, lanterns, signs, chimneys, flags and birds. Eight wall styles, six roof coverings, a paint bucket, undo, and a Surprise me button. Start from 11 houses (cottage, nest box, castle, toadstool, barn, hotel, feeder, pagoda, lighthouse, hobbit hole, tall street) or an empty garden. The house prints as flat-standing pieces that click together with no supports. Unprinted. Export .STL or a coloured .OBJ.'
  },
  {
    slot: 129,
    title: 'Bee & Beetle Bugs',
    bundle: 'animals',
    category: 'CRITTERS // BUGS',
    thumbnailUrl: 'assets/thumbnails/bee-beetle-bugs.svg',
    programUrl: 'programs/bee-beetle-bugs.html',
    description: 'A chubby honey bee, ladybug, stag beetle, dragonfly, butterfly or caterpillar with feelers, stubby legs and raised wings. Dress it up with hats, glasses, scarves and more in the Dress Up tab, each with its own colours, or press Surprise me. It bounces and dances as you edit. Solid, with no joints. Unprinted so far.'
  },
  {
    slot: 132,
    title: 'Crab & Lobster',
    bundle: 'animals',
    category: 'ANIMALS // SEA LIFE',
    thumbnailUrl: 'assets/thumbnails/crab-lobster.svg',
    programUrl: 'programs/crab-lobster.html',
    description: 'A stalk-eyed crab, lobster or hermit crab that guards, spreads, pinches or waves its claws. Set the claws, legs, feelers and shell markings, then dress it up with hats, glasses, scarves and more in the Dress Up tab, each with its own colours, or press Surprise me. It bounces and dances as you edit. Solid, with no joints. Unprinted so far.'
  },
  {
    slot: 124,
    title: 'Bear Builder',
    bundle: 'animals',
    category: 'ANIMALS // CUDDLY',
    thumbnailUrl: 'assets/thumbnails/bear-builder.svg',
    programUrl: 'programs/bear-builder.html',
    description: 'A cuddly brown bear, polar bear, panda or koala that sits, stands, waves or walks. Choose the ears and tummy patch, then dress it up with hats, glasses, scarves and more in the Dress Up tab, each with its own colours, or press Surprise me. It bounces and dances as you edit. Solid, with no joints. Unprinted so far.'
  },
  {
    slot: 139,
    title: 'Accordion Lampshade',
    bundle: 'decor',
    category: 'HOME // LIGHTING',
    thumbnailUrl: 'assets/thumbnails/accordion-lampshade.svg',
    programUrl: 'programs/accordion-lampshade.html',
    description: 'A diamond-pleated drum lampshade with 12 looks to pick from picture cards, printed in spiral vase mode, a three-arm spider that hangs it on a lamp harp, and a finial that screws onto the harp stud. Set the width, height, pleat count and depth, rows of diamonds, waist, empire taper and twist; the spider pegs size themselves to the rim pockets, for a US 1/4-27 or M10 stud. Pick a faceted gem, pleated orb, teardrop or spire finial with a plain or printed thread. The Print tab exports the shade and the small parts as two plates, each with recommended slicer settings. The default shade and spider are print-tested; the finials are not. Export .STL.'
  },
  {
    slot: 155,
    title: 'Dreidel Creator',
    bundle: 'hanukkah',
    category: 'HANUKKAH // GAMES',
    thumbnailUrl: 'assets/thumbnails/dreidel-creator.svg',
    programUrl: 'programs/dreidel-creator.html',
    description: 'A spinning dreidel you design: square, pentagon, hexagon, octagon or rounded body, four handle styles, a long or short point, and the four Hebrew letters (Nun Gimel Hey Shin, or Pe for Israel) raised on the sides, with optional plates behind them. Prints point down with no supports. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 156,
    title: 'Menorah Creator',
    bundle: 'hanukkah',
    category: 'HANUKKAH // DECOR',
    thumbnailUrl: 'assets/thumbnails/menorah-creator.svg',
    programUrl: 'programs/menorah-creator.html',
    description: 'A nine-light Hanukkah menorah in four styles: curved branches, chevron, straight row or a circle of eight round a raised helper light. Choose candle spacing, arm thickness, plain, tulip or collar cups, a candle hole that fits real candles, a round, square, hexagon or Star of David base, and optional printed candles with 0 to 8 flames lit. Prints upright with no supports. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 157,
    title: 'Gelt Coins & Chain',
    bundle: 'hanukkah',
    category: 'HANUKKAH // GELT',
    thumbnailUrl: 'assets/thumbnails/gelt-chain.svg',
    programUrl: 'programs/gelt-chain.html',
    description: 'Chocolate-gelt style coins, single or linked into a print-in-place garland. Each link lies flat and hinges on a peg from the coin lug, so the chain drapes like bunting and can curve into a wreath. Pick 1 to 9 coins, a Star of David, menorah, dreidel, Hebrew letter, Chai or mixed design, round, reeded, scalloped or hexagon edges, and hanging loops. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 158,
    title: 'Menorah Gear Toy',
    bundle: 'hanukkah',
    category: 'HANUKKAH // GEAR TOYS',
    thumbnailUrl: 'assets/thumbnails/menorah-gear-toy.svg',
    programUrl: 'programs/menorah-gear-toy.html',
    description: 'A menorah plaque with a thumb wheel. Each night, turn it a quarter turn: a gold band on a hidden gear wheel slides under the flame windows and one more flame lights, from the right, until all eight burn beside the helper flame. Everything prints flat and in place with no supports. Choose nested-arch or ray arms, night numbers and the gear fit. Unprinted. Export .STL.'
  },
  {
    slot: 159,
    title: 'Hanukkah Fidgets',
    bundle: 'hanukkah',
    category: 'HANUKKAH // FIDGETS',
    thumbnailUrl: 'assets/thumbnails/hanukkah-fidgets.svg',
    programUrl: 'programs/hanukkah-fidgets.html',
    description: 'A dreidel fidget spinner: a four-lobed spinner with the Hebrew letters Nun, Gimel, Hey and Shin (or Pe) on the arms and a dreidel or Star of David emblem on a print-in-place hub, or a 608 bearing version. Also Star of David six-arm, menorah three-arm and weighted versions. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 162,
    title: 'Crocs Faceplate',
    bundle: 'jewelry',
    category: 'WEARABLES // SHOE CHARMS',
    thumbnailUrl: 'assets/thumbnails/crocs-faceplate.svg',
    programUrl: 'programs/crocs-faceplate.html',
    description: 'A faceplate that covers the top of a clog and snaps into its charm holes with two to four split pegs. Shoe size presets, your measured hole spacing and tolerance, six outlines, cut-out patterns, a raised name and border, separate snap pins or a one-piece build, and an optional dome curve. Defaults print flat with no supports. Paint parts in the Color tool and export .STL. Not made or endorsed by Crocs.'
  },
  {
    slot: 161,
    title: 'Hanukkah Infinity Cube',
    bundle: 'hanukkah',
    category: 'HANUKKAH // FIDGETS',
    thumbnailUrl: 'assets/thumbnails/infinity-cube.svg',
    programUrl: 'programs/infinity-cube.html',
    description: 'An infinity fidget cube printed in place: eight cubes in a ring joined by knuckle hinges on the outer seams, folding through a simulated set of positions. Blue and white cubes with an engraved Star of David or dreidel diamond on the faces. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 160,
    title: 'Audio Box Figure',
    bundle: 'toys',
    category: 'TOYS // AUDIO FIGURES',
    thumbnailUrl: 'assets/thumbnails/audio-box-figure.svg',
    programUrl: 'programs/audio-box-figure.html',
    description: 'A sculpted character on a base plate made to sit on a Toniebox (compatible with Toniebox, not affiliated with Tonies). Pick one of twelve original characters (bear, bunny, cat, puppy, fox, owl, penguin, frog, unicorn, dino, robot, ghost), choose an expression, and add a party hat, crown, beanie, bow, headphones, scarf or bow tie. Each part comes in its own colour. The base plate has six outlines, a rim ring, stars, hearts, notes or dots, and your name curved along the front, plus pockets for one, two or four disc magnets and an NFC tag, open underneath or sealed inside with a print pause. Prints with no supports apart from the pocket roofs. Unprinted: the base size and pocket fits are community-sourced, so check them against your own figure.'
  },
  {
    slot: 163,
    title: 'Item Clicker',
    bundle: 'fidgets',
    category: 'DESK // FIDGETS',
    thumbnailUrl: 'assets/thumbnails/item-clicker.svg',
    programUrl: 'programs/item-clicker.html',
    description: 'A pocket clicker built around a real keyboard switch. Pick one of twelve (avocado, burger, donut, cupcake, ice cream, soft serve, egg toast, maki roll, strawberry, pizza slice, mushroom or cat paw), choose a skin and a face, then drag fidget pieces onto it: dials, gears, spinners, a roller, a slider, a nut and bolt, a key loop and more. They snap into sockets in the body and stay clear of the button. Press it on screen to hear it click. Every starter set prints without supports. You add one MX-style switch. Unprinted: the switch and snap fits are checked in simulation only.'
  },
  {
    slot: 164,
    title: 'Modular Wall Shelf',
    bundle: 'decor',
    category: 'HOME // WALL SHELVES',
    thumbnailUrl: 'assets/thumbnails/modular-shelf.svg',
    programUrl: 'programs/modular-shelf.html',
    description: 'A wall-art dollhouse shelf you build from 1x1 pieces: hallway, stairs, plant room, library, balcony and roof room, each with style variants and its own sliders. Drag pieces onto the grid to place, move, swap or remove them, set the overall piece size, then click a piece twice to zoom in and decorate it with plants and furniture.'
  },
  {
    slot: 165,
    title: 'Trophy Maker',
    bundle: 'personal',
    category: 'AWARDS // TROPHIES',
    thumbnailUrl: 'assets/thumbnails/trophy-maker.svg',
    programUrl: 'programs/trophy-maker.html',
    description: 'Build a trophy piece by piece on a 3D table. Pick a base, then add columns, platforms, cups, figures, toppers, nameplates and badges from 65 detailed parts, and stack level on level. Drag a piece to move it, drag its edges to resize it, and tap a nameplate to type on it. A little helper warns when something would tip or snap. Start from one of twelve ready-made trophies or press Surprise. Platforms and cups need supports. Unprinted so far.'
  },
  {
    slot: 166,
    title: 'Flexi Chick',
    bundle: 'flexi',
    category: 'FLEXI // DRESS UP',
    thumbnailUrl: 'assets/thumbnails/flexi-baby-chick.svg',
    programUrl: 'programs/flexi-baby-chick.html',
    description: 'A plump baby chick with a tilting head, a three-piece wiggly body, hinged wings and little three-toed feet, and a wardrobe to play with. Pick from 37 pieces in the Dress Up tab: hats, glasses, scarves and bow ties, outfits, things to hold and shoes, each with its own colours, or press Surprise me. The chick hops, twirls and flaps as you edit. The body and wings print in place; the head and legs click in afterwards. Unprinted so far.'
  },
  {
    slot: 167,
    title: 'Flexi Octopus',
    bundle: 'flexi',
    category: 'FLEXI // DRESS UP',
    thumbnailUrl: 'assets/thumbnails/flexi-baby-octopus.svg',
    programUrl: 'programs/flexi-baby-octopus.html',
    description: 'A big-eyed baby octopus with a beaded topknot and eight bendy arms that prints in place in one go, and a wardrobe to play with. Pick from 35 pieces in the Dress Up tab: hats, glasses, scarves, a swim ring or a tutu, socks and rain boots for the arms and things to hold, each with its own colours, or press Surprise me. Choose the number of arms and links, the top of the head and the face. The octopus waves and twirls as you edit. Unprinted so far.'
  },
  {
    slot: 168,
    title: 'Flexi Penguin',
    bundle: 'flexi',
    category: 'FLEXI // DRESS UP',
    thumbnailUrl: 'assets/thumbnails/flexi-baby-penguin.svg',
    programUrl: 'programs/flexi-baby-penguin.html',
    description: 'A round-eyed baby penguin with a banded body that bends at the waist and flippers that flap, and a wardrobe to play with. Pick from 38 pieces in the Dress Up tab: hats, glasses, scarves, outfits from a striped sweater to a raincoat, shoes and things to hold, each with its own colours, or press Surprise me. Choose the face markings, from king to rockhopper, the crest and the beak. The body prints lying on its back with its joints in place; the head and feet click in afterwards. Unprinted so far.'
  },
  {
    slot: 169,
    title: 'Flexi Dragon',
    bundle: 'flexi',
    category: 'FLEXI // DRESS UP',
    thumbnailUrl: 'assets/thumbnails/flexi-baby-dragon.svg',
    programUrl: 'programs/flexi-baby-dragon.html',
    description: 'A big-eyed baby dragon with turning legs, folding wings and a long jointed tail. Mix eight horns, six ears, crests, snouts, five kinds of wings, back spikes and tail tips, then dress it up with hats, glasses, a saddle or backpack, boots, tail bows and bells, each with its own colours, or press Surprise me. It flaps, waves and shimmies as you edit. The body prints in one go with its legs and tail in place; the head and wings click in afterwards. Unprinted so far.'
  },
  {
    slot: 170,
    title: 'Flexi Scorpion',
    bundle: 'flexi',
    category: 'FLEXI // DRESS UP',
    thumbnailUrl: 'assets/thumbnails/flexi-baby-scorpion.svg',
    programUrl: 'programs/flexi-baby-scorpion.html',
    description: 'A round-headed baby scorpion with big soft pincers, eight bendy legs and a beaded tail that curls over its back on screen. Pick hats, glasses, scarves, saddles, jumpers, wings, socks and things to hold in the Dress Up tab, each with its own colours, or press Surprise me. Choose the pincers, tail tip, markings and number of links. It snaps, scuttles and wiggles as you edit. Prints flat in one go. Unprinted so far.'
  },
  {
    slot: 171,
    title: 'Flexi Snake',
    bundle: 'flexi',
    category: 'FLEXI // DRESS UP',
    thumbnailUrl: 'assets/thumbnails/flexi-baby-snake.svg',
    programUrl: 'programs/flexi-baby-snake.html',
    description: 'A smiling baby snake with a long chain of rounded links that prints as a flat spiral in one go. Pick hats, glasses, scarves, a full-length striped jumper, party lights, garlands, tail bows and things for the tail to hold in the Dress Up tab, each with its own colours, or press Surprise me. Choose the length from 18 to 54 links, the pattern, tail tip, tongue and face. It slithers and bobs as you edit. Unprinted so far.'
  },
  {
    slot: 172,
    title: 'Flexi Cat',
    bundle: 'flexi',
    category: 'FLEXI // DRESS UP',
    thumbnailUrl: 'assets/thumbnails/flexi-baby-cat.svg',
    programUrl: 'programs/flexi-baby-cat.html',
    description: 'A big-eyed sitting baby kitten with turning legs and a jointed tail. Choose the coat, from tuxedo to calico, ears, whiskers and tail tip, then dress it up with hats, glasses, collars, a saddle or backpack, socks, rain boots, tail bows and things to hold, each with its own colours, or press Surprise me. It purrs, nods and swishes as you edit. The body prints in one go; the head clicks on afterwards. Unprinted so far.'
  },
  {
    slot: 173,
    title: 'Flexi Crocodile',
    bundle: 'flexi',
    category: 'FLEXI // DRESS UP',
    thumbnailUrl: 'assets/thumbnails/flexi-baby-crocodile.svg',
    programUrl: 'programs/flexi-baby-crocodile.html',
    description: 'A long-nosed baby crocodile with a jointed body, a bendy spiked tail, turning legs and a toothy smile. Pick hats, glasses, scarves, saddles, jumpers, wings, boots, tail bows and things for the tail to hold in the Dress Up tab, each with its own colours, or press Surprise me. Choose the spikes, side spots, teeth and number of links. It snaps and wiggles as you edit. Prints in one go. Unprinted so far.'
  },
  {
    slot: 184,
    title: 'Flexi Whale',
    bundle: 'flexi',
    category: 'FLEXI // DRESS UP',
    thumbnailUrl: 'assets/thumbnails/flexi-whale.svg',
    programUrl: 'programs/flexi-whale.html',
    description: 'A big-eyed baby whale in three species: a blue humpback with head bumps, a pleated white throat and long knobbly flippers, a black and white orca with a tall fin and eye patches, or a white and aqua beluga with a round forehead and a smile. The body is a chain of jointed links with two turning flippers and a flat fluke, all printed in place in one go. Pick hats, glasses, scarves, jumpers, wings, tail bows and things to hold in the Dress Up tab, each with its own colours, or press Surprise me. Choose the fin, markings, mouth, fluke shape and number of links. It nods and sways as you edit. Unprinted so far.'
  },
  {
    slot: 178,
    title: 'Flexi Fish',
    bundle: 'flexi',
    category: 'FLEXI // DRESS UP',
    thumbnailUrl: 'assets/thumbnails/flexi-fish-v2.svg',
    programUrl: 'programs/flexi-fish-v2.html',
    description: 'A big-eyed flexi fish in nine species: clownfish, blue tang, betta, goldfish, angelfish, koi, manta ray, hammerhead and swordfish. Each has its own body, ribbed fins, tail and markings; mix them with the sliders, then dress it up with hats, glasses, scarves, body outfits and tail bows in the Dress Up tab, or press Surprise me. The body wiggles side to side, and the manta flaps its jointed wings. Prints in one piece with the joints in place. Unprinted so far.'
  },
  {
    slot: 177,
    title: 'Flexi Seahorse',
    bundle: 'flexi',
    category: 'FLEXI // DRESS UP',
    thumbnailUrl: 'assets/thumbnails/flexi-baby-seahorse.svg',
    programUrl: 'programs/flexi-baby-seahorse.html',
    description: 'A big-eyed seahorse that stands up on a ringed body, with webbed crests, a flared snout, a head that turns and a jointed tail that coils. Prints standing in one piece, with a small support under the jaw. Pick the body style (smooth, ringed, spiny or knobbly), crest, dorsal fin, snout length, tail tip and markings, from the pygmy to the spiky seahorse. Dress it up with hats, glasses, scarves, body wear and things for the tail to hold in the Dress Up tab, each with its own colours, or press Surprise me. Unprinted so far.'
  },
  {
    slot: 185,
    title: 'Flexi Grasshopper',
    bundle: 'flexi',
    category: 'FLEXI // DRESS UP',
    thumbnailUrl: 'assets/thumbnails/flexi-grasshopper.svg',
    programUrl: 'programs/flexi-grasshopper.html',
    description: 'A big-eyed grasshopper with ringed antennae, a neck shield, long veined wings, a striped abdomen and big hind legs. Every leg swings at the hip and bends at the hip, knee and ankle, so it can stand up. Pick the wings, markings, antenna tips and abdomen tip, then dress it up with hats, glasses, scarves and things to hold, each with its own colours, or press Surprise me. Prints flat in one piece with the joints in place. Unprinted so far.'
  },
  {
    slot: 186,
    title: 'Flexi Beetle',
    bundle: 'flexi',
    category: 'FLEXI // DRESS UP',
    thumbnailUrl: 'assets/thumbnails/flexi-beetle.svg',
    programUrl: 'programs/flexi-beetle.html',
    description: 'A chunky beetle with a painted dome of a shell in slices, standing antennae and six sturdy legs that swing at the hip and bend at the hip, knee and ankle, so it can stand up. Choose a rhino horn or stag jaws, shell markings and trim, then dress it up in the Dress Up tab or press Surprise me. Prints flat in one piece with the joints in place. Unprinted so far.'
  },
  {
    slot: 187,
    title: 'Flexi Caterpillar',
    bundle: 'flexi',
    category: 'FLEXI // DRESS UP',
    thumbnailUrl: 'assets/thumbnails/flexi-caterpillar.svg',
    programUrl: 'programs/flexi-caterpillar.html',
    description: 'A plump rainbow caterpillar with a big smiling head, two little arms, fat round rings with a pair of hinged legs each, and a tail with a face of its own. Pick the ring colours, patterns, antennae and tail, then dress it up with hats, scarves, jumpers and things to hold, or press Surprise me. Prints in one piece with the joints in place. Unprinted so far.'
  },
  {
    slot: 188,
    title: 'Flexi Ant',
    bundle: 'flexi',
    category: 'FLEXI // DRESS UP',
    thumbnailUrl: 'assets/thumbnails/flexi-ant.svg',
    programUrl: 'programs/flexi-ant.html',
    description: 'A cute ant with a big round head, bent antennae, six long legs, a thin waist and a round striped abdomen that can hang down. Every leg swings at the hip and bends at the hip, knee and ankle, so it can stand up. Choose markings, antenna tips and the abdomen tip, then dress it up in the Dress Up tab or press Surprise me. Prints flat in one piece with the joints in place. Unprinted so far.'
  },
  {
    slot: 179,
    title: 'Flexi Crow & Raven',
    bundle: 'flexi',
    category: 'FLEXI // DRESS UP',
    thumbnailUrl: 'assets/thumbnails/flexi-crow.svg',
    programUrl: 'programs/flexi-crow.html',
    description: 'A sleek crow with layered feathers and a jointed body: the head turns, the waist and tail wiggle, the wings swing out and the legs move. Pick a style (crow, raven, jackdaw, magpie or blue jay), a crest, then dress it up with hats, glasses, scarves, jumpers, boots and things to carry in the Dress Up tab, each with its own colours, or press Surprise me. Prints standing up in one piece with every joint in place; it needs small supports, on the build plate only. Unprinted so far.'
  },
  {
    slot: 180,
    title: 'Flexi Seagull',
    bundle: 'flexi',
    category: 'FLEXI // DRESS UP',
    thumbnailUrl: 'assets/thumbnails/flexi-seagull.svg',
    programUrl: 'programs/flexi-seagull.html',
    description: 'A plump seagull with webbed feet, a big smiling bill and a jointed body: the head turns, the waist and tail wiggle, the wings swing out and the legs move. Pick a style (herring gull, black-headed gull, Arctic tern or puffin) and dress it up with hats, glasses, scarves, jumpers, boots and things to carry in the Dress Up tab, each with its own colours, or press Surprise me. Prints standing up in one piece with every joint in place; it needs small supports, on the build plate only. Unprinted so far.'
  },
  {
    slot: 181,
    title: 'Flexi Chicken',
    bundle: 'flexi',
    category: 'FLEXI // DRESS UP',
    thumbnailUrl: 'assets/thumbnails/flexi-chicken.svg',
    programUrl: 'programs/flexi-chicken.html',
    description: 'A round hen with a comb, wattles and an upright tail, and a jointed body: the head turns, the waist and tail wiggle, the wings swing out and the legs move. Pick a style (hen, rooster, silkie or speckled hen), a comb or crest, then dress it up with hats, glasses, scarves, jumpers, boots and things to carry in the Dress Up tab, each with its own colours, or press Surprise me. Prints standing up in one piece with every joint in place; it needs small supports, on the build plate only. Unprinted so far.'
  },
  {
    slot: 182,
    title: 'Flexi Falcon',
    bundle: 'flexi',
    category: 'FLEXI // DRESS UP',
    thumbnailUrl: 'assets/thumbnails/flexi-falcon.svg',
    programUrl: 'programs/flexi-falcon.html',
    description: 'A proud bird of prey with a hooked bill, a frown and long layered wings, and a jointed body: the head turns, the waist and tail wiggle, the wings swing out and the legs move. Pick a style (falcon, kestrel, bald eagle or owl) and dress it up with hats, glasses, scarves, jumpers, boots and things to carry in the Dress Up tab, each with its own colours, or press Surprise me. Prints standing up in one piece with every joint in place; it needs small supports, on the build plate only. Unprinted so far.'
  },
  {
    slot: 183,
    title: 'Flexi Pigeon',
    bundle: 'flexi',
    category: 'FLEXI // DRESS UP',
    thumbnailUrl: 'assets/thumbnails/flexi-pigeon.svg',
    programUrl: 'programs/flexi-pigeon.html',
    description: 'A plump pigeon with a feathered collar and long layered wings, and a jointed body: the head turns, the waist and tail wiggle, the wings swing out and the legs move. Pick a style (pigeon, street pigeon, white dove, fantail or pouter), a crest, then dress it up with hats, glasses, scarves, jumpers, boots and things to carry in the Dress Up tab, each with its own colours, or press Surprise me. Prints standing up in one piece with every joint in place; it needs small supports, on the build plate only. Unprinted so far.'
  },
  {
    slot: 176,
    title: 'Flexi Monkey',
    bundle: 'flexi',
    category: 'FLEXI // DRESS UP',
    thumbnailUrl: 'assets/thumbnails/flexi-baby-monkey.svg',
    programUrl: 'programs/flexi-baby-monkey.html',
    description: 'A big-eyed sitting baby monkey with round ears, a face patch, a curly tail and arms and legs that bend at the elbows, wrists, knees and ankles. Choose the fur, face patch, ears, hair tuft, belly patch and tail tip, from capuchin to snow monkey to sock monkey, then dress it up with hats, glasses, scarves, a backpack, socks, boots, tail bows and a banana to hold, each with its own colours, or press Surprise me. It nods, waves and swishes its tail as you edit. Prints sitting up in one piece with every joint in place, with little or no support. Unprinted so far.'
  },
  {
    slot: 174,
    title: 'Flexi Dog',
    bundle: 'flexi',
    category: 'FLEXI // DRESS UP',
    thumbnailUrl: 'assets/thumbnails/flexi-baby-dog.svg',
    programUrl: 'programs/flexi-baby-dog.html',
    description: 'A big-eyed standing dog whose head turns, legs swing and body wiggles, with one to four bendy rings and a tail that can be a nub, a curl, a linked whip or a bushy linked plume. Pick a breed (French bulldog, corgi, dachshund, husky, pug, dalmatian and more) or build your own from five face shapes, five kinds of ears, cheek fur, folds and wrinkles, face masks, blazes, patches, spots, a fluffy chest, socks and painted nails, then dress it up with hats, glasses, collars, saddles, socks, boots and tail bows, each with its own colours, or press Surprise me. Prints standing in one piece with every joint in place; it needs small tree supports under the belly and chin. Unprinted so far.'
  },
  {
    slot: 175,
    title: 'Flexi Lion',
    bundle: 'flexi',
    category: 'FLEXI // DRESS UP',
    thumbnailUrl: 'assets/thumbnails/flexi-baby-lion.svg',
    programUrl: 'programs/flexi-baby-lion.html',
    description: 'A big-eyed lion cub lying down with a shaggy mane, a chest beard, legs that bend at the elbows, wrists and ankles, and a jointed tail with a tuft. Choose the mane style (layered locks, wild, cub fluff, mohawk, lioness, or a mane of jointed segments that move), its size, the beard, ears, coat from cub spots to tiger stripes, and the tail end, then dress it up with hats, glasses, scarves, a saddle or backpack, socks, rain boots, tail bows and things to hold, each with its own colours, or press Surprise me. It nods and swishes its tail as you edit. Prints in one piece with every joint in place, with a small support under the beard and chin. Unprinted so far.'
  },
  {
    slot: 151,
    title: 'Cryptex Puzzle Box',
    bundle: 'toys',
    category: 'PUZZLES // SECRET BOXES',
    thumbnailUrl: 'assets/thumbnails/cryptex-puzzle-box.svg',
    programUrl: 'programs/cryptex-puzzle-box.html',
    description: 'A cryptex with 3 to 7 turning letter rings that you print in one piece, no supports. Type your secret word and turn the rings until it reads along the pointer: only then do the notches line up and the cap slides off, opening a hidden compartment inside. Choose letters, digits or both, ring size and height, letter size, a scrambled or solved start, and the fit gap. Paint the cap, core, rings and letters in the Color tool and export .STL.'
  },
  {
    slot: 152,
    title: 'Lithophane Maker',
    bundle: 'decor',
    category: 'PHOTO // LITHOPHANES',
    thumbnailUrl: 'assets/thumbnails/lithophane-maker.svg',
    programUrl: 'programs/lithophane-maker.html',
    description: 'Turn a photo or drawing into a lithophane: a relief that glows when lit from behind, thin where the picture is bright and thick where it is dark. Choose your own picture (it stays in your browser) or a built-in one, then pick a flat panel, a curved panel, a round lamp or a faceted lamp with 3 to 8 faces. Flat panels print standing on a base, leaning back, flat on the bed, or as a hanging ornament with an eyelet. Set the window shape (rounded, oval, heart, arch), frame, thinnest and thickest wall, brightness, contrast and softening; turn, mirror, zoom and move the picture. Standing forms soften steep edges so they print without supports. Paint the panel and base in the Color tool and export .STL.'
  },
  {
    slot: 153,
    title: 'Cookie Cutter Maker',
    bundle: 'decor',
    category: 'KITCHEN // COOKIE CUTTERS',
    thumbnailUrl: 'assets/thumbnails/cookie-cutter.svg',
    programUrl: 'programs/cookie-cutter.html',
    description: 'Make a cookie cutter in any shape: pick a heart, star, flower, crescent moon, Christmas tree, gingerbread person, cloud, butterfly, fish, bone, leaf, polygon, circle or rectangle, or turn a simple picture of your own into the outline (it stays in your browser). Set the width, height, turn, mirror and corner rounding, then the cut depth, wall, cutting-edge thickness and pressing flange. Add a handle bar or cross, and a matching press stamp with raised outline lines that prints beside the cutter. The cutter prints flange down with no supports. Paint the parts in the Color tool and export .STL.'
  },
  {
    slot: 135,
    title: 'Mandala Coaster',
    bundle: 'decor',
    category: 'HOME // COASTERS & ORNAMENTS',
    thumbnailUrl: 'assets/thumbnails/mandala-coaster.svg',
    programUrl: 'programs/mandala-coaster.html',
    description: 'A layered mandala coaster or hanging ornament with rotational symmetry. Set the symmetry from 6 to 24 petals, the number of petal rings (2 to 6), five petal shapes (round, leaf, teardrop, arch, fan), how the layers stack (centre high or low) and how they overlap. Choose a solid relief look with inner petals, or a cut-through lace look made of petal outlines and ribs, and add a hanging loop for ornament mode. Prints flat in one piece with no supports. Unprinted. Paint each ring in the Color tool and export .STL.'
  },
  {
    slot: 130,
    title: 'Giraffe & Zebra Stackers',
    bundle: 'toys',
    category: 'TOYS // ANIMALS',
    thumbnailUrl: 'assets/thumbnails/giraffe-zebra-stacker.svg',
    programUrl: 'programs/giraffe-zebra-stacker.html',
    description: 'A ring-stacker toy: a base with a keyed rod, a neck of loose rings that slide down it (3 to 12, any height and taper), and a head that tops it off. Stamp spots or zebra stripes on every ring and the head, choose a giraffe, zebra or baby head, add horns, a mane or both, and pick a flat plate, savanna hill or small foot. Rings print flat and the head prints chin down, so there are no supports; set the fit gap for your printer. Unprinted. Paint each ring in the Color tool and export .STL.'
  },
  {
    slot: 126,
    title: 'Bunny & Hare Sitter',
    bundle: ['animals', 'easter'],
    category: 'ANIMALS // BUNNIES',
    thumbnailUrl: 'assets/thumbnails/bunny-sitter.svg',
    programUrl: 'programs/bunny-sitter.html',
    description: 'A sitting bunny, a loaf or a long-legged standing hare, sculpted as one soft surface that prints with no supports. Choose upright, lop or half-lop ears and their length and spread, the muzzle from cute to hare, a pom-pom, fluffy or hare tail, plain, patched or blaze markings, and a carrot, tulip or daisy prop. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 128,
    title: 'Bat Builder',
    bundle: 'halloween',
    category: 'SPOOKY // CREATURES',
    thumbnailUrl: 'assets/thumbnails/bat-builder.svg',
    programUrl: 'programs/bat-builder.html',
    description: 'A flat-lying bat that prints with no supports: a domed body and head, a scalloped wing membrane with raised wing bones, ears, eyes, nose, mouth and fangs. Set the wingspan, how many wing bones each wing has (2 to 6), the scallop depth, ear size and flare, and the fang length. Pick a cute or Halloween face, perch the bat or hang it upside down with a printed loop for a cord. Wing bones, eyes, fangs and the rest are separate parts to paint in the Color tool, then export .STL. Unprinted: the ear lean and the loop strength are untested.'
  },
  {
    slot: 134,
    title: 'Spirograph Art Plate',
    bundle: 'decor',
    category: 'HOME // WALL ART',
    thumbnailUrl: 'assets/thumbnails/spirograph-plate.svg',
    programUrl: 'programs/spirograph-plate.html',
    description: 'A wall plaque of nested spirograph curves raised on a plate, printed flat with no supports. Set the gears (ring teeth, wheel teeth, pen hole, wheel running inside or outside the ring), how many nested lines there are, their thickness and height, how they shrink, change and twist from line to line, and pick a circle, hexagon or star outline with an optional rim and a hanging hole. Each line is its own part, so every curve can be painted a different colour and exported as .STL. Unprinted.'
  },
  {
    slot: 125,
    title: 'Frog & Toad',
    bundle: 'animals',
    category: 'ANIMALS // AMPHIBIANS',
    thumbnailUrl: 'assets/thumbnails/frog-toad.svg',
    programUrl: 'programs/frog-toad.html',
    description: 'A squat, big-eyed frog sculpted in one piece. Pick a slim tree frog with orange toe pads, a heavy bullfrog with eardrums and back ridges, or a warty toad, then set eye size and spacing, body and back-leg size, and a closed smile or an open mouth. Turn on the tongue and a fly rides the tip, with the lift, length and fly size adjustable. A lily pad base is optional. Everything prints with no supports: the open mouth is a pointed arch and the tongue climbs steeply. Unprinted, so expect to tune the thin tongue and toes. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 137,
    title: 'Mangle Rack Walker',
    bundle: 'toys',
    category: 'TOYS // MECHANISMS',
    thumbnailUrl: 'assets/thumbnails/mangle-walker.svg',
    programUrl: 'programs/mangle-walker.html',
    description: 'A mangle wheel and rack from the old mechanical-movements books, printed in place. Turn the crank and one small gear that never changes direction drives a racetrack-shaped rack of teeth: the rack runs along the top row, slides sideways while the gear rolls round the end, and comes back along the bottom row, so the duck, sailboat or flag on its deck paddles back and forth and bobs at each end. Two pins under the rack ride in grooves in the base plate. Choose the gear and rack tooth counts (stroke length), tooth size, topper and deck, and the fit gaps. It prints flat with no supports, but the gaps, the grooves and the tooth play are untested on a real printer. Paint parts in the Color tool and export .STL.'
  },
  {
    slot: 138,
    title: 'Character Creator',
    bundle: 'tabletop',
    category: 'TABLETOP // MINIATURES',
    thumbnailUrl: 'assets/thumbnails/character-creator.svg',
    programUrl: 'programs/character-creator.html',
    description: 'Build a tabletop mini like a video-game character: name it (the name is raised on a plate on the base), pick a race (Human, Elf, Dwarf, Halfling, Orc, Drakeling) and a class (Barbarian, Bard, Cleric, Druid, Fighter, Monk, Paladin, Ranger, Rogue, Sorcerer, Warlock, Wizard), then a pose (six, all support-free), hair, beard, build, height, weapon hand and colours. Add a companion (wolf, cat, raven, baby dragon or slime, three poses each) on a round, square, hexagon or octagon base with optional cobblestone, rubble or grass ground. About 28 to 32 mm tall by default and scalable. Unprinted. Paint parts in the Color tool and export .STL or .OBJ.'
  },
  {
    slot: 140,
    title: 'Cosmic Gem Gauntlet 2.0',
    bundle: 'jewelry',
    category: 'COSTUME // ARMOUR',
    thumbnailUrl: 'assets/thumbnails/cosmic-gem-gauntlet-2.svg',
    programUrl: 'programs/cosmic-gem-gauntlet-2.html',
    description: 'A wearable armoured gauntlet with hinged fingers, thumb and knuckles that print in place, a forearm cuff that slides on, and gems that press into their settings. Pick everything with buttons: two styles (gilded Sovereign or dark, clawed Voidclaw), fingertips, knuckles, finger plates, engraving or runes, cuff, gem layout, cut and setting, hand and size. Prints with no supports; paint the parts and export .STL or a colour .OBJ.'
  },
  {
    slot: 141,
    title: 'Strawberry & Berries',
    bundle: 'food',
    category: 'FOOD // FRUIT',
    thumbnailUrl: 'assets/thumbnails/berry-patch.svg',
    programUrl: 'programs/berry-patch.html',
    description: 'A strawberry, raspberry, blackberry, blueberry cluster or cherry pair that prints with no supports. Shape the strawberry (length, plumpness, pointy or round, lying or standing), set the seed count and size, the leafy calyx and stem, and take a bite to show the pale flesh inside. Raspberries and blackberries are built from round drupelets; blueberries come in a cluster with a star crown. Paint parts in the Color tool and export .STL or a coloured .OBJ.'
  },
  {
    slot: 142,
    title: 'Donut Shop',
    bundle: 'food',
    category: 'FOOD // DONUTS',
    thumbnailUrl: 'assets/thumbnails/donut-shop.svg',
    programUrl: 'programs/donut-shop.html',
    description: 'A ring donut, jelly-filled donut, French cruller or long john with the toppings you pick. Set the size, hole and puffiness, then the glaze flavour, how far it covers, its thickness and drips, plus jimmies or nonpareil sprinkles in three colours, a zigzag drizzle and a bite. Prints flat on its base with no supports, and the glaze sits on its own colour layer. Export .STL or a coloured .OBJ.'
  },
  {
    slot: 143,
    title: 'Pizza Party',
    bundle: 'food',
    category: 'FOOD // PIZZA',
    thumbnailUrl: 'assets/thumbnails/pizza-party.svg',
    programUrl: 'programs/pizza-party.html',
    description: 'A whole pizza, slices that fit back together, or one big slice. Set the diameter and slice count, crust thickness, width and puff, and the cheese, then add pepperoni, mushrooms, olives, green pepper, basil and fresh mozzarella with a shuffle for placement. Every layer starts above the one under it, so it prints flat with no supports and changes colour cleanly by height. Export .STL or a coloured .OBJ.'
  },
  {
    slot: 144,
    title: 'Sushi Bar',
    bundle: 'food',
    category: 'FOOD // SUSHI',
    thumbnailUrl: 'assets/thumbnails/sushi-bar.svg',
    programUrl: 'programs/sushi-bar.html',
    description: 'Maki rolls, inside-out rolls with sesame, nigiri, onigiri or a little platter on a board. Pick up to three fillings (salmon, tuna, cucumber, avocado, tamago, crab), the nigiri topping (salmon, tuna, shrimp, tamago or eel), rice grain texture and size. Prints with no supports, with rice, nori and fish as separate colours. Export .STL or a coloured .OBJ.'
  },
  {
    slot: 145,
    title: 'Burger Stacker',
    bundle: 'food',
    category: 'FOOD // BURGERS',
    thumbnailUrl: 'assets/thumbnails/burger-stacker.svg',
    programUrl: 'programs/burger-stacker.html',
    description: 'A burger built layer by layer: sesame bun, one to three patties, melted cheese slices, tomato, ruffled lettuce, onion rings and pickles. Set the size, bun height and dome, patty thickness and width, how far the cheese melts and the number of sesame seeds. Prints in one piece with no supports. Paint each layer in the Color tool and export .STL or a coloured .OBJ.'
  },
  {
    slot: 146,
    title: 'Ice Cream Parlor',
    bundle: 'food',
    category: 'FOOD // ICE CREAM',
    thumbnailUrl: 'assets/thumbnails/ice-cream-parlor.svg',
    programUrl: 'programs/ice-cream-parlor.html',
    description: 'A waffle, sugar or cake cone, or a cup, with one to four stacked scoops, each its own colour in the Color tool. Set the size, width, cone height and scoop size, then add fudge sauce drips, sprinkles, a cherry on top and a wafer stick. Cones print point down on an optional little stand, with no supports. Export .STL or a coloured .OBJ.'
  },
  {
    slot: 147,
    title: 'Taco Builder',
    bundle: 'food',
    category: 'FOOD // TACOS',
    thumbnailUrl: 'assets/thumbnails/taco-builder.svg',
    programUrl: 'programs/taco-builder.html',
    description: 'One to three crunchy corn or soft flour tacos standing on their fold. Set the tortilla size, fold width and shell height, then fill with seasoned beef or chicken to the level you like, plus ruffled lettuce, diced tomato, shredded cheese and sour cream. Prints with no supports. Export .STL or a coloured .OBJ.'
  },
  {
    slot: 148,
    title: 'Macarons & Cookies',
    bundle: 'food',
    category: 'FOOD // COOKIES',
    thumbnailUrl: 'assets/thumbnails/cookie-jar.svg',
    programUrl: 'programs/cookie-jar.html',
    description: 'A macaron, chocolate chip cookie, cream sandwich cookie or iced sugar cookie. Pick a macaron flavour and filling thickness, the number of chips, a bite, or a sugar cookie shape (round, heart, star, flower or gingerbread person) with icing, a piped border and sprinkles. Prints flat with no supports. Export .STL or a coloured .OBJ.'
  },
  {
    slot: 149,
    title: 'Fruit Slices',
    bundle: 'food',
    category: 'FOOD // FRUIT',
    thumbnailUrl: 'assets/thumbnails/fruit-slices.svg',
    programUrl: 'programs/fruit-slices.html',
    description: 'Orange, lemon, lime and pink grapefruit wheels, kiwi, watermelon and apple slices, whole or cut in halves, quarters or wedges. Set the size and thickness, peel and pith, citrus segments, membranes, juicy texture and seeds, lay up to six slices on the bed, and cut a slot so a slice sits on the rim of a glass. Every layer is flat, so it prints with no supports and changes colour by height. Export .STL or a coloured .OBJ.'
  },
  {
    slot: 150,
    title: 'Bakery Bread',
    bundle: 'food',
    category: 'FOOD // BAKERY',
    thumbnailUrl: 'assets/thumbnails/bakery-bread.svg',
    programUrl: 'programs/bakery-bread.html',
    description: 'A croissant, soft pretzel, baguette, round loaf, cinnamon roll or tray of pull-apart rolls. Set the size, rise and how dark it is baked, the croissant curve and layers, pretzel rope, baguette score cuts, a cross, square, wheat-leaf or ring pattern on the loaf, cinnamon swirl turns with icing or drizzle, flour dusting, and coarse salt, sesame, poppy seeds or sugar pearls on top. Prints with no supports. Export .STL or a coloured .OBJ.'
  },
  {
    slot: 154,
    title: 'Sunglasses Maker',
    bundle: 'personal',
    category: 'WEARABLES // SUNGLASSES',
    thumbnailUrl: 'assets/thumbnails/sunglasses-maker.svg',
    programUrl: 'programs/sunglasses-maker.html',
    description: 'Design a pair of costume or toy sunglasses with folding arms on print-in-place hinges. Pick a lens style (wayfarer, aviator, round, cat-eye, hexagon, square or party hearts), then set the lens size, nose-bridge gap, rim width, brow bar and depth, and the arm length, height, thickness, ear bend and hinge clearance. Each hinge is a pin with a captured knuckle that swings after printing; fold the left arm in first, then the right. The frame prints upside down on its brow with the arms open and needs no supports. Paint the frame, lenses and arms in the Color tool and export .STL. Printed plastic is not eye protection.'
  }
];

// Group registry.. A group (BUNDLES) is a region of the homepage world map. Related groups sit next to
// each other (Halloween beside Christmas), so the map reads like a heatmap of what exists.
// Add a group by appending an entry; add a generator to it with the `bundle: '<group id>'` field
// (a string, or an array for several groups) or the `generators` list.
//   id / name / description: region header and search text
//   accent: CSS hex colour of the region's tint, connectors and hover glow
//   at / size: ignored. The homepage sizes each region to its tiles and packs regions in rings around the Workshop
//       tile automatically (see docs/homepage.md), so a new group needs no coordinates.
//   planned: true for a region with no generators yet. It shows as empty slots to be filled later.
//   generators: optional ordered list of ids ('SLOT-01') to control tile order
const BUNDLES = [
  // Holidays
  { id: 'hanukkah', name: 'Hanukkah', accent: '#4a7dff', at: [0, 0], size: [4, 2],
    description: 'A dreidel, a menorah, gelt coin chains, a menorah gear toy and a dreidel fidget spinner.' },
  { id: 'halloween', name: 'Halloween', accent: '#ff8a1f', at: [0, 0], size: [4, 2],
    description: 'A ghost, a pumpkin, a spider, a witch hat and a skull.',
    generators: ['SLOT-02', 'SLOT-03', 'SLOT-05', 'SLOT-07', 'SLOT-01'] },
  { id: 'christmas', name: 'Christmas', accent: '#ff4d6d', at: [4, 0], size: [4, 2],
    description: 'A snowman builder, snowflakes, a tiered tree, a gift box and a gingerbread house.',
    generators: ['SLOT-13', 'SLOT-08', 'SLOT-16', 'SLOT-06', 'SLOT-113'] },
  { id: 'easter', name: 'Easter & Spring', accent: '#c4f04a', at: [8, 0], size: [3, 2],
    description: 'Decorate eggs, hatch a chick, build a bunny and plant flowers.',
    generators: ['SLOT-30', 'SLOT-31', 'SLOT-32', 'SLOT-33', 'SLOT-34', 'SLOT-35'] },
  { id: 'valentines', name: "Valentine's", accent: '#ff6ec7', at: [0, 3], size: [2, 1],
    description: 'Candy hearts with love notes and a fold-up card.',
    generators: ['SLOT-28', 'SLOT-29'] },
  { id: 'thanksgiving', name: 'Thanksgiving & Fall', accent: '#d9822b', at: [2, 3], size: [7, 1],
    description: 'Turkeys, harvest decor, fall leaves and place cards.',
    generators: ['SLOT-17', 'SLOT-22', 'SLOT-18', 'SLOT-20', 'SLOT-19', 'SLOT-21', 'SLOT-23'] },
  { id: 'newyear', name: 'New Year & Party', accent: '#ffd400', at: [9, 3], size: [4, 1],
    description: 'A countdown clock, confetti cannon, party hats and a whistle to blow.',
    generators: ['SLOT-24', 'SLOT-25', 'SLOT-26', 'SLOT-27'] },
  { id: 'birthday', name: 'Birthdays', accent: '#b388ff', at: [16, 3], size: [4, 2],
    description: 'Cakes, cupcakes, candles, pinatas, balloons, banners, a popper spinner and a crown.',
    generators: ['SLOT-36', 'SLOT-37', 'SLOT-42', 'SLOT-38', 'SLOT-39', 'SLOT-40', 'SLOT-41', 'SLOT-43'] },
  { id: 'stpatricks', name: "St. Patrick's Day", accent: '#3ddc84', at: [20, 3], size: [4, 1],
    description: 'A pot of gold, a leprechaun hat, a lucky horseshoe and a clover chain.',
    generators: ['SLOT-51', 'SLOT-52', 'SLOT-53', 'SLOT-54'] },
  { id: 'july4', name: 'Fourth of July', accent: '#5b8cff', at: [20, 5], size: [3, 1],
    description: 'A firework burst and a star-spangled star.',
    generators: ['SLOT-55', 'SLOT-56'] },
  // Fidgets & personal
  { id: 'fidgets', name: 'Fidgets & Clickers', accent: '#00e5ff', at: [12, 0], size: [6, 2],
    description: 'Print-in-place clickers, keycap pads, gears, sliders, spinners and rattles.',
    generators: ['SLOT-10', 'SLOT-12'] },
  { id: 'personal', name: 'Personalised', accent: '#ffae00', at: [13, 3], size: [3, 1],
    description: 'Name plates, keychains and trophies.',
    generators: ['SLOT-11'] },
  // Home, craft & play
  { id: 'pottery', name: 'Pottery', accent: '#00ff9d', at: [0, 5], size: [4, 2],
    description: 'Throw and sculpt clay vessels.',
    generators: ['SLOT-15'] },
  { id: 'decor', name: 'Home & Decor', accent: '#4aa3ff', at: [4, 5], size: [4, 2],
    description: 'Vases, lamps, frames and wall art.' },
  { id: 'organization', name: 'Organisation', accent: '#38d6c4', at: [16, 6], size: [4, 2],
    description: 'Trays, holders, stands and storage.' },
  { id: 'toys', name: 'Toys & Games', accent: '#ff5252', at: [12, 5], size: [4, 2],
    description: 'Puzzles, spinners and pieces to play with.' },
  { id: 'garden', name: 'Garden', accent: '#7bd34a', at: [0, 9], size: [4, 2],
    description: 'Planters, markers and plant stands.' },
  { id: 'flexi', name: 'Flexi Creatures', accent: '#5eead4',
    description: 'Big-eyed print-in-place flexi animals to dress up: chick, octopus, penguin, dragon, scorpion, snake, cat, crocodile, dog, lion, monkey, seahorse, fish, whale, birds and bugs.',
    generators: ['SLOT-166', 'SLOT-167', 'SLOT-168', 'SLOT-169', 'SLOT-170', 'SLOT-171', 'SLOT-172', 'SLOT-173', 'SLOT-174', 'SLOT-175', 'SLOT-176', 'SLOT-177', 'SLOT-178', 'SLOT-179', 'SLOT-180', 'SLOT-181', 'SLOT-182', 'SLOT-183', 'SLOT-184', 'SLOT-185', 'SLOT-186', 'SLOT-187', 'SLOT-188'] },
  { id: 'animals', name: 'Animals & Creatures', accent: '#ffb86b', at: [4, 9], size: [4, 2],
    description: 'Pets, wildlife, sea life and fantasy beasts.' },
  { id: 'jewelry', name: 'Jewellery & Wearables', accent: '#f08cff', at: [8, 9], size: [4, 2],
    description: 'Rings, pendants and charms.' },
  { id: 'tabletop', name: 'Tabletop & Gaming', accent: '#8f9bff', at: [12, 9], size: [4, 2],
    description: 'Minis, terrain, dice and tokens.' }
];

const highestSlot = GENERATORS.reduce((max, g) => Math.max(max, g.slot), 0);
const SLOT_COUNT = Math.max(MIN_SLOTS, Math.ceil((highestSlot + 1) / GRID_COLUMNS) * GRID_COLUMNS);

const PROGRAMS = Array.from({ length: SLOT_COUNT }, (_, index) => {
  const slotNum = String(index + 1).padStart(2, '0');
  return {
    id: `SLOT-${slotNum}`,
    slot: index + 1,
    title: '',
    category: '',
    thumbnailUrl: '',
    programUrl: '',
    description: '',
    ...GENERATORS.find(g => g.slot === index + 1)
  };
});

// Resolve bundle membership: each program gets `bundles` (ids), each bundle gets `members` (programs, ordered).
BUNDLES.forEach(b => {
  const ids = (b.generators || []).slice();
  PROGRAMS.forEach(p => {
    const tag = [].concat(p.bundle || []);
    if (tag.includes(b.id) && !ids.includes(p.id)) ids.push(p.id);
  });
  b.members = ids.map(id => PROGRAMS.find(p => p.id === id)).filter(p => p && p.programUrl);
  b.members.forEach(p => { p.bundles = (p.bundles || []).concat(b.id); });
});

// Anything in no group goes to an automatic last region, so a new generator always appears.
(function () {
  const grouped = new Set(BUNDLES.flatMap(b => b.members.map(p => p.id)));
  const rest = PROGRAMS.filter(p => p.programUrl && !grouped.has(p.id));
  if (rest.length) {
    rest.forEach(p => { p.bundles = (p.bundles || []).concat('more'); });
    BUNDLES.push({ id: 'more', name: 'More', description: 'Generators not in a group yet.', accent: '#7ab3ff', size: [4, 1], generators: [], members: rest });
  }
})();
