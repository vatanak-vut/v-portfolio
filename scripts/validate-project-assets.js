import { realpath, stat } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
// Lowercase only: matches the import.meta.glob pattern in src/utils/projectAssets.js.
const allowedExtensions = new Set(['.svg', '.png', '.jpg', '.jpeg', '.webp', '.avif', '.gif'])

function isInside(root, target) {
  const relative = path.relative(root, target)
  return relative !== '' && relative !== '..' && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative)
}

function hasControlCharacter(value) {
  return Array.from(value).some((character) => character <= '\x1f' || character === '\x7f')
}

/** Resolve a portfolio asset path without allowing traversal beyond approved roots. */
export async function validateGalleryAsset(src, root = repositoryRoot) {
  if (typeof src !== 'string' || !src || src.includes('\\') || /[?#]/.test(src) || hasControlCharacter(src)) {
    return { valid: false, error: `Invalid gallery asset path: ${String(src)}` }
  }

  let base
  let relative
  if (src.startsWith('src/assets/')) {
    if (/%2e|%2f|%5c/i.test(src)) return { valid: false, error: `Unsafe gallery asset path: ${src}` }
    base = path.resolve(root, 'src/assets')
    relative = src.slice('src/assets/'.length)
  } else if (src.startsWith('/')) {
    base = path.resolve(root, 'public')
    // Vite's public middleware decodes the URL with decodeURI before looking up the file.
    // Reject encoded separators that decodeURI leaves encoded.
    if (/%2f/i.test(src)) return { valid: false, error: `Unsafe gallery asset path: ${src}` }
    try {
      relative = decodeURI(src.slice(1))
    } catch {
      return { valid: false, error: `Malformed encoding in gallery asset URL: ${src}` }
    }
  } else {
    return { valid: false, error: `Gallery path must start with "src/assets/" or "/": ${src}` }
  }

  const segments = relative.split('/')
  if (segments.some((part) => !part || part === '.' || part === '..' || /^[a-z]:/i.test(part)) || relative.includes('\\') || relative.includes('\0')) {
    return { valid: false, error: `Unsafe gallery asset path: ${src}` }
  }
  if (!allowedExtensions.has(path.posix.extname(relative))) {
    return { valid: false, error: `Gallery asset must use a lowercase image extension (${[...allowedExtensions].join(', ')}): ${src}` }
  }
  const target = path.resolve(base, ...segments)
  if (!isInside(base, target)) return { valid: false, error: `Gallery asset escapes allowed directory: ${src}` }
  let realBase
  let realTarget
  try {
    // fs.promises.realpath is the native implementation: it resolves symlinks and,
    // on case-insensitive filesystems (Windows, default macOS), returns on-disk casing.
    ;[realBase, realTarget] = await Promise.all([realpath(base), realpath(target)])
  } catch {
    return { valid: false, error: `Gallery asset does not exist: ${src}` }
  }
  if (!isInside(realBase, realTarget)) return { valid: false, error: `Gallery asset resolves outside allowed directory: ${src}` }
  // Vite's glob keys and Vercel's static hosting are case-sensitive and do not follow
  // aliases, so the real path must match the requested path segment for segment.
  const realRelative = path.relative(realBase, realTarget).split(path.sep).join('/')
  if (realRelative !== relative) {
    return { valid: false, error: `Gallery asset path does not exactly match the file on disk (case or symlink mismatch): ${src} resolves to ${realRelative}` }
  }
  try {
    const info = await stat(realTarget)
    if (!info.isFile()) return { valid: false, error: `Gallery asset is not a regular file: ${src}` }
  } catch {
    return { valid: false, error: `Gallery asset does not exist: ${src}` }
  }
  return { valid: true, path: realTarget }
}

/** Check filesystem-backed gallery paths for all approved and published records. */
export async function validateProjectAssets(projectCollection, root = repositoryRoot) {
  const errors = []
  for (const [index, project] of (Array.isArray(projectCollection) ? projectCollection : []).entries()) {
    if (project?.approved !== true || project?.published !== true || !Array.isArray(project.gallery)) continue
    for (const image of project.gallery) {
      const result = await validateGalleryAsset(image?.src, root)
      if (!result.valid) errors.push(`Published project at index ${index}: ${result.error}`)
    }
  }
  return errors
}
