import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ReduxProvider } from "../store/ReduxProvider";
import ToastMessage from "@/components/common/ToastMessage";
import PermissionSyncProvider from "@/components/common/PermissionSyncProvider";
import PermissionDebugger from "@/components/common/PermissionDebugger/PermissionDebugger";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Finloc",
  description: "Professional lien management and processing system",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <ReduxProvider>
          
              <PermissionSyncProvider>
                  {children}
                <ToastMessage />
              {/* <PermissionDebugger /> */}
            </PermissionSyncProvider>
         
        </ReduxProvider>
      </body>
    </html>
  );
}
