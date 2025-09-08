'use client';

import { useState } from 'react';
import Link from 'next/link';

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function MobileMenu({ isOpen, onClose }: MobileMenuProps) {
  return (
    <div
      className={`fixed inset-0 bg-pale-cream z-40 transform ${
        isOpen ? 'translate-x-0' : 'translate-x-full'
      } transition-transform duration-300 ease-in-out md:hidden`}
    >
      <div className="flex justify-end p-6">
        <button onClick={onClose} className="text-charcoal-gray">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-8 w-8"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>
      <nav className="flex flex-col items-center space-y-8 text-2xl font-serif mt-12">
        <Link href="/" className="text-charcoal-gray hover:text-olive-green transition-colors" onClick={onClose}>
          ホーム
        </Link>
        <Link href="/blog" className="text-charcoal-gray hover:text-olive-green transition-colors" onClick={onClose}>
          ブログ
        </Link>
        <Link href="/search" className="text-charcoal-gray hover:text-olive-green transition-colors" onClick={onClose}>
          検索
        </Link>
      </nav>
    </div>
  );
}