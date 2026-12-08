export function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) {
    return explicit.replace(/\/+$/, "");
  }

  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercelProd) {
    return `https://${vercelProd.replace(/\/+$/, "")}`;
  }

  const vercelPreview = process.env.VERCEL_URL;
  if (vercelPreview) {
    return `https://${vercelPreview.replace(/\/+$/, "")}`;
  }

  return "https://vu-exam-preparation.vercel.app";
}
