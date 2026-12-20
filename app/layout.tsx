import type { Metadata } from 'next';
import { Anton, Cinzel, Inter } from 'next/font/google';
import './globals.css';

const anton = Anton({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-anton',
});

const cinzel = Cinzel({
  weight: ['500', '700'],
  subsets: ['latin'],
  variable: '--font-cinzel',
});

const inter = Inter({
  weight: ['300', '400', '500', '600', '700'],
  subsets: ['latin'],
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: 'SPECTRALBUNNY // Art, Writing, Code & Tactical Archive',
  description: 'Digital Artist (VGen), Writer, Full-Stack Developer & Character Creator.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${anton.variable} ${cinzel.variable} ${inter.variable} scroll-smooth`}
    >
      <body className="bg-[#050608] text-[#f0ede6] antialiased selection:bg-[#f0ede6] selection:text-[#050608]">
        {children}
      </body>
    </html>
  );
}