import type { Metadata } from 'next';
import { brand, origin } from './site';

export function shareMetadata(page: Metadata & {
  title: string;
  description: string;
  alternates: { canonical: string };
}): Metadata {
  const title = page.title + ' | ' + brand;
  const description = page.description;
  const images = page.openGraph?.images || [origin + '/og-image.png'];
  return {
    ...page,
    openGraph: {
      type: 'website',
      ...page.openGraph,
      locale: 'ja_JP',
      siteName: brand,
      url: new URL(page.alternates.canonical, origin),
      title, description, images,
    },
    twitter: { card: 'summary_large_image', title, description,
      images: [origin + '/og-image.png'] },
  };
}
