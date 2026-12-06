import { Plus_Jakarta_Sans } from 'next/font/google';
import Toaster from '@/components/Toaster';
import './globals.css';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
  display: 'swap',
});

export const metadata = {
  title: { default: 'Dental Sintara', template: '%s | Dental Sintara' },
  description: 'Booking dokter gigi, antrean, rekam medis, dan apotek klinik Dental Sintara dalam satu sistem.',
  icons: { icon: '/images/logo.png' },
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" data-scroll-behavior="smooth" className={` ${jakarta.variable} scroll-smooth`}>
      <body className="font-sans">
        <Toaster>{children}</Toaster>
      </body>
    </html>
  );
}
