import { NextResponse } from 'next/server';
import { createClient } from '@sanity/client';

const client = createClient({
  projectId: 'gqv363gs',
  dataset: 'production',
  apiVersion: '2024-03-14',
  useCdn: false,
  token: process.env.NEXT_PUBLIC_SANITY_TOKEN,
});

export async function POST(
  request: Request,
  { params }: { params: { slug: string } }
) {
  const { slug } = params;

  try {
    // Find the document with the given slug
    const posts = await client.fetch(`*[_type == "post" && slug.current == $slug]`, { slug });
    const post = posts[0];

    if (!post) {
      return NextResponse.json({ message: 'Post not found' }, { status: 404 });
    }

    // Increment the views
    const result = await client
      .patch(post._id)
      .inc({ views: 1 })
      .commit();

    return NextResponse.json({ message: 'View count updated', views: result.views }, { status: 200 });
  } catch (error) {
    console.error('Error updating view count:', error);
    return NextResponse.json({ message: 'Error updating view count' }, { status: 500 });
  }
}
