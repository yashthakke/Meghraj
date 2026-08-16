import type { Metadata } from "next";
import { Inter, Source_Serif_4 } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Reading List Manager",
  description: "Track what you're reading, one page at a time.",
};

// Runs before React hydrates so the correct theme is applied immediately
// (prevents a light-mode flash for users who prefer dark mode).
const THEME_INIT_SCRIPT = `
  (function () {
    try {
      var stored = localStorage.getItem("theme");
      var prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      var theme = stored || (prefersDark ? "dark" : "light");
      if (theme === "dark") document.documentElement.classList.add("dark");
    } catch (e) {}
  })();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${sourceSerif.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              background: "rgb(var(--toast-bg))",
              color: "rgb(var(--color-paper))",
              fontSize: "0.875rem",
              borderRadius: "0.625rem",
            },
            success: { iconTheme: { primary: "#2d7a63", secondary: "#fff" } },
            error: { iconTheme: { primary: "#b02e2e", secondary: "#fff" } },
          }}
        />
      </body>
    </html>
  );
}
