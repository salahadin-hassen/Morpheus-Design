# Starting values

Examples taken from shipped work. Re-derive colour from each project's own subject or photograph.

## Type scale

```css
--t-hero: clamp(3.4rem, 1.6rem + 7.2vw, 8.5rem);
--t-d1:   clamp(2.6rem, 1.6rem + 4vw, 5rem);
--t-d2:   clamp(2.1rem, 1.5rem + 2.6vw, 3.6rem);
--t-lead: 1.125rem;
--t-body: 1rem;
--display-tracking: -0.02em;
--display-leading: 0.94;
```

## Spacing

4px base: 4 8 12 16 24 32 48 64 96 128 160.
Section padding `clamp(96px, 6vw + 64px, 168px)`; gutter `clamp(20px, 4vw, 56px)`.

## Pairings that worked

| Mood | Display | Body |
|---|---|---|
| Editorial, trust | Instrument Serif | Inter |
| Bold, food | Bricolage Grotesque (heavy, condensed) | Instrument Sans |
| Technical, cinematic | Hanken Grotesk | Hanken Grotesk |

## Palettes

- Photographic night (sample the photo's shadows and highlight): `#0e0b08` `#17120d` `#efe6d6` `#a89c8a` `#e9b872`
- Ink on ivory: `#0a1a33` `#f4f1eb` `#2c6cc0` `#5a6372`
- From the food: `#d42a1a` `#fff6e9` `#2a1410` `#f2b233` `#2f6b45`
