import type React from "react"
import type { Metadata } from "next"
import { Instrument_Sans, Newsreader, JetBrains_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"

import { Suspense } from "react"
import { Toaster } from "sonner"
import { ThemeProvider } from "@/components/providers/theme-provider"
import "./globals.css"

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
})

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
})

export const metadata: Metadata = {
  title: "PickUpNow — Municipal Issue Reporting",
  description: "Report and track civic waste and neighborhood maintenance issues in real time.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`font-sans antialiased bg-[#F6F4EF] text-[#141A16] ${instrumentSans.variable} ${newsreader.variable} ${jetbrainsMono.variable}`}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} storageKey="civicx-theme">
          <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-[#F6F4EF] text-[#57605A] text-sm">Loading...</div>}>
            {children}
          </Suspense>
          <Toaster position="top-right" richColors />
          <Analytics />
        </ThemeProvider>
      </body>
    </html>
  )
}
