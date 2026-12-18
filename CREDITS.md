# Credits

Introvert Caroling adapts [AreYouLucky's Online Carolling](https://github.com/AreYouLucky/online-carolling). The original project provided the carol builder, performances, music and artwork.

## Characters and props

**Anime-style carolers** (`public/characters/anime/`: Yuki, Hoshi, Mochi, Kitsune, Tala),
original chibi drawings made for this project as SVG. Not based on any existing character.

**Fan-art carolers** (`public/characters/fan/`): chibi fan art of Monkey D. Luffy (*One Piece*,
Eiichiro Oda / Shueisha), Asta (*Black Clover*, Yūki Tabata / Shueisha), Son Goku (*Dragon Ball*,
Akira Toriyama / Shueisha), Frieren (*Frieren: Beyond Journey's End*, Kanehito Yamada and Tsukasa
Abe / Shogakukan) and Naruto Uzumaki (*Naruto*, Masashi Kishimoto / Shueisha). The characters belong
to their creators and publishers; this site isn't affiliated with them. They appear only while the
site shows no ads (`NEXT_PUBLIC_FAN_CAROLERS`, see [configuration](README.md#configuration) and `lib/site.ts`).

**Microsoft Fluent Emoji (3D)**, MIT License, © Microsoft Corporation.
<https://github.com/microsoft/fluentui-emoji>

The PNGs are downloaded unchanged into this repo and served locally.

| File | Fluent Emoji asset |
|---|---|
| `public/characters/santa.png` | Santa claus (Default) |
| `public/characters/mrsclaus.png` | Mrs claus (Default) |
| `public/characters/snowman.png` | Snowman |
| `public/characters/reindeer.png` | Deer |
| `public/characters/penguin.png` | Penguin |
| `public/characters/polarbear.png` | Polar bear |
| `public/characters/elf.png` | Person elf (Default) |
| `public/characters/angel.png` | Baby angel (Default) |
| `public/characters/cat.png` | Cat face |
| `public/characters/star.png` | Glowing star |
| `public/characters/teddybear.png` | Teddy bear |
| `public/characters/fox.png` | Fox |
| `public/characters/bunny.png` | Rabbit face |
| `public/characters/panda.png` | Panda |
| `public/characters/owl.png` | Owl |
| `public/props/candy.png` | Candy |
| `public/props/gift.png` | Wrapped gift |
| `public/props/notes.png` | Musical notes |
| `public/props/bell.png` | Bell |
| `public/props/tree.png` | Christmas tree |

> MIT License
>
> Copyright (c) Microsoft Corporation.
>
> Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## Made for this project

- The Santa hat drawn on some characters, the parol lantern, string lights, snow and ornaments (inline SVG / CSS / canvas).
- The English words of **O Christmas Tree** are our own translation of the 1824 German text.

## Carols (all public domain)

The app plays these melodies itself with the Web Audio API. There are no recordings.

| Carol | Words / music | Melody source |
|---|---|---|
| Jingle Bells | James Lord Pierpont, 1857 | Standard melody, hand transcription |
| Silent Night | Joseph Mohr & Franz Gruber, 1818; English by John Freeman Young, 1859 | Score in the English Wikipedia article ("contemporary" version) |
| Deck the Halls | Welsh tune *Nos Galan*; English words 1862 | Standard melody, hand transcription |
| We Wish You a Merry Christmas | English traditional | Standard melody, hand transcription |
| Joy to the World | Isaac Watts, 1719; tune *Antioch*, Lowell Mason, 1839 | Score in the English Wikipedia article (Mason, *The Modern Psalmist*, 1839), transposed to C |
| O Christmas Tree | German traditional; Ernst Anschütz, 1824 | Score in the English Wikipedia article |

Hand transcriptions are checked by `npm run check:carols` (bar lengths, range, syllables vs notes).

## Libraries

- **qrcode** (MIT), for the pamasko QR code: <https://github.com/soldair/node-qrcode>

## Fonts

**Marcellus**, **Nunito** and **Bagel Fat One**, SIL Open Font License, served with `next/font`.

The link-preview image uses a Latin-only subset of Bagel Fat One (`assets/fonts/BagelFatOne-Latin.ttf`, from Google Fonts). Its license is in `assets/fonts/OFL-BagelFatOne.txt`.
