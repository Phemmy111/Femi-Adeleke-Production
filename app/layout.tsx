import type { Metadata } from "next";
import { Inter, Cormorant_Garamond } from "next/font/google";
import { ClerkProvider } from '@clerk/nextjs'
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
});

export const metadata: Metadata = {
  title: "Femi Adeleke Production - Stories Worth Experiencing",
  description: "Every Voice Tells a Story. A cinematic journey into power, tradition and destiny - brought to life by Femi Adeleke Production. Professional voice recording and Yoruba film production studio.",
  keywords: ["Femi Adeleke Production", "Voice Studio", "Yoruba Films", "Voice Recording", "Audio Production", "Cinematic Storytelling", "ASÁN"],
  authors: [{ name: "Femi Adeleke Production" }],
  creator: "Femi Adeleke Production",
  publisher: "Femi Adeleke Production",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL('https://femi-adeleke-production.vercel.app'),
  openGraph: {
    title: "Femi Adeleke Production - Stories Worth Experiencing",
    description: "Every Voice Tells a Story. A cinematic journey into power, tradition and destiny - brought to life by Femi Adeleke Production.",
    url: 'https://femi-adeleke-production.vercel.app',
    siteName: 'Femi Adeleke Production',
    images: [
      {
        url: '/images/logo.png',
        width: 512,
        height: 512,
        alt: 'Femi Adeleke Production Logo',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Femi Adeleke Production - Stories Worth Experiencing',
    description: 'Every Voice Tells a Story. A cinematic journey into power, tradition and destiny.',
    images: ['/images/logo.png'],
    creator: '@FemiAdelekeProd',
  },
  icons: {
    icon: [
      { url: '/images/logo.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [
      { url: '/images/logo.png', sizes: '512x512', type: 'image/png' },
    ],
  },
  manifest: '/manifest.json',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="en" className={cormorant.variable}>
        <body className={inter.className}>{children}</body>
      </html>
    </ClerkProvider>
  );
}
