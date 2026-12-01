import Header from '@/components/header'
import { Suspense } from 'react';


export default function PrivatePageLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="bg-white">
      <Suspense fallback={<div className="h-16" />}>
        <Header />
      </Suspense>
      <main
        className="bg-white pt-16 bg-red-400 max-w-7xl mx-auto px-10"
      >
        {children}
      </main>
    </div>
  );
}
