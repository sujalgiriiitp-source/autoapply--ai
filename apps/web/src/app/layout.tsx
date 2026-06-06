import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AutoApply AI — Ek profile. Koi bhi form. Ek click mein.',
  description: 'AutoApply AI helps Indian students fill scholarship, job, and admission forms in one click. Create your profile once, install the Chrome Extension, and auto-fill any web form instantly.',
  keywords: ['scholarship', 'auto fill', 'form filler', 'NSP', 'Indian students', 'chrome extension', 'AutoApply'],
  authors: [{ name: 'AutoApply AI' }],
  openGraph: {
    title: 'AutoApply AI — Fill Any Form in One Click',
    description: 'Stop wasting time on repetitive forms. AutoApply AI auto-fills scholarships, jobs, and admissions forms for Indian students.',
    type: 'website',
    locale: 'en_IN',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5" />
        <meta name="theme-color" content="#1D9E75" />
      </head>
      <body className="min-h-screen bg-white antialiased">
        {children}
      </body>
    </html>
  );
}
