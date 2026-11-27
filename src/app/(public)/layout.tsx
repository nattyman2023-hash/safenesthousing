import { CookieConsent } from '@/components/CookieConsent';
import { PublicFooter } from '@/components/PublicFooter';
import { PublicHeader, QuickExit } from '@/components/PublicHeader';

export default function PublicLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>
    <PublicHeader />
    <div id="main" tabIndex={-1}>{children}</div>
    <PublicFooter />
    <QuickExit />
    <CookieConsent />
  </>;
}
