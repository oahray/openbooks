import type { Metadata } from "next";
import { Geist_Mono, Inter, Manrope } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/ThemeProvider";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "OpenBooks",
  description: "Your Community Budget Tracker ",
  icons: {
    icon: [{ url: "/favicon.ico", type: "image/ico" }],
    shortcut: [{ url: "/favicon.ico", type: "image/ico" }],
    apple: [{ url: "/brand/openbooks-mark.svg", type: "image/svg+xml" }],
  },
};

// First paint: force light on public routes only (see `isPublicLightRoute` in `lib/public-light-routes.ts`).
const themeScript = `
(function() {
  try {
    var path = window.location.pathname;
    if (
      path === '/' ||
      path === '' ||
      path === '/tour' ||
      path === '/demo' ||
      path.indexOf('/auth') === 0 ||
      path.indexOf('/accept-invite') === 0
    ) {
      document.documentElement.classList.remove('dark');
      return;
    }
  } catch (e) {}
  var t = localStorage.getItem('theme');
  var r = t === 'dark' || (t !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.classList.toggle('dark', r);
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body
        className={`${inter.variable} ${manrope.variable} ${geistMono.variable} font-sans antialiased`}
      >
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
