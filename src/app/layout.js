import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {

  title: "Reserva de Canchas",
  description: "Sistema de reserva de canchas deportivas",
};

export default function RootLayout({ children }) {

  return (

    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >

      <body className="min-h-full flex flex-col bg-[var(--background)] text-[var(--foreground)]">

        <AuthProvider>

          <Navbar />

          {/* CONTENIDO */}

          <main className="flex-1">

            {children}

          </main>

        </AuthProvider>

      </body>

    </html>
  );
}