'use client';

import { useEffect } from 'react';

interface ViewCounterProps {
  slug: string;
}

export default function ViewCounter({ slug }: ViewCounterProps) {
  useEffect(() => {
    const incrementView = async () => {
      try {
        await fetch(`/api/views/${slug}`, {
          method: 'POST',
        });
      } catch (error) {
        console.error('Failed to increment view count', error);
      }
    };

    incrementView();
  }, [slug]);

  return null; // This component does not render anything
}
