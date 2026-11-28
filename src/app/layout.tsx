import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { ProofPathProvider } from '@/context/ProofPathContext';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { ContributeModal } from '@/components/ContributeModal';
import { CreateProjectModal } from '@/components/CreateProjectModal';
import { WalletModal } from '@/components/WalletModal';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'ProofPath — Transparent Community Funding',
  description:
    'Discover community projects, follow their progress, and see the evidence behind the impact.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-[#F7F8F5] text-[#202923]">
        <ProofPathProvider>
          <Suspense fallback={<div className="h-16 border-b border-[#E4E9E2] bg-white" />}>
            <Navbar />
          </Suspense>
          <main className="flex-1">{children}</main>
          <Footer />
          <ContributeModal />
          <CreateProjectModal />
          <WalletModal />
        </ProofPathProvider>
      </body>
    </html>
  );
}
