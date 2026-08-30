import { useEffect, useMemo, useState } from 'react'
import { marked } from 'marked'
import './App.css'

const initialMarkdown = `# Welcome

Edit this Markdown and upload it to update the page.

## What you can write

- Headings
- **Bold** and *italic* text
- Links and lists

Your content is saved as \`storage.json\` in the **test** R2 bucket.`

marked.setOptions({ breaks: true, gfm: true })

function App() {
  const [markdown, setMarkdown] = useState(initialMarkdown)
  const [status, setStatus] = useState('Loading saved content...')
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    let isMounted = true

    fetch('/api/storage')
      .then((response) => {
        if (!response.ok) throw new Error('Could not load saved content')
        return response.json()
      })
      .then((data) => {
        if (isMounted && typeof data.markdown === 'string') {
          setMarkdown(data.markdown)
          setStatus('Saved content loaded')
        } else if (isMounted) {
          setStatus('Ready to edit')
        }
      })
      .catch(() => {
        if (isMounted) setStatus('Could not load saved content; using local draft')
      })

    return () => {
      isMounted = false
    }
  }, [])

  const preview = useMemo(() => marked.parse(markdown), [markdown])

  async function uploadMarkdown() {
    setIsSaving(true)
    setStatus('Uploading...')

    try {
      const response = await fetch('/api/storage', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ markdown }),
      })

      if (!response.ok) throw new Error('Upload failed')
      setStatus('Uploaded to test/storage.json')
    } catch {
      setStatus('Upload failed. Check your R2 configuration and try again.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <main className="app-shell">
      <header className="app-header">
        <div>
          <p className="eyebrow">R2 Markdown Studio</p>
          <h1>Shape your page with Markdown.</h1>
          <p className="subtitle">Edit on the left. See the published page on the right.</p>
        </div>
        <button className="upload-button" type="button" onClick={uploadMarkdown} disabled={isSaving}>
          {isSaving ? 'Uploading...' : 'Upload Markdown'}
        </button>
      </header>

      <div className="status" role="status" aria-live="polite">
        <span className={isSaving ? 'status-dot saving' : 'status-dot'} />
        {status}
      </div>

      <section className="workspace" aria-label="Markdown editor and preview">
        <div className="panel editor-panel">
          <div className="panel-heading">
            <h2>Markdown</h2>
            <span>Editable</span>
          </div>
          <textarea
            aria-label="Markdown content"
            value={markdown}
            onChange={(event) => setMarkdown(event.target.value)}
            spellCheck="false"
          />
        </div>
        <div className="panel preview-panel">
          <div className="panel-heading">
            <h2>Preview</h2>
            <span>Live</span>
          </div>
          <article className="markdown-body" dangerouslySetInnerHTML={{ __html: preview }} />
        </div>
      </section>
    </main>
  )
}

export default App
