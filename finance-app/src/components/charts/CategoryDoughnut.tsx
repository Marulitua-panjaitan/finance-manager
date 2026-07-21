"use client";

import "@/components/charts/chart-setup";
import { Doughnut } from "react-chartjs-2";
import { formatCurrency } from "@/lib/utils";

export default function CategoryDoughnut({
  data,
  currency,
}: {
  data: { label: string; value: number; color: string }[];
  currency: string;
}) {
  if (data.length === 0) {
    return (
      <div className="flex h-56 items-center justify-center text-sm text-ink50">
        Belum ada transaksi pengeluaran bulan ini.
      </div>
    );
  }

  const chartData = {
    labels: data.map((d) => d.label),
    datasets: [
      {
        data: data.map((d) => d.value),
        backgroundColor: data.map((d) => d.color),
        borderColor: "#161B22",
        borderWidth: 2,
        hoverOffset: 6,
      },
    ],
  };

  return (
    <Doughnut
      data={chartData}
      options={{
        cutout: "68%",
        plugins: {
          legend: {
            position: "bottom",
            labels: { color: "#8993A3", boxWidth: 10, boxHeight: 10, font: { size: 11 }, padding: 14 },
          },
          tooltip: {
            backgroundColor: "#0E1116",
            borderColor: "#2A313C",
            borderWidth: 1,
            titleColor: "#F4F1E8",
            bodyColor: "#F4F1E8",
            callbacks: {
              label: (ctx) => `${ctx.label}: ${formatCurrency(Number(ctx.raw), currency)}`,
            },
          },
        },
      }}
    />
  );
}
