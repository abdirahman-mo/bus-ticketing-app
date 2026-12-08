import Link from "next/link";
import { Suspense } from "react";
import { getDbPool } from "@/lib/db";

interface StatsRow {
  total_bookings: number;
  total_buses: number;
  total_routes: number;
  total_seats: number;
  total_customers: number;
  total_earnings: string;
}

async function DashboardCards() {
  const pool = getDbPool();

  const res = await pool.query<StatsRow>(
    "SELECT " +
      "(SELECT COUNT(*)::int FROM booking) AS total_bookings, " +
      "(SELECT COUNT(*)::int FROM bus) AS total_buses, " +
      "(SELECT COUNT(*)::int FROM route) AS total_routes, " +
      "(SELECT COALESCE(SUM(total_seats), 0)::int FROM bus) AS total_seats, " +
      "(SELECT COUNT(*)::int FROM customer) AS total_customers, " +
      "(SELECT COALESCE(SUM(CASE WHEN LOWER(COALESCE(status, \x27confirmed\x27)) <> \x27cancelled\x27 THEN COALESCE(fare_paid, 0) ELSE 0 END), 0)::text FROM booking) AS total_earnings"
  );

  const stats = res.rows[0] || {
    total_bookings: 0,
    total_buses: 0,
    total_routes: 0,
    total_seats: 0,
    total_customers: 0,
    total_earnings: "0",
  };

  const cards = [
    {
      title: "Bookings",
      label: "Total Bookings",
      value: String(stats.total_bookings),
      href: "/bookings",
      headerBg: "bg-[#2176FF]",
    },
    {
      title: "Buses",
      label: "Total Buses",
      value: String(stats.total_buses),
      href: "/buses",
      headerBg: "bg-[#2B3440]",
    },
    {
      title: "Routes",
      label: "Total Routes",
      value: String(stats.total_routes),
      href: "/routes",
      headerBg: "bg-[#D9383A]",
    },
    {
      title: "Seats",
      label: "Total Seats",
      value: String(stats.total_seats),
      href: "/seats",
      headerBg: "bg-[#3B322C]",
    },
    {
      title: "Customers",
      label: "Total Customers",
      value: String(stats.total_customers),
      href: "/customers",
      headerBg: "bg-[#212529]",
    },
    {
      title: "Earnings",
      label: "Total Earnings",
      value: Number(stats.total_earnings).toFixed(2),
      href: "/reports",
      headerBg: "bg-[#198754]",
    },
  ];

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <div
          key={card.title}
          className="overflow-hidden rounded border border-slate-200 bg-white shadow-sm"
        >
          <div className={card.headerBg + " px-4 py-2 text-center text-sm font-semibold text-white"}>
            {card.title}
          </div>
          <div className="flex items-center justify-between px-5 py-5">
            <div>
              <p className="text-3xl font-bold text-slate-800">{card.value}</p>
              <p className="mt-1 text-xs font-medium text-slate-500">{card.label}</p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded bg-slate-100 text-lg font-bold text-slate-600">
              {card.title.slice(0, 1)}
            </div>
          </div>
          <Link
            href={card.href}
            className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            <span>View More</span>
            <span>-&gt;</span>
          </Link>
        </div>
      ))}
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-3">
        <h1 className="text-xl font-bold text-slate-800">Dashboard</h1>
      </div>

      <Suspense
        fallback={
          <div className="rounded border border-slate-200 bg-white p-6 text-sm text-slate-500">
            Loading dashboard statistics...
          </div>
        }
      >
        <DashboardCards />
      </Suspense>
    </div>
  );
}

