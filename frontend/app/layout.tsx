import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { Toaster } from "react-hot-toast";

// Elegant serif for headings - inspired by classic Garamond, perfect for artisan bakery
const displayFont = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

// Clean, modern sans-serif for body text - excellent readability
const bodyFont = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: "TenBaskets — Nepal's Bakery Marketplace",
  description:
    "Buy baking ingredients, tools, and bakery products. Book baking classes. Nepal's premier baking platform.",
};

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${bodyFont.variable} ${displayFont.variable} antialiased`}
      >
        <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
            <AuthProvider>
              <CartProvider>
                {children}
                <Toaster
                position="top-right"
                toastOptions={{
                  duration: 4000,
                  style: {
                    background: "#2D0C19",
                    color: "#FFF6F8",
                    borderRadius: "0.75rem",
                    border: "1px solid #64263E",
                    boxShadow: "0 4px 16px -2px rgba(16,4,10,0.10)",
                  },
                  success: {
                    iconTheme: { primary: "#B9653F", secondary: "#2D0C19" },
                  },
                  error: {
                    iconTheme: { primary: "#b04040", secondary: "#2D0C19" },
                  },
                }}
              />
              </CartProvider>
            </AuthProvider>
        </GoogleOAuthProvider>
      </body>
    </html>
  );
}
