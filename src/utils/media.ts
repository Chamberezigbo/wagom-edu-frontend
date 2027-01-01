/**
 * Turns a stored image path into a URL the browser can load.
 * - Full URLs (http/https) are returned as is.
 * - Images bundled with this website (/images/..., /logo.svg) are returned as is.
 * - Anything else (admin uploads such as /uploads/...) lives on the backend.
 */
export const getMediaUrl = (path?: string | null) => {
    if (!path) return "";
    if (/^https?:\/\//i.test(path)) return path;

    const normalizedPath = path.startsWith("/") ? path : `/${path}`;
    if (normalizedPath.startsWith("/images/") || normalizedPath === "/logo.svg") return normalizedPath;

    const baseUrl = import.meta.env.VITE_API_BASE_URL || "";
    // Uploads are served from the backend root, not the /api prefix.
    const rootUrl = baseUrl.replace(/\/api\/?$/, "");
    return `${rootUrl}${normalizedPath}`;
};
