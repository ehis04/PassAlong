const DEFAULT_APP_NAME = "PassAlong";

export function getAppName(): string {
  const configured = process.env.NEXT_PUBLIC_APP_NAME?.trim();
  return configured && configured.length > 0 ? configured : DEFAULT_APP_NAME;
}

export const APP_NAME = getAppName();
