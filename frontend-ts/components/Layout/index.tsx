import { useState, useEffect, ReactNode } from 'react';
import Header from './Header';
import Footer from './Footer';
import Head from 'next/head';

interface LayoutProps {
  children: ReactNode;
}

/**
 * Layout component wrapping all pages
 */
const Layout = ({ children }: LayoutProps) => {
  const [mounted, setMounted] = useState(false);

  // When mounted on client, now we can render
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <>
      <Head>
        <title>VND Token - Đồng Tiền Số Việt Nam</title>
        <meta name="description" content="VND Token là một dự án tiền mã hóa được xây dựng trên nền tảng Ethereum, tuân theo chuẩn ERC-20." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-grow">
          {children}
        </main>
        <Footer />
      </div>
    </>
  );
};

export default Layout;
