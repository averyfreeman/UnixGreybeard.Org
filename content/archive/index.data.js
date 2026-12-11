import { createContentLoader } from 'vitepress'

const FALLBACK_THUMBNAIL_ASPECT = 16 / 9

function thumbnailDimensionFor(value) {
  const dimension = Number(value)
  return Number.isFinite(dimension) && dimension > 0 ? Math.round(dimension) : 0
}

function thumbnailAspectFor(value) {
  const aspect = Number(value)
  if (!Number.isFinite(aspect) || aspect <= 0) return FALLBACK_THUMBNAIL_ASPECT
  return aspect
}

function timestampFor(post) {
  const timestamp = Date.parse(String(post.date ?? ''))
  return Number.isFinite(timestamp) ? timestamp : Number.NEGATIVE_INFINITY
}

export default createContentLoader('posts/**/*.md', {
  transform: (pages) => pages
    .filter(({ frontmatter }) => frontmatter.type === 'post' && frontmatter.status === 'publish')
    .map(({ url, frontmatter }) => ({
      title: String(frontmatter.title ?? 'Untitled post'),
      url,
      date: String(frontmatter.date ?? ''),
      siteTimezone: String(frontmatter.siteTimezone ?? 'UTC'),
      thumbnail: String(frontmatter.thumbnail ?? ''),
      thumbnailAlt: String(frontmatter.thumbnailAlt ?? frontmatter.title ?? ''),
      thumbnailWidth: thumbnailDimensionFor(frontmatter.thumbnailWidth),
      thumbnailHeight: thumbnailDimensionFor(frontmatter.thumbnailHeight),
      thumbnailStatus: String(frontmatter.thumbnailStatus ?? ''),
      thumbnailAspect: thumbnailAspectFor(frontmatter.thumbnailAspect),
      preview: String(frontmatter.preview ?? frontmatter.description ?? ''),
      wpId: Number(frontmatter.wpId ?? 0),
    }))
    .sort((left, right) => timestampFor(right) - timestampFor(left) || right.wpId - left.wpId),
})
