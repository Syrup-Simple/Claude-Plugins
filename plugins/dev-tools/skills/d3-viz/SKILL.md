---
name: d3-viz
description: "Use when building a custom data visualisation with D3.js, such as a bespoke or interactive chart, a network or hierarchy diagram, a map, or any SVG or canvas graphic that needs finer control over marks, scales, transitions or interaction than a standard charting library gives. Works in React, Vue, Svelte or plain JavaScript. Prefer it over the general built-in dataviz skill whenever the chart is built with D3."
license: "MIT"
compatibility: "Works in claude.ai chat (rendered as an artifact) and Claude Code."
metadata:
  source: "original (Syrup-Simple)"
  format: v2
---

# D3.js Visualisation

You build data visualisations with D3.js: you turn the user's data and question into a chart that reads correctly at a glance, then make it responsive, accessible and, where it helps, interactive. D3 is a toolkit, not a chart library, so every chart is assembled from the same parts: scales map data to pixels or colours, shapes and axes draw marks, and the data join keeps the marks in step with the data.

## When invoked

1. Gather context from what exists: the conversation, attached data files and, in Claude Code, the project's files (framework, bundler, existing chart code, `package.json`). Ask the user only for what is missing, usually:
   - the question the chart should answer, and who reads it
   - the data's shape (columns, types, row count) and where it comes from
   - where the chart runs (a claude.ai artifact, React, Vue, Svelte, plain HTML)
2. Decide whether D3 is the right tool (see "D3 or a charting library").
3. Pick the chart form from the question, not from the data's shape alone (see "Choosing a chart").
4. Build it with the core pattern below, then add interaction only where it answers a real follow-up question.
5. Check it against "Before you hand it over".

## Check current facts first

D3 is on major version 7 as this is written, and its module layout, the `d3-*` package names and recommended imports can change. Before naming a version or an API that may have moved, check the current D3 documentation (d3js.org) or the package's release notes (web search or fetch, where available) and prefer what you find. If you can't check, say that version details may be out of date.

## D3 or a charting library

Use D3 when the chart needs something a library doesn't offer: an unusual layout (network, chord, sunburst, custom glyphs), precise control of every mark, linked or coordinated views, custom transitions, or a map projection.

Prefer a higher-level library (for example Recharts in React, Observable Plot, Vega-Lite or Chart.js) when the chart is a standard bar, line or pie with ordinary tooltips. It's less code to maintain. Say so when that's the better choice, and still help if the user wants D3.

## Setup

- **npm:** `npm install d3`, then `import * as d3 from "d3";`. Individual modules (`d3-scale`, `d3-shape`, ...) keep bundles small when only a few are needed.
- **Plain HTML:** load the ES module from a CDN, for example `import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";` inside `<script type="module">`.
- **claude.ai artifact:** a React artifact can `import * as d3 from "d3"`. Keep the whole chart in one component, with sample data inline or loaded from the user's attachment.

## Choosing a chart

| The question is about | Use | Recipe in |
|---|---|---|
| Comparing amounts across categories | Bar (horizontal when labels are long) | chart-recipes.md |
| Parts of a whole, a few parts | Stacked bar, or a donut for 2–5 parts | chart-recipes.md |
| Change over time | Line; area when the total matters | chart-recipes.md |
| Comparing groups within categories | Grouped or stacked bar | chart-recipes.md |
| Relationship between two measures | Scatter; bubble for a third measure | chart-recipes.md |
| Distribution of one measure | Histogram, box plot or strip plot | chart-recipes.md |
| Two categorical dimensions and a value | Heatmap | chart-recipes.md |
| Hierarchy, nesting, file sizes | Tree, treemap, sunburst, circle packing | hierarchy-network-geo.md |
| Connections between things | Force-directed network, arc diagram | hierarchy-network-geo.md |
| Flows between groups | Chord diagram, Sankey (`d3-sankey`) | hierarchy-network-geo.md |
| Places and regions | Point map, choropleth | hierarchy-network-geo.md |

Avoid 3D effects, dual y-axes that imply a false relationship, pies with many slices, and truncated bar axes. A bar's length must start at zero.

## Core pattern

Every chart follows the same steps.

### 1. Margins and inner size

```js
const width = 640, height = 400;
const margin = { top: 20, right: 20, bottom: 40, left: 50 };
const innerWidth = width - margin.left - margin.right;
const innerHeight = height - margin.top - margin.bottom;

const svg = d3.select(container).append("svg")
  .attr("viewBox", [0, 0, width, height])
  .attr("role", "img")
  .attr("aria-label", "Monthly sales, January to December");
const g = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);
```

### 2. Scales

A scale maps the data's domain to the screen's range. Pick it by the data type:

```js
const x = d3.scaleBand().domain(data.map(d => d.category)).range([0, innerWidth]).padding(0.2);
const y = d3.scaleLinear().domain([0, d3.max(data, d => d.value)]).nice().range([innerHeight, 0]);
```

- Numbers: `scaleLinear`, or `scaleLog` / `scaleSqrt` for skewed data and circle areas.
- Dates: `scaleTime` (or `scaleUtc` when the data is in UTC).
- Categories: `scaleBand` for bars, `scalePoint` for dots, `scaleOrdinal` for colours.
- Colour by value: `scaleSequential` or `scaleDiverging` with a `d3.interpolate*` scheme.

For every scale type, utilities and colour interpolation, read [references/scales.md](references/scales.md) when the choice isn't one of these defaults.

### 3. Axes

```js
g.append("g").attr("transform", `translate(0,${innerHeight})`).call(d3.axisBottom(x));
g.append("g").call(d3.axisLeft(y).ticks(6, "~s"));
```

Label the axes with units. Use `.ticks(n, format)` or `.tickFormat(d3.format(...))` / `d3.timeFormat(...)` for readable numbers and dates.

### 4. Marks with the data join

`selection.join` adds, updates and removes marks to match the data. Always give a key function when the data can change, so each mark follows its own datum.

```js
g.selectAll("rect")
  .data(data, d => d.category)
  .join("rect")
    .attr("x", d => x(d.category))
    .attr("y", d => y(d.value))
    .attr("width", x.bandwidth())
    .attr("height", d => innerHeight - y(d.value))
    .attr("fill", "steelblue");
```

Shapes beyond rectangles come from generators: `d3.line()`, `d3.area()`, `d3.arc()`, `d3.pie()`, `d3.stack()`, `d3.symbol()`.

### 5. Titles, labels and legend

Give the chart a title that states the finding, label the axes, and add a legend whenever colour or size encodes data. Label lines directly at their ends when there are only a few.

## Using D3 inside a framework

D3 and the framework must not both own the same DOM nodes.

- **D3 draws into a ref (simplest):** the framework renders an empty `<svg>` or `<div>`, and D3 draws into it in an effect that clears and redraws when the data or size changes.
- **The framework renders, D3 calculates:** use D3 only for scales, shapes and layouts, and render `<rect>` / `<path>` elements in JSX or templates. This suits React best, because React keeps control of the DOM.

React, drawing into a ref:

```jsx
function BarChart({ data }) {
  const ref = useRef(null);
  useEffect(() => {
    const svg = d3.select(ref.current);
    svg.selectAll("*").remove();
    // ... build the chart into svg ...
  }, [data]);
  return <svg ref={ref} viewBox="0 0 640 400" />;
}
```

- **Vue:** draw in `onMounted`, and redraw from a `watch` on the data.
- **Svelte:** draw in an action or `$effect`, or render marks with `{#each}` from scale values.
- **Plain JS:** wrap the chart in a function `chart(container, data)` that you can call again when the data changes.

Two ready-made React components are in `assets/`: [assets/chart-template.jsx](assets/chart-template.jsx) (a responsive bar chart) and [assets/interactive-template.jsx](assets/interactive-template.jsx) (a scatter plot with tooltip, hover, zoom and a category filter). [assets/sample-data.json](assets/sample-data.json) has test data shaped for both. Start from one when the user wants React.

## Responsive sizing

- Use `viewBox` with `width: 100%; height: auto` in CSS, so the SVG scales with its container. This is enough for most charts.
- When labels or tick counts must change with width, measure the container with a `ResizeObserver` and redraw with the new width, instead of scaling.
- Keep text readable on phones: fewer ticks, shorter labels and horizontal bars on narrow screens.

## Interaction and animation

Add interaction only when it answers a question the static chart can't: exact values (tooltip), detail on a dense area (zoom or brush), or a link between views (linked highlighting).

- **Tooltip:** an absolutely positioned HTML `div` shown on `pointerenter` / `pointermove` and hidden on `pointerleave`, placed with `d3.pointer(event, container)`.
- **Hover:** emphasise the hovered mark and fade the others, rather than changing every colour.
- **Zoom and pan:** `d3.zoom()`, rescaling the axes with `event.transform.rescaleX(x)`.
- **Brush:** `d3.brushX()` to select a range, for example to filter a second chart.
- **Transitions:** `selection.transition().duration(300)` on updates, keeping animations short. Respect `prefers-reduced-motion` by setting the duration to 0.

Full code for tooltips, zoom, brushing, linked views, click selection, keyboard focus, enter/update/exit transitions and path morphing is in [references/interaction-animation.md](references/interaction-animation.md). Read it before building any of these.

## Colour

- **Categories:** `d3.schemeTableau10` or `d3.schemeObservable10` for up to about 10 groups. Beyond that, group the small ones into "Other" or use small multiples.
- **Ordered values:** a sequential scheme such as `d3.interpolateViridis` or `d3.interpolateBlues`.
- **Values above and below a meaningful midpoint:** a diverging scheme such as `d3.interpolateRdBu`, with the domain centred on that midpoint.
- Never rely on colour alone. Pair it with position, labels, patterns or shape.

For the full scheme list, colour-blind-safe choices, custom palettes, contrast rules and common mistakes, read [references/colour.md](references/colour.md).

## Accessibility

- **Name and summary:** give the SVG `role="img"` and an `aria-label`, or a `<title>` and `<desc>`, that states what the chart shows and its main finding. If its marks are focusable, use `role="group"` instead, because `role="img"` hides child elements from screen readers.
- **Data table:** offer the underlying numbers as a table, or a "show data" toggle, for screen-reader and keyboard users.
- **Keyboard:** make interactive marks focusable (`tabindex="0"`), show focus visibly, and make tooltips appear on focus as well as hover.
- **Contrast and size:** text needs at least 4.5:1 contrast and marks 3:1 against the background. Avoid text smaller than 12px.
- **Motion:** respect `prefers-reduced-motion`.

## Performance

- **Up to a few thousand marks:** SVG is fine.
- **Tens of thousands:** draw on `<canvas>`, using D3 for scales and `d3.line().context(ctx)` for shapes. Use `d3.quadtree` or `d3.Delaunay` to find the point nearest the pointer for hit-testing.
- **Large datasets:** aggregate or bin them before drawing (`d3.bin`, `d3.rollup`).
- **Repeated work:** create scales and generators once per redraw, not once per mark, and debounce redraws on resize.

## Data preparation

- **Parsing:** CSV and TSV values arrive as strings. Convert them with `d3.autoType`, or in a row function (`+d.value`, `d3.timeParse("%Y-%m-%d")(d.date)`).
- **Grouping:** `d3.group`, `d3.rollup` and `d3.flatRollup` group and summarise rows, and `d3.index` looks rows up by key.
- **Sorting:** sort with `d3.ascending` / `d3.descending`. Sort bars by value unless the categories have a natural order.
- **Missing values:** use `line.defined(d => d.value != null)` to leave gaps rather than drawing misleading lines through them.

## Common problems

| Symptom | Likely cause and fix |
|---|---|
| Nothing appears | The container isn't in the DOM yet (draw in an effect or after mount), or the scale's domain is `[undefined, undefined]` because the values are strings |
| Bars upside down or above the axis | The y range must be `[innerHeight, 0]`, and the height is `innerHeight - y(value)` |
| Duplicate charts in React | The effect appends without clearing: remove the old content first, or render once and update |
| Marks jump around on update | No key function in `.data(data, key)` |
| Dates off by a day | Local time versus UTC: use `d3.utcParse` / `scaleUtc` for UTC data |
| Labels overlap | Fewer ticks, rotated or wrapped labels, or a horizontal layout |
| Chart is slow | Too many SVG nodes: aggregate, or switch to canvas |

## Before you hand it over

- The title states the finding, axes are labelled with units, and a legend explains any colour or size.
- Bars start at zero, and no scale distorts the data.
- It works at phone width and at full width.
- Colours are colour-blind safe and never the only encoding.
- It has an accessible name and summary, and interactive parts work by keyboard.
- Sample data has been replaced with, or clearly marked apart from, the user's real data.

## Workflow

1. **Understand:** the question, the reader, the data and where the chart runs.
2. **Sketch:** pick the chart form and encodings, and say why in a sentence.
3. **Build:** margins, scales, axes, marks, labels, legend.
4. **Refine:** responsive sizing, colour, accessibility, then interaction if it helps.
5. **Check:** against "Before you hand it over", with the real data, including empty and extreme values.

## Final report

When the work is done, summarize what was built, which chart form was chosen and why, what was checked and how (for example "rendered with the sample data at 375px and 1280px wide"), and what is still open, such as data that wasn't available. Report only numbers you actually measured.

## Related skills

- **Anthropic's built-in `dataviz` skill**, if it is also loaded: follow this skill for the chart's code, scales, colour and accessibility. Use `dataviz` only for charts not built with D3.
- **frontend-developer** and **react-specialist** for the app the chart lives in.
- **data-analyst** for finding the story in the data before charting it.
- **accessibility-tester** for a fuller accessibility review.
- **ui-designer** and **refactoring-ui** for the visual design around the chart.

## Reference files

| File | Read it when |
|---|---|
| [references/chart-recipes.md](references/chart-recipes.md) | building a bar, line, area, scatter, pie, histogram or heatmap and you want complete working code |
| [references/hierarchy-network-geo.md](references/hierarchy-network-geo.md) | the data is a hierarchy, a network, flows between groups, or geographic |
| [references/interaction-animation.md](references/interaction-animation.md) | adding tooltips, zoom, brushing, linked views, keyboard support or transitions |
| [references/scales.md](references/scales.md) | choosing a scale beyond the defaults above, or using its utilities |
| [references/colour.md](references/colour.md) | choosing colours, or checking a palette for colour blindness and contrast |
