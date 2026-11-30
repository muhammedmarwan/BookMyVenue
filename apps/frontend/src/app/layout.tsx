import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { ModalProvider } from "@/context/modal-context";
import CsrfInitializer from "@/components/csrf-initializer";
import { AuthStoreProvider } from "@/state/auth/provider";
import { getServerAuthState } from "@/state/auth/get-server-state";
import AuthModal from "@/app/(main)/_auth/components/auth-modal";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
  weight: ["300", "400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "BookMyVenue — Luxury Weddings, Banquets & Premium Event Spaces",
  description: "Discover and reserve handpicked luxury wedding venues, heritage estates, grand banquets, and premier event spaces.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const authState = await getServerAuthState();
  return (
    <html lang="en" className={`${plusJakartaSans.variable}`}>
      <body className="min-h-full flex flex-col font-sans bg-background text-foreground selection:bg-accent/20 selection:text-foreground">
        <AuthStoreProvider initialState={authState}>
          <ModalProvider>
            <CsrfInitializer />
            <AuthModal />
            {children}
          </ModalProvider>
        </AuthStoreProvider>
      </body>
    </html>
  );
}
