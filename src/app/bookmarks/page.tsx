import type { Metadata } from 'next';
import { BookmarksClient } from '@/components/bookmarks/bookmarks-client';

export const metadata: Metadata = {
  title: 'Bookmarked Questions',
  description: 'Review your saved Class 10 ICSE questions stored locally in your browser.',
};

export default function BookmarksPage() {
  return <BookmarksClient />;
}
