import { AbortError, ProxyError } from '@/lib/server/proxy/errors';
import { getResponseHeaders, prepareProxyHeaders } from '@/lib/server/proxy/headers';

export interface EndInfo {
  bytes: number;
  duration: number;
  status: number | undefined;
}

interface TargetOptions {
  targetUrl: URL | string;
  method?: string;
  authorization?: string;
  onEnd?: (info: EndInfo) => void;
}

export const handleProxyRequest = async (
  req: Request,
  { targetUrl, method = req.method, authorization, onEnd }: TargetOptions,
): Promise<Response> => {
  const start = performance.now();
  const options: RequestInit & { duplex: 'half' } = {
    method,
    headers: prepareProxyHeaders(req, authorization),
    body: req.body,
    duplex: 'half',
    signal: req.signal,
    redirect: 'manual',
    cache: 'no-store',
  };

  let response: Response;

  try {
    response = await fetch(targetUrl, options);
  } catch (error) {
    const duration = Math.round(performance.now() - start);

    if (req.signal.aborted) {
      throw new AbortError('Request aborted by client', duration);
    }

    const cause = error instanceof Error ? error : new Error('Unknown upstream error', { cause: error });
    throw new ProxyError(`Proxy error: ${cause.message}`, duration, cause);
  }

  let bytes = 0;
  const complete = () =>
    onEnd?.({
      bytes,
      duration: Math.round(performance.now() - start),
      status: response.status,
    });
  const body =
    response.body?.pipeThrough(
      new TransformStream<Uint8Array, Uint8Array>({
        transform(chunk, output) {
          bytes += chunk.byteLength;
          output.enqueue(chunk);
        },
        flush: complete,
      }),
    ) ?? null;

  if (body === null) {
    complete();
  }

  return new Response(body, {
    status: response.status,
    statusText: response.statusText,
    headers: getResponseHeaders(response),
  });
};
