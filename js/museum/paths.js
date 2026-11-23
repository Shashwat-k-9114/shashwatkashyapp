/** Resolve site-root-relative asset paths from any page depth (set via <html data-root="../">). */
export const ROOT = document.documentElement.dataset.root || '';
export const asset = (p) => (p ? ROOT + p : p);
export const projectUrl = (id) => `${ROOT}project/?id=${encodeURIComponent(id)}`;
