'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { urlFor } from '../../lib/sanity';

export default function SearchPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(searchTerm);

  // 検索語のデバウンス処理
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 500); // 500msのデバウンス

    return () => {
      clearTimeout(timer);
    };
  }, [searchTerm]);

  // デバウンスされた検索語が変更されたら結果をフェッチ
  useEffect(() => {
    if (debouncedSearchTerm) {
      setLoading(true);
      fetch(`/api/search?q=${debouncedSearchTerm}`)
        .then((res) => res.json())
        .then((data) => {
          setSearchResults(data);
          setLoading(false);
        })
        .catch((error) => {
          console.error('Error fetching search results:', error);
          setLoading(false);
        });
    } else {
      setSearchResults([]);
    }
  }, [debouncedSearchTerm]);

  return (
    <div className="container mx-auto py-12 px-4">
      <h1 className="font-serif text-4xl font-bold text-center mb-8 text-charcoal-gray">記事を検索</h1>
      <div className="max-w-xl mx-auto mb-12">
        <input
          type="text"
          placeholder="キーワードを入力..."
          className="w-full p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-terracotta text-lg"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {loading && <p className="text-center text-charcoal-gray/70">検索中...</p>}

      {searchResults.length === 0 && debouncedSearchTerm && !loading && (
        <p className="text-center text-charcoal-gray/70">「{debouncedSearchTerm}」に一致する記事は見つかりませんでした。</p>
      )}

      {searchResults.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {searchResults.map((post: any) => (
            <Link href={`/blog/${post.slug.current}`} key={post._id} className="block bg-white rounded-lg overflow-hidden transition-shadow duration-300 group border border-black/5 hover:shadow-xl">
              {post.mainImageUrl && (
                <div className="overflow-hidden relative h-48">
                  <Image
                    src={urlFor(post.mainImageUrl).width(400).height(250).url()}
                    alt={post.title}
                    fill
                    style={{objectFit: 'cover'}}
                    className="group-hover:scale-105 transition-transform duration-300"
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
      )}
    </div>
  );
}
