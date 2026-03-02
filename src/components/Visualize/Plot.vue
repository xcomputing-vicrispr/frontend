<script setup lang="ts">
import * as d3 from "d3"
import { ref, onMounted, watch } from "vue"

const props = defineProps<{
  rows: any[],
  columns: string[],
  metadata: any
}>()

const svgRef = ref<SVGSVGElement | null>(null)

onMounted(() => {
  if (!svgRef.value) return

  const margin = { top: 20, bottom: 40 }
  const fullWidth = window.innerWidth * 0.9
  const svgHeight = 300
  const width = fullWidth
  const height = svgHeight - margin.top - margin.bottom
  const rectHeight = 20


    let mx = 0
    let mn = 1e15


    const data = props.rows.map((d, i) => {
    const start = +(d.location?.split(":")[1])
      mn = Math.min(start, mn)
      mx = Math.max(start, mx)
    return {
      start,
      end: start + 20,
      strand: d.strand,
      index: i,
    }
  })

  data.sort((a, b) => a.start - b.start)
  const level: { end: number }[] = []

  data.forEach(rna => {
    let layerIndex = 0
    while (layerIndex < level.length && rna.start < level[layerIndex].end) {
      layerIndex++
    }
    rna.yLayer = layerIndex
    level[layerIndex] = { end: rna.end }
  })



  const svg = d3.select(svgRef.value)
  svg.selectAll("*").remove()

  svg
  .attr("width", fullWidth)
  .attr("height", svgHeight)

  const g = svg.append("g")
    .attr("transform", `translate(0, ${margin.top})`)


  let khoangTrong = (mx - mn ) / 5
  const xScale = d3.scaleLinear()
    .domain([mn - khoangTrong, mx + khoangTrong])
    .range([0, width])

  const xScaleOriginal = xScale.copy()

    const xAxis  = g.append("g")
  .attr("transform", `translate(0, ${height})`)
  .call(d3.axisBottom(xScale).ticks(5))

  g.selectAll("rect")
  .data(data)
  .enter()
  .append("rect")
  .attr("x", d => xScale(d.start))
  .attr("y", d => d.yLayer * (rectHeight + 1))
  .attr("width", d => xScale(d.end) - xScale(d.start))
  .attr("height", rectHeight * 0.4)
  .attr("fill", "steelblue")


   const zoom = d3.zoom<SVGSVGElement, unknown>()
    .scaleExtent([1, 100])
    .translateExtent([[0, 0], [width, height]])
    .extent([[0, 0], [width, height]])
    .on("zoom", (event) => {
    const newX = event.transform.rescaleX(xScaleOriginal)
   xAxis.call(d3.axisBottom(newX).ticks(10))

      g.selectAll("rect")
        .attr("x", d => newX(d.start))
        .attr("width", d => newX(d.end) - newX(d.start))
})

  svg.call(zoom)
})
</script>

<template>
  <div class="plot-area">
    <svg ref="svgRef" width="100%" height="300"></svg>
  </div>
</template>

<style scoped>
</style>
