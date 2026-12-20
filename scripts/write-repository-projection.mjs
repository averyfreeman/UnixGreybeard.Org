// Fetches public GitHub repository metadata and writes data/repositories.mjs for the Repos page.
// Run pnpm sync-repos to update the catalog and previews together.
// Call writeRepositoryProjection() from another script to update the catalog on its own.

import { readFile, rename, unlink, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { parse } from 'yaml'
import { fetchGithubRepositories } from './github-sync/github.mjs'
import { projectPublicRepositories, serializeRepositoryProjection } from './github-sync/repository-projection.mjs'

const attributesPath = fileURLToPath(new URL('../data/user-attributes.yaml', import.meta.url))
const projectionPath = fileURLToPath(new URL('../data/repositories.mjs', import.meta.url))

export async function writeRepositoryProjection({
  attributesFile = attributesPath,
  outputFile = projectionPath,
  fetchRepositories = fetchGithubRepositories,
  now = () => new Date().toISOString()
} = {}) {
  const document = parse(await readFile(attributesFile, 'utf8'))
  const username = document?.github?.username
  if (typeof username !== 'string' || !username.trim()) {
    throw new Error('data/user-attributes.yaml must define github.username before syncing repositories.')
  }

  const rawRepositories = await fetchRepositories(username.trim())
  const repositories = projectPublicRepositories(
    rawRepositories,
    Array.isArray(document.github.pinnedRepositories) ? document.github.pinnedRepositories : []
  )
  const contents = serializeRepositoryProjection({
    generatedAt: now(),
    username: username.trim(),
    repositories
  })

  const temporaryFile = `${outputFile}.${process.pid}.${Date.now()}.tmp`
  try {
    await writeFile(temporaryFile, contents, 'utf8')
    await rename(temporaryFile, outputFile)
  } finally {
    await unlink(temporaryFile).catch(() => {})
  }
  console.log(`Wrote ${repositories.length} public repository projections for ${username.trim()}.`)
  return { repositories, outputFile }
}
