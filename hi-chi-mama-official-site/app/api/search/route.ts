import { NextResponse } from 'next/server';
import { client } from '@/lib/sanity';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q');

  if (!query) {
    return NextResponse.json({ message: 'Query parameter "q" is required' }, { status: 400 });
  }

  // タイトルまたは本文にキーワードが含まれる記事を検索
  const groqQuery = `*[_type == "post" && (title match $query || pt::text(body) match $query)]{
    _id,
    title,
    slug,
    publishedAt,
    "mainImageUrl": mainImage.asset->url,
    excerpt
  }`;

  try {
    // Sanityのmatch演算子はワイルドカードを必要とする
    const posts = await client.fetch(groqQuery, { query: `*${query}*` });
    return NextResponse.json(posts);
  } catch (error) {
    console.error('Search API error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
