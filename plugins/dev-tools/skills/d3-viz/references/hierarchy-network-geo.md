# Hierarchies, networks, flows and maps

Layouts for data that isn't a simple table. Each recipe assumes the SVG and group `g` from "Core pattern" in SKILL.md, sized `innerWidth` × `innerHeight`.

## Contents
- Building a hierarchy
- Tree (tidy tree and cluster)
- Treemap
- Sunburst
- Circle packing
- Force-directed network
- Arc diagram
- Chord diagram
- Sankey diagram
- Maps: projections, point maps and choropleths

## Building a hierarchy

Every hierarchy layout starts from a `d3.hierarchy` root.

```js
// Nested JSON: { name, children: [...] }
const root = d3.hierarchy(nested).sum(d => d.value ?? 0).sort((a, b) => b.value - a.value);

// Flat rows with ids and parent ids
const root2 = d3.stratify().id(d => d.id).parentId(d => d.parent)(rows);

// Paths such as "src/app/main.js"
const root3 = d3.stratify().path(d => d.path)(rows);
```

- `.sum()` gives each node the total of its descendants, which sized layouts (treemap, sunburst, packing) need. Tree layouts don't need it.
- Useful methods: `root.descendants()`, `root.leaves()`, `root.links()`, `node.ancestors()` and `node.depth`.

## Tree

```js
const root = d3.hierarchy(nested);
d3.tree().size([innerHeight, innerWidth - 120])(root);     // x = vertical, y = horizontal

g.append("g")
  .attr("fill", "none").attr("stroke", "#999")
  .selectAll("path")
  .data(root.links())
  .join("path")
    .attr("d", d3.linkHorizontal().x(d => d.y).y(d => d.x));

const node = g.append("g")
  .selectAll("g")
  .data(root.descendants())
  .join("g")
    .attr("transform", d => `translate(${d.y},${d.x})`);
node.append("circle").attr("r", 4).attr("fill", d => d.children ? "#555" : "#999");
node.append("text")
  .attr("dy", "0.32em")
  .attr("x", d => d.children ? -8 : 8)
  .attr("text-anchor", d => d.children ? "end" : "start")
  .text(d => d.data.name);
```

- `d3.cluster()` puts all leaves at the same depth (a dendrogram).
- For large trees, use `d3.tree().nodeSize([dx, dy])` and let the SVG grow, or collapse branches on click by moving `children` to `_children` and redrawing.
- A radial tree uses `size([2 * Math.PI, radius])` and `d3.linkRadial().angle(d => d.x).radius(d => d.y)`, inside a group translated to the centre.

## Treemap

```js
const root = d3.hierarchy(nested).sum(d => d.value ?? 0).sort((a, b) => b.value - a.value);
d3.treemap().size([innerWidth, innerHeight]).paddingInner(2).paddingTop(18).round(true)(root);

const colour = d3.scaleOrdinal(d3.schemeTableau10);
const leaf = g.selectAll("g")
  .data(root.leaves())
  .join("g")
    .attr("transform", d => `translate(${d.x0},${d.y0})`);

leaf.append("rect")
  .attr("width", d => d.x1 - d.x0)
  .attr("height", d => d.y1 - d.y0)
  .attr("fill", d => colour(d.ancestors().at(-2)?.data.name));   // colour by top-level branch
leaf.append("text")
  .attr("x", 4).attr("y", 14)
  .text(d => (d.x1 - d.x0 > 50 ? d.data.name : ""));               // hide labels that won't fit
```

- The tiling method sets the rectangles' shapes: `d3.treemapSquarify` (the default) makes readable near-square cells, and `d3.treemapSliceDice` alternates direction by depth.
- Zoomable treemaps redraw with a child node as the new root.

## Sunburst

```js
const radius = Math.min(innerWidth, innerHeight) / 2;
const root = d3.hierarchy(nested).sum(d => d.value ?? 0);
d3.partition().size([2 * Math.PI, radius])(root);

const arc = d3.arc()
  .startAngle(d => d.x0).endAngle(d => d.x1)
  .innerRadius(d => d.y0).outerRadius(d => d.y1 - 1)
  .padAngle(0.002);
const colour = d3.scaleOrdinal(root.children.map(d => d.data.name), d3.schemeTableau10);

g.append("g")
  .attr("transform", `translate(${innerWidth / 2},${innerHeight / 2})`)
  .selectAll("path")
  .data(root.descendants().filter(d => d.depth))      // skip the root
  .join("path")
    .attr("d", arc)
    .attr("fill", d => colour(d.ancestors().at(-2).data.name))
    .attr("fill-opacity", d => 1 - d.depth * 0.15);
```

The rectangular form of the same layout is an icicle chart, `d3.partition().size([innerHeight, innerWidth])` drawn as rects, which is easier to read and label.

## Circle packing

```js
const root = d3.hierarchy(nested).sum(d => d.value ?? 0).sort((a, b) => b.value - a.value);
d3.pack().size([innerWidth, innerHeight]).padding(3)(root);

g.selectAll("circle")
  .data(root.descendants())
  .join("circle")
    .attr("cx", d => d.x).attr("cy", d => d.y).attr("r", d => d.r)
    .attr("fill", d => d.children ? "none" : "#4e79a7")
    .attr("stroke", d => d.children ? "#bbb" : null);
```

Packing shows nesting clearly but compares sizes poorly. Prefer a treemap when exact sizes matter.

## Force-directed network

Data: `{ nodes: [{ id, group }], links: [{ source: id, target: id, value }] }`

```js
const nodes = data.nodes.map(d => ({ ...d }));    // the simulation mutates objects: copy them
const links = data.links.map(d => ({ ...d }));
const colour = d3.scaleOrdinal(d3.schemeTableau10);

const simulation = d3.forceSimulation(nodes)
  .force("link", d3.forceLink(links).id(d => d.id).distance(40))
  .force("charge", d3.forceManyBody().strength(-60))
  .force("center", d3.forceCenter(innerWidth / 2, innerHeight / 2))
  .force("collide", d3.forceCollide(8));

const link = g.append("g").attr("stroke", "#aaa").attr("stroke-opacity", 0.6)
  .selectAll("line").data(links).join("line")
  .attr("stroke-width", d => Math.sqrt(d.value ?? 1));

const node = g.append("g").attr("stroke", "#fff")
  .selectAll("circle").data(nodes).join("circle")
  .attr("r", 6)
  .attr("fill", d => colour(d.group))
  .call(d3.drag()
    .on("start", (event, d) => { if (!event.active) simulation.alphaTarget(0.3).restart(); d.fx = d.x; d.fy = d.y; })
    .on("drag", (event, d) => { d.fx = event.x; d.fy = event.y; })
    .on("end", (event, d) => { if (!event.active) simulation.alphaTarget(0); d.fx = null; d.fy = null; }));

node.append("title").text(d => d.id);

simulation.on("tick", () => {
  link.attr("x1", d => d.source.x).attr("y1", d => d.source.y)
      .attr("x2", d => d.target.x).attr("y2", d => d.target.y);
  node.attr("cx", d => d.x).attr("cy", d => d.y);
});
```

- Stop the simulation when the component unmounts (`simulation.stop()`).
- For a static image, run the simulation ahead of time with `simulation.stop(); for (let i = 0; i < 300; ++i) simulation.tick();` and draw once.
- Large graphs (more than about 1,000 nodes) need canvas rendering, and often a dedicated graph library.
- Highlight a node's neighbours on hover by building a set of connected ids from `links`.
- If the reader needs to follow paths or compare degrees, an adjacency matrix (a heatmap of node × node) often reads better than a hairball.

### Arc diagram

Nodes sit in a row, in an order you choose (by group, or by a sequence), and each link is an arc above the row. Order matters more than in a force layout, and the result doesn't move.

```js
const order = d3.sort(data.nodes, d => d.group, d => d.id).map(d => d.id);
const x = d3.scalePoint().domain(order).range([0, innerWidth]).padding(0.5);
const baseline = innerHeight - 20;
const colour = d3.scaleOrdinal(d3.schemeTableau10);

g.append("g").attr("fill", "none").attr("stroke", "#999").attr("stroke-opacity", 0.6)
  .selectAll("path").data(data.links).join("path")
    .attr("stroke-width", d => Math.sqrt(d.value ?? 1))
    .attr("d", d => {
      const [x1, x2] = [x(d.source), x(d.target)].sort(d3.ascending);
      const r = (x2 - x1) / 2;
      return `M${x1},${baseline} A${r},${r} 0 0,1 ${x2},${baseline}`;   // half-circle above the row
    });

g.append("g").selectAll("circle").data(data.nodes).join("circle")
  .attr("cx", d => x(d.id)).attr("cy", baseline).attr("r", 5)
  .attr("fill", d => colour(d.group));
```

Here `source` and `target` are node ids, as in the input data, not the objects `forceLink` turns them into. Size the chart so the widest arc, half the row's width, fits above the baseline.

## Chord diagram

Data: a square matrix where `matrix[i][j]` is the flow from group `i` to group `j`, plus `names`.

```js
const outer = Math.min(innerWidth, innerHeight) / 2 - 30, inner = outer - 12;
const chords = d3.chord().padAngle(0.04).sortSubgroups(d3.descending)(matrix);
const colour = d3.scaleOrdinal(names, d3.schemeTableau10);
const centre = g.append("g").attr("transform", `translate(${innerWidth / 2},${innerHeight / 2})`);

centre.append("g").selectAll("path")
  .data(chords.groups)
  .join("path")
    .attr("d", d3.arc().innerRadius(inner).outerRadius(outer))
    .attr("fill", d => colour(names[d.index]));

centre.append("g").attr("fill-opacity", 0.7).selectAll("path")
  .data(chords)
  .join("path")
    .attr("d", d3.ribbon().radius(inner))
    .attr("fill", d => colour(names[d.source.index]));
```

- Use `d3.chordDirected()` with `d3.ribbonArrow()` when the direction of flow matters.
- Label the groups around the outside at each group's mid-angle, `(d.startAngle + d.endAngle) / 2`.

## Sankey diagram

Sankey lives in the separate `d3-sankey` package (`npm install d3-sankey`).

```js
import { sankey, sankeyLinkHorizontal } from "d3-sankey";

const { nodes, links } = sankey()
  .nodeId(d => d.name)
  .nodeWidth(14).nodePadding(10)
  .extent([[0, 0], [innerWidth, innerHeight]])({
    nodes: data.nodes.map(d => ({ ...d })),
    links: data.links.map(d => ({ ...d })),       // { source: name, target: name, value }
  });

g.append("g").selectAll("rect").data(nodes).join("rect")
  .attr("x", d => d.x0).attr("y", d => d.y0)
  .attr("width", d => d.x1 - d.x0).attr("height", d => d.y1 - d.y0)
  .attr("fill", "#4e79a7");

g.append("g").attr("fill", "none").attr("stroke-opacity", 0.4).selectAll("path").data(links).join("path")
  .attr("d", sankeyLinkHorizontal())
  .attr("stroke", "#888")
  .attr("stroke-width", d => Math.max(1, d.width));
```

Sankey links must not form cycles. Split a node, for example "Stage A (in)" and "Stage A (out)", if the data loops.

## Maps

### Projections and paths

```js
const projection = d3.geoNaturalEarth1().fitSize([innerWidth, innerHeight], geojson);
const path = d3.geoPath(projection);
g.selectAll("path").data(geojson.features).join("path").attr("d", path);
```

- **World:** `geoNaturalEarth1` or `geoEqualEarth`, which is equal-area.
- **One country:** `geoConicEqualArea` or `geoMercator` fitted to it.
- **The United States:** `geoAlbersUsa`, which places Alaska and Hawaii in insets.
- **Fitting:** `fitSize` or `fitExtent` sizes the projection to the features, so you don't tune `scale` by hand.

Boundaries often come as TopoJSON (smaller files). Convert with `topojson-client`:

```js
import { feature, mesh } from "topojson-client";
const countries = feature(topology, topology.objects.countries);           // GeoJSON FeatureCollection
const borders = mesh(topology, topology.objects.countries, (a, b) => a !== b);
```

Ready-made boundary files are in the `world-atlas` and `us-atlas` npm packages. Check that the boundaries' licence fits the user's use.

### Point map

```js
g.selectAll("circle")
  .data(places)                                   // [{ name, lon, lat, value }]
  .join("circle")
    .attr("transform", d => `translate(${projection([d.lon, d.lat])})`)
    .attr("r", d => rScale(d.value))              // d3.scaleSqrt for area
    .attr("fill", "#e15759").attr("fill-opacity", 0.7);
```

- `projection([lon, lat])` takes longitude first. Swapping the two is the most common mapping bug.
- Some projections, such as `geoAlbersUsa`, return `null` for points outside their area. Filter those out first: `places.filter(d => projection([d.lon, d.lat]))`.

### Choropleth

```js
const valueById = new Map(rows.map(d => [d.id, d.rate]));
const colour = d3.scaleQuantize([0, d3.max(rows, d => d.rate)], d3.schemeBlues[7]);

g.selectAll("path")
  .data(countries.features)
  .join("path")
    .attr("d", path)
    .attr("fill", d => valueById.has(d.id) ? colour(valueById.get(d.id)) : "#eee")   // "no data" stays grey
    .attr("stroke", "white").attr("stroke-width", 0.5);
```

- The ids in the data must match the map's feature ids exactly, including their type. `world-atlas` uses ISO 3166 numeric codes as zero-padded strings ("004" for Afghanistan), so the number 4 or the code "AFG" won't match. Count the unmatched rows and report them.
- Map rates or densities, not raw counts. Raw counts mostly show where the population is.
- Choose class breaks deliberately: quantize gives equal ranges, quantile gives equal counts, and threshold uses breaks you choose. Name the method in the legend.
- Big regions dominate a choropleth visually. If small regions matter, consider a point map or a tile grid map instead.
- Zoom with `d3.zoom()` on a group wrapping the paths, and scale stroke widths down by `1 / transform.k`.
