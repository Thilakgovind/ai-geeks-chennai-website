import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Header } from "@/components/Header";
import { HamburgerMenu } from "@/components/HamburgerMenu";
import { HeaderTitleProvider } from "@/components/HeaderTitleContext";
import { Footer } from "@/components/Footer";
import { SiteJsonLd } from "@/components/SiteJsonLd";
import { BootPreloaderRelease } from "@/components/motion/BootPreloaderRelease";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { ScrollCueController } from "@/components/motion/ScrollCue";
import { ScrollProgress } from "@/components/motion/ScrollProgress";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { FavoritesProvider } from "@/components/favorites/FavoritesProvider";
import { HallAvailability } from "@/components/halls/HallAvailability";
import { PushPrompt } from "@/components/push/PushPrompt";
import { CtaTracker } from "@/components/CtaTracker";
import { CrosswordPreloader } from "@/components/CrosswordPreloader";
import { InternalAccessProvider } from "@/components/providers/InternalAccessProvider";
import CommandPalette from "@/components/layout/CommandPalette";
import { siteConfig, uiCopy } from "@/site.config";
import { OG_IMAGE, siteDescription } from "@/lib/seo";
import "./globals.css";
import "./community-colors.css";

const GOOGLE_SANS_CSS =
  "https://fonts.googleapis.com/css2?family=Google+Sans:opsz,wght@17..18,400..700&display=swap";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: siteConfig.chapter, template: `%s · ${siteConfig.shortName}` },
  description: siteDescription,
  openGraph: {
    siteName: siteConfig.chapter,
    images: [OG_IMAGE],
    locale: "en_IN",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
  appleWebApp: { title: siteConfig.shortName },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#000000",
  colorScheme: "dark",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-IN" suppressHydrationWarning className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-ink text-paper" suppressHydrationWarning>
        <a href="#main" className="skip-link">
          {uiCopy.common.skipToContent}
        </a>
        <noscript>
          <style>{`#boot-preloader{display:none!important}`}</style>
        </noscript>
        <SiteJsonLd />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href={GOOGLE_SANS_CSS} />
        <link rel="preconnect" href="https://api.fontshare.com" />
        <link rel="preconnect" href="https://cdn.fontshare.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href="https://api.fontshare.com/v2/css?f%5B%5D=cabinet-grotesk%401&display=swap" />
        <link rel="stylesheet" href="https://api.fontshare.com/v2/css?f%5B%5D=satoshi%401&display=swap" />
        <style
          dangerouslySetInnerHTML={{
            __html: `#boot-preloader{position:fixed;inset:0;z-index:995;display:flex;align-items:center;justify-content:center;background:#fff;contain:layout paint}#boot-preloader .boot-dots{position:relative;width:min(82vw,720px);aspect-ratio:1728/535}#boot-preloader .boot-dot-slot{position:absolute;top:49.813%;width:9.086%;aspect-ratio:1;transform:translate(-50%,-50%)}#boot-preloader .boot-dot-slot:nth-child(1){left:24.045%}#boot-preloader .boot-dot-slot:nth-child(2){left:41.348%}#boot-preloader .boot-dot-slot:nth-child(3){left:58.651%}#boot-preloader .boot-dot-slot:nth-child(4){left:75.955%}#boot-preloader .boot-dot{width:100%;height:100%;border-radius:50%;will-change:transform;animation:boot-bounce 1.25s ease-in-out infinite}#boot-preloader .boot-dot-slot:nth-child(2) .boot-dot{animation-delay:.12s}#boot-preloader .boot-dot-slot:nth-child(3) .boot-dot{animation-delay:.24s}#boot-preloader .boot-dot-slot:nth-child(4) .boot-dot{animation-delay:.36s}@keyframes boot-bounce{0%,45%,100%{transform:translate3d(0,0,0)}22%{transform:translate3d(0,-20%,0)}}#boot-lite-prompt{position:absolute;left:50%;bottom:max(3.75rem,calc(env(safe-area-inset-bottom,0px) + 2.5rem));transform:translateX(-50%);display:none;flex-direction:column;align-items:center;gap:.5rem;width:min(88vw,340px);padding:.75rem 1rem;border:1px solid rgba(0,0,0,.2);border-radius:1rem;background:#fff;text-align:center}#boot-lite-prompt .msg{margin:0;font-family:ui-sans-serif,system-ui,sans-serif;font-size:.875rem;line-height:1.35;color:rgba(0,0,0,.8)}#boot-lite-prompt .row{display:flex;gap:1rem}#boot-lite-prompt button{background:none;border:0;padding:0;font-family:ui-sans-serif,system-ui,sans-serif;font-size:.75rem;font-weight:600;text-transform:uppercase;letter-spacing:.06em;color:#000;cursor:pointer}#boot-lite-prompt button.dismiss{font-weight:500;color:rgba(0,0,0,.6)}html.boot-lite-prompt-open #boot-lite-prompt{display:flex}html.no-boot #boot-preloader,html.boot-done #boot-preloader{display:none}@media(prefers-reduced-motion:reduce){#boot-preloader{display:none}}`,
          }}
        />
        <Script id="intro-bridge" strategy="beforeInteractive">
          {`(function(){try{var ua=navigator.userAgent;var bot=/Googlebot|Google-InspectionTool|AdsBot-Google|Storebot-Google|GoogleOther|bingbot|BingPreview|DuckDuckBot|Slurp|YandexBot|facebookexternalhit|Twitterbot|LinkedInBot|Applebot|Chrome-Lighthouse|GPTBot|ClaudeBot|Bytespider|CCBot/i.test(ua);var p=new URLSearchParams(location.search).get('lite');var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;var s=localStorage.getItem('devfest-lite');var lite=p==='1'||(p!=='0'&&(s==='1'||(s!=='0'&&reduce)));var home=location.pathname==='/'||location.pathname==='';if(bot||reduce||lite||!home){document.documentElement.classList.add('no-boot');}if(lite){document.documentElement.classList.add('lite');}}catch(e){}})();`}
        </Script>
        <div id="boot-preloader">
          <div className="boot-dots" aria-hidden="true">
            <div className="boot-dot-slot">
              <div className="boot-dot" style={{ background: "#dafaff" }} />
            </div>
            <div className="boot-dot-slot">
              <div className="boot-dot" style={{ background: "#82ddff" }} />
            </div>
            <div className="boot-dot-slot">
              <div className="boot-dot" style={{ background: "#4195e3" }} />
            </div>
            <div className="boot-dot-slot">
              <div className="boot-dot" style={{ background: "#173a72" }} />
            </div>
          </div>
          <div id="boot-lite-prompt">
            <p className="msg">{uiCopy.loader.litePromptBody}</p>
            <div className="row">
              <button type="button" id="boot-lite-accept">
                {uiCopy.loader.litePromptAcceptLabel}
              </button>
              <button type="button" id="boot-lite-dismiss" className="dismiss">
                {uiCopy.loader.litePromptDismissLabel}
              </button>
            </div>
          </div>
        </div>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var r=document.documentElement;if(r.classList.contains('no-boot'))return;var dismissed=0;try{dismissed=sessionStorage.getItem('devfest-lite-prompt-dismissed')==='1'}catch(e){}var t=setTimeout(function(){if(!dismissed&&!r.classList.contains('boot-done')&&!r.classList.contains('no-boot'))r.classList.add('boot-lite-prompt-open')},4000);var a=document.getElementById('boot-lite-accept');if(a)a.addEventListener('click',function(){try{localStorage.setItem('devfest-lite','1')}catch(e){}var u=new URL(location.href);u.searchParams.set('lite','1');location.href=u.href});var d=document.getElementById('boot-lite-dismiss');if(d)d.addEventListener('click',function(){clearTimeout(t);r.classList.remove('boot-lite-prompt-open');try{sessionStorage.setItem('devfest-lite-prompt-dismissed','1')}catch(e){}});})();`,
          }}
        />
        <BootPreloaderRelease />
        <HallAvailability />
        <InternalAccessProvider>
          <AuthProvider>
            <PushPrompt />
            <FavoritesProvider>
              <HeaderTitleProvider>
                <MotionProvider>
                  <CtaTracker />
                  <CrosswordPreloader />
                  <Header />
                  <HamburgerMenu />
                  <main id="main" className="flex-1">
                    {children}
                  </main>
                  <CommandPalette />
                  <Footer />
                  <ScrollCueController />
                  <ScrollProgress />
                </MotionProvider>
              </HeaderTitleProvider>
            </FavoritesProvider>
          </AuthProvider>
        </InternalAccessProvider>
      </body>
    </html>
  );
}
