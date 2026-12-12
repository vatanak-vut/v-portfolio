// Map `src/assets/...` gallery paths to Vite-bundled URLs. The glob mirrors the
// asset validator, which accepts any file under `src/assets/` plus `public/` paths.
const bundledAssets = import.meta.glob('../assets/**/*.{svg,png,jpg,jpeg,webp,avif,gif}', { eager: true, query: '?url', import: 'default' })

/** Return a browser URL for a gallery path, or undefined when it cannot be resolved. */
export function resolveProjectAsset(src) {
  if (typeof src !== 'string') return undefined
  if (src.startsWith('src/assets/')) return bundledAssets[`../assets/${src.slice('src/assets/'.length)}`]
  // Keep the public URL encoded for the browser. The asset validator decodes it for disk lookup.
  if (src.startsWith('/') && !src.startsWith('//')) return src
  return undefined
}

/** Return the first screenshot gallery item whose source resolves, with its URL. */
export function getCardImage(gallery) {
  if (!Array.isArray(gallery)) return undefined
  for (const item of gallery) {
    if (item?.category !== 'screenshot' || typeof item.alt !== 'string' || !item.alt.trim()) continue
    const url = resolveProjectAsset(item.src)
    if (url) return { ...item, url }
  }
  return undefined
}
