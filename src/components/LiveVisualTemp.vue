<script setup lang="ts">
import * as d3 from "d3"
import { ref, watchEffect } from "vue"

interface RowData {
  start: number
  end: number
  strand: string
  originalIndex: number
  yLayer?: number
}

const props = defineProps<{
  rows: string[]
  vis_strand: string[]
}>()

const svgRef = ref<SVGSVGElement | null>(null)

function processData(rows: string[], strands: string[]): RowData[] {
  const data: RowData[] = []

  rows.forEach((d, i) => {
    if (d.includes(":")) {
      const start = +d.split(":")[1]
      data.push({
        start,
        end: start + 20,
        strand: strands[i],
        originalIndex: i,
      })
    }
  })

  data.sort((a, b) => a.start - b.start)

  // --- Layout: tránh overlap ---
  const levels: { end: number }[] = []
  const GAP = 5
  data.forEach((d) => {
    let layerIndex = 0
    while (layerIndex < levels.length && d.start - GAP < levels[layerIndex].end) {
      layerIndex++
    }
    d.yLayer = layerIndex
    levels[layerIndex] = { end: d.end }
  })

  return data
}

function computeDomain(data: RowData[]): [number, number] {
  let mn = Infinity
  let mx = -Infinity
  data.forEach((d) => {
    mn = Math.min(mn, d.start)
    mx = Math.max(mx, d.end)
  })
  return [mn, mx]
}

// =======================
// MAIN RENDER
// =======================
watchEffect(() => {
  if (!props.rows?.length || !svgRef.value) return

  const margin = { top: 20, bottom: 40 }
  const fullWidth = window.innerWidth * 0.9
  const svgHeight = 300
  const height = svgHeight - margin.top - margin.bottom
  const rectHeight = 20

  const data = processData(props.rows, props.vis_strand)
  const [mn, mx] = computeDomain(data)
  const padding = 5000 // Khoảng trống 2 bên

  const xScale = d3.scaleLinear().domain([mn - padding, mx + padding]).range([0, fullWidth])
  const xScaleOriginal = xScale.copy()

  const svg = d3.select(svgRef.value)
  svg.selectAll("*").remove()
  svg.attr("width", fullWidth).attr("height", svgHeight)

  const g = svg.append("g").attr("transform", `translate(0, ${margin.top})`)

  // --- X AXIS ---
  const xAxis = g.append("g").attr("transform", `translate(0, ${height})`).call(d3.axisBottom(xScale).ticks(5))

  // --- DRAW RECTS ---
  g.selectAll(".rect-blue")
    .data(data)
    .enter()
    .append("rect")
    .attr("class", "rect-blue")
    .attr("x", (d) => (d.strand === "+" ? xScale(d.start) : xScale(d.start + 3)))
    .attr("y", (d) => (d.yLayer ?? 0) * (rectHeight + 2))
    .attr("width", (d) => Math.max(5, xScale(d.end) - xScale(d.start)))
    .attr("height", rectHeight * 0.4)
    .attr("fill", "steelblue")

  g.selectAll(".rect-red")
    .data(data)
    .enter()
    .append("rect")
    .attr("class", "rect-red")
    .attr("x", (d) => (d.strand === "+" ? xScale(d.end) : xScale(d.start)))
    .attr("y", (d) => (d.yLayer ?? 0) * (rectHeight + 2))
    .attr("width", (d) => Math.max(2, ((xScale(d.end) - xScale(d.start)) * 3) / 20))
    .attr("height", rectHeight * 0.4)
    .attr("fill", "red")

  // --- ZOOM / PAN ---
  const zoom = d3
    .zoom<SVGSVGElement, unknown>()
    .scaleExtent([1, 100])
    .translateExtent([
      [0, 0],
      [fullWidth, height],
    ])
    .extent([
      [0, 0],
      [fullWidth, height],
    ])
    .on("zoom", (event) => {
      const newX = event.transform.rescaleX(xScaleOriginal)
      xAxis.call(d3.axisBottom(newX).ticks(10))

      g.selectAll(".rect-blue")
        .attr("x", (d: RowData) => (d.strand === "+" ? newX(d.start) : newX(d.start + 3)))
        .attr("width", (d: RowData) => Math.max(5, newX(d.end) - newX(d.start)))

      g.selectAll(".rect-red")
        .attr("x", (d: RowData) => (d.strand === "+" ? newX(d.end) : newX(d.start)))
        .attr("width", (d: RowData) => Math.max(2, ((newX(d.end) - newX(d.start)) * 3) / 20))
    })

  svg.call(zoom)
})
</script>

<template>
  <div class="plot-area">
    <svg ref="svgRef"></svg>
  </div>
</template>

<style scoped>
.plot-area {
  width: 100%;
  overflow: hidden;
}
.rect-blue:hover,
.rect-red:hover {
  opacity: 0.8;
  cursor: pointer;
}
</style>
