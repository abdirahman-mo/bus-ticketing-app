import type { Metadata } from "next";
import "./globals.css";
import { Sidebar } from "./components/Sidebar";

export const metadata: Metadata = {
  title: "SBTBS - Bus Ticket Booking System",
  description:
    "Dashboard, buses, routes, customers, bookings, seats, and reports.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-100 text-slate-900 antialiased">
        <div className="flex min-h-screen flex-col md:flex-row">
          <Sidebar />
          <div className="flex min-w-0 flex-1 flex-col">
            <header className="border-b border-slate-300 bg-[#E9ECEF] px-6 py-3.5 shadow-xs">
              <p className="text-sm font-semibold text-slate-700">
                Welcome, System Administrator
              </p>
            </header>
            <main className="flex-1 p-6">{children}</main>
          </div>
        </div>
      </body>
    </html>
  );
}

