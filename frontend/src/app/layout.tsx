import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/components/ThemeProvider';
import { Snowfall } from '@/components/Snowfall';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
});

export const metadata: Metadata = {
  title:
    '30 days Techno-Intellect Challenge To Empower/Innovate/Create For Frontier Andhra Pradesh | RGUKT-AP',
  description:
    '30 days Techno-Intellect Challenge To Empower/Innovate/Create For Frontier Andhra Pradesh. A first initiative of RGUKT-AP University Centre for Innovation and Frontier Technologies (UCIFT), Amaravati Quantum Valley, Medha Towers, Vijayawada.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FFFFFF' },
    { media: '(prefers-color-scheme: dark)', color: '#0B0F19' },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={plusJakartaSans.variable}>
      <body className="font-sans antialiased min-h-screen bg-canvas text-ink selection:bg-brand/15 selection:text-ink">
        <ThemeProvider>
          <Snowfall />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
