import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';

import { getServerSession } from 'next-auth';
import SessionProvider from '@/components/SessionProvider';
import Providers from '@/components/Providers';

const inter = Inter({ subsets: ['latin'] });


export const metadata: Metadata = {
  title: 'Laundry Mate',
  description: 'A Laundry Booking Application',
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {

  const session = await getServerSession();

  return (
      <html lang="en">
        <body className={inter.className}>
          <SessionProvider session={session}>
            <Providers>
              {children}
            </Providers>
          </SessionProvider>  
        </body>
      </html>
  );
}
