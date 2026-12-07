export const prepareProxyHeaders = (req: Request, authorization?: string): Headers => {
  const headers = new Headers(req.headers);
  removeHopByHopHeaders(headers);
  headers.delete('host');

  if (authorization !== undefined) {
    headers.set('authorization', authorization);
  }

  return headers;
};

export const getResponseHeaders = (res: Response): Headers => {
  const headers = new Headers(res.headers);
  removeHopByHopHeaders(headers);
  headers.delete('content-encoding');
  headers.delete('content-length');

  return headers;
};

const removeHopByHopHeaders = (headers: Headers) => {
  const connection = headers.get('connection');

  if (connection !== null) {
    for (const name of connection.split(',')) {
      headers.delete(name.trim());
    }
  }

  for (const name of [
    'connection',
    'keep-alive',
    'proxy-authenticate',
    'proxy-authorization',
    'te',
    'trailer',
    'transfer-encoding',
    'upgrade',
  ]) {
    headers.delete(name);
  }
};
