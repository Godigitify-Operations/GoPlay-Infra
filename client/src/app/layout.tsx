import type { Metadata } from "next";
import {
  Bricolage_Grotesque,
  Figtree,
  Fustat,
  Plus_Jakarta_Sans,
  Sevillana,
} from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { getSiteUrl, site } from "@/config/site";
import { cn } from "@/lib/utils";

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta-sans",
  subsets: ["latin"],
});

const bricolageGrotesque = Bricolage_Grotesque({
  variable: "--font-bricolage-grotesque",
  subsets: ["latin"],
});

const fustat = Fustat({
  variable: "--font-fustat",
  subsets: ["latin"],
});

const sevillana = Sevillana({
  variable: "--font-sevillana",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: {
    default: site.name,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  openGraph: {
    type: "website",
    siteName: site.name,
    title: site.name,
    description: site.description,
    url: site.url,
  },
  twitter: {
    card: "summary_large_image",
    title: site.name,
    description: site.description,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "h-full",
        "antialiased",
        figtree.variable,
        plusJakartaSans.variable,
        bricolageGrotesque.variable,
        fustat.variable,
        sevillana.variable,
        "font-sans",
      )}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{
              var d=document.documentElement;
              if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
              d.classList.add('motion-ok');
              setTimeout(function(){ if(!window.__revealReady) d.classList.remove('motion-ok'); }, 2500);
            }catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col font-sans">
        {children}
        <Toaster position="top-right" />
      </body>
    </html>
  );
}
