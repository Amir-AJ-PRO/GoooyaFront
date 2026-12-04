import { Suspense } from 'react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import AiWidget from '@/components/aiwidget/AiWidget';
import NavigationProgress from '@/components/common/NavigationProgress';
import SiteViewTracker from '@/components/analytics/SiteViewTracker';

export default function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="max-w-full overflow-x-clip bg-[#E0E0E0]">
      <Suspense fallback={null}>
        <NavigationProgress />
      </Suspense>
      <SiteViewTracker />
      <Header />
      <main className="min-w-0 flex-1 overflow-x-clip">
        {children}
      </main>
      <Footer />
      <div className="fixed bottom-0 right-0 z-50">
        <AiWidget />
      </div>
    </div>
  );
}
