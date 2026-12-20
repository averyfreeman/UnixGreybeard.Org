// Uses Playwright Chromium to save WebP previews of public GitHub repositories.
// Run pnpm exec playwright install chromium once, then run pnpm sync-repos.
// Call captureRepositoryPreviews() from another script to refresh previews only.

import { existsSync } from 'node:fs'
import { mkdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'
import { parse } from 'yaml'
import {
  fetchGithubRepositories,
  sortGithubRepositories
} from './github-sync/github.mjs'
import { repositoryPreviewSlug } from './github-sync/repository-previews.mjs'

const attributesPath = fileURLToPath(new URL('../data/user-attributes.yaml', import.meta.url))
const defaultPreviewDirectory = fileURLToPath(new URL('../public/repository-previews/', import.meta.url))

function validateQuality(quality) {
  if (!Number.isInteger(quality) || quality < 1 || quality > 100) {
    throw new Error('Screenshot WebP quality must be an integer from 1 to 100.')
  }
}

function getRepositoryUrl(repository) {
  const [owner, name] = String(repository.full_name || '').split('/')
  if (!owner || !name) return null
  return `https://github.com/${encodeURIComponent(owner)}/${encodeURIComponent(name)}#readme-ov-file`
}

async function captureRepositoryPreview(page, url, outputPath, quality) {
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 })

  let captureType = 'page'
  try {
    await page.locator('article.markdown-body').waitFor({ state: 'visible', timeout: 30000 })
    captureType = 'readme'
  } catch (error) {
    if (error?.name !== 'TimeoutError') throw error
  }

  await page.waitForTimeout(1200)
  await page.screenshot({
    path: outputPath,
    type: 'webp',
    quality,
    scale: 'css'
  })

  return captureType
}

async function getRepositories(repositories) {
  if (Array.isArray(repositories)) return repositories

  const attributes = parse(await readFile(attributesPath, 'utf8'))
  const username = attributes?.github?.username
  const pinnedRepositories = attributes?.github?.pinnedRepositories || []

  if (!username) {
    throw new Error('A GitHub username is required before capturing repository previews.')
  }

  return sortGithubRepositories(
    (await fetchGithubRepositories(username)).filter((repository) => repository?.private !== true),
    pinnedRepositories
  )
}

export async function captureRepositoryPreviews({
  repositories: inputRepositories,
  force = false,
  limit = null,
  quality = 70,
  previewDirectory = defaultPreviewDirectory,
  launchBrowser = () => chromium.launch()
} = {}) {
  validateQuality(quality)

  const repositories = await getRepositories(inputRepositories)
  const selectedRepositories = Number.isInteger(limit) && limit >= 0
    ? repositories.slice(0, limit)
    : repositories

  await mkdir(previewDirectory, { recursive: true })

  let skipped = 0
  let captured = 0
  let failed = 0
  const pendingCaptures = []

  for (const repository of selectedRepositories) {
    const slug = repositoryPreviewSlug(repository)
    const outputPath = slug ? join(previewDirectory, `${slug}.webp`) : null
    const url = getRepositoryUrl(repository)

    if (!outputPath || !url) {
      failed += 1
      console.error(`Skipping ${repository.name || 'unnamed repository'}: missing repository identity.`)
      continue
    }

    if (!force && existsSync(outputPath)) {
      skipped += 1
      continue
    }

    pendingCaptures.push({ repository, outputPath, url })
  }

  if (pendingCaptures.length > 0) {
    const browser = await launchBrowser()
    let context

    try {
      context = await browser.newContext({
        viewport: { width: 1440, height: 900 },
        deviceScaleFactor: 1
      })
      const page = await context.newPage()

      for (const { repository, outputPath, url } of pendingCaptures) {
        try {
          const captureType = await captureRepositoryPreview(page, url, outputPath, quality)
          captured += 1
          console.log(`Captured ${repository.full_name} (${captureType}, WebP q${quality})`)
        } catch (error) {
          failed += 1
          console.error(`Failed ${repository.full_name}: ${error.message}`)
        }
      }
    } finally {
      await context?.close()
      await browser.close()
    }
  }

  console.log(`Repository previews: ${captured} captured, ${skipped} reused, ${failed} failed.`)
  return { captured, skipped, failed }
}
