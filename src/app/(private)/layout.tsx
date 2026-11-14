import Header from '@/components/header'


export default function PrivatePageLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="bg-white">
      <Header />
      <main
        className="bg-white pt-16 bg-red-400 max-w-7xl mx-auto px-10"
      >
        {children}
      </main>
    </div>
  );
}
