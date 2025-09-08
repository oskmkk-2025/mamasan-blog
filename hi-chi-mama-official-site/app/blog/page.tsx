import { client, urlFor } from '@/lib/sanity';
import Link from 'next/link';
import Image from 'next/image';

async function getAllPosts() {
  // The `...` is a spread operator that includes all fields from the referenced documents
  const query = `*[_type == "post"] | order(publishedAt desc) {
    _id,
    title,
    slug,
    publishedAt,
    mainImage,
    excerpt,
    "categories": categories[]->title,
    "tags": tags[]->title
  }`;
  const posts = await client.fetch(query);
  return posts;
}

export default async function BlogIndex() {
  const posts = await getAllPosts();

  return (
    <div className="container mx-auto px-4 py-16">
      <h1 className="text-4xl font-bold mb-8">ブログ記事一覧</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {posts.map((post: any) => (
          <Link href={`/blog/${post.slug.current}`} key={post._id} className="block border border-gray-200 rounded-lg overflow-hidden hover:shadow-xl transition-shadow duration-300">
            {post.mainImage && (
              <div className="relative w-full h-48">
                <Image 
                  src={urlFor(post.mainImage).width(400).height(250).url()} 
                  alt={post.title} 
                  fill
                  style={{objectFit: "cover"}}
                  className="transition-transform duration-300 group-hover:scale-105"
                />
              </div>
            )}
            <div className="p-6">
              <h2 className="text-2xl font-bold mb-2 group-hover:text-primary transition-colors">{post.title}</h2>
              <p className="text-muted-foreground text-sm mb-4">
                {new Date(post.publishedAt).toLocaleDateString('ja-JP')}
              </p>
              <p className="text-muted-foreground mb-4">
                {post.excerpt}
              </p>
              <div className="flex flex-wrap gap-2">
                {post.categories?.map((category: string) => (
                  <span key={category} className="text-xs bg-primary/10 text-primary py-1 px-2 rounded-full">
                    {category}
                  </span>
                ))}
                {post.tags?.map((tag: string) => (
                  <span key={tag} className="text-xs bg-gray-200 text-muted-foreground py-1 px-2 rounded-full">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}