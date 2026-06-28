import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Paramount AI Command Centre",
  description: "Operations command centre for Paramount Airconditioning.",
};

// Applies the saved theme before paint so there is no flash of the wrong mode.
const themeScript = `
  try {
    var t = localStorage.getItem('paramount-theme');
    if (t === 'dark') document.documentElement.classList.add('dark');
  } catch (e) {}
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
