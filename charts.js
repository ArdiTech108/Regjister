// Advanced Charts for FinancPro

class FinancProCharts {
  constructor() {
    this.charts = {};
    this.initCharts();
  }

  initCharts() {
    if (document.getElementById("yearlyChart")) {
      this.createYearlyChart();
    }

    if (document.getElementById("statusChart")) {
      this.createStatusChart();
    }

    if (document.getElementById("monthlyChart")) {
      this.createMonthlyChart();
    }
  }

  getChartData() {
    const financPro = window.financPro;
    if (!financPro) return { invoices: [] };

    return {
      invoices: financPro.invoices || [],
      stats: financPro.getStatistics(),
    };
  }

  createYearlyChart() {
    const ctx = document.getElementById("yearlyChart").getContext("2d");
    const data = this.getYearlyData();

    this.charts.yearly = new Chart(ctx, {
      type: "bar",
      data: {
        labels: data.months,
        datasets: [
          {
            label: "Ardhurat (€)",
            data: data.amounts,
            backgroundColor: "rgba(65, 84, 241, 0.2)",
            borderColor: "rgba(65, 84, 241, 1)",
            borderWidth: 2,
            borderRadius: 6,
            borderSkipped: false,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: true,
            position: "top",
          },
          tooltip: {
            backgroundColor: "rgba(0, 0, 0, 0.7)",
            titleColor: "#fff",
            bodyColor: "#fff",
            borderColor: "rgba(255, 255, 255, 0.1)",
            borderWidth: 1,
            callbacks: {
              label: function (context) {
                return `Ardhurat: ${context.raw.toFixed(2)} €`;
              },
            },
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            grid: {
              color: "rgba(0, 0, 0, 0.05)",
            },
            ticks: {
              callback: function (value) {
                return value + " €";
              },
            },
          },
          x: {
            grid: {
              display: false,
            },
          },
        },
        interaction: {
          intersect: false,
          mode: "index",
        },
        animation: {
          duration: 1000,
          easing: "easeOutQuart",
        },
      },
    });
  }

  createStatusChart() {
    const ctx = document.getElementById("statusChart").getContext("2d");
    const data = this.getStatusData();

    this.charts.status = new Chart(ctx, {
      type: "doughnut",
      data: {
        labels: data.labels,
        datasets: [
          {
            data: data.values,
            backgroundColor: [
              "rgba(40, 167, 69, 0.8)", // Paid - green
              "rgba(255, 193, 7, 0.8)", // Pending - yellow
              "rgba(220, 53, 69, 0.8)", // Overdue - red
            ],
            borderColor: [
              "rgba(40, 167, 69, 1)",
              "rgba(255, 193, 7, 1)",
              "rgba(220, 53, 69, 1)",
            ],
            borderWidth: 2,
            hoverOffset: 15,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: "right",
            labels: {
              padding: 20,
              usePointStyle: true,
              pointStyle: "circle",
            },
          },
          tooltip: {
            callbacks: {
              label: function (context) {
                const label = context.label || "";
                const value = context.raw;
                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                const percentage = Math.round((value / total) * 100);
                return `${label}: ${value} (${percentage}%)`;
              },
            },
          },
        },
        cutout: "65%",
        animation: {
          animateScale: true,
          animateRotate: true,
        },
      },
    });
  }

  createMonthlyChart() {
    // Additional chart implementation
  }

  getYearlyData() {
    const data = this.getChartData();
    const months = [
      "Jan",
      "Shk",
      "Mar",
      "Pri",
      "Maj",
      "Qer",
      "Kor",
      "Gus",
      "Sht",
      "Tet",
      "Nën",
      "Dhj",
    ];
    const amounts = new Array(12).fill(0);

    data.invoices.forEach((invoice) => {
      const date = new Date(invoice.date);
      const month = date.getMonth();
      amounts[month] += invoice.amount;
    });

    return {
      months,
      amounts,
    };
  }

  getStatusData() {
    const data = this.getChartData();
    const stats = {
      paid: 0,
      pending: 0,
      overdue: 0,
    };

    data.invoices.forEach((invoice) => {
      if (stats[invoice.status] !== undefined) {
        stats[invoice.status] += invoice.amount;
      }
    });

    return {
      labels: ["E paguar", "Në pritje", "E vonuar"],
      values: [stats.paid, stats.pending, stats.overdue],
    };
  }

  updateCharts() {
    if (this.charts.yearly) {
      const yearlyData = this.getYearlyData();
      this.charts.yearly.data.datasets[0].data = yearlyData.amounts;
      this.charts.yearly.update();
    }

    if (this.charts.status) {
      const statusData = this.getStatusData();
      this.charts.status.data.datasets[0].data = statusData.values;
      this.charts.status.update();
    }
  }
}

// Initialize charts when DOM is loaded
document.addEventListener("DOMContentLoaded", function () {
  setTimeout(() => {
    const financProCharts = new FinancProCharts();
    window.financProCharts = financProCharts;
  }, 100);
});

// Update charts when invoices change
window.addEventListener("storage", function (e) {
  if (e.key === "financpro_invoices" && window.financProCharts) {
    window.financProCharts.updateCharts();
  }
});
