import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Web3Provider } from "../providers/Web3Provider";
import { ParticleBackground } from "../components/ParticleBackground";
import { Toaster } from "react-hot-toast";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "ALT-Ledger-Bank | Decentralized Banking DApp",
  description:
    "A production-grade DeFi banking platform. Deposit, borrow, and earn yield — without traditional banks. Built by Artificial Ledger Technology.",
  keywords: [
    "DeFi",
    "decentralized banking",
    "Solidity",
    "Web3",
    "Ethereum",
    "Next.js",
    "ALT-Ledger-Bank",
  ],
  openGraph: {
    title: "ALT-Ledger-Bank",
    description: "The Future of Decentralized Banking",
    type: "website",
    locale: "en_US",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans antialiased relative">
        <Web3Provider>
          <ParticleBackground />
          <main className="min-h-screen relative z-10">{children}</main>
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: "rgba(15, 32, 66, 0.95)",
                color: "#fff",
                border: "1px solid rgba(255, 255, 255, 0.1)",
                backdropFilter: "blur(12px)",
              },
            }}
          />
        </Web3Provider>
      </body>
    </html>
  );
}

