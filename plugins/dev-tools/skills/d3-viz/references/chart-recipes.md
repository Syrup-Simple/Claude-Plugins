# Chart recipes

Working code for the common chart forms. Each recipe assumes the setup from "Core pattern" in SKILL.md: a group `g` already translated by the margins, plus `innerWidth` and `innerHeight`. Data shapes are shown at the top of each recipe.

## Contents
- Bar chart (vertical and horizontal)
- Grouped bar chart
- Stacked bar chart
- Line chart (one and many series)
- Area chart with a gradient
- Scatter and bubble chart
- Pie and donut chart
- Histogram
- Box plot
- Heatmap

## Bar chart

Data: `[{ category: "A", value: 30 }, ...]`

```js
const sorted = d3.sort(data, d => -d.value);
const x = d3.scaleBand().domain(sorted.map(d => d.category)).range([0, innerWidth]).padding(0.2);
const y = d3.scaleLinear().domain([0, d3.max(sorted, d => d.value)]).nice().range([innerHeight, 0]);

g.append("g").attr("transform", `translate(0,${innerHeight})`).call(d3.axisBottom(x));
g.append("g").call(d3.axisLeft(y));

g.selectAll(".bar")
  .data(sorted, d => d.category)
  .join("rect")
    .attr("class", "bar")
    .attr("x", d => x(d.category))
    .attr("y", d => y(d.value))
    .attr("width", x.bandwidth())
    .attr("height", d => innerHeight - y(d.value))
    .attr("fill", "#4e79a7");
```

**Horizontal** (better for long labels or many categories): swap the roles. Use `y = scaleBand` over categories with range `[0, innerHeight]`, and `x = scaleLinear` from 0 to max over `[0, innerWidth]`. Then draw each bar with `x = 0`, `y = y(d.category)`, `width = x(d.value)` and `height = y.bandwidth()`.

**Value labels:** append a `text` per bar at the bar's end, using `.text(d => d3.format(",")(d.value))`.

## Grouped bar chart

Data in long form: `[{ group: "2024", series: "North", value: 12 }, ...]`

```js
const groups = [...new Set(data.map(d => d.group))];
const series = [...new Set(data.map(d => d.series))];

const x0 = d3.scaleBand().domain(groups).range([0, innerWidth]).paddingInner(0.15);
const x1 = d3.scaleBand().domain(series).range([0, x0.bandwidth()]).padding(0.05);
const y = d3.scaleLinear().domain([0, d3.max(data, d => d.value)]).nice().range([innerHeight, 0]);
const colour = d3.scaleOrdinal(series, d3.schemeTableau10);

g.append("g")
  .selectAll("g")
  .data(d3.group(data, d => d.group))
  .join("g")
    .attr("transform", ([group]) => `translate(${x0(group)},0)`)
  .selectAll("rect")
  .data(([, rows]) => rows)
  .join("rect")
    .attr("x", d => x1(d.series))
    .attr("y", d => y(d.value))
    .attr("width", x1.bandwidth())
    .attr("height", d => innerHeight - y(d.value))
    .attr("fill", d => colour(d.series));
```

## Stacked bar chart

Data in wide form: `[{ group: "2024", North: 12, South: 8, East: 5 }, ...]`

```js
const keys = ["North", "South", "East"];
const stacked = d3.stack().keys(keys)(data);        // one layer per key

const x = d3.scaleBand().domain(data.map(d => d.group)).range([0, innerWidth]).padding(0.2);
const top = d3.max(stacked, layer => d3.max(layer, d => d[1]));   // highest stack, whatever the layer order
const y = d3.scaleLinear().domain([0, top]).nice().range([innerHeight, 0]);
const colour = d3.scaleOrdinal(keys, d3.schemeTableau10);

g.selectAll(".layer")
  .data(stacked)
  .join("g")
    .attr("class", "layer")
    .attr("fill", layer => colour(layer.key))
  .selectAll("rect")
  .data(layer => layer)
  .join("rect")
    .attr("x", d => x(d.data.group))
    .attr("y", d => y(d[1]))
    .attr("height", d => y(d[0]) - y(d[1]))
    .attr("width", x.bandwidth());
```

- For 100% stacks, add `.offset(d3.stackOffsetExpand)` and use a y domain of `[0, 1]`.
- Order the layers with `.order(d3.stackOrderDescending)` so the largest series sits at the bottom.

## Line chart

Data: `[{ date: Date, value: 4.2 }, ...]`, sorted by date.

```js
const x = d3.scaleUtc().domain(d3.extent(data, d => d.date)).range([0, innerWidth]);
const y = d3.scaleLinear().domain(d3.extent(data, d => d.value)).nice().range([innerHeight, 0]);

const line = d3.line()
  .defined(d => d.value != null)            // leave gaps for missing values
  .x(d => x(d.date))
  .y(d => y(d.value))
  .curve(d3.curveMonotoneX);                 // smooth without overshooting

g.append("path")
  .datum(data)
  .attr("fill", "none")
  .attr("stroke", "#4e79a7")
  .attr("stroke-width", 2)
  .attr("d", line);
```

A line chart's y axis doesn't have to start at zero, but say so when it doesn't, if a reader could misjudge the change.

**Many series:** group the rows, draw one path per series, and label each line at its last point instead of using a legend.

```js
const bySeries = d3.group(data, d => d.series);
const colour = d3.scaleOrdinal([...bySeries.keys()], d3.schemeTableau10);

g.selectAll(".series")
  .data(bySeries)
  .join("path")
    .attr("class", "series")
    .attr("fill", "none")
    .attr("stroke", ([key]) => colour(key))
    .attr("d", ([, rows]) => line(rows));

g.selectAll(".end-label")
  .data(bySeries)
  .join("text")
    .attr("class", "end-label")
    .attr("x", ([, rows]) => x(rows.at(-1).date) + 4)
    .attr("y", ([, rows]) => y(rows.at(-1).value))
    .attr("dy", "0.35em")
    .attr("fill", ([key]) => colour(key))
    .text(([key]) => key);
```

## Area chart with a gradient

Uses the line chart's `x` scale and `line` generator. The y scale must start at zero:

```js
const y = d3.scaleLinear().domain([0, d3.max(data, d => d.value)]).nice().range([innerHeight, 0]);

const area = d3.area()
  .defined(d => d.value != null)
  .x(d => x(d.date))
  .y0(innerHeight)
  .y1(d => y(d.value))
  .curve(d3.curveMonotoneX);

const gradientId = "area-gradient";
const gradient = svg.append("defs").append("linearGradient")
  .attr("id", gradientId)
  .attr("x1", 0).attr("x2", 0).attr("y1", 0).attr("y2", 1);
gradient.append("stop").attr("offset", "0%").attr("stop-color", "#4e79a7").attr("stop-opacity", 0.6);
gradient.append("stop").attr("offset", "100%").attr("stop-color", "#4e79a7").attr("stop-opacity", 0.05);

g.append("path").datum(data).attr("fill", `url(#${gradientId})`).attr("d", area);
g.append("path").datum(data).attr("fill", "none").attr("stroke", "#4e79a7").attr("d", line);
```

An area chart's baseline must be zero, because the filled area implies a quantity. When several gradients share a page, give each chart a unique id, for example with a counter or `crypto.randomUUID()`.

## Scatter and bubble chart

Data: `[{ x: 1.2, y: 3.4, size: 120, group: "A" }, ...]`

```js
const x = d3.scaleLinear().domain(d3.extent(data, d => d.x)).nice().range([0, innerWidth]);
const y = d3.scaleLinear().domain(d3.extent(data, d => d.y)).nice().range([innerHeight, 0]);
const r = d3.scaleSqrt().domain([0, d3.max(data, d => d.size)]).range([0, 24]);   // area ∝ value
const colour = d3.scaleOrdinal(d3.schemeTableau10);

g.selectAll("circle")
  .data(data)
  .join("circle")
    .attr("cx", d => x(d.x))
    .attr("cy", d => y(d.y))
    .attr("r", d => r(d.size))                 // use a fixed radius for a plain scatter
    .attr("fill", d => colour(d.group))
    .attr("fill-opacity", 0.7)
    .attr("stroke", "white");
```

- Draw the largest bubbles first, so the small ones stay visible on top: sort with `d3.sort(data, d => -d.size)`.
- When points overlap heavily, lower the opacity or switch to a hexbin or density plot (`d3.contourDensity`).

## Pie and donut chart

Use one only for a few parts of one whole, and label the slices directly.

```js
const radius = Math.min(innerWidth, innerHeight) / 2;
const pie = d3.pie().value(d => d.value).sort(null);
const arc = d3.arc().innerRadius(radius * 0.55).outerRadius(radius);   // innerRadius 0 for a pie
const labelArc = d3.arc().innerRadius(radius * 0.8).outerRadius(radius * 0.8);
const colour = d3.scaleOrdinal(data.map(d => d.label), d3.schemeTableau10);

const centre = g.append("g").attr("transform", `translate(${innerWidth / 2},${innerHeight / 2})`);
centre.selectAll("path")
  .data(pie(data))
  .join("path")
    .attr("d", arc)
    .attr("fill", d => colour(d.data.label))
    .attr("stroke", "white");

centre.selectAll("text")
  .data(pie(data))
  .join("text")
    .attr("transform", d => `translate(${labelArc.centroid(d)})`)
    .attr("text-anchor", "middle")
    .text(d => d.data.label);
```

A donut's centre is a good place for the total.

## Histogram

```js
const x = d3.scaleLinear().domain(d3.extent(values)).nice().range([0, innerWidth]);
const bins = d3.bin().domain(x.domain()).thresholds(x.ticks(20))(values);
const y = d3.scaleLinear().domain([0, d3.max(bins, b => b.length)]).nice().range([innerHeight, 0]);

g.selectAll("rect")
  .data(bins)
  .join("rect")
    .attr("x", b => x(b.x0) + 1)
    .attr("width", b => Math.max(0, x(b.x1) - x(b.x0) - 1))
    .attr("y", b => y(b.length))
    .attr("height", b => innerHeight - y(b.length))
    .attr("fill", "#4e79a7");
```

Try a few bin counts, because the shape can change with the bin width. Say which count you chose.

## Box plot

Compute the summary per group, then draw a box, median line and whiskers:

```js
const stats = d3.rollups(data, rows => {
  const v = rows.map(d => d.value).sort(d3.ascending);
  const q1 = d3.quantileSorted(v, 0.25), median = d3.quantileSorted(v, 0.5), q3 = d3.quantileSorted(v, 0.75);
  const iqr = q3 - q1;
  const lo = d3.min(v.filter(n => n >= q1 - 1.5 * iqr));          // whisker ends: furthest points within 1.5 × IQR
  const hi = d3.max(v.filter(n => n <= q3 + 1.5 * iqr));
  return { q1, median, q3, lo, hi, outliers: v.filter(n => n < lo || n > hi) };
}, d => d.group);
```

Then for each group draw a `line` from `lo` to `hi`, a `rect` from `q1` to `q3`, a `line` at the `median`, and small circles for the `outliers`. For small samples, show the points themselves (a strip plot) instead of, or as well as, the box.

## Heatmap

Data: `[{ row: "Mon", col: "09:00", value: 14 }, ...]`

```js
const rows = [...new Set(data.map(d => d.row))];
const cols = [...new Set(data.map(d => d.col))];
const x = d3.scaleBand().domain(cols).range([0, innerWidth]).padding(0.03);
const y = d3.scaleBand().domain(rows).range([0, innerHeight]).padding(0.03);
const colour = d3.scaleSequential(d3.interpolateYlGnBu).domain(d3.extent(data, d => d.value));

g.selectAll("rect")
  .data(data)
  .join("rect")
    .attr("x", d => x(d.col))
    .attr("y", d => y(d.row))
    .attr("width", x.bandwidth())
    .attr("height", y.bandwidth())
    .attr("fill", d => colour(d.value));
```

- Always add a colour legend: a gradient bar with an axis built from the same scale.
- For values around a meaningful midpoint, use `scaleDiverging` (see colour.md).
- Order rows and columns meaningfully, for example by day order or by total, not alphabetically by default.
