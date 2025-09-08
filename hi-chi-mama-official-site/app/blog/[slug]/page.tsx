import { client, urlFor } from '@/lib/sanity';
import Link from 'next/link';
import Image from 'next/image';
import { PortableText } from '@portabletext/react';
import { ReactNode } from 'react';
import { headers } from 'next/headers';
import ShareButtons from '@/components/ShareButtons';
import { Metadata, ResolvingMetadata } from 'next';

// Helper function to generate a slug from a string
const slugify = (text: string) =>
  text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-') // Replace spaces with -
    .replace(/[^\w\-]+/g, '') // Remove all non-word chars
    .replace(/--+/g, '-') // Replace multiple - with single -

async function getPost(slug: string) {
  const query = `*[_type == "post" && slug.current == $slug][0] {
    _id,
    title,
    slug,
    publishedAt,
    updatedAt,
    mainImage,
    body,
    excerpt,
    "author": author->name,
    "authorImage": author->image,
    "categories": categories[]->{title, _id},
    "tags": tags[]->title
  }`;
  const post = await client.fetch(query, { slug });
  return post;
}

type Props = {
  params: { slug: string };
};

export async function generateMetadata(
  { params }: Props,
  parent: ResolvingMetadata
): Promise<Metadata> {
  const post = await getPost(params.slug);

  if (!post) {
    return {
      title: '記事が見つかりません',
    };
  }

  const previousImages = (await parent).openGraph?.images || [];

  return {
    title: post.title,
    description: post.excerpt || 'ブログ記事',
    openGraph: {
      title: post.title,
      description: post.excerpt || 'ブログ記事',
      images: post.mainImage
        ? [urlFor(post.mainImage).width(1200).height(630).fit('crop').url(), ...previousImages]
        : previousImages,
    },
  };
}

async function getRelatedPosts(currentPostId: string, categories: { _id: string }[]) {
  if (!categories || categories.length === 0) return [];

  const categoryIds = categories.map((cat) => cat._id);

  const query = `*[_type == "post" && _id != $currentPostId && count((categories[]->_ref)[@ in $categoryIds]) > 0]
    | order(publishedAt desc)[0...3] {
    _id,
    title,
    slug,
    mainImage
  }`;

  const posts = await client.fetch(query, { currentPostId, categoryIds });
  return posts;
}

// Function to extract headings from Portable Text
const extractHeadings = (body: any[]) => {
  if (!body) return [];
  return body
    .filter((block) => /^h[23]$/.test(block.style))
    .map((block) => ({
      text: block.children.map((child: any) => child.text).join(''),
      level: block.style,
      slug: slugify(block.children.map((child: any) => child.text).join('')),
    }));
};

// Custom components for rendering Portable Text
const ptComponents = {
  types: {
    image: ({ value }: { value: any }) => {
      if (!value?.asset?._ref) {
        return null;
      }
      return (
        <div className="my-8">
          <Image
            src={urlFor(value).width(1200).fit('max').auto('format').url()}
            alt={value.alt || ' '}
            width={1200}
            height={800}
            className="rounded-lg shadow-lg mx-auto"
            sizes="(max-width: 768px) 100vw, 800px"
          />
        </div>
      );
    },
  },
  block: {
    h2: ({ children }: { children?: ReactNode }) => {
      const slug = slugify(children?.toString() || '');
      return <h2 id={slug} className="text-3xl font-bold mt-12 mb-4">{children}</h2>;
    },
    h3: ({ children }: { children?: ReactNode }) => {
      const slug = slugify(children?.toString() || '');
      return <h3 id={slug} className="text-2xl font-bold mt-8 mb-4">{children}</h3>;
    },
  },
};

export default async function PostPage({ params }: { params: { slug: string } }) {
  const post = await getPost(params.slug);
  
  if (!post) {
    return <div>Post not found</div>;
  }

  const relatedPosts = await getRelatedPosts(post._id, post.categories);
  const host = headers().get('host');
  const protocol = host?.includes('localhost') ? 'http' : 'https';
  const pageUrl = `${protocol}://${host}/blog/${post.slug.current}`;
  const headings = extractHeadings(post.body);

  return (
    <article className="container mx-auto px-4 py-16">
      <div className="max-w-3xl mx-auto">
        {/* Header Section */}
        <header className="mb-8">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4 text-foreground">{post.title}</h1>
          <div className="text-muted-foreground text-sm">
            <span>公開日: {new Date(post.publishedAt).toLocaleDateString('ja-JP')}</span>
            {post.updatedAt && (
              <span className="ml-4">更新日: {new Date(post.updatedAt).toLocaleDateString('ja-JP')}</span>
            )}
          </div>
          <div className="mt-4 flex items-center">
            {post.authorImage && (
              <Image 
                src={urlFor(post.authorImage).width(40).height(40).url()}
                alt={post.author || 'Author'}
                width={40}
                height={40}
                className="rounded-full mr-3"
              />
            )}
            <span>{post.author || 'Anonymous'}</span>
          </div>
        </header>

        {/* Main Image */}
        {post.mainImage && (
          <div className="relative w-full h-96 mb-8">
            <Image 
              src={urlFor(post.mainImage).url()} 
              alt={post.title} 
              fill
              style={{objectFit: "cover"}}
              className="rounded-lg shadow-xl"
              priority
            />
          </div>
        )}

        {/* Table of Contents */}
        {headings.length > 0 && (
          <div className="mb-12 p-6 bg-gray-50 rounded-lg border">
            <h2 className="text-2xl font-bold mb-4">目次</h2>
            <ul className="space-y-2">
              {headings.map((heading) => (
                <li key={heading.slug} className={heading.level === 'h3' ? 'ml-4' : ''}>
                  <a href={`#${heading.slug}`} className="text-primary hover:underline">
                    {heading.text}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Post Body */}
        <div className="prose max-w-none lg:prose-xl text-foreground">
          <PortableText value={post.body} components={ptComponents} />
        </div>

        {/* Tags, Categories, and Share Buttons Footer */}
        <footer className="mt-12 pt-8 border-t border-gray-200">
          <ShareButtons title={post.title} url={pageUrl} />
          <div className="flex flex-wrap gap-2 mt-8">
            <span className="font-bold">カテゴリー:</span>
            {post.categories?.map((category: any) => (
              <Link href={`/blog/category/${category.title}`} key={category._id} className="text-xs bg-primary/10 text-primary py-1 px-2 rounded-full hover:bg-primary/20">
                {category.title}
              </Link>
            ))}
          </div>
          <div className="flex flex-wrap gap-2 mt-4">
            <span className="font-bold">タグ:</span>
            {post.tags?.map((tag: string) => (
              <Link href={`/blog/tag/${tag}`} key={tag} className="text-xs bg-gray-200 text-muted-foreground py-1 px-2 rounded-full hover:bg-gray-300">
                {tag}
              </Link>
            ))}
          </div>
        </footer>

        {/* Related Posts Section */}
        {relatedPosts.length > 0 && (
          <div className="mt-16">
            <h2 className="text-3xl font-bold mb-6">関連記事</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedPosts.map((relatedPost: any) => (
                <Link href={`/blog/${relatedPost.slug.current}`} key={relatedPost._id} className="block group">
                  <div className="relative w-full h-40 mb-4">
                    <Image
                      src={urlFor(relatedPost.mainImage).width(300).height(200).url()}
                      alt={relatedPost.title}
                      fill
                      style={{objectFit: "cover"}}
                      className="rounded-lg"
                    />
                  </div>
                  <h3 className="text-lg font-bold group-hover:underline">{relatedPost.title}</h3>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
