import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const app = express()
app.use(cors())
app.use(express.json())
const __dirname = path.dirname(fileURLToPath(import.meta.url))

app.post('/api/chat', async (req, res) => {
  const message = String(req.body?.message || '').trim()
  if (!message) return res.status(400).json({ error: 'Message is required' })
  if (message.length > 8000) {
    return res.status(413).json({ error: 'Please keep your question under 8,000 characters.' })
  }

  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    return res.status(503).json({
      error: 'Gemini is not set up yet. Add your Gemini API key to the server’s .env file, then restart MacNet.',
    })
  }

  try {
    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash'
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: 'You are MacNet AI, a friendly computer and software tutor. Give accurate, clear, beginner-friendly answers. Use short steps, examples, and encourage curiosity.' }],
          },
          contents: [{ role: 'user', parts: [{ text: message }] }],
        }),
        signal: AbortSignal.timeout(30000),
      },
    )
    if (!response.ok) {
      const errorData = await response.json().catch(() => null)
      const providerMessage = errorData?.error?.message
      console.error(`Gemini request failed (${response.status}): ${providerMessage || 'Unknown provider error'}`)
      const status = response.status === 429 ? 429 : 502
      return res.status(status).json({
        error: response.status === 429
          ? 'Gemini is temporarily rate-limited. Please wait a moment and try again.'
          : 'Gemini could not answer. Check that the API key is valid and the selected model is available.',
      })
    }
    const data = await response.json()
    const reply = data.candidates?.[0]?.content?.parts?.map((part) => part.text).filter(Boolean).join('\n')
    if (!reply) return res.status(502).json({ error: 'Gemini returned an empty answer. Please try again.' })
    return res.json({ reply })
  } catch (error) {
    const timedOut = error?.name === 'TimeoutError'
    console.error(timedOut ? 'Gemini request timed out' : 'Gemini service request failed')
    return res.status(502).json({
      error: timedOut ? 'Gemini took too long to respond. Please try again.' : 'Gemini is unavailable right now. Please try again.',
    })
  }
})

const port = Number(process.env.PORT || 5174)
app.use(express.static(path.join(__dirname, 'dist')))
app.use((req, res, next) => {
  if (req.method === 'GET' && req.accepts('html')) {
    return res.sendFile(path.join(__dirname, 'dist', 'index.html'))
  }
  return next()
})
app.listen(port, () => console.log(`MacNet API listening on http://localhost:${port}`))
