import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Japanese Hotel Booking - For Mongolian Users',
  description: 'Find and book the best hotels in Japan',
  appleWebApp: { capable: true, title: 'JapanStay', statusBarStyle: 'default' },
  formatDetection: { telephone: false }, // iPhone үнэ, хаягийг утасны дугаар гэж андуурахаас сэргийлнэ
};

export const viewport: Viewport = {
  themeColor: '#1e40af',
  viewportFit: 'cover', // iPhone-ийн дэлгэцийг бүтэн ашиглах
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="mn" suppressHydrationWarning>
      <body className="min-h-screen bg-gray-50" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
