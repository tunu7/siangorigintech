// Project images and the logo live in the private Blob store under
// `projects/` and `brand/`, and are served publicly through
// /media/[...path]. Nothing outside those is ever exposed (resumes live
// under `resumes/`).

export const PROJECT_IMAGE_PREFIX = "projects/";
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
];

const PROJECT_IMAGE_PATTERN =
  /^projects\/[A-Za-z0-9_-]+(?:-[A-Za-z0-9]+)?\.(?:jpe?g|png|webp|avif)$/;

export function isProjectImagePath(value: unknown): value is string {
  return typeof value === "string" && PROJECT_IMAGE_PATTERN.test(value);
}

export const LOGO_PREFIX = "brand/";
export const MAX_LOGO_BYTES = 1024 * 1024;
export const LOGO_TYPES = [
  "image/svg+xml",
  "image/png",
  "image/webp",
  "image/jpeg",
];

const LOGO_PATTERN = /^brand\/[A-Za-z0-9_-]+\.(?:svg|png|webp|jpe?g)$/;

export function isLogoPath(value: unknown): value is string {
  return typeof value === "string" && LOGO_PATTERN.test(value);
}

// The uploaded logo's address, or undefined to use the built-in mark.
export function logoUrl(pathname: string) {
  return isLogoPath(pathname) ? mediaUrl(pathname) : undefined;
}

export function mediaUrl(pathname: string) {
  return `/media/${pathname}`;
}
