// Refreshes the Repos page data and captures any missing repository previews.
// Set github.username in data/user-attributes.yaml and install Playwright Chromium before running pnpm sync-repos.
// Use pnpm sync-repos-force to replace existing previews. Pass --limit=5 or --quality=70 to control preview capture.

import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { captureRepositoryPreviews } from './capture-repository-previews.mjs'
import { writeRepositoryProjection } from './write-repository-projection.mjs'

function readIntegerArgument(name) {
  const argument = process.argv.find((value) => value.startsWith(`--${name}=`))
  return argument ? Number.parseInt(argument.slice(name.length + 3), 10) : null
}

export async function syncRepos({
  force = false,
  limit = null,
  quality = 70,
  synchronize = writeRepositoryProjection,
  capture = captureRepositoryPreviews
} = {}) {
  if (!Number.isInteger(quality) || quality < 1 || quality > 100) {
    throw new Error('Screenshot WebP quality must be an integer from 1 to 100.')
  }

  const projection = await synchronize()
  const previews = await capture({
    repositories: projection.repositories,
    force,
    limit,
    quality
  })

  if (previews.failed > 0) {
    throw new Error(`Repository preview capture failed for ${previews.failed} repositories.`)
  }

  return { ...projection, ...previews }
}

async function main() {
  try {
    await syncRepos({
      force: process.argv.includes('--force'),
      limit: readIntegerArgument('limit'),
      quality: readIntegerArgument('quality') ?? 70
    })
  } catch (error) {
    const code = error?.code ? ` [${error.code}]` : ''
    console.error(`Repository refresh failed${code}: ${error.message}`)
    process.exitCode = 1
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main()
}
