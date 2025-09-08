import { client, urlFor } from '../lib/sanity';
import Link from 'next/link';
import Image from 'next/image';
import { PortableText } from '@portabletext/react';

// 最新のブログ記事を10件取得する関数
async function getLatestPosts() {
  const query = `*[_type == "post"] | order(publishedAt desc)[0...9]{
    _id,
    title,
    slug,
    publishedAt,
    "mainImageUrl": mainImage.asset->url,
    excerpt
  }`;
  const posts = await client.fetch(query);
  return posts;
}

// 人気のブログ記事を10件取得する関数
async function getPopularPosts() {
  const query = `*[_type == "post"] | order(views desc)[0...9]{
    _id,
    title,
    slug,
    publishedAt,
    "mainImageUrl": mainImage.asset->url,
    excerpt,
    views
  }`;
  const posts = await client.fetch(query);
  return posts;
}

// プロフィールデータを取得する関数
async function getProfile() {
  const query = `*[_type == "profile"][0]{
    name,
    tagline,
    profileImage,
    introduction,
    achievements,
    socialLinks,
    contactEmail
  }`;
  const profile = await client.fetch(query);
  return profile;
}

// 本文中の画像をレンダリングするためのカスタムコンポーネント (PortableText用)
const ptComponents = {
  types: {
    image: ({ value }: { value: any }) => {
      if (!value?.asset?._ref) {
        return null;
      }
      return (
        <Image
          src={urlFor(value).width(800).fit('max').auto('format').url()}
          alt={value.alt || ' '}
          width={800}
          height={600}
          className="my-8 rounded-lg shadow-lg mx-auto"
          loading="lazy"
        />
      );
    },
  },
};

export default async function HomePage() {
  const latestPosts = await getLatestPosts();
  const popularPosts = await getPopularPosts();
  const profile = await getProfile();

  return (
    <div className="bg-white pt-24"> {/* ヘッダー固定分余白を追加 */}
      {/* 1. Hero Section */}
      <section className="min-h-[calc(100vh-88px-96px)] flex flex-col items-center justify-center text-center p-4 relative overflow-hidden bg-gradient-to-br from-white via-pale-cream to-beige">
        {/* ウンベラータの葉っぱのイメージ */}
        <div className="absolute -top-24 -left-24 text-[250px] text-olive-green/10 -z-0 select-none transform rotate-12">🌿</div>
        <div className="absolute -bottom-24 -right-24 text-[250px] text-olive-green/10 -z-0 select-none transform -rotate-12">🌿</div>
        
        <div className="relative z-10">
          {/* 顔アイコン */}
          {profile?.profileImage && (
            <div className="w-24 h-24 rounded-full bg-beige mx-auto mb-4 flex items-center justify-center overflow-hidden border-4 border-white shadow-lg">
              <Image
                src={urlFor(profile.profileImage).width(96).height(96).url()}
                alt={profile.name || 'Profile'}
                width={96}
                height={96}
                className="object-cover w-full h-full"
              />
            </div>
          )} {!profile?.profileImage && (
            <div className="w-24 h-24 rounded-full bg-beige mx-auto mb-4 flex items-center justify-center overflow-hidden border-4 border-white shadow-lg">
              <span className="text-5xl text-charcoal-gray">👤</span>
            </div>
          )}
          <h1 className="text-5xl sm:text-6xl md:text-7xl font-extrabold text-foreground">{profile?.name || 'ひーちmamasan'}</h1>
          <p className="mt-6 text-base sm:text-lg md:text-xl text-charcoal-gray/80">{profile?.tagline || 'ここに心に響くキャッチコピーを'}</p>
          <div className="mt-12">
            <Link href="/blog" className="font-serif bg-terracotta text-white font-bold py-4 px-10 rounded-lg hover:bg-terracotta/90 transition-colors duration-300 shadow-xl text-lg">
              ブログを読む
            </Link>
          </div>
        </div>
      </section>

      {/* Main Content Area - Multi-column Layout */}
      <section className="container mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left Sidebar / Main Content */}
        <div className="md:col-span-1 space-y-8">
          {/* Introduction */}
          <div className="p-6 bg-beige rounded-lg border border-black/5">
            <h2 className="font-serif text-3xl font-bold mb-4 text-charcoal-gray">自己紹介</h2>
            {profile?.introduction && (
              <div className="prose max-w-none text-charcoal-gray/90 text-base leading-relaxed">
                <PortableText value={profile.introduction} />
              </div>
            )} {!profile?.introduction && (
              <p className="leading-relaxed text-charcoal-gray/90 text-base">
                ひーちmamasanは、日々の暮らしに彩りを加えるヒントや、心豊かなライフスタイルを提案するブログです。
                40代からの女性が、自分らしく輝くための情報やインスピレーションをお届けします。
                観葉植物を愛し、自然の恵みを大切にする暮らしを実践しています。
              </p>
            )}
          </div>

          {/* Achievements/History */}
          <div className="p-6 bg-white rounded-lg border border-black/5">
            <h2 className="font-serif text-3xl font-bold mb-4 text-charcoal-gray">実績・経歴</h2>
            {profile?.achievements && (
              <ul className="space-y-3 text-charcoal-gray/90 text-base">
                {profile.achievements.map((achievement: string, index: number) => (
                  <li key={index}>{achievement}</li>
                ))}
              </ul>
            )} {!profile?.achievements && (
              <ul className="space-y-3 text-charcoal-gray/90 text-base">
                <li><span className="font-bold">20XX年:</span> ライフスタイルブログ「ひーちmamasan」開設</li>
                <li><span className="font-bold">20YY年:</span> 初のオンラインワークショップ開催</li>
                <li><span className="font-bold">20ZZ年:</span> メディア掲載多数、フォロワー数急増</li>
              </ul>
            )}
          </div>

          {/* Newsletter Signup (Placeholder) */}
          <div className="p-6 bg-beige rounded-lg border border-black/5 text-center">
            <h2 className="font-serif text-3xl font-bold mb-4 text-charcoal-gray">メルマガ登録</h2>
            <p className="text-charcoal-gray/90 mb-4">最新情報や限定コンテンツをお届けします。</p>
            <Link href="/newsletter" className="font-serif bg-olive-green text-white font-bold py-2 px-6 rounded-lg hover:bg-olive-green/90 transition-colors duration-300 shadow-md">
              登録はこちら
            </Link>
          </div>
        </div>

        {/* Main Blog Content Column */}
        <div className="md:col-span-2 space-y-8">
          {/* Latest Blog Posts */}
          <div className="p-6 bg-white rounded-lg border border-black/5">
            <h2 className="font-serif text-3xl font-bold mb-6 text-charcoal-gray">最新ブログ記事</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {latestPosts.map((post: any) => (
                <Link href={`/blog/${post.slug.current}`} key={post._id} className="block bg-white rounded-lg overflow-hidden transition-shadow duration-300 group border border-black/5 hover:shadow-xl">
                  {post.mainImageUrl && (
                    <div className="overflow-hidden">
                      <Image 
                        src={urlFor(post.mainImageUrl).width(400).height(250).url()} 
                        alt={post.title} 
                        width={400}
                        height={250}
                        className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300" 
                      />
                    </div>
                  )}
                  <div className="p-4">
                    <h3 className="font-serif text-xl font-bold mb-2 text-charcoal-gray group-hover:text-terracotta transition-colors">{post.title}</h3>
                    <p className="text-charcoal-gray/70 text-sm">{new Date(post.publishedAt).toLocaleDateString()}</p>
                  </div>
                </Link>
              ))}
            </div>
            <div className="text-center mt-8">
              <Link href="/blog" className="font-serif bg-terracotta text-white font-bold py-2 px-6 rounded-lg hover:bg-terracotta/90 transition-colors duration-300 shadow-md">
                ブログ一覧へ
              </Link>
            </div>
          </div>

          {/* Popular Blog Posts */}
          {popularPosts.length > 0 && (
            <div className="p-6 bg-white rounded-lg border border-black/5">
              <h2 className="font-serif text-3xl font-bold mb-6 text-charcoal-gray">人気記事</h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {popularPosts.map((post: any) => (
                  <Link href={`/blog/${post.slug.current}`} key={post._id} className="block bg-white rounded-lg overflow-hidden transition-shadow duration-300 group border border-black/5 hover:shadow-xl">
                    {post.mainImageUrl && (
                      <div className="overflow-hidden">
                        <Image 
                          src={urlFor(post.mainImageUrl).width(400).height(250).url()} 
                          alt={post.title} 
                          width={400}
                          height={250}
                          className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300" 
                        />
                      </div>
                    )}
                    <div className="p-4">
                      <h3 className="font-serif text-xl font-bold mb-2 text-charcoal-gray group-hover:text-terracotta transition-colors">{post.title}</h3>
                      <p className="text-charcoal-gray/70 text-sm">{new Date(post.publishedAt).toLocaleDateString()} - {post.views || 0} views</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Bottom Section - SNS & Contact (can be moved to sidebar if desired) */}
      <section className="container mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1 space-y-8"></div> {/* Empty column for alignment */}
        <div className="md:col-span-2 space-y-8">
          {/* SNS Links */}
          <div className="p-6 bg-white rounded-lg border border-black/5 text-center">
            <h2 className="font-serif text-3xl font-bold mb-4 text-charcoal-gray">フォローする</h2>
            {profile?.socialLinks && (
              <div className="flex justify-center space-x-8">
                {profile.socialLinks.map((link: any) => (
                  <a key={link.platform} href={link.url} target="_blank" rel="noopener noreferrer" className="text-charcoal-gray/70 hover:text-olive-green transition-colors text-5xl">
                    {link.platform === 'twitter' && 'X'}
                    {link.platform === 'instagram' && 'Instagram'}
                    {link.platform === 'youtube' && 'YouTube'}
                    {link.platform === 'facebook' && 'Facebook'}
                    {link.platform === 'linkedin' && 'LinkedIn'}
                    {link.platform === 'other' && '🔗'}
                  </a>
                ))}
              </div>
            )} {!profile?.socialLinks && (
              <div className="flex justify-center space-x-8">
                <a href="#" className="text-charcoal-gray/70 hover:text-olive-green transition-colors text-5xl">X</a>
                <a href="#" className="text-charcoal-gray/70 hover:text-olive-green transition-colors text-5xl">Instagram</a>
                <a href="#" className="text-charcoal-gray/70 hover:text-olive-green transition-colors text-5xl">YouTube</a>
              </div>
            )}
          </div>

          {/* Contact Info */}
          <div className="p-6 bg-white rounded-lg border border-black/5 text-center">
            <h2 className="font-serif text-3xl font-bold mb-4 text-charcoal-gray">お問い合わせ</h2>
            <p className="leading-relaxed text-lg text-charcoal-gray/90 mb-4">
              ご質問やご依頼などございましたら、お気軽にお問い合わせください。
            </p>
            {profile?.contactEmail && (
              <a href={`mailto:${profile.contactEmail}`} className="font-serif bg-olive-green text-white font-bold py-2 px-6 rounded-lg hover:bg-olive-green/90 transition-colors duration-300 shadow-lg mt-8 inline-block">
                メールで問い合わせる
              </a>
            )} {!profile?.contactEmail && (
              <a href="mailto:contact@example.com" className="font-serif bg-olive-green text-white font-bold py-2 px-6 rounded-lg hover:bg-olive-green/90 transition-colors duration-300 shadow-lg mt-8 inline-block">
                メールで問い合わせる
              </a>
            )}
          </div>

          {/* Bonus Page (Placeholder) */}
          <div className="p-6 bg-beige rounded-lg border border-black/5 text-center">
            <h2 className="font-serif text-3xl font-bold mb-4 text-charcoal-gray">特典ページ</h2>
            <p className="text-charcoal-gray/90 mb-4">限定コンテンツや特別な情報はこちら。</p>
            <Link href="/bonus" className="font-serif bg-terracotta text-white font-bold py-2 px-6 rounded-lg hover:bg-terracotta/90 transition-colors duration-300 shadow-md">
              詳細を見る
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}