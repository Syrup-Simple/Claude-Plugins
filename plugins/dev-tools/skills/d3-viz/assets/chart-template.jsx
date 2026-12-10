// Responsive bar chart: React renders the container, D3 draws into it.
// Replace SAMPLE with the user's data: [{ category: string, value: number }, ...]
import { useEffect, useRef, useState } from "react";
import * as d3 from "d3";

const SAMPLE = [
  { category: "Search", value: 4120 },
  { category: "Email", value: 2875 },
  { category: "Social", value: 2310 },
  { category: "Direct", value: 1960 },
  { category: "Referral", value: 1185 },
  { category: "Ads", value: 840 },
];

// Track the container's width so the chart redraws instead of just scaling.
function useWidth(ref, fallback = 640) {
  const [width, setWidth] = useState(fallback);
  useEffect(() => {
    if (!ref.current) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);
  return width;
}

export function BarChart({ data, title, valueLabel = "Value", height = 360 }) {
  const wrapRef = useRef(null);
  const svgRef = useRef(null);
  const width = useWidth(wrapRef);

  useEffect(() => {
    if (!data?.length || !width) return;
    const narrow = width < 480;
    const margin = { top: 16, right: 48, bottom: 40, left: narrow ? 80 : 96 };   // right margin leaves room for value labels
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;
    const sorted = d3.sort(data, d => -d.value);

    // Horizontal bars: long category labels stay readable at any width.
    const y = d3.scaleBand().domain(sorted.map(d => d.category)).range([0, innerHeight]).padding(0.2);
    const x = d3.scaleLinear().domain([0, d3.max(sorted, d => d.value)]).nice().range([0, innerWidth]);

    const svg = d3.select(svgRef.current).attr("viewBox", [0, 0, width, height]);
    svg.selectAll("*").remove();
    const g = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);

    g.append("g")
      .attr("transform", `translate(0,${innerHeight})`)
      .call(d3.axisBottom(x).ticks(narrow ? 3 : 6, "~s"))
      .call(axis => axis.append("text")
        .attr("x", innerWidth).attr("y", 34)
        .attr("fill", "currentColor").attr("text-anchor", "end")
        .text(valueLabel));
    g.append("g").call(d3.axisLeft(y).tickSizeOuter(0));

    g.selectAll(".bar")
      .data(sorted, d => d.category)
      .join("rect")
        .attr("class", "bar")
        .attr("y", d => y(d.category))
        .attr("height", y.bandwidth())
        .attr("x", 0)
        .attr("width", d => x(d.value))
        .attr("fill", "#4e79a7");

    g.selectAll(".label")
      .data(sorted, d => d.category)
      .join("text")
        .attr("class", "label")
        .attr("x", d => x(d.value) + 4)
        .attr("y", d => y(d.category) + y.bandwidth() / 2)
        .attr("dy", "0.35em")
        .attr("font-size", 12)
        .text(d => d3.format(",")(d.value));
  }, [data, width, height, valueLabel]);

  const summary = data?.length
    ? `${title ?? "Bar chart"}. Highest: ${d3.greatest(data, d => d.value).category}.`
    : "No data";

  return (
    <figure ref={wrapRef} style={{ margin: 0, width: "100%", fontFamily: "system-ui, sans-serif" }}>
      {title && <figcaption style={{ fontWeight: 600, marginBottom: 8 }}>{title}</figcaption>}
      <svg ref={svgRef} role="img" aria-label={summary} style={{ width: "100%", height: "auto" }} />
      <details style={{ fontSize: 13 }}>
        <summary>Show data</summary>
        <table>
          <thead><tr><th scope="col">Category</th><th scope="col">{valueLabel}</th></tr></thead>
          <tbody>
            {data?.map(d => <tr key={d.category}><td>{d.category}</td><td>{d3.format(",")(d.value)}</td></tr>)}
          </tbody>
        </table>
      </details>
    </figure>
  );
}

export default function App() {
  return (
    <div style={{ maxWidth: 760, padding: 16 }}>
      <BarChart data={SAMPLE} title="Search brings the most visits" valueLabel="Visits" />
    </div>
  );
}
