import type { ChartJsData } from "../agents/types.js";

export function runChartTool(_input?: unknown): ChartJsData {
  return {
    type: "chart",
    chartConfig: {
      type: "bar",
      data: {
        labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
        datasets: [
          {
            label: "Monthly Incidents",
            data: [12, 19, 8, 15, 22, 10],
            backgroundColor: "rgba(54, 162, 235, 0.5)",
            borderColor: "rgba(54, 162, 235, 1)",
            borderWidth: 1,
          },
        ],
      },
      options: {
        responsive: true,
        plugins: {
          legend: { position: "top" },
          title: { display: true, text: "Chart.js Bar Chart" },
        },
        scales: {
          y: { beginAtZero: true },
        },
      },
    },
  };
}
