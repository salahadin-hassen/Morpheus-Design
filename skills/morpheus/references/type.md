# Type library

Free fonts with character, checked to load. Pair one display face with one text face (plus a mono only for a real
data role). Avoid the overused list unless the brief asks.

**Overused in generated pages:** Inter, Instrument Serif, Bricolage Grotesque, Space Grotesk, Playfair Display,
DM Sans, Poppins, Montserrat, Anton, Big Shoulders.

## Loading

Google Fonts: `<link href="https://fonts.googleapis.com/css2?family=Name:wght@400..900&display=swap" rel="stylesheet">`
Fontshare (free for commercial use under the ITF Free Font License; link to their CSS, do not rehost the files):
`<link href="https://api.fontshare.com/v2/css?f[]=clash-display@600,700&f[]=satoshi@400,500&display=swap" rel="stylesheet">`

## Display faces by archetype

| Archetype | Display | Source | Notes |
|---|---|---|---|
| Editorial | Bodoni Moda (opsz axis), Gloock, Young Serif | Google | Bodoni at 96 opsz for heroes, italic for accents |
| Editorial | Zodiak, Boska, Gambetta | Fontshare | Zodiak heavy weights carry a whole screen |
| Swiss | Schibsted Grotesk, Familjen Grotesk | Google | One family, tight tracking |
| Swiss | Switzer, General Sans | Fontshare | |
| Collage / toy | Cabinet Grotesk 800, Chillax | Fontshare | Rotate and overlap freely |
| Collage / toy | Unbounded, Rubik Mono One | Google | Unbounded's wide shapes read as stickers |
| Cinematic | Clash Display, Panchang | Fontshare | Panchang is very wide: short words only |
| Cinematic | Syne 800 | Google | |
| Kinetic | Roboto Flex (wdth 25 to 151, wght, opsz), Archivo (wdth 62 to 125) | Google | Animate `font-variation-settings` or `font-stretch` |
| Kinetic | Climate Crisis (YEAR axis) | Google | A weight that changes with a value: perfect for data |
| Retro print | Tanker | Fontshare | Heavy, carved |
| Retro print | Darker Grotesque 900, Young Serif | Google | |
| Brutalist / data | Space Mono is overused: use JetBrains Mono or IBM Plex Mono with a heavy grotesk | Google | |

## Text faces

Satoshi, General Sans, Switzer (Fontshare); Schibsted Grotesk, Familjen Grotesk, Hanken Grotesk, IBM Plex Sans,
Source Serif 4, Erode for a serif body (Fontshare).

## Using display type as image

- Size the hero by the viewport (`clamp(4rem, 14vw, 15rem)`), leading .82 to .92, tracking -0.03 to -0.05em.
- Let it crop at the edge, sit behind a cut-out subject, hold a photo inside the letters (`background-clip: text`),
  or run on a path (`<textPath>`).
- Variable axes as interaction: width or weight follows the pointer or the scroll position.
- Mix one italic or a second family for a single word only when the concept needs it (not as a default accent).
