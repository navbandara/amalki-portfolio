import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const publicDir = resolve(root, 'public')
const siteUrl = 'https://amalki.live'
const projects = JSON.parse(await readFile(resolve(root, 'src/data/projects.json'), 'utf8'))
const services = [
  'illustrations',
  'character-illustrations',
  'childrens-book-illustrations',
  'poster-designs',
  'social-media-post-design',
]
const slugify = (value) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
const urls = [
  '/',
  '/about',
  '/portfolio',
  '/services',
  '/contact',
  ...services.map((slug) => `/services/${slug}`),
  ...projects.map((project) => `/portfolio/${slugify(project.title)}`),
]
const uniqueUrls = [...new Set(urls)]
const xmlEscape = (value) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&apos;')
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${uniqueUrls.map((path) => `  <url><loc>${xmlEscape(siteUrl + path)}</loc></url>`).join('\n')}\n</urlset>\n`
const robots = `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`
const redirects = `${uniqueUrls.filter((path) => path !== '/').map((path) => `${path} ${path}/index.html 200`).join('\n')}\n/* /index.html 200\n`

await mkdir(dirname(resolve(publicDir, 'sitemap.xml')), { recursive: true })
await writeFile(resolve(publicDir, 'sitemap.xml'), sitemap)
await writeFile(resolve(publicDir, 'robots.txt'), robots)
await writeFile(resolve(publicDir, '_redirects'), redirects)
