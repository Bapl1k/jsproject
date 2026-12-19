import { useEffect } from 'react';

import { LoginCard } from './components/LoginCard';
import { SiteFooter } from './components/SiteFooter';
import { SiteHeader } from './components/SiteHeader';
import { Snowflakes } from './components/Snowflakes';
import { useAuthStore } from './store/authStore';

export default function App() {
  const restore = useAuthStore((state) => state.restore);

  useEffect(() => {
    restore();
  }, [restore]);

  return (
    <>
      <Snowflakes />
      <SiteHeader />
      <main className="page-main">
        <LoginCard />
      </main>
      <SiteFooter />
    </>
  );
}
