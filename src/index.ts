import { Worker } from "@notionhq/workers"

const worker = new Worker()
export default worker

// Never rename the "radarChart" key or the block path after you place a block on a page.
worker.customBlock("radarChart", {
  path: "./blocks/radar-chart",
  command: "npx vite build",
  output: "dist",
  name: "Employee Radar",
  description: "A read-only radar chart that overlays every employee evaluation.",
  icon: { type: "emoji", emoji: "🕸️" },
  slashCommand: "employee-radar",
  version: 1,
  dataSources: {
    evaluations: {
      name: "Employee Evaluations",
      properties: {
        employee: { name: "Employee", type: "title" },
        communication: { name: "Communication", type: "number" },
        collaboration: { name: "Collaboration", type: "number" },
        quality: { name: "Quality of Work", type: "number" },
        productivity: { name: "Productivity", type: "number" },
        initiative: { name: "Initiative and Problem Solving", type: "number" },
        adaptability: { name: "Adaptability", type: "number" },
      },
    },
  },
  pages: {},
  grants: [{ action: "page.read", resource: "data_source:evaluations" }],
})
