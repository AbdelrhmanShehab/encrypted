export function catalogImageOrigin(): URL | null {
  try {
    const url = new URL(process.env.R2_PUBLIC_URL?.trim() ?? "");
    return url.protocol === "https:" && !url.username && !url.password && !url.port &&
      url.pathname === "/" && !url.search && !url.hash ? url : null;
  } catch {
    return null;
  }
}
