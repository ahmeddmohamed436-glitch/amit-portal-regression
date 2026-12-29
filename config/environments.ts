// The only place that holds an address of the portal.
const environments = {
  local: 'http://localhost:3100',
  loopback: 'http://127.0.0.1:3100',
} as const;

export function resolveBaseURL(name: string = process.env.TEST_ENV || 'local'): string {
  if (!Object.hasOwn(environments, name)) {
    const known = Object.keys(environments).join(', ');
    throw new Error(`Unknown TEST_ENV "${name}". Use one of: ${known}. Leave it unset to use local.`);
  }
  return environments[name as keyof typeof environments];
}
