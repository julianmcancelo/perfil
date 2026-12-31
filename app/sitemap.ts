import type { MetadataRoute } from 'next';
export const dynamic = 'force-static';
export default function sitemap(): MetadataRoute.Sitemap { return [{ url: 'https://juliancancelo.com.ar/' }, { url: "https://juliancancelo.com.ar/casa" }, { url: "https://juliancancelo.com.ar/cv" }]; }
