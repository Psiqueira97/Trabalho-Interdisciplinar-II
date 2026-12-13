// Serviço centralizado de comunicação entre o React e a API Express.
const API = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:3001/api' : '/api');

export async function requisitar(path, options = {}, token) {
  let response;
  try {
    response = await fetch(`${API}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {})
      }
    });
  } catch {
    throw new Error('Não foi possível conectar ao servidor. Verifique se ele está ligado.');
  }
  const data = response.status === 204 ? null : await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'Não foi possível concluir a operação.');
  if (path.endsWith('/finalize')) sessionStorage.removeItem('vendaAtual');
  return data;
}
