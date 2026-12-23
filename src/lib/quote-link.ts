export function quoteHref(pathname: string): string {
  const match = pathname.match(/^\/services\/[^/]+\/([^/]+)$/);
  return match ? `/quote?service=${encodeURIComponent(match[1])}` : "/quote";
}
