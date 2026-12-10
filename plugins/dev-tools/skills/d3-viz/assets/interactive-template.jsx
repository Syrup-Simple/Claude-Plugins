// Interactive scatter plot: tooltip, hover emphasis, zoom and pan with a reset button,
// a category filter, and keyboard access to every point.
// Data: [{ id: string, label: string, x: number, y: number, group: string }, ...]
import { useEffect, useMemo, useRef, useState } from "react";
import * as d3 from "d3";

const SAMPLE = d3.range(60).map(i => {
  const group = ["Alpha", "Beta", "Gamma"][i % 3];
  const shift = { Alpha: 0, Beta: 20, Gamma: 40 }[group];
  return {
    id: `p${i}`,
    label: `Item ${i + 1}`,
    x: Math.round(10 + ((i * 37) % 80) + shift / 4),
    y: Math.round(20 + ((i * 53) % 60) + shift / 2),
    group,
  };
});

const WIDTH = 720, HEIGHT = 440;
const MARGIN = { top: 16, right: 16, bottom: 44, left: 52 };
const INNER_W = WIDTH - MARGIN.left - MARGIN.right;
const INNER_H = HEIGHT - MARGIN.top - MARGIN.bottom;

export function InteractiveScatter({ data, xLabel = "X", yLabel = "Y" }) {
  const svgRef = useRef(null);
  const tipRef = useRef(null);
  const zoomRef = useRef(null);
  const groups = useMemo(() => [...new Set(data.map(d => d.group))].sort(), [data]);
  const [hidden, setHidden] = useState(() => new Set());
  const colour = useMemo(() => d3.scaleOrdinal(groups, d3.schemeTableau10), [groups]);
  const visible = useMemo(() => data.filter(d => !hidden.has(d.group)), [data, hidden]);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const svg = d3.select(svgRef.current).attr("viewBox", [0, 0, WIDTH, HEIGHT]);
    svg.selectAll("*").remove();

    // Fixed domains from all the data, so filtering doesn't move the axes.
    const x = d3.scaleLinear().domain(d3.extent(data, d => d.x)).nice().range([0, INNER_W]);
    const y = d3.scaleLinear().domain(d3.extent(data, d => d.y)).nice().range([INNER_H, 0]);

    const clipId = `clip-${Math.random().toString(36).slice(2)}`;
    svg.append("clipPath").attr("id", clipId).append("rect").attr("width", INNER_W).attr("height", INNER_H);

    const g = svg.append("g").attr("transform", `translate(${MARGIN.left},${MARGIN.top})`);
    const xAxis = g.append("g").attr("transform", `translate(0,${INNER_H})`);
    const yAxis = g.append("g");
    g.append("text").attr("x", INNER_W).attr("y", INNER_H + 36).attr("text-anchor", "end").attr("font-size", 12).text(xLabel);
    g.append("text").attr("x", -MARGIN.left + 4).attr("y", -4).attr("font-size", 12).text(yLabel);

    const tip = d3.select(tipRef.current);
    const fmt = d3.format(",");
    const showTip = (d, px, py) => {
      tip.style("opacity", 1).style("left", `${px + 14}px`).style("top", `${py - 10}px`);
      tip.selectAll("*").remove();
      tip.append("strong").text(d.label);
      tip.append("div").text(`${xLabel}: ${fmt(d.x)}, ${yLabel}: ${fmt(d.y)}`);
      tip.append("div").text(d.group);
    };
    const hideTip = () => tip.style("opacity", 0);

    const plot = g.append("g").attr("clip-path", `url(#${clipId})`);
    const points = plot.selectAll("circle")
      .data(visible, d => d.id)
      .join("circle")
        .attr("r", 6)
        .attr("fill", d => colour(d.group))
        .attr("stroke", "white")
        .attr("tabindex", 0)
        .attr("role", "graphics-symbol")
        .attr("aria-label", d => `${d.label}, ${d.group}: ${xLabel} ${fmt(d.x)}, ${yLabel} ${fmt(d.y)}`)
        .style("cursor", "pointer");

    let zx = x, zy = y;
    const place = () => {
      xAxis.call(d3.axisBottom(zx));
      yAxis.call(d3.axisLeft(zy));
      points.attr("cx", d => zx(d.x)).attr("cy", d => zy(d.y));
    };
    place();

    const emphasise = d => points.attr("opacity", p => (d && p !== d ? 0.25 : 1));
    points
      .on("pointerenter pointermove", (event, d) => {
        const [px, py] = d3.pointer(event, svgRef.current.parentNode);
        emphasise(d);
        showTip(d, px, py);
      })
      .on("pointerleave", () => { emphasise(null); hideTip(); })
      .on("focus", (event, d) => {
        // No pointer on keyboard focus: place the tooltip from the point's own position.
        const svgEl = svgRef.current;
        const scale = svgEl.getBoundingClientRect().width / WIDTH;
        emphasise(d);
        showTip(d, svgEl.offsetLeft + (MARGIN.left + zx(d.x)) * scale, svgEl.offsetTop + (MARGIN.top + zy(d.y)) * scale);
      })
      .on("blur", () => { emphasise(null); hideTip(); });

    // Zoom with Ctrl + scroll or pinch, and drag to pan, so plain scrolling still scrolls the page.
    const zoom = d3.zoom()
      .scaleExtent([1, 12])
      .extent([[0, 0], [INNER_W, INNER_H]])
      .translateExtent([[0, 0], [INNER_W, INNER_H]])
      .filter(event => event.type !== "wheel" || event.ctrlKey)
      .on("zoom", ({ transform }) => {
        zx = transform.rescaleX(x);
        zy = transform.rescaleY(y);
        hideTip();
        place();
      });
    svg.call(zoom);
    zoomRef.current = () => svg.transition().duration(reduceMotion ? 0 : 400).call(zoom.transform, d3.zoomIdentity);

    return () => svg.on(".zoom", null);
  }, [data, visible, colour, xLabel, yLabel]);

  const toggle = group => setHidden(prev => {
    const next = new Set(prev);
    next.has(group) ? next.delete(group) : next.add(group);
    return next;
  });

  return (
    <figure style={{ margin: 0, position: "relative", fontFamily: "system-ui, sans-serif" }}>
      <div role="group" aria-label="Filter by group" style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
        {groups.map(group => (
          <button
            key={group}
            onClick={() => toggle(group)}
            aria-pressed={!hidden.has(group)}
            style={{ display: "flex", alignItems: "center", gap: 6, opacity: hidden.has(group) ? 0.45 : 1 }}
          >
            <span aria-hidden="true" style={{ width: 12, height: 12, borderRadius: 6, background: colour(group) }} />
            {group}
          </button>
        ))}
        <button onClick={() => zoomRef.current?.()}>Reset zoom</button>
      </div>
      <svg
        ref={svgRef}
        role="group"
        aria-label={`Scatter plot of ${yLabel} against ${xLabel}, ${visible.length} points shown. Ctrl + scroll to zoom, drag to pan.`}
        style={{ width: "100%", height: "auto" }}
      />
      <div
        ref={tipRef}
        role="status"
        style={{
          position: "absolute", pointerEvents: "none", opacity: 0, background: "white",
          border: "1px solid #ccc", borderRadius: 4, padding: "6px 8px", fontSize: 13,
          boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
        }}
      />
    </figure>
  );
}

export default function App() {
  return (
    <div style={{ maxWidth: 760, padding: 16 }}>
      <InteractiveScatter data={SAMPLE} xLabel="Price" yLabel="Rating" />
    </div>
  );
}
