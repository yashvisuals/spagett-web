const API = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

export async function createConversation(): Promise<{ id: string }> {
  const res = await fetch(`${API}/conversations`, { method: 'POST' });
  if (!res.ok) throw new Error('could not start conversation');
  return res.json();
}

/** POST a message and stream the reply, calling onChunk for each text chunk. */
export async function streamMessage(
  conversationId: string,
  message: string,
  onChunk: (text: string) => void,
): Promise<void> {
  const res = await fetch(`${API}/conversations/${conversationId}/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message }),
  });
  if (!res.body) throw new Error('no response stream');

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    onChunk(decoder.decode(value, { stream: true }));
  }
}
