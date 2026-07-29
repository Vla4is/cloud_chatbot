const API_BASE = '/api';

export async function fetchCharacters() {
  const res = await fetch(`${API_BASE}/characters`);
  if (!res.ok) throw new Error('Failed to load characters');
  return res.json();
}

export async function streamChat({ characterId, messages, onDelta, onDone, onError }) {
  let res;
  try {
    res = await fetch(`${API_BASE}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ characterId, messages }),
    });
  } catch (err) {
    onError?.(err);
    return;
  }

  if (!res.ok || !res.body) {
    onError?.(new Error('Chat request failed'));
    return;
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const chunks = buffer.split('\n\n');
    buffer = chunks.pop();

    for (const chunk of chunks) {
      if (!chunk.startsWith('data: ')) continue;
      const payload = chunk.slice(6);
      if (payload === '[DONE]') {
        onDone?.();
        return;
      }
      try {
        const parsed = JSON.parse(payload);
        if (parsed.error) {
          onError?.(new Error(parsed.error));
          return;
        }
        if (parsed.delta) onDelta?.(parsed.delta);
      } catch {
        // ignore malformed SSE chunk
      }
    }
  }
  onDone?.();
}
