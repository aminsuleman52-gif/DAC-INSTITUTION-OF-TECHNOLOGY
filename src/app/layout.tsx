import type { Metadata } from 'next';
import '@/styles/globals.css';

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

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-[#061322] text-slate-100 antialiased min-h-screen flex flex-col">
        {children}
      </body>
    </html>
  );
}
