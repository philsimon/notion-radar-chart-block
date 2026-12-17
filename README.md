# Employee Radar Chart Block

A read-only Notion custom block that draws one radar chart from a database of ratings. Each row becomes an outlined polygon in its own color, with a legend below the chart.

The block expects a database with a title property and six number properties scored from 1 to 5:

| Block key | Property name |
|---|---|
| `employee` | Employee (title) |
| `communication` | Communication |
| `collaboration` | Collaboration |
| `quality` | Quality of Work |
| `productivity` | Productivity |
| `initiative` | Initiative and Problem Solving |
| `adaptability` | Adaptability |

Edit `AXES` in `blocks/radar-chart/src/radar.ts` and the `properties` list in `src/index.ts` to chart other dimensions.

## Requirements

- Node.js 22.23.4 or later and npm 10.9.9 or later.
- The Notion CLI (`ntn`), logged in to a workspace that offers Workers and custom blocks.

## Deploy

```sh
npm install
npm run check
ntn workers deploy --name "Employee Radar Chart"
```

The deploy writes `workers.json` with your workspace and worker IDs. Git ignores that file. Do not commit it.

## Connect Your Database

Place the block on a page with the `/employee-radar` slash command, then map your data source in the block settings. To bind from the command line instead, fetch your property IDs and run:

```sh
ntn workers customblocks make --target <page-or-block-id> --key radarChart --bindings @bindings.json
```

`bindings.json` holds one entry:

```json
[
  {
    "key": "evaluations",
    "data_source_id": "<your-data-source-id>",
    "property_ids_by_key": {
      "employee": "title",
      "communication": "<property-id>",
      "collaboration": "<property-id>",
      "quality": "<property-id>",
      "productivity": "<property-id>",
      "initiative": "<property-id>",
      "adaptability": "<property-id>"
    }
  }
]
```

Use a data source ID, not a database ID. Run `ntn datasources resolve <database-id>` to find it.

## Notes

- Never rename the `radarChart` key or the `blocks/radar-chart` path after you place a block. Renaming breaks placed blocks.
- The palette holds eight colors. A ninth row reuses the first color, and the block says so.
- The block loads up to 99 rows.

## License

MIT
