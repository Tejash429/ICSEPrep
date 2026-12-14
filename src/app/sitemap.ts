import type { MetadataRoute } from 'next';
import { getPaperRouteSlug } from '@/lib/papers';
import { getSubjectHubData, getSubjectsWithCounts } from '@/lib/queries/subjects';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://icseprep.in';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: BASE_URL, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${BASE_URL}/practice/mcq`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${BASE_URL}/mock-builder`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${BASE_URL}/cheat-sheets`, changeFrequency: 'monthly', priority: 0.8 },
  ];

  const subjects = await getSubjectsWithCounts();
  const dynamicRoutes: MetadataRoute.Sitemap = [];

  for (const subject of subjects) {
    dynamicRoutes.push(
      {
        url: `${BASE_URL}/subjects/${subject.slug}`,
        changeFrequency: 'weekly',
        priority: 0.9,
      },
      {
        url: `${BASE_URL}/subjects/${subject.slug}/chapters`,
        changeFrequency: 'weekly',
        priority: 0.85,
      }
    );

    const hub = await getSubjectHubData(subject.slug);
    if (hub) {
      for (const paper of hub.papers) {
        dynamicRoutes.push({
          url: `${BASE_URL}/subjects/${subject.slug}/papers/${getPaperRouteSlug(paper)}`,
          changeFrequency: 'monthly',
          priority: 0.8,
        });
      }
    }
  }

  return [...staticRoutes, ...dynamicRoutes];
}
