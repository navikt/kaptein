export class AbortError extends Error {
  constructor(
    message: string,
    public duration: number,
  ) {
    super(message);
    this.name = 'AbortError';
  }
}

export class ProxyError extends Error {
  constructor(
    message: string,
    public duration: number,
    public error: Error,
  ) {
    super(message);
    this.name = 'ProxyError';
  }
}
