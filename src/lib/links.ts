export function contactHref(opts?: { service?: string; kind?: string }): string {
  const params = new URLSearchParams();
  if (opts?.kind) params.set("kind", opts.kind);
  if (opts?.service) params.set("service", opts.service);
  const hash = params.toString();
  return hash ? `/contact/#${hash}` : "/contact/";
}
