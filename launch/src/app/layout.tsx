import type { Metadata, Viewport } from 'next';
import { Inter, Orbitron } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
});

const orbitron = Orbitron({
  subsets: ['latin'],
  weight: ['500', '700', '900'],
  variable: '--font-display',
  display: 'swap',
});

export const metadata: Metadata = {
  title:
    '30 days Techno-Intellect Challenge To Empower/Innovate/Create For Frontier Andhra Pradesh | Official Launch',
  description:
    'The official website launch ceremony for the 30 days Techno-Intellect Challenge To Empower/Innovate/Create For Frontier Andhra Pradesh, a first initiative of RGUKT-AP UCIFT, Amaravati Quantum Valley, Medha Towers, Vijayawada.',
};

export const viewport: Viewport = {
  themeColor: '#05070f',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${orbitron.variable}`}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
