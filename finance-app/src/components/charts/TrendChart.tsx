"use client";

import "@/components/charts/chart-setup";
import { Bar } from "react-chartjs-2";
import { formatCurrency } from "@/lib/utils";

export default function TrendChart({
  labels,
  income,
  expense,
  currency,
}: {
  labels: string[];
  income: number[];
  expense: number[];
  currency: string;
}) {
  const chartData = {
    labels,
    datasets: [
      {
        label: "Pemasukan",
        data: income,
        backgroundColor: "#4E9A6B",
        borderRadius: 4,
        maxBarThickness: 22,
      },
      {
        label: "Pengeluaran",
        data: expense,
        backgroundColor: "#B5533C",
        borderRadius: 4,
        maxBarThickness: 22,
      },
    ],
  };

  return (
    <Bar
      data={chartData}
      options={{
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            ticks: { color: "#8993A3", font: { size: 11 } },
            grid: { color: "rgba(42,49,58,0.5)" },
          },
          y: {
            ticks: {
              color: "#8993A3",
              font: { size: 10 },
              callback: (val) => formatCurrency(Number(val), currency).replace(/,00$/, ""),
            },
            grid: { color: "rgba(42,49,58,0.5)" },
          },
        },
        plugins: {
          legend: {
            position: "bottom",
            labels: { color: "#8993A3", boxWidth: 10, boxHeight: 10, font: { size: 11 } },
          },
          tooltip: {
            backgroundColor: "#0E1116",
            borderColor: "#2A313C",
            borderWidth: 1,
            titleColor: "#F4F1E8",
            bodyColor: "#F4F1E8",
            callbacks: {
              label: (ctx) => `${ctx.dataset.label}: ${formatCurrency(Number(ctx.raw), currency)}`,
            },
          },
        },
      }}
    />
  );
}
