# Interaction and animation

Code for making a chart respond to the reader. Each recipe assumes the setup from "Core pattern" in SKILL.md. Add interaction only when it answers a question the static chart can't.

## Contents
- Tooltips
- Hover emphasis
- Keyboard access
- Click to select or filter
- Zoom and pan
- Brushing
- Linked views
- Transitions: enter, update, exit
- Path morphing and animated lines
- Reduced motion

## Tooltips

An HTML tooltip is easier to style and wrap than SVG text. Position it relative to the chart's container, which needs `position: relative`.

```js
const tooltip = d3.select(container)
  .append("div")
  .attr("class", "tooltip")
  .attr("role", "status")                         // read out by screen readers when it changes
  .style("position", "absolute")
  .style("pointer-events", "none")
  .style("opacity", 0);

function show(event, d) {
  const [px, py] = d3.pointer(event, container);
  tooltip
    .style("opacity", 1)
    .style("left", `${px + 12}px`)
    .style("top", `${py - 12}px`)
    .html(`<strong>${d.category}</strong><br>${d3.format(",")(d.value)}`);
}
function hide() { tooltip.style("opacity", 0); }

marks
  .on("pointerenter pointermove", show)
  .on("pointerleave", hide);
```

- Pointer events cover both mouse and touch. On touch screens, show the tooltip on tap as well.
- Keep the tooltip inside the container: flip it to the left when `px` is near the right edge.
- Escape any user-supplied text before passing it to `.html()`, or build the content with `.text()` on child elements.
- **Line charts:** find the nearest point to the pointer with `d3.bisector(d => d.date).center(data, x.invert(px))`, then show that point's values and a vertical rule.

## Hover emphasis

Fade the other marks instead of recolouring the hovered one, so the colour key still holds.

```js
marks
  .on("pointerenter", (event, d) => marks.attr("opacity", m => m === d ? 1 : 0.3))
  .on("pointerleave", () => marks.attr("opacity", 1));
```

For lines, also raise the hovered path to the top with `d3.select(event.currentTarget).raise()`.

## Keyboard access

```js
marks
  .attr("tabindex", 0)
  .attr("role", "graphics-symbol")
  .attr("aria-label", d => `${d.category}: ${d3.format(",")(d.value)}`)
  .on("focus", (event, d) => show(event, d))
  .on("blur", hide)
  .on("keydown", (event, d) => {
    if (event.key === "Enter" || event.key === " ") { event.preventDefault(); select(d); }
  });
```

When the marks are focusable, give the SVG `role="group"` with its `aria-label`, not `role="img"`: an element with `role="img"` hides its children from screen readers.

Positioning the tooltip with `d3.pointer` doesn't work on focus, because there is no pointer. For focus events, position it from the mark's own coordinates (its scale values) instead. Make the focus ring visible in CSS, for example `:focus-visible { outline: 2px solid; }`.

## Click to select or filter

Keep the selection in a variable or framework state, and redraw from it.

```js
let selected = new Set();
marks.on("click", (event, d) => {
  selected.has(d.id) ? selected.delete(d.id) : selected.add(d.id);
  marks.attr("stroke", m => selected.has(m.id) ? "black" : null);
  onSelectionChange([...selected]);            // tell other views or the app
});
```

A legend that toggles series is the same pattern: clicking a legend item adds its key to a hidden set, and the chart redraws without those series.

## Zoom and pan

```js
const zoom = d3.zoom()
  .scaleExtent([1, 20])
  .extent([[0, 0], [innerWidth, innerHeight]])
  .translateExtent([[0, 0], [innerWidth, innerHeight]])
  .on("zoom", ({ transform }) => {
    const zx = transform.rescaleX(x);
    const zy = transform.rescaleY(y);
    xAxisG.call(d3.axisBottom(zx));
    yAxisG.call(d3.axisLeft(zy));
    points.attr("cx", d => zx(d.x)).attr("cy", d => zy(d.y));
  });

svg.call(zoom);
resetButton.on("click", () => svg.transition().duration(500).call(zoom.transform, d3.zoomIdentity));
```

- **Clipping:** add a clip path (`<clipPath>` with a rect the size of the inner area) so marks don't spill over the axes when zoomed.
- **Maps and networks:** apply the transform to a wrapping group instead: `.on("zoom", ({ transform }) => layer.attr("transform", transform))`.
- **Scroll trapping:** zooming captures the scroll wheel, which can trap readers scrolling the page. Consider `zoom.filter(event => event.type !== "wheel" || event.ctrlKey)` and say "Ctrl + scroll to zoom".

## Brushing

```js
const brush = d3.brushX()
  .extent([[0, 0], [innerWidth, innerHeight]])
  .on("end", ({ selection }) => {
    if (!selection) { onRange(null); return; }          // cleared
    const [from, to] = selection.map(x.invert);
    onRange([from, to]);
  });

g.append("g").attr("class", "brush").call(brush);
```

- `d3.brushY()` brushes vertically, and `d3.brush()` brushes a 2D region (`selection` is then `[[x0, y0], [x1, y1]]`).
- Use the `"brush"` event for live updates while dragging, or `"end"` when updating is expensive.
- Clear the brush programmatically with `brushGroup.call(brush.move, null)`.

**Focus + context:** a small overview chart below the main one carries the brush, and the brushed range sets the main chart's x domain.

## Linked views

Several charts share one selection. Keep the shared state outside the charts, and give each chart an `update(state)` function.

```js
const state = { range: null, highlighted: null };
const charts = [timeline, barChart, table];

function setState(patch) {
  Object.assign(state, patch);
  charts.forEach(c => c.update(state));
}

timeline.onRange = range => setState({ range });       // brushing the timeline filters the others
barChart.onHover = id => setState({ highlighted: id });
```

In React, this state lives in a parent component, and each chart receives it as props.

## Transitions: enter, update, exit

`join` accepts separate functions for entering, updating and leaving marks, so each can animate differently.

```js
const t = svg.transition().duration(prefersReducedMotion ? 0 : 400);

g.selectAll("rect")
  .data(data, d => d.category)
  .join(
    enter => enter.append("rect")
      .attr("x", d => x(d.category))
      .attr("width", x.bandwidth())
      .attr("y", innerHeight)                 // grow up from the axis
      .attr("height", 0)
      .call(e => e.transition(t)
        .attr("y", d => y(d.value))
        .attr("height", d => innerHeight - y(d.value))),
    update => update.call(u => u.transition(t)
      .attr("x", d => x(d.category))
      .attr("width", x.bandwidth())
      .attr("y", d => y(d.value))
      .attr("height", d => innerHeight - y(d.value))),
    exit => exit.call(e => e.transition(t)
      .attr("y", innerHeight)
      .attr("height", 0)
      .remove())
  );

xAxisG.transition(t).call(d3.axisBottom(x));
yAxisG.transition(t).call(d3.axisLeft(y));
```

- Sharing one transition `t` keeps marks and axes in step.
- `transition.delay((d, i) => i * 20)` staggers marks, but keep the total under about a second.
- Interrupt running transitions before starting new ones with `selection.interrupt()`, which avoids marks fighting over attributes.

## Path morphing and animated lines

**Morphing between two datasets with the same number of points** works with a plain transition on `d`:

```js
path.datum(newData).transition(t).attr("d", line);
```

When the point counts differ, interpolate the path strings with a library such as `flubber`, or resample both datasets to the same points first.

**Drawing a line in** (a "reveal" effect):

```js
const length = path.node().getTotalLength();
path
  .attr("stroke-dasharray", `${length} ${length}`)
  .attr("stroke-dashoffset", length)
  .transition().duration(1200).ease(d3.easeLinear)
  .attr("stroke-dashoffset", 0);
```

**Arcs** in pies and donuts need an angle tween, because interpolating the path string directly distorts them:

```js
arcs.transition(t).attrTween("d", function (d) {
  const i = d3.interpolate(this._current ?? d, d);
  this._current = i(1);
  return u => arc(i(u));
});
```

## Reduced motion

```js
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
```

When it's true, set transition durations to 0 and skip decorative animations such as reveals and staggers. Keep the content changes themselves.
