import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Brightboard — Find work that moves you',
  description: 'A thoughtful place to discover your next opportunity.',
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
