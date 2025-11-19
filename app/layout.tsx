import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Garden Design Questionnaire",
  description: "Discover your perfect garden through AI-powered questions",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
