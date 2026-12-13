// Checks public image files and local image references for the site's WebP rules.
// It reports missing files, invalid WebP metadata, and PNG or JPEG files outside the icon allowlist.
// Run pnpm check-for-webp to check assets without editing them.

import { readdir, readFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { extname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const projectRoot = resolve(fileURLToPath(new URL('../', import.meta.url)))
const assetRoots = ['public']
const sourceRoots = ['app', 'components', 'lib', 'scripts', '.github']
const sourceFiles = ['README.md', 'package.json']
const textExtensions = new Set([
  '.css',
  '.js',
  '.json',
  '.md',
  '.mdx',
  '.mjs',
  '.ts',
  '.tsx',
  '.webmanifest',
  '.yaml',
  '.yml'
])
const identityPngs = new Set([
  'android-chrome-192x192.png',
  'android-chrome-512x512.png',
  'apple-touch-icon.png',
  'favicon-16x16.png',
  'favicon-32x32.png'
])
const legacyPattern = /\.(?:png|jpe?g)$/i
const imagePattern = /\.(?:png|jpe?g|webp|gif)$/i

async function collectFiles(path, files = []) {
  const entries = await readdir(path, { withFileTypes: true })
  for (const entry of entries) {
    const child = join(path, entry.name)
    if (entry.isDirectory()) {
      await collectFiles(child, files)
    } else if (entry.isFile()) {
      files.push(child)
    }
  }
  return files
}

function isIdentityPng(path) {
  return path.startsWith('public/') && identityPngs.has(path.slice('public/'.length))
}

function isIdentityReference(reference) {
  return identityPngs.has(reference.replace(/^\//, ''))
}

function resolveLocalAsset(reference) {
  const cleanReference = reference.split(/[?#]/, 1)[0]
  if (/[${}]/.test(cleanReference)) return null // dynamic template path, not checkable statically
  if (!imagePattern.test(cleanReference) || !cleanReference.startsWith('/')) return null
  return { reference: cleanReference, path: resolve(projectRoot, 'public', `.${cleanReference}`) }
}

function extractLocalReferences(source) {
  const references = new Set()
  const rootReferencePattern = /(?:["'`()=\s]|^)(\/[^"'`()\s<>]+?\.(?:png|jpe?g|webp|gif))(?=[?#"'`()\s<>]|$)/gi
  for (const match of source.matchAll(rootReferencePattern)) references.add(match[1])
  return [...references]
}

const assetFiles = []
for (const root of assetRoots) {
  const absoluteRoot = resolve(projectRoot, root)
  if (!existsSync(absoluteRoot)) continue
  for (const file of await collectFiles(absoluteRoot)) assetFiles.push(relative(projectRoot, file))
}

const errors = []
const legacyFiles = assetFiles.filter((file) => legacyPattern.test(file))
const webpFiles = assetFiles.filter((file) => file.endsWith('.webp'))
const gifFiles = assetFiles.filter((file) => file.toLowerCase().endsWith('.gif'))

for (const file of legacyFiles) {
  if (isIdentityPng(file)) continue
  errors.push(`Legacy content raster remains in the shipped source: ${file}`)
}

for (const file of webpFiles) {
  try {
    const metadata = await sharp(resolve(projectRoot, file)).metadata()
    if (metadata.format !== 'webp' || !metadata.width || !metadata.height) {
      errors.push(`WebP is not renderable: ${file}`)
    }
  } catch (error) {
    errors.push(`WebP cannot be decoded: ${file} (${error.message})`)
  }
}

const scanFiles = sourceFiles.map((file) => resolve(projectRoot, file))
for (const root of sourceRoots) {
  const absoluteRoot = resolve(projectRoot, root)
  if (!existsSync(absoluteRoot)) continue
  for (const file of await collectFiles(absoluteRoot)) scanFiles.push(file)
}

for (const file of new Set(scanFiles)) {
  if (!existsSync(file) || !textExtensions.has(extname(file).toLowerCase())) continue
  if (file === fileURLToPath(import.meta.url)) continue
  const source = await readFile(file, 'utf8')
  for (const reference of extractLocalReferences(source)) {
    const resolved = resolveLocalAsset(reference)
    if (!resolved) continue

    if (legacyPattern.test(reference) && !isIdentityReference(reference)) {
      errors.push(`Local reference still uses a legacy raster: ${relative(projectRoot, file)} -> ${reference}`)
      continue
    }

    if (!existsSync(resolved.path)) {
      errors.push(`Local image reference is missing: ${relative(projectRoot, file)} -> ${reference}`)
    }
  }
}

console.log(`Image assets: ${webpFiles.length} WebP files, ${gifFiles.length} GIF animations, ${legacyFiles.filter(isIdentityPng).length} preserved identity PNGs, ${legacyFiles.filter((file) => !isIdentityPng(file)).length} legacy content rasters.`)

if (errors.length > 0) {
  console.error(errors.map((error) => `- ${error}`).join('\n'))
  process.exitCode = 1
} else {
  console.log('Image asset references and WebP decode checks passed.')
}
