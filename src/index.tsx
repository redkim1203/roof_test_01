import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { serveStatic } from 'hono/cloudflare-workers'

type Bindings = {
  DB: D1Database;
}

const app = new Hono<{ Bindings: Bindings }>()

// Enable CORS for API routes
app.use('/api/*', cors())

// Serve static files
app.use('/static/*', serveStatic({ root: './public' }))

// ============================================
// API Routes - Cats Management
// ============================================

// Get all cats with optional breed filter
app.get('/api/cats', async (c) => {
  const { breed } = c.req.query()
  const { DB } = c.env

  try {
    let query = 'SELECT * FROM cats ORDER BY created_at DESC'
    let params: string[] = []

    if (breed && breed !== 'ALL') {
      query = 'SELECT * FROM cats WHERE breed = ? ORDER BY created_at DESC'
      params = [breed]
    }

    const result = await DB.prepare(query).bind(...params).all()
    return c.json({ success: true, cats: result.results })
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500)
  }
})

// Get single cat by ID with gallery images
app.get('/api/cats/:id', async (c) => {
  const id = c.req.param('id')
  const { DB } = c.env

  try {
    const cat = await DB.prepare('SELECT * FROM cats WHERE id = ?').bind(id).first()
    
    if (!cat) {
      return c.json({ success: false, error: 'Cat not found' }, 404)
    }

    const gallery = await DB.prepare('SELECT * FROM cat_gallery WHERE cat_id = ? ORDER BY created_at DESC')
      .bind(id)
      .all()

    return c.json({ 
      success: true, 
      cat,
      gallery: gallery.results 
    })
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500)
  }
})

// Create new cat (Admin)
app.post('/api/cats', async (c) => {
  const { DB } = c.env
  const data = await c.req.json()

  try {
    const result = await DB.prepare(`
      INSERT INTO cats (
        name_ko, name_en, breed, age, gender, 
        personality_ko, personality_en, 
        special_notes_ko, special_notes_en,
        main_image_url, birth_date, is_at_work, snack_available
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      data.name_ko, data.name_en, data.breed, data.age, data.gender,
      data.personality_ko, data.personality_en,
      data.special_notes_ko, data.special_notes_en,
      data.main_image_url, data.birth_date,
      data.is_at_work ?? 1, data.snack_available ?? 1
    ).run()

    return c.json({ success: true, id: result.meta.last_row_id })
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500)
  }
})

// Update cat information (Admin)
app.put('/api/cats/:id', async (c) => {
  const id = c.req.param('id')
  const { DB } = c.env
  const data = await c.req.json()

  try {
    await DB.prepare(`
      UPDATE cats SET
        name_ko = ?, name_en = ?, breed = ?, age = ?, gender = ?,
        personality_ko = ?, personality_en = ?,
        special_notes_ko = ?, special_notes_en = ?,
        main_image_url = ?, birth_date = ?,
        is_at_work = ?, snack_available = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).bind(
      data.name_ko, data.name_en, data.breed, data.age, data.gender,
      data.personality_ko, data.personality_en,
      data.special_notes_ko, data.special_notes_en,
      data.main_image_url, data.birth_date,
      data.is_at_work, data.snack_available,
      id
    ).run()

    return c.json({ success: true })
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500)
  }
})

// Update cat status only (Admin - for quick status changes)
app.patch('/api/cats/:id/status', async (c) => {
  const id = c.req.param('id')
  const { DB } = c.env
  const { is_at_work, snack_available } = await c.req.json()

  try {
    await DB.prepare(`
      UPDATE cats SET
        is_at_work = ?,
        snack_available = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).bind(is_at_work, snack_available, id).run()

    return c.json({ success: true })
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500)
  }
})

// Delete cat (Admin)
app.delete('/api/cats/:id', async (c) => {
  const id = c.req.param('id')
  const { DB } = c.env

  try {
    await DB.prepare('DELETE FROM cats WHERE id = ?').bind(id).run()
    return c.json({ success: true })
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500)
  }
})

// Add gallery image for cat (Admin)
app.post('/api/cats/:id/gallery', async (c) => {
  const catId = c.req.param('id')
  const { DB } = c.env
  const { image_url } = await c.req.json()

  try {
    const result = await DB.prepare(`
      INSERT INTO cat_gallery (cat_id, image_url) VALUES (?, ?)
    `).bind(catId, image_url).run()

    return c.json({ success: true, id: result.meta.last_row_id })
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500)
  }
})

// Delete gallery image (Admin)
app.delete('/api/gallery/:id', async (c) => {
  const id = c.req.param('id')
  const { DB } = c.env

  try {
    await DB.prepare('DELETE FROM cat_gallery WHERE id = ?').bind(id).run()
    return c.json({ success: true })
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500)
  }
})

// Get unique breeds for filter
app.get('/api/breeds', async (c) => {
  const { DB } = c.env

  try {
    const result = await DB.prepare('SELECT DISTINCT breed FROM cats ORDER BY breed').all()
    return c.json({ success: true, breeds: result.results })
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500)
  }
})

// ============================================
// Frontend Routes
// ============================================

// Customer page - Main grid view
app.get('/', (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html lang="ko">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>루프캣미 - Roof Cat Me</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
        <style>
          .cat-card {
            position: relative;
            overflow: hidden;
            transition: transform 0.3s ease;
          }
          .cat-card:hover {
            transform: scale(1.05);
          }
          .status-badge {
            position: absolute;
            top: 8px;
            right: 8px;
            background: rgba(0,0,0,0.7);
            padding: 4px 8px;
            border-radius: 4px;
            font-size: 12px;
          }
        </style>
    </head>
    <body class="bg-gray-50">
        <div id="app"></div>
        
        <script src="https://cdn.jsdelivr.net/npm/axios@1.6.0/dist/axios.min.js"></script>
        <script src="/static/customer.js"></script>
    </body>
    </html>
  `)
})

// Admin page
app.get('/admin', (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html lang="ko">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>루프캣미 관리자</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
    </head>
    <body class="bg-gray-100">
        <div id="admin-app"></div>
        
        <script src="https://cdn.jsdelivr.net/npm/axios@1.6.0/dist/axios.min.js"></script>
        <script src="/static/admin.js"></script>
    </body>
    </html>
  `)
})

export default app
