# Colour

How to choose colours that encode data honestly and stay readable for everyone. Scale mechanics, such as sequential and diverging scales and interpolation, are in scales.md.

## Contents
- Three kinds of palette
- Categorical schemes
- Sequential schemes
- Diverging schemes
- Colour-blind safety
- Custom palettes
- Meaning and context
- Contrast and accessibility
- Common mistakes
- Quick reference

## Three kinds of palette

| Data | Palette | Rule |
|---|---|---|
| Unordered categories | Categorical | Distinct hues of similar lightness, so no category looks more important |
| Ordered values, low to high | Sequential | Lightness changes steadily in one direction |
| Values either side of a meaningful midpoint | Diverging | Two hues meeting at a light, neutral middle |

Matching the palette to the data matters more than the exact colours.

## Categorical schemes

D3's `d3-scale-chromatic` module provides these as arrays of colours:

| Scheme | Colours | Notes |
|---|---|---|
| `d3.schemeTableau10` | 10 | Balanced and widely used. A good default |
| `d3.schemeObservable10` | 10 | Newer (D3 7.9 and later); the default in Observable Plot |
| `d3.schemeCategory10` | 10 | The older default. Bright, with some clashing pairs |
| `d3.schemeSet2`, `d3.schemeDark2` | 8 | Softer and darker sets |
| `d3.schemePaired` | 12 | Light/dark pairs, good for "before vs after" within groups |
| `d3.schemeSet1`, `d3.schemeSet3`, `d3.schemeAccent`, `d3.schemePastel1/2` | 8–12 | Use sparingly. Pastels lack contrast for small marks |

- Readers can tell apart about 6–8 colours reliably. With more categories, group the small ones into "Other", highlight one or two and grey out the rest, or use small multiples.
- Use one colour for one meaning across a whole dashboard: pass a shared `scaleOrdinal` with a fixed domain.

## Sequential schemes

Available as interpolators (`d3.interpolateBlues`) for smooth ramps, and as arrays (`d3.schemeBlues[k]`, k = 3–9) for classes.

- **Single hue:** `Blues`, `Greens`, `Greys`, `Oranges`, `Purples`, `Reds`. The clearest choice for one measure.
- **Multi-hue:** `YlGnBu`, `YlOrRd`, `BuPu`, `GnBu` and others. More steps you can tell apart.
- **Perceptually uniform:** `Viridis`, `Cividis`, `Inferno`, `Magma`, `Plasma` and `Turbo`. Viridis and Cividis read well for colour-blind readers and in greyscale. Avoid `Turbo` and `Rainbow` for ordered data, because their bright bands suggest boundaries that aren't in the data.

Put the light end at the low values on a light background, so "more" looks darker.

## Diverging schemes

`RdBu`, `RdYlBu`, `PuOr`, `BrBG`, `PiYG`, `PRGn`, `RdGy` and `Spectral`.

- **Colour-blind safe:** ColorBrewer rates `BrBG`, `PiYG`, `PRGn`, `PuOr`, `RdBu` and `RdYlBu` as safe.
- **Avoid:** `RdYlGn` and `Spectral` put red against green, which the most common colour blindness can't tell apart.
- **Midpoint:** centre the scale on a value that means something (see scales.md). If nothing marks a midpoint, use a sequential scheme instead.

## Colour-blind safety

About 1 in 12 men and 1 in 200 women have some colour-vision deficiency, most often red–green.

- **Lightness:** choose palettes that differ in lightness as well as hue. Viridis, Cividis, Blues and Tableau10 hold up well.
- **Red and green:** never pair them as the only difference between "good" and "bad". Use blue and orange instead.
- **Second encoding:** add position, direct labels, shape (`d3.symbol`), dash patterns for lines, or texture fills.
- **Testing:** check with a simulator, such as the colour-vision emulation in Chrome or Firefox DevTools, or an online tool like Coblis.

## Custom palettes

**Brand colours as a categorical palette:** check that the colours differ enough in lightness, and that none is too light for small marks on white.

```js
const brand = d3.scaleOrdinal(categories, ["#0b5394", "#e69138", "#6aa84f", "#a64d79", "#999999"]);
```

**A sequential ramp from one brand colour:** interpolate from a near-white tint to the brand colour in HCL.

```js
const ramp = d3.scaleSequential(d3.interpolateHcl("#f3f7fb", "#0b5394")).domain([0, max]);
```

**A custom diverging scale:**

```js
const div = d3.scaleDiverging()
  .domain([min, 0, max])
  .interpolator(d3.piecewise(d3.interpolateHcl, ["#b2182b", "#f7f7f7", "#2166ac"]));
```

**Highlight one series:** use a strong colour for the focus series and a neutral grey (`#bbb`) for everything else. This is often clearer than ten colours.

## Meaning and context

Colours carry meanings that differ between fields and cultures. Use them deliberately:

- **Finance:** red often means loss and green gain, although in mainland China, Taiwan and South Korea red means rising prices. Check the reader's convention.
- **Temperature:** blue is cold and red is hot.
- **Status:** red for errors, amber for warnings and green for success. Back this up with icons or text for colour-blind readers.
- **Politics:** party colours differ by country. Use the local ones.
- **Cartography:** blue is water and green is vegetation. Don't use blue for land values on a map with sea.

When a colour has a strong meaning, don't use it for something unrelated in the same view.

## Contrast and accessibility

- **Text:** at least 4.5:1 against its background, or 3:1 for large text (WCAG 2.2 AA).
- **Marks:** bars, lines and points need at least 3:1 against the background, or a darker outline.
- **Thin lines and small points:** these need stronger colours than large areas. Pastels disappear at 1–2px.
- **Labels on coloured fills:** pick black or white per fill. `d3.lab(fill).l > 60 ? "black" : "white"` is a simple rule.
- **Dark backgrounds:** reverse sequential ramps so "more" is lighter, and check the contrast again.

Use the WCAG contrast formula, or a checker such as WebAIM's, on the actual colours.

## Common mistakes

- **Rainbow or Turbo for ordered data:** it creates false boundaries and reads badly in greyscale.
- **A diverging scheme for data with no meaningful midpoint.**
- **Too many categories,** so colours repeat or become indistinguishable.
- **Red against green as the only signal.**
- **Gradient fills on bars:** they add nothing, and they suggest a value change along the bar.
- **Changing colour meaning between charts** on the same page or dashboard.
- **No legend:** any colour that encodes data needs one, unless the marks are labelled directly.
- **Saturated colours everywhere:** keep strong colour for what matters and use muted tones for context.

## Quick reference

| Situation | Choice |
|---|---|
| Up to 8 categories | `d3.schemeTableau10` |
| One measure, low to high | `d3.interpolateBlues`, or `d3.interpolateViridis` for a wide range |
| Change from zero, or above and below a target | `d3.interpolateRdBu` or `d3.interpolatePuOr`, centred on the midpoint |
| A few classes on a map | `d3.schemeBlues[5]` with `scaleQuantize`, `scaleQuantile` or `scaleThreshold` |
| One series to highlight | Strong colour on grey |
| Must print in greyscale | Viridis, Cividis or a single-hue ramp |
