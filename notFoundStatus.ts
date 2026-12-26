import fs from 'node:fs'
import path from 'node:path'
import type { Plugin } from 'vite'

// App.tsx-dəki route-larla eyni olmalıdır
const routes = [
  '/', '/books', '/cart', '/contact', '/membership', '/stores', '/gift-cards',
  '/blog', '/wishlist', '/fiction', '/nonfiction', '/ebooks', '/kids',
  '/toys-games', '/music-movies', '/orders', '/app', '/audiobooks', '/clearance',
]

function isKnownRoute(pathname: string) {
  const clean = pathname.replace(/\/+$/, '') || '/'
  return routes.includes(clean) || /^\/books\/[^/]+$/.test(clean)
}

export function notFoundStatus(): Plugin {
  return {
    name: 'not-found-status',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = req.url ?? '/'
        const pathname = url.split('?')[0]
        const isPage = req.method === 'GET' && req.headers.accept?.includes('text/html')

        if (!isPage || isKnownRoute(pathname)) return next()

        try {
          const file = path.resolve(server.config.root, 'index.html')
          const html = await server.transformIndexHtml(url, fs.readFileSync(file, 'utf-8'))
          res.statusCode = 404
          res.setHeader('Content-Type', 'text/html')
          res.end(html)
        } catch (error) {
          next(error)
        }
      })
    },
  }
}