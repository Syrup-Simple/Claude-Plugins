# Scales

A scale is a function from the data's domain to a visual range: pixels, radii or colours. This file covers every D3 scale, its utilities and colour interpolation. For choosing colour schemes, see colour.md.

## Contents
- Choosing a scale
- Continuous: linear, power and square root, log, symlog, time
- Discretising continuous data: quantize, quantile, threshold
- Colour by value: sequential and diverging
- Categories: band, point, ordinal
- Utilities: nice, clamp, invert, ticks, copy, unknown
- Interpolation and colour spaces
- Patterns

## Choosing a scale

| Data | Mapping to | Scale |
|---|---|---|
| Numbers | Position or length | `scaleLinear` |
| Numbers spanning orders of magnitude | Position | `scaleLog` (all positive) or `scaleSymlog` (includes zero or negatives) |
| Numbers | Circle size | `scaleSqrt`, so the area is proportional to the value |
| Dates | Position | `scaleTime` (local) or `scaleUtc` |
| Numbers | A few colour classes | `scaleQuantize`, `scaleQuantile` or `scaleThreshold` |
| Numbers | A smooth colour ramp | `scaleSequential` or `scaleDiverging` |
| Categories | Bars | `scaleBand` |
| Categories | Points | `scalePoint` |
| Categories | Colours, shapes | `scaleOrdinal` |

## Continuous scales

### Linear

```js
const y = d3.scaleLinear().domain([0, 100]).range([innerHeight, 0]);
y(50);          // innerHeight / 2
y.invert(0);    // 100: pixel back to data, used for pointer interactions
```

A domain or range with more than two stops makes a piecewise scale: `scaleLinear().domain([-1, 0, 1]).range(["red", "white", "blue"])`.

### Power and square root

```js
const r = d3.scaleSqrt().domain([0, d3.max(data, d => d.size)]).range([0, 30]);
const p = d3.scalePow().exponent(2).domain([0, 10]).range([0, 100]);
```

Circles must use `scaleSqrt` with a domain starting at 0, so that doubling the value doubles the area. A linear radius exaggerates large values.

### Log and symlog

```js
const x = d3.scaleLog().domain([1, 1e6]).range([0, innerWidth]);   // the domain must not include 0
const s = d3.scaleSymlog().domain([-1000, 1000]).constant(1).range([0, innerWidth]);
```

- Use `d3.axisBottom(x).ticks(6, "~s")` to get readable log ticks.
- Say on the chart that the axis is logarithmic, because many readers will assume it's linear.

### Time

```js
const x = d3.scaleUtc().domain(d3.extent(data, d => d.date)).range([0, innerWidth]);
x.ticks(d3.utcMonth.every(3));            // a tick every three months
d3.axisBottom(x).tickFormat(d3.utcFormat("%b %Y"));
```

- Parse with `d3.utcParse("%Y-%m-%d")` for date-only strings, which avoids off-by-one days in timezones west of UTC.
- Use `scaleTime` and `d3.timeParse` only when the data really is in the reader's local time.

## Discretising continuous data

These turn a continuous value into one of a few classes, typically colours for a choropleth or heatmap.

```js
// Equal-width ranges of the domain
const quantize = d3.scaleQuantize().domain([0, 100]).range(d3.schemeBlues[5]);
quantize.thresholds();       // [20, 40, 60, 80]

// Equal numbers of data points per class
const quantile = d3.scaleQuantile().domain(values).range(d3.schemeBlues[5]);
quantile.quantiles();        // the break points computed from the data

// Breaks you choose: n breaks make n + 1 classes
const threshold = d3.scaleThreshold().domain([10, 20, 50]).range(d3.schemeBlues[4]);
```

- **Quantize:** each class covers an equal range. Easy to explain, but skewed data crowds into one or two classes.
- **Quantile:** each class holds about the same number of items. Good for spread, but the breaks can fall at odd values.
- **Threshold:** meaningful, round breaks such as policy limits. The best choice when such breaks exist.

Always show the breaks in the legend, and name the method.

## Colour by value

### Sequential

```js
const colour = d3.scaleSequential(d3.interpolateViridis).domain([min, max]);
const logColour = d3.scaleSequentialLog(d3.interpolateBlues).domain([1, max]);
const sqrtColour = d3.scaleSequentialSqrt(d3.interpolateBlues).domain([0, max]);
```

Use `scaleSequentialQuantile` to spread colours evenly across skewed data.

### Diverging

```js
const colour = d3.scaleDiverging(d3.interpolateRdBu).domain([min, 0, max]);   // midpoint at 0
```

The middle of the domain must be a value that means something: zero change, an average or a target. For an asymmetric spread, keep the midpoint fixed and let each side run to its own extreme, as above. To make equal distances from the midpoint look equally strong, use a symmetric domain instead: `[-m, 0, m]` with `m = d3.max(values, Math.abs)`.

Use `d3.interpolateRdBu` as is when high values are "cold" (blue). Reverse it with `t => d3.interpolateRdBu(1 - t)` when high values should be red.

## Categories

### Band

```js
const x = d3.scaleBand()
  .domain(categories)
  .range([0, innerWidth])
  .paddingInner(0.2)     // gap between bars, as a fraction of the step
  .paddingOuter(0.1)
  .align(0.5);
x.bandwidth();           // bar width
x.step();                // bar width plus gap
```

### Point

```js
const x = d3.scalePoint().domain(categories).range([0, innerWidth]).padding(0.5);
```

A point scale is a band scale with zero bandwidth, suited to dot plots and to lines over ordered categories.

### Ordinal

```js
const colour = d3.scaleOrdinal().domain(["Low", "Medium", "High"]).range(["#a6cee3", "#1f78b4", "#08306b"]);
const shape = d3.scaleOrdinal(groups, d3.symbolsFill);   // shapes as a second encoding
```

Set the domain explicitly so colours don't depend on the order data arrives in, and stay the same across charts and updates. Use `.unknown("#ccc")` for values outside the domain.

## Utilities

| Method | What it does |
|---|---|
| `.nice()` | Extends the domain to round values, for example [3.2, 97.1] to [0, 100]. Call it after setting the domain |
| `.clamp(true)` | Keeps outputs inside the range for out-of-domain inputs |
| `.invert(px)` | Pixel back to data value (continuous scales only) |
| `.ticks(n)` / `.tickFormat(n, spec)` | About `n` round tick values, and a matching formatter |
| `.copy()` | An independent copy, for example to give a small multiple its own range |
| `.unknown(value)` | Output for undefined or NaN input |
| `.rangeRound([a, b])` | Rounds outputs to whole pixels, for crisp edges |

**Number formats:**
- `d3.format(",")` adds thousands separators.
- `d3.format(".1%")` shows a percentage to one decimal place.
- `d3.format("$.2s")` gives an SI prefix with a currency sign, such as $1.2M.
- `d3.format("+.1f")` shows the sign, for changes.

## Interpolation and colour spaces

Colour ranges are interpolated between their stops. The colour space changes how the middle looks:

```js
d3.scaleLinear().domain([0, 1]).range(["#fde725", "#440154"]).interpolate(d3.interpolateHcl);
```

| Interpolator | Result |
|---|---|
| `interpolateRgb` (default) | Can pass through muddy greys |
| `interpolateHsl` | Bright, but uneven perceived lightness |
| `interpolateLab` | Perceptually even steps in lightness |
| `interpolateHcl` | Even steps that keep hues vivid. A good default for custom ramps |
| `interpolateCubehelix` | Lightness rises steadily, so it stays readable in greyscale |

Use the `Long` variants (`interpolateHclLong`) to go the long way round the hue wheel.

## Patterns

**Diverging scale with a custom midpoint** (for example, a target of 75):

```js
d3.scaleDiverging(d3.interpolatePiYG).domain([d3.min(values), 75, d3.max(values)]);
```

**Multi-stop ramp:**

```js
const ramp = d3.scaleLinear().domain([0, 50, 80, 100]).range(["#2c7bb6", "#ffffbf", "#fdae61", "#d7191c"]).interpolate(d3.interpolateHcl);
```

**Robust domain** that ignores extreme outliers:

```js
const sorted = d3.sort(values);
const domain = [d3.quantileSorted(sorted, 0.02), d3.quantileSorted(sorted, 0.98)];
const scale = d3.scaleLinear().domain(domain).range([0, innerWidth]).clamp(true);
```

Say on the chart that values beyond the range are clipped.

**Choosing linear or log automatically** (when a chart shows data the user hasn't seen):

```js
const [lo, hi] = d3.extent(values);
const scale = lo > 0 && hi / lo > 1000 ? d3.scaleLog() : d3.scaleLinear();
```

**Stable colours across charts:** create one ordinal colour scale with the full, sorted list of categories, and pass it to every chart.
