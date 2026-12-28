export const OFFICIAL_SITE_URL = 'https://www.bentopdf.com';

export function resolveSiteUrl() {
  return (process.env.SITE_URL || OFFICIAL_SITE_URL).replace(/\/+$/, '');
}

export function isOfficialSiteUrl(url = resolveSiteUrl()) {
  try {
    const { hostname } = new URL(url);
    return hostname === 'www.bentopdf.com' || hostname === 'bentopdf.com';
  } catch {
    return false;
  }
}

export function canonicalBasePath() {
  if (isOfficialSiteUrl()) return '';
  return (process.env.BASE_URL || '/').replace(/\/$/, '');
}

export function isIndexingBlocked() {
  // Keep self-hosted Solleam deployment out of search indexes regardless of dashboard env vars
  return !isOfficialSiteUrl();
}
