import { getSecureItem } from "./secureStorage";

/** Downloads a PDF that needs the logged-in user's token, so a plain link will not do. */
export async function downloadPdf(path: string, fallbackName: string) {
  const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}${path}`, {
    headers: { authorization: `Bearer ${getSecureItem("token")}` },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message ?? "The transcript could not be created");
  }
  const match = /filename="([^"]+)"/.exec(res.headers.get("content-disposition") ?? "");
  const url = URL.createObjectURL(await res.blob());
  const a = document.createElement("a");
  a.href = url;
  a.download = match?.[1] ?? fallbackName;
  a.click();
  URL.revokeObjectURL(url);
}
