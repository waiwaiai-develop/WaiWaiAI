import type { Metadata } from 'next';
import localFont from 'next/font/local';
import Voyage from '@/components/voyage/Voyage';

const mincho = localFont({
  src: '../../components/voyage/noto-serif-jp.woff2',
  weight: '500',
  display: 'swap',
  variable: '--voyage-mincho',
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  title: 'ホヌと巡る、AIの開発体験',
  description: 'ハワイの海を旅しながら、WaiWai AIの業務デモや開発事例を体験できます。',
  alternates: { canonical: '/voyage' },
};

export default function VoyagePage() {
  return (
    <div className={mincho.variable}>
      <Voyage />
    </div>
  );
}
