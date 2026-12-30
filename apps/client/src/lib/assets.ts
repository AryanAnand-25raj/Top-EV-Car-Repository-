/**
 * Resolves static public asset URLs safely against Vite's configured `BASE_URL`,
 * supporting both root hosting (`/`) and GitHub Pages subpaths (`/Top-EV-Car-Repository-/`).
 */
export function resolveAssetUrl(rawPath: string): string {
  if (!rawPath) return '';
  if (/^https?:\/\//i.test(rawPath) || rawPath.startsWith('data:')) {
    return rawPath;
  }
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const normalizedPath = rawPath.replace(/^\/+/, '');
  return `${normalizedBase}${normalizedPath}`;
}

/**
 * Checks whether the current browser environment can initialize a WebGL context.
 * Returns false cleanly in headless/jsdom environments or disabled-GPU browsers.
 */
export function detectWebGLSupport(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false });
    return Boolean(gl);
  } catch {
    return false;
  }
}
