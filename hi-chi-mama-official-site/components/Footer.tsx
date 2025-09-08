import Link from 'next/link';

const Footer = () => {
  return (

<footer className="bg-muted text-muted-foreground mt-20 border-t border-gray-200">
      <div className="container mx-auto px-6 py-10">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="text-center md:text-left mb-6 md:mb-0">
            <p className="text-lg font-bold text-foreground">ひーちmamasan</p>
            <p className="text-sm mt-1">&copy; 2025 All Rights Reserved.</p>
            <div className="mt-4">
              <Link href="/sitemap" className="text-sm hover:text-primary transition-colors">サイトマップ</Link>
            </div>
          </div>
          <div className="flex justify-center space-x-6">
            <a href="#" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors text-2xl">X</a>
            <a href="#" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors text-2xl">Instagram</a>
            <a href="#" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors text-2xl">YouTube</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;