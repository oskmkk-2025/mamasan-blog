import { Inter } from 'next/font/google'
import './globals.css'
import Header from '../components/Header';
import Footer from '../components/Footer';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
})

export const metadata = {
  title: 'ひーちmamasan 公式サイト兼ブログ',
  description: 'ひーちmamasanの公式サイト兼ブログです。',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ja" className={`${inter.variable}`}>
      <body className="bg-background text-foreground font-sans flex flex-col min-h-screen">
        <Header />
        <main className="flex-grow pt-16">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  )
}