const STORAGE_KEY = 'storage.json'

export async function onRequestGet({ env }) {
  const object = await env.TEST.get(STORAGE_KEY)

  if (!object) {
    return Response.json({ markdown: '' })
  }

  return new Response(await object.text(), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  })
}

export async function onRequestPut({ request, env }) {
  const body = await request.json()

  if (!body || typeof body.markdown !== 'string') {
    return Response.json({ error: 'markdown must be a string' }, { status: 400 })
  }

  const payload = JSON.stringify({
    markdown: body.markdown,
    updatedAt: new Date().toISOString(),
  })

  await env.TEST.put(STORAGE_KEY, payload, {
    httpMetadata: { contentType: 'application/json; charset=utf-8' },
  })

  return Response.json({ ok: true })
}
