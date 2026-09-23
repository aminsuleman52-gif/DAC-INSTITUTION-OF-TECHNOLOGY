import type { Metadata } from 'next';
import '@/styles/globals.css';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { FloatingAgentWidget } from '@/components/ai/FloatingAgentWidget';
import { AppProviders } from '@/components/providers/AppProviders';

export const metadata: Metadata = {
  title: 'DITRI Digital Campus | DAC Institute of Technology, Research and Innovation',
  description: "Building Africa's Next Generation of Technology Leaders. Research • Innovation • Transformation.",
  icons: {
    icon: [
      { url: '/branding/dac-logo.png', sizes: '32x32', type: 'image/png' },
      { url: '/branding/dac-logo.png', sizes: '192x192', type: 'image/png' },
    ],
    shortcut: '/branding/dac-logo.png',
    apple: '/branding/dac-logo.png',
  },
};

export default function LocaleLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AppProviders>
      <div className="min-h-screen flex flex-col bg-[#061322] text-slate-100 antialiased">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <FloatingAgentWidget />
      </div>
    </AppProviders>
  );
}