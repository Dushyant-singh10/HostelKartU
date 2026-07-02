import type { Metadata } from "next";
import { AppProvider } from "@/lib/context";
import AIChatAssistant from "@/components/AIChatAssistant";
import "./globals.css";

export const metadata: Metadata = {
  title: "HostelKart | Hostel Student E-Commerce Platform",
  description: "Browse products, manage seller variations, and configure catalog metadata for hostel rooms and student life.",
  referrer: "no-referrer",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col bg-background text-foreground transition-colors duration-300">
        <AppProvider>
          {children}
          <AIChatAssistant />
        </AppProvider>
      </body>
    </html>
  );
}
