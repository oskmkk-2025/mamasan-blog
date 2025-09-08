import { client, urlFor } from '../../../../lib/sanity';
import Link from 'next/link';

// すべてのタグのスラッグを取得し、ビルド時に静的ページを生成
export async function generateStaticParams() {
  const query = `*[_type == "tag"]{ "tag": slug.current }`;
  const tags = await client.fetch(query);
  return tags;
}

// タグ名とそれに属する記事を取得する関数
async function getTagAndPosts(tagSlug: string) {
  const tagQuery = `*[_type == "tag" && slug.current == $tagSlug][0]{
    _id,
    title,
  }`;
  const tag = await client.fetch(tagQuery, { tagSlug });

  if (!tag) {
    return null; // タグが見つからない場合
  }

  const postsQuery = `*[_type == "post" && references($tagId)] | order(publishedAt desc){
    _id,
    title,
    slug,
    publishedAt,
    "mainImageUrl": mainImage.asset->url,
    excerpt
  }`;
  const posts = await client.fetch(postsQuery, { tagId: tag._id });

  return { tag, posts };
}

export default async function TagPage({ params }: { params: { tag: string } }) {
  const data = await getTagAndPosts(params.tag);

  if (!data || !data.tag) {
    return <div className="container mx-auto py-12 px-4 text-center">タグが見つかりません。</div>;
  }

  const { tag, posts } = data;

  return (
    <div className="bg-white py-12 px-4">
      <div className="container mx-auto">
        <h1 className="font-serif text-4xl font-bold text-center mb-12 text-charcoal-gray">タグ: {tag.title}</h1>
        {posts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map((post: any) => (
              <Link href={`/blog/${post.slug.current}`} key={post._id} className="block bg-white rounded-lg overflow-hidden transition-shadow duration-300 group border border-black/5 hover:shadow-xl">
                {post.mainImageUrl && (
                  <div className="overflow-hidden">
                    <img 
                      src={urlFor(post.mainImageUrl).width(400).height(250).url()} 
                      alt={post.title} 
                      className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300" 
                    />
                  </div>
                )}
                <div className="p-6">
                  <h2 className="font-serif text-xl font-bold mb-2 text-charcoal-gray group-hover:text-terracotta transition-colors">{post.title}</h2>
                  <p className="text-charcoal-gray/70 text-sm mb-4">{new Date(post.publishedAt).toLocaleDateString()}</p>
                  {post.excerpt && <p className="text-charcoal-gray/80 line-clamp-3">{post.excerpt}</p>}
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-center">このタグにはまだ記事がありません。</p>
        )}
      </div>
    </div>
  );
}
