import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const distDir = resolve(root, 'dist')
const siteUrl = 'https://amalki.live'
const template = await readFile(resolve(distDir, 'index.html'), 'utf8')
const seo = JSON.parse(await readFile(resolve(root, 'src/data/seo.json'), 'utf8'))
const projects = JSON.parse(await readFile(resolve(root, 'src/data/projects.json'), 'utf8'))
const categoryLabels = {
  illustrations: 'Illustrations',
  'character-illustrations': 'Character Illustrations',
  'childrens-book-illustrations': "Children's Book Illustrations",
  'poster-designs': 'Poster Designs',
  'social-media-post-design': 'Social Media Post Designs',
}
const servicePaths = Object.keys(categoryLabels)
const slugify = (value) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
const escapeHtml = (value) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const projectDescription = (project) => project.description || `Original ${categoryLabels[project.category].toLowerCase()} artwork from AMALKI's portfolio collection.`

const person = { '@type': 'Person', '@id': `${siteUrl}/#person`, name: 'Amalki Nayanathara', jobTitle: 'Graphic Designer & Digital Illustrator', address: { '@type': 'PostalAddress', addressCountry: 'LK' }, email: 'mailto:nayanatharaamalki99@gmail.com', telephone: '+94761195709' }
const website = { '@type': 'WebSite', '@id': `${siteUrl}/#website`, url: `${siteUrl}/`, name: 'AMALKI Portfolio', publisher: { '@id': `${siteUrl}/#person` } }

const pageRecords = [
  { path: '/', key: 'home', image: '/images/amalki-profile-img.webp' },
  { path: '/about', key: 'about', image: '/images/amalki-profile-img.webp' },
  { path: '/portfolio', key: 'portfolio', image: '/images/amalki-profile-img.webp' },
  { path: '/services', key: 'services', image: '/images/amalki-profile-img.webp' },
  { path: '/contact', key: 'contact', image: '/images/amalki-profile-img.webp' },
  ...servicePaths.map((slug) => ({ path: `/services/${slug}`, key: 'service', serviceSlug: slug, image: '/images/amalki-profile-img.webp' })),
  ...projects.map((project) => ({ path: `/portfolio/${slugify(project.title)}`, project })),
]

const replaceMeta = (html, selector, attributes) => {
  const pattern = new RegExp(`<meta ${selector}[^>]*>`, 'i')
  const tag = `<meta ${attributes}>`
  return html.replace(pattern, tag)
}

for (const record of pageRecords) {
  const project = record.project
  const pageSeo = project ? null : record.key === 'service' ? seo.service[record.serviceSlug] : seo[record.key]
  const title = project ? `${project.title} | ${categoryLabels[project.category]} | Amalki Nayanathara` : pageSeo.title
  const description = project ? projectDescription(project) : pageSeo.description
  const canonicalUrl = `${siteUrl}${record.path}`
  const imageUrl = `${siteUrl}${project?.image || record.image}`
  const graph = [person, website]
  if (record.key === 'portfolio') graph.push({ '@type': 'CollectionPage', '@id': `${canonicalUrl}#collection`, name: title, description, url: canonicalUrl, isPartOf: { '@id': `${siteUrl}/#website` } })
  if (record.key === 'service') {
    graph.push({ '@type': 'Service', '@id': `${canonicalUrl}#service`, name: categoryLabels[record.serviceSlug], description, serviceType: categoryLabels[record.serviceSlug], provider: { '@id': `${siteUrl}/#person` }, url: canonicalUrl })
  }
  if (project) graph.push({ '@type': 'CreativeWork', '@id': `${canonicalUrl}#creativework`, name: project.title, description, image: imageUrl, url: canonicalUrl, genre: categoryLabels[project.category], creator: { '@id': `${siteUrl}/#person` }, inLanguage: 'en' })
  if (record.path !== '/') {
    const parentPath = project ? '/portfolio' : record.key === 'service' ? '/services' : record.path
    const parentName = project ? 'Portfolio' : record.key === 'service' ? 'Services' : title.split(' | ')[0]
    graph.push({ '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: `${siteUrl}/` }, { '@type': 'ListItem', position: 2, name: parentName, item: `${siteUrl}${parentPath}` }, ...(project || record.key === 'service' ? [{ '@type': 'ListItem', position: 3, name: project?.title || categoryLabels[record.serviceSlug], item: canonicalUrl }] : [])] })
  }
  let html = template
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`)
  html = replaceMeta(html, 'name="description"', `name="description" content="${escapeHtml(description)}"`)
  html = replaceMeta(html, 'name="robots"', `name="robots" content="index, follow"`)
  html = replaceMeta(html, 'property="og:title"', `property="og:title" content="${escapeHtml(title)}"`)
  html = replaceMeta(html, 'property="og:description"', `property="og:description" content="${escapeHtml(description)}"`)
  html = replaceMeta(html, 'property="og:type"', `property="og:type" content="${project ? 'article' : 'website'}"`)
  html = replaceMeta(html, 'property="og:url"', `property="og:url" content="${canonicalUrl}"`)
  html = replaceMeta(html, 'property="og:image"', `property="og:image" content="${imageUrl}"`)
  html = replaceMeta(html, 'property="og:image:alt"', `property="og:image:alt" content="${escapeHtml(project?.alt || title)}"`)
  html = replaceMeta(html, 'name="twitter:title"', `name="twitter:title" content="${escapeHtml(title)}"`)
  html = replaceMeta(html, 'name="twitter:description"', `name="twitter:description" content="${escapeHtml(description)}"`)
  html = replaceMeta(html, 'name="twitter:image"', `name="twitter:image" content="${imageUrl}"`)
  html = replaceMeta(html, 'name="twitter:image:alt"', `name="twitter:image:alt" content="${escapeHtml(project?.alt || title)}"`)
  html = html.replace(/<link rel="canonical"[^>]*>/i, `<link rel="canonical" href="${canonicalUrl}" />`)
  html = html.replace(/<script id="structured-data"[\s\S]*?<\/script>/i, `<script id="structured-data" type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })}</script>`)
  html = html.replace('</body>', `<noscript><main><h1>${escapeHtml(title)}</h1><p>${escapeHtml(description)}</p></main></noscript></body>`)
  const outputDir = resolve(distDir, record.path.slice(1))
  await mkdir(outputDir, { recursive: true })
  await writeFile(resolve(outputDir, 'index.html'), html)
}

console.log(`Generated SEO HTML for ${pageRecords.length} canonical routes.`)
