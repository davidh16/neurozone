import { defineCliConfig } from 'sanity/cli'

export default defineCliConfig({
  api: { projectId: process.env.SANITY_STUDIO_PROJECT_ID, dataset: process.env.SANITY_STUDIO_DATASET || 'production' },
  deployment: { autoUpdates: false, appId: 'b0i8az5uhpio7rmoglque230' },
})
