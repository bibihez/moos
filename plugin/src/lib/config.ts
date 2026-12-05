/** Public address used in invitation and organizer links, without a trailing slash. */
export function baseUrl(): string {
  const explicit = process.env.PUBLIC_BASE_URL;
  if (explicit) return explicit.replace(/\/+$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

export const inviteLink = (code: string) => `${baseUrl()}/j/${code}`;
export const organizerLink = (key: string) => `${baseUrl()}/o/${key}`;

/** How long notes are kept: 60 days after creation, or 30 days after the occasion if that is later. */
export function expiryFor(now: Date, occasionDate: string | null): Date {
  const sixtyDays = new Date(now.getTime() + 60 * 864e5);
  if (!occasionDate) return sixtyDays;
  const afterOccasion = new Date(Date.parse(`${occasionDate}T00:00:00Z`) + 30 * 864e5);
  return afterOccasion > sixtyDays ? afterOccasion : sixtyDays;
}
