import { client, urlFor } from '../../../../lib/sanity';
import Link from 'next/link';

// すべてのカテゴリーのスラッグを取得し、ビルド時に静的ページを生成
export async function generateStaticParams() {
  const query = `*[_type == "category"]{ "category": slug.current }`;
  const categories = await client.fetch(query);
  return categories;
}

// カテゴリー名とそれに属する記事を取得する関数
async function getCategoryAndPosts(categorySlug: string) {
  const categoryQuery = `*[_type == "category" && slug.current == $categorySlug][0]{
    _id,
    title,
  }`;
  const category = await client.fetch(categoryQuery, { categorySlug });

  if (!category) {
    return null; // カテゴリーが見つからない場合
  }

  const postsQuery = `*[_type == "post" && references($categoryId)] | order(publishedAt desc){
    _id,
    title,
    slug,
    publishedAt,
    "mainImageUrl": mainImage.asset->url,
    excerpt
  }`;
  const posts = await client.fetch(postsQuery, { categoryId: category._id });

  return { category, posts };
}

export default async function CategoryPage({ params }: { params: { category: string } }) {
  const data = await getCategoryAndPosts(params.category);

  if (!data || !data.category) {
    return <div className="container mx-auto py-12 px-4 text-center">カテゴリーが見つかりません。</div>;
  }

  const { category, posts } = data;

  return (
    <div className="bg-white py-12 px-4">
      <div className="container mx-auto">
        <h1 className="font-serif text-4xl font-bold text-center mb-12 text-charcoal-gray">カテゴリー: {category.title}</h1>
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
          <p className="text-center">このカテゴリーにはまだ記事がありません。</p>
        )}
      </div>
    </div>
  );
}
