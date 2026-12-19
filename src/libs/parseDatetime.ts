export function parseDatetime(datetimeStr: string | null): string | null {
  if (!datetimeStr || datetimeStr === '-') return null;
  const isoLikeStr = datetimeStr.replace(/\//g, '-').replace(' ', 'T');
  const date = new Date(isoLikeStr);
  return isNaN(date.getTime()) ? null : date.toISOString();
}
