// Pure URL inspection: no stdout, no filesystem, so node --test covers every branch.

export const REDACTED = '[REDACTED]';

const SENSITIVE_SEGMENTS = new Set([
  'token', 'secret', 'password', 'passwd', 'pwd', 'authorization', 'auth',
  'signature', 'sig', 'session', 'sessionid', 'jwt', 'cookie', 'key', 'apikey',
  'accesskey', 'privatekey', 'credential', 'credentials'
]);

export function isSensitiveKey(key) {
  const segments = String(key)
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
  return segments.some((segment) => SENSITIVE_SEGMENTS.has(segment));
}

function decodePart(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function buildDisplayUrl(url, params, reveal) {
  const safe = new URL(url.href);
  if (url.username) safe.username = reveal ? decodePart(url.username) : REDACTED;
  if (url.password) safe.password = reveal ? decodePart(url.password) : REDACTED;
  if (params.some((param) => param.masked)) {
    const search = new URLSearchParams();
    for (const param of params) search.append(param.key, param.value);
    safe.search = search.toString();
  }
  return safe.href;
}

export function inspectUrl(input, { reveal = false } = {}) {
  if (typeof input !== 'string' || input.trim() === '') {
    throw new TypeError('A URL is required.');
  }
  const raw = input.trim();
  let url;
  try {
    url = new URL(raw);
  } catch {
    throw new Error(`Invalid URL: ${raw}`);
  }

  const entries = Array.from(url.searchParams.entries());
  const counts = new Map();
  for (const [key] of entries) counts.set(key, (counts.get(key) || 0) + 1);
  const duplicateKeys = Array.from(counts)
    .filter(([, count]) => count > 1)
    .map(([key]) => key);

  const params = entries.map(([key, value]) => {
    const sensitive = isSensitiveKey(key);
    const masked = sensitive && !reveal;
    return { key, value: masked ? REDACTED : value, sensitive, masked };
  });

  const hasCredentials = Boolean(url.username || url.password);
  const sensitivePresent = params.some((param) => param.sensitive);
  const sensitiveMasked = params.some((param) => param.masked);
  const masked = sensitiveMasked || (hasCredentials && !reveal);

  const warnings = [];
  if (url.protocol === 'http:') warnings.push('Unencrypted http:// URL');
  if (hasCredentials) warnings.push('Credentials embedded in URL');
  if (sensitivePresent) {
    warnings.push(sensitiveMasked
      ? 'Sensitive query parameter(s) masked in output'
      : 'Sensitive query parameter(s) present');
  }
  if (duplicateKeys.length > 0) {
    warnings.push(`Duplicate query parameter(s): ${duplicateKeys.join(', ')}`);
  }

  return {
    url: buildDisplayUrl(url, params, reveal),
    protocol: url.protocol.replace(/:$/, ''),
    host: url.hostname,
    port: url.port ? Number(url.port) : null,
    pathname: url.pathname,
    fragment: url.hash ? decodePart(url.hash.slice(1)) : null,
    username: url.username ? (reveal ? decodePart(url.username) : REDACTED) : null,
    password: url.password ? (reveal ? decodePart(url.password) : REDACTED) : null,
    hasCredentials,
    params,
    duplicateKeys,
    masked,
    warnings
  };
}

export function formatReport(result) {
  const lines = [];
  lines.push(`URL: ${result.url}`);
  lines.push(`Protocol: ${result.protocol}`);
  lines.push(`Host: ${result.host}`);
  lines.push(`Port: ${result.port === null ? '(default)' : result.port}`);
  lines.push(`Path: ${result.pathname}`);
  lines.push(`Fragment: ${result.fragment === null ? '(none)' : result.fragment}`);
  lines.push(`Credentials: ${result.hasCredentials ? 'yes' : 'no'}`);
  lines.push('');

  if (result.params.length === 0) {
    lines.push('Query: (none)');
  } else {
    const sensitiveCount = result.params.filter((param) => param.sensitive).length;
    const count = `${result.params.length} param${result.params.length === 1 ? '' : 's'}`;
    const suffix = sensitiveCount > 0 ? `, ${sensitiveCount} sensitive` : '';
    const width = Math.max(...result.params.map((param) => param.key.length));
    lines.push(`Query (${count}${suffix}):`);
    for (const param of result.params) {
      const tag = param.masked ? ' [masked]' : (param.sensitive ? ' [sensitive]' : '');
      lines.push(`  ${param.key.padEnd(width)} = ${param.value}${tag}`);
    }
  }

  lines.push('');
  if (result.warnings.length === 0) {
    lines.push('Warnings: none');
  } else {
    lines.push('Warnings:');
    for (const warning of result.warnings) lines.push(`  - ${warning}`);
  }
  return `${lines.join('\n')}\n`;
}
