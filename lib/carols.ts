/**
 * Public-domain carols: melody + lyrics, one lyric line per melody phrase.
 * Notes use the notation in lib/music.ts ("PITCH:BEATS", a beat = a quarter note).
 *
 * Sources (see CREDITS.md):
 * - Silent Night, Joy to the World, O Christmas Tree: melodies transcribed from the
 *   public-domain scores in their English Wikipedia articles
 *   (Joy to the World follows Lowell Mason, "The Modern Psalmist", 1839).
 * - Jingle Bells, Deck the Halls, We Wish You a Merry Christmas: the standard
 *   folk melodies, transcribed by hand and checked with `npm run check:carols`.
 * - O Christmas Tree English words are our own translation of the 1824 German text.
 * - Hark! The Herald Angels Sing, O Come All Ye Faithful, Away in a Manger (Murray's
 *   "Mueller" tune) and Angels We Have Heard on High: melodies transcribed from the
 *   public-domain scores in their English Wikipedia articles.
 *
 * Not included: modern copyrighted OPM carols. "Sa May Bahay ang Aming Bati" is
 * planned but waits for a melody source we can verify.
 */

export type Line = { text: string; notes: string };

export type Carol = {
  id: string;
  title: string;
  /** Short line for the carol picker. */
  blurb: string;
  credit: string;
  /** Quarter notes per minute. */
  bpm: number;
  /** Beats per bar, used by the checker and the bouncing beat. */
  meter: 2 | 3 | 4;
  /** Beats before the first downbeat (a pickup), if any. */
  pickup?: number;
  lines: Line[];
};

/** Pairs a melody (one phrase per line) with words. Lengths must match. */
function sing(melody: readonly string[], words: readonly string[]): Line[] {
  if (melody.length !== words.length) {
    throw new Error(`Melody has ${melody.length} phrases but words have ${words.length}`);
  }
  return words.map((text, i) => ({ text, notes: melody[i] }));
}

/* ------------------------------------------------------------------ */
/* Jingle Bells, James Lord Pierpont, 1857. Key of C, 4/4.            */
/* ------------------------------------------------------------------ */

const JINGLE_VERSE = [
  "G4:1 E5 D5 C5 G4:3",
  "G4:.5 G4 G4:1 E5 D5 C5 A4:4",
  "A4:1 F5 E5 D5 B4:4",
  "G5:1 G5 F5 D5 E5:4",
  "G4:1 E5 D5 C5 G4:4",
  "G4:1 E5 D5 C5 A4:3",
  "A4:1 A4 F5 E5 D5 G5 G5 G5",
  "G5:1 A5 G5 F5 D5 C5:4",
];

const JINGLE_BELLS = "E5:1 E5 E5:2 E5:1 E5 E5:2";
const JINGLE_ALL = "E5:1 G5 C5:1.5 D5:.5 E5:4";
const WHAT_FUN = "F5:1 F5 F5:1.5 F5:.5 F5:1 E5 E5";

const JINGLE_CHORUS = [
  JINGLE_BELLS,
  JINGLE_ALL,
  WHAT_FUN,
  "E5:.5 E5 E5:1 D5 D5 E5 D5:2 G5:2",
  JINGLE_BELLS,
  JINGLE_ALL,
  WHAT_FUN,
  "E5:.5 E5 G5:1 G5 F5 D5 C5:4",
];

/* ------------------------------------------------------------------ */
/* Silent Night, Franz Gruber 1818, English words John Freeman Young  */
/* 1859. Key of C, 6/8 counted in quarter notes.                      */
/* ------------------------------------------------------------------ */

const ROUND_YON = "A4:1 A4:.5 C5:.75 B4:.25 A4:.5 G4:.75 A4:.25 G4:.5 E4:1.5";

const SILENT_NIGHT = [
  "G4:.75 A4:.25 G4:.5 E4:1.5 G4:.75 A4:.25 G4:.5 E4:1.5",
  "D5:1 D5:.5 B4:1.5 C5:1 C5:.5 G4:1.5",
  ROUND_YON,
  ROUND_YON,
  "D5:1 D5:.5 F5:.75 D5:.25 B4:.5 C5:1.5 E5:1 R:.5",
  "C5:.75 G4:.25 E4:.5 G4:.75 F4:.25 D4:.5 C4:2.5 R:.5",
];

/* ------------------------------------------------------------------ */
/* Joy to the World, Isaac Watts 1719, tune "Antioch" (Lowell Mason   */
/* 1839). Transposed from D to C, 2/4.                                */
/* ------------------------------------------------------------------ */

const LET_EVERY_HEART = "C5:.5 C5 B4 A4 G4 G4:.75 F4:.25 E4:.5";

const JOY = [
  "C5:1 B4:.75 A4:.25 G4:1.5 F4:.5 E4:1 D4 C4:1.5",
  "G4:.5 A4:1.5 A4:.5 B4:1.5 B4:.5 C5:3.5",
  LET_EVERY_HEART,
  LET_EVERY_HEART,
  "E4:.5 E4 E4 E4 E4:.25 F4 G4:1.5",
  "F4:.25 E4 D4:.5 D4 D4 D4:.25 E4 F4:1.5 E4:.25 D4 E4:.5 C5:1 A4:.5 G4:.75 F4:.25 E4:.5 F4 E4:1 D4 C4:2",
];

/* ------------------------------------------------------------------ */
/* O Christmas Tree (O Tannenbaum), German text Ernst Anschütz 1824.  */
/* Key of G, 3/4.                                                     */
/* ------------------------------------------------------------------ */

const O_TREE = "D4:.5 G4:.75 G4:.25 G4:1 A4 B4:.75 B4:.25 B4:1.5";
const HOW_STEADFAST = "B4:.5 A4 B4 C5:1 F#4 A4 G4 R:.5";

const TANNENBAUM = [
  O_TREE,
  HOW_STEADFAST,
  "D5:.5 D5 B4 E5:1.5 D5:.5 D5 C5 C5:1.5",
  "C5:.5 C5 A4 D5:1.5 C5:.5 C5 B4 B4:1 R:.5",
  O_TREE,
  HOW_STEADFAST,
];

/* ------------------------------------------------------------------ */
/* Deck the Halls, Welsh tune "Nos Galan", English words 1862.         */
/* Key of C, 4/4.                                                     */
/* ------------------------------------------------------------------ */

const DECK = "G4:1.5 F4:.5 E4:1 D4 C4 D4 E4 C4";
const FA_LA = "D4:.5 E4 F4 D4 E4:1.5 D4:.5 C4:1 B3 C4:2";

const DECK_THE_HALLS = [
  DECK,
  FA_LA,
  DECK,
  FA_LA,
  "D4:1.5 E4:.5 F4:1 D4 E4:1.5 F4:.5 G4:1 D4",
  "E4:.5 F#4 G4:1 A4:.5 B4 C5:1 B4 A4 G4:2",
  DECK,
  "A4:.5 A4 A4 A4 G4:1.5 F4:.5 E4:1 D4 C4:2",
];

const FA_LA_WORDS = "Fa la la la la, la la la la!";

/* ------------------------------------------------------------------ */
/* We Wish You a Merry Christmas, English traditional. Key of C, 3/4. */
/* ------------------------------------------------------------------ */

const WE_WISH_VERSE = [
  "G4:1 C5:1 C5:.5 D5 C5 B4 A4:1 A4",
  "A4:1 D5 D5:.5 E5 D5 C5 B4:1 G4",
  "G4:1 E5 E5:.5 F5 E5 D5 C5:1 A4",
  "G4:.5 G4 A4:1 D5 B4 C5:2",
];

const GOOD_TIDINGS = [
  "G4:1 C5 C5 C5 B4:2 B4:1 C5 B4 A4 G4:2",
  "D5:1 E5 D5 C5 G5 G4 G4:.5 G4 A4:1 D5 B4 C5:2",
];

const GOOD_TIDINGS_WORDS = [
  "Good tidings we bring to you and your kin;",
  "Good tidings for Christmas and a happy New Year!",
];

const WE_WISH_WORDS = [
  "We wish you a merry Christmas,",
  "We wish you a merry Christmas,",
  "We wish you a merry Christmas,",
  "And a happy New Year!",
];

/* ------------------------------------------------------------------ */
/* Hark! The Herald Angels Sing, Charles Wesley 1739, music Felix     */
/* Mendelssohn 1840. Key of F, 4/4. From the public-domain score in   */
/* its English Wikipedia article (IMSLP full score).                  */
/* ------------------------------------------------------------------ */

const HARK_OPEN = "C4:1 F4 F4:1.5 E4:.5 F4:1 A4 A4 G4";

const HARK = [
  HARK_OPEN,
  "C5:1 C5 C5:1.5 Bb4:.5 A4:1 G4 A4:2",
  HARK_OPEN,
  "C5:1 G4 G4:1.5 E4:.5 E4:1 D4 C4:2",
  "C5:1 C5 C5 F4 Bb4 A4 A4 G4",
  "C5:1 C5 C5 F4 Bb4 A4 A4 G4",
  "D5:1 D5 D5 C5 Bb4 A4 Bb4:2",
  "G4:1 A4:.5 Bb4 C5:1.5 F4:.5 F4:1 G4 A4:2",
  "D5:1.5 D5:.5 D5:1 C5 Bb4 A4 Bb4:2",
  "G4:1 A4:.5 Bb4 C5:1.5 F4:.5 F4:1 G4 F4:2",
];

/* ------------------------------------------------------------------ */
/* O Come, All Ye Faithful (Adeste Fideles), English by Frederick     */
/* Oakeley 1841. Key of G, 4/4 with a pickup. From the public-domain  */
/* score in its English Wikipedia article.                            */
/* ------------------------------------------------------------------ */

const ADESTE = [
  "G4:1 G4:2 D4:1 G4:1 A4:2 D4:2",
  "B4:1 A4 B4 C5 B4:2 A4:1",
  "G4:1 G4:2 F#4:1 E4 F#4 G4 A4 B4 F#4:2 E4:1.5 D4:.5 D4:4",
  "D5:2 C5:1 B4 C5:2 B4:2",
  "A4:1 B4 G4 A4 F#4:2 D4:1",
  "G4:1 G4 F#4 G4 A4 G4:2 D4:1",
  "B4:1 B4 A4 B4 C5 B4:2 A4:1",
  "B4:1 C5 B4 A4 G4 F#4:2 G4:1 C5",
  "B4:2 A4:1.5 G4:.5 G4:3",
];

/* ------------------------------------------------------------------ */
/* Away in a Manger, words anonymous 1885, tune "Mueller" by James R. */
/* Murray 1887. Key of F, 3/4 with a pickup. From the public-domain   */
/* score in its English Wikipedia article.                            */
/* ------------------------------------------------------------------ */

const MANGER = [
  "C4:1 F4 F4 G4:.5 A4 F4:1 F4",
  "A4:.5 Bb4 C5:1 C5 D5 Bb4:2",
  "G4:.5 A4 Bb4:1 Bb4 C5 A4 A4",
  "F4:.5 A4 G4:1 D4 F4 E4:2",
  "C4:1 F4 F4 G4:.5 A4 F4:1 F4",
  "A4:.5 Bb4 C5:1 C5 D5 Bb4:2",
  "G4:.5 A4 Bb4:1 Bb4 C5 A4 A4",
  "F4:.5 A4 G4:1 D4 E4 F4:2",
];

/* ------------------------------------------------------------------ */
/* Angels We Have Heard on High, French traditional ("Gloria"),       */
/* English by James Chadwick 1862. Key of F, 4/4. From the            */
/* public-domain score in its English Wikipedia article.              */
/* ------------------------------------------------------------------ */

const ANGELS_HIGH = "A4:1 A4 A4 C5 C5:1.5 Bb4:.5 A4:2";
const ANGELS_LOW = "A4:1 G4 A4 C5 A4:1.5 G4:.5 F4:2";
const GLORIA = "C5:2 D5:.5 C5 Bb4 A4 Bb4:2 C5:.5 Bb4 A4 G4 A4:2 Bb4:.5 A4 G4 F4 G4:1.5 C4:.5 C4:2";
const EXCELSIS = "F4:1 G4 A4 Bb4 A4:2 G4:2";

const ANGELS = [ANGELS_HIGH, ANGELS_LOW, ANGELS_HIGH, ANGELS_LOW, GLORIA, EXCELSIS, GLORIA, `${EXCELSIS} F4:4`];

/* ------------------------------------------------------------------ */

export const CAROLS: Carol[] = [
  {
    id: "jingle-bells",
    title: "Jingle Bells",
    blurb: "Fast and jolly",
    credit: "James Lord Pierpont, 1857",
    bpm: 176,
    meter: 4,
    lines: [
      ...sing(JINGLE_VERSE, [
        "Dashing through the snow,",
        "In a one-horse open sleigh,",
        "O'er the fields we go,",
        "Laughing all the way.",
        "Bells on bobtail ring,",
        "Making spirits bright,",
        "What fun it is to ride and sing",
        "A sleighing song tonight!",
      ]),
      ...sing(JINGLE_CHORUS, [
        "Jingle bells, jingle bells,",
        "Jingle all the way!",
        "Oh, what fun it is to ride",
        "In a one-horse open sleigh, hey!",
        "Jingle bells, jingle bells,",
        "Jingle all the way!",
        "Oh, what fun it is to ride",
        "In a one-horse open sleigh!",
      ]),
    ],
  },
  {
    id: "silent-night",
    title: "Silent Night",
    blurb: "Soft and sleepy",
    credit: "Franz Gruber & Joseph Mohr, 1818; English by John Freeman Young",
    bpm: 84,
    meter: 3,
    lines: [
      ...sing(SILENT_NIGHT, [
        "Silent night, holy night!",
        "All is calm, all is bright",
        "Round yon Virgin, Mother and Child.",
        "Holy Infant so tender and mild,",
        "Sleep in heavenly peace,",
        "Sleep in heavenly peace.",
      ]),
      ...sing(SILENT_NIGHT, [
        "Silent night, holy night!",
        "Shepherds quake at the sight;",
        "Glories stream from heaven afar,",
        "Heavenly hosts sing Alleluia!",
        "Christ the Savior is born!",
        "Christ the Savior is born!",
      ]),
    ],
  },
  {
    id: "deck-the-halls",
    title: "Deck the Halls",
    blurb: "Fa la la la la!",
    credit: "Welsh traditional",
    bpm: 132,
    meter: 4,
    lines: [
      ...sing(DECK_THE_HALLS, [
        "Deck the halls with boughs of holly,",
        FA_LA_WORDS,
        "'Tis the season to be jolly,",
        FA_LA_WORDS,
        "Don we now our gay apparel,",
        "Fa la la, la la la, la la la!",
        "Troll the ancient Yuletide carol,",
        FA_LA_WORDS,
      ]),
      ...sing(DECK_THE_HALLS, [
        "See the blazing Yule before us,",
        FA_LA_WORDS,
        "Strike the harp and join the chorus,",
        FA_LA_WORDS,
        "Follow me in merry measure,",
        "Fa la la, la la la, la la la!",
        "While I tell of Yuletide treasure,",
        FA_LA_WORDS,
      ]),
    ],
  },
  {
    id: "we-wish-you",
    title: "We Wish You a Merry Christmas",
    blurb: "Bouncy and cheeky",
    credit: "English traditional",
    bpm: 152,
    meter: 3,
    pickup: 1,
    lines: [
      ...sing(WE_WISH_VERSE, WE_WISH_WORDS),
      ...sing(GOOD_TIDINGS, GOOD_TIDINGS_WORDS),
      ...sing(WE_WISH_VERSE, [
        "Now bring us some figgy pudding,",
        "Now bring us some figgy pudding,",
        "Now bring us some figgy pudding,",
        "And a cup of good cheer!",
      ]),
      ...sing(GOOD_TIDINGS, GOOD_TIDINGS_WORDS),
      ...sing(WE_WISH_VERSE, WE_WISH_WORDS),
    ],
  },
  {
    id: "joy-to-the-world",
    title: "Joy to the World",
    blurb: "Big and bright",
    credit: "Isaac Watts, 1719; music arranged by Lowell Mason, 1839",
    bpm: 104,
    meter: 2,
    lines: [
      ...sing(JOY, [
        "Joy to the world, the Lord is come!",
        "Let earth receive her King;",
        "Let ev'ry heart prepare Him room,",
        "And heaven and nature sing,",
        "And heaven and nature sing,",
        "And heaven, and heaven, and nature sing!",
      ]),
      ...sing(JOY, [
        "Joy to the earth, the Savior reigns!",
        "Let men their songs employ;",
        "While fields and floods, rocks, hills, and plains",
        "Repeat the sounding joy,",
        "Repeat the sounding joy,",
        "Repeat, repeat the sounding joy.",
      ]),
    ],
  },
  {
    id: "o-christmas-tree",
    title: "O Christmas Tree",
    blurb: "Warm and swaying",
    credit: "German traditional; words Ernst Anschütz, 1824",
    bpm: 100,
    meter: 3,
    pickup: 0.5,
    lines: [
      ...sing(TANNENBAUM, [
        "O Christmas tree, O Christmas tree,",
        "How steadfast are your branches!",
        "You're green not only summertime,",
        "But also when the snow falls down.",
        "O Christmas tree, O Christmas tree,",
        "How steadfast are your branches!",
      ]),
      ...sing(TANNENBAUM, [
        "O Christmas tree, O Christmas tree,",
        "How much you bring me gladness!",
        "How often has at Christmastime",
        "A tree like you brought joy to me!",
        "O Christmas tree, O Christmas tree,",
        "How much you bring me gladness!",
      ]),
    ],
  },
  {
    id: "hark-the-herald",
    title: "Hark! The Herald Angels Sing",
    blurb: "Bright and ringing",
    credit: "Charles Wesley, 1739; music Felix Mendelssohn, 1840",
    bpm: 104,
    meter: 4,
    lines: sing(HARK, [
      "Hark! the herald angels sing,",
      "Glory to the newborn King;",
      "Peace on earth, and mercy mild,",
      "God and sinners reconciled!",
      "Joyful, all ye nations, rise,",
      "Join the triumph of the skies;",
      "With th'angelic host proclaim,",
      "Christ is born in Bethlehem!",
      "Hark! the herald angels sing,",
      "Glory to the newborn King!",
    ]),
  },
  {
    id: "o-come-all-ye-faithful",
    title: "O Come, All Ye Faithful",
    blurb: "Grand and joyful",
    credit: "Latin hymn, c. 1751; English by Frederick Oakeley, 1841",
    bpm: 100,
    meter: 4,
    pickup: 1,
    lines: sing(ADESTE, [
      "O come, all ye faithful,",
      "Joyful and triumphant,",
      "O come ye, O come ye to Bethlehem;",
      "Come and behold Him,",
      "Born the King of angels;",
      "O come, let us adore Him,",
      "O come, let us adore Him,",
      "O come, let us adore Him,",
      "Christ the Lord!",
    ]),
  },
  {
    id: "away-in-a-manger",
    title: "Away in a Manger",
    blurb: "A gentle lullaby",
    credit: "Words anonymous, 1885; music James R. Murray, 1887",
    bpm: 100,
    meter: 3,
    pickup: 1,
    lines: [
      ...sing(MANGER, [
        "Away in a manger,",
        "No crib for a bed,",
        "The little Lord Jesus",
        "Laid down His sweet head.",
        "The stars in the bright sky",
        "Looked down where He lay,",
        "The little Lord Jesus",
        "Asleep on the hay.",
      ]),
      ...sing(MANGER, [
        "The cattle are lowing,",
        "The baby awakes,",
        "But little Lord Jesus,",
        "No crying He makes;",
        "I love Thee, Lord Jesus!",
        "Look down from the sky,",
        "And stay by my cradle",
        "Till morning is nigh.",
      ]),
    ],
  },
  {
    id: "angels-we-have-heard",
    title: "Angels We Have Heard on High",
    blurb: "Glo-o-o-o-ria!",
    credit: "French traditional; English by James Chadwick, 1862",
    bpm: 112,
    meter: 4,
    lines: sing(ANGELS, [
      "Angels we have heard on high,",
      "Sweetly singing o'er the plains,",
      "And the mountains in reply",
      "Echoing their joyous strains.",
      "Glo-o-o-o-ria,",
      "In excelsis Deo!",
      "Glo-o-o-o-ria,",
      "In excelsis Deo!",
    ]),
  },
];

export type CarolId = (typeof CAROLS)[number]["id"];

export const DEFAULT_CAROL = "jingle-bells";

export function getCarol(id: string): Carol | undefined {
  return CAROLS.find((c) => c.id === id);
}
