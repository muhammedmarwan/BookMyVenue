import type { Metadata } from "next";
import "./globals.css";
import { ModalProvider } from "@/context/modal-context";
import CsrfInitializer from "@/components/csrf-initializer";
import { AuthStoreProvider } from "@/state/auth/provider";
import { getServerAuthState } from "@/state/auth/get-server-state";

export const metadata: Metadata = {
  title: "BookMyVenue",
  description: "Book venues easily",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const authState = await getServerAuthState()
  return (
    <html lang="en">
      <body className="min-h-full flex flex-col">
        <AuthStoreProvider initialState={authState}>
          <ModalProvider>
            <CsrfInitializer />
            {children}
          </ModalProvider>
        </AuthStoreProvider>
      </body>
    </html>
  );
}
