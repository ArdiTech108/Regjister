// FinancPro - Sistemi i Avancuar i Kontabilitetit

class FinancPro {
  constructor() {
    this.invoices = this.loadInvoices();
    this.currentUser = this.loadUser();
    this.initApp();
  }

  initApp() {
    this.setupEventListeners();
    this.updateUI();
    this.showToast("Mirë se vini në FinancPro!", "success");
  }

  // Storage Management
  loadInvoices() {
    const stored = localStorage.getItem("financpro_invoices");
    if (stored) {
      return JSON.parse(stored);
    }
    return this.getSampleData();
  }

  loadUser() {
    const stored = localStorage.getItem("financpro_user");
    if (stored) {
      return JSON.parse(stored);
    }
    return {
      name: "Admin Personi",
      email: "admin@financpro.com",
      role: "Administrator",
      company: "FinancPro Inc.",
      currency: "€",
    };
  }

  saveInvoices() {
    localStorage.setItem("financpro_invoices", JSON.stringify(this.invoices));
    this.updateUI();
    this.dispatchStorageEvent();
  }

  saveUser(user) {
    this.currentUser = user;
    localStorage.setItem("financpro_user", JSON.stringify(user));
  }

  // Sample Data for Demo
  getSampleData() {
    const sampleData = [
      {
        id: "INV-2023-001",
        clientName: "Tech Solutions Inc.",
        amount: 2500.0,
        date: "2023-10-15",
        status: "paid",
        description: "Zhvillim software",
        createdAt: "2023-10-10T10:30:00Z",
        dueDate: "2023-10-30",
        category: "Technology",
      },
      {
        id: "INV-2023-002",
        clientName: "Marketing Pro",
        amount: 1200.5,
        date: "2023-10-20",
        status: "pending",
        description: "Shërbime marketing",
        createdAt: "2023-10-15T14:20:00Z",
        dueDate: "2023-11-10",
        category: "Marketing",
      },
      {
        id: "INV-2023-003",
        clientName: "Consulting Group",
        amount: 3500.75,
        date: "2023-10-05",
        status: "overdue",
        description: "Konsulencë strategjike",
        createdAt: "2023-10-01T09:15:00Z",
        dueDate: "2023-10-25",
        category: "Consulting",
      },
      {
        id: "INV-2023-004",
        clientName: "Design Studio",
        amount: 800.0,
        date: "2023-10-25",
        status: "paid",
        description: "Dizajn UI/UX",
        createdAt: "2023-10-20T16:45:00Z",
        dueDate: "2023-11-15",
        category: "Design",
      },
      {
        id: "INV-2023-005",
        clientName: "Logistics Corp",
        amount: 4200.0,
        date: "2023-10-18",
        status: "pending",
        description: "Shërbime logjistike",
        createdAt: "2023-10-12T11:30:00Z",
        dueDate: "2023-11-08",
        category: "Logistics",
      },
    ];

    localStorage.setItem("financpro_invoices", JSON.stringify(sampleData));
    return sampleData;
  }

  // Invoice Management
  addInvoice(invoiceData) {
    const newInvoice = {
      id: this.generateInvoiceId(),
      ...invoiceData,
      createdAt: new Date().toISOString(),
      dueDate: invoiceData.dueDate || this.calculateDueDate(invoiceData.date),
    };

    this.invoices.unshift(newInvoice);
    this.saveInvoices();
    return newInvoice;
  }

  updateInvoice(id, updates) {
    const index = this.invoices.findIndex((inv) => inv.id === id);
    if (index !== -1) {
      this.invoices[index] = { ...this.invoices[index], ...updates };
      this.saveInvoices();
      return true;
    }
    return false;
  }

  deleteInvoice(id) {
    const initialLength = this.invoices.length;
    this.invoices = this.invoices.filter((inv) => inv.id !== id);
    this.saveInvoices();
    return this.invoices.length < initialLength;
  }

  getInvoice(id) {
    return this.invoices.find((inv) => inv.id === id);
  }

  // Utility Methods
  generateInvoiceId() {
    const date = new Date();
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const count =
      this.invoices.filter((inv) => inv.id.startsWith(`INV-${year}-`)).length +
      1;

    return `INV-${year}-${count.toString().padStart(3, "0")}`;
  }

  calculateDueDate(invoiceDate, terms = 30) {
    const date = new Date(invoiceDate);
    date.setDate(date.getDate() + terms);
    return date.toISOString().split("T")[0];
  }

  formatCurrency(amount) {
    return `${parseFloat(amount).toFixed(2)}${this.currentUser.currency}`;
  }

  formatDate(dateString) {
    const options = {
      year: "numeric",
      month: "short",
      day: "numeric",
      weekday: "short",
    };
    return new Date(dateString).toLocaleDateString("sq-AL", options);
  }

  // Statistics
  getStatistics() {
    const totalIncome = this.invoices.reduce(
      (sum, inv) => (inv.status === "paid" ? sum + inv.amount : sum),
      0,
    );

    const pendingInvoices = this.invoices.filter(
      (inv) => inv.status === "pending",
    );
    const overdueInvoices = this.invoices.filter(
      (inv) => inv.status === "overdue",
    );
    const paidInvoices = this.invoices.filter((inv) => inv.status === "paid");

    return {
      totalIncome,
      totalInvoices: this.invoices.length,
      pendingInvoices: pendingInvoices.length,
      overdueInvoices: overdueInvoices.length,
      paidInvoices: paidInvoices.length,
      averageInvoice:
        this.invoices.length > 0 ? totalIncome / this.invoices.length : 0,
    };
  }

  // Search and Filter
  searchInvoices(query) {
    const searchTerm = query.toLowerCase().trim();
    if (!searchTerm) return this.invoices;

    return this.invoices.filter(
      (invoice) =>
        invoice.clientName.toLowerCase().includes(searchTerm) ||
        invoice.id.toLowerCase().includes(searchTerm) ||
        invoice.description.toLowerCase().includes(searchTerm) ||
        invoice.amount.toString().includes(searchTerm) ||
        invoice.status.toLowerCase().includes(searchTerm),
    );
  }

  filterInvoices(filters) {
    let filtered = [...this.invoices];

    if (filters.status) {
      filtered = filtered.filter((inv) => inv.status === filters.status);
    }

    if (filters.dateFrom) {
      filtered = filtered.filter(
        (inv) => new Date(inv.date) >= new Date(filters.dateFrom),
      );
    }

    if (filters.dateTo) {
      filtered = filtered.filter(
        (inv) => new Date(inv.date) <= new Date(filters.dateTo),
      );
    }

    if (filters.amountMin) {
      filtered = filtered.filter(
        (inv) => inv.amount >= parseFloat(filters.amountMin),
      );
    }

    if (filters.amountMax) {
      filtered = filtered.filter(
        (inv) => inv.amount <= parseFloat(filters.amountMax),
      );
    }

    if (filters.category) {
      filtered = filtered.filter((inv) => inv.category === filters.category);
    }

    return filtered;
  }

  // UI Methods
  showToast(message, type = "info", duration = 5000) {
    const container = document.getElementById("alertContainer");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = `toast ${type} show`;
    toast.innerHTML = `
            <i class="fas fa-${this.getToastIcon(type)} toast-icon"></i>
            <div class="toast-content">
                <div class="toast-title">${this.getToastTitle(type)}</div>
                <div class="toast-message">${message}</div>
            </div>
            <button class="toast-close">
                <i class="fas fa-times"></i>
            </button>
        `;

    container.appendChild(toast);

    // Remove toast after duration
    setTimeout(() => {
      toast.classList.remove("show");
      setTimeout(() => toast.remove(), 300);
    }, duration);

    // Close button
    toast.querySelector(".toast-close").addEventListener("click", () => {
      toast.classList.remove("show");
      setTimeout(() => toast.remove(), 300);
    });
  }

  getToastIcon(type) {
    const icons = {
      success: "check-circle",
      error: "exclamation-circle",
      warning: "exclamation-triangle",
      info: "info-circle",
    };
    return icons[type] || "info-circle";
  }

  getToastTitle(type) {
    const titles = {
      success: "Sukses!",
      error: "Gabim!",
      warning: "Paralajmërim!",
      info: "Informacion",
    };
    return titles[type] || "Informacion";
  }

  updateUI() {
    this.updateDashboard();
    this.updateSidebarCounters();
  }

  updateDashboard() {
    const stats = this.getStatistics();

    // Update stats cards
    const elements = {
      totalIncome: document.getElementById("totalIncome"),
      totalInvoices: document.getElementById("totalInvoices"),
      pendingInvoices: document.getElementById("pendingInvoices"),
      overdueInvoices: document.getElementById("overdueInvoices"),
    };

    if (elements.totalIncome) {
      elements.totalIncome.textContent = this.formatCurrency(stats.totalIncome);
    }

    if (elements.totalInvoices) {
      elements.totalInvoices.textContent = stats.totalInvoices;
    }

    if (elements.pendingInvoices) {
      elements.pendingInvoices.textContent = stats.pendingInvoices;
    }

    if (elements.overdueInvoices) {
      elements.overdueInvoices.textContent = stats.overdueInvoices;
    }

    // Update recent invoices table
    this.updateRecentInvoicesTable();
  }

  updateRecentInvoicesTable() {
    const tableBody = document.getElementById("recentInvoicesBody");
    const noDataMessage = document.getElementById("noInvoicesMessage");

    if (!tableBody) return;

    tableBody.innerHTML = "";

    const recentInvoices = this.invoices
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 5);

    if (recentInvoices.length === 0) {
      if (noDataMessage) noDataMessage.style.display = "block";
      return;
    }

    if (noDataMessage) noDataMessage.style.display = "none";

    recentInvoices.forEach((invoice) => {
      const row = document.createElement("tr");

      row.innerHTML = `
                <td><strong>${invoice.id}</strong></td>
                <td>
                    <div style="font-weight: 500;">${invoice.clientName}</div>
                    <div style="font-size: 0.875rem; color: var(--gray-600);">${invoice.category || "N/A"}</div>
                </td>
                <td>${this.formatDate(invoice.date)}</td>
                <td>
                    <div style="font-weight: 600; color: var(--gray-900);">${this.formatCurrency(invoice.amount)}</div>
                </td>
                <td>
                    <span class="status-badge ${invoice.status}">
                        <i class="fas fa-${this.getStatusIcon(invoice.status)}"></i>
                        ${this.getStatusText(invoice.status)}
                    </span>
                </td>
                <td>
                    <div class="action-buttons">
                        <button class="action-btn view" data-id="${invoice.id}" title="Shiko">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="action-btn edit" data-id="${invoice.id}" title="Edito">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="action-btn delete" data-id="${invoice.id}" title="Fshi">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            `;

      tableBody.appendChild(row);
    });

    // Add event listeners to action buttons
    this.setupActionButtons();
  }

  getStatusIcon(status) {
    const icons = {
      paid: "check-circle",
      pending: "clock",
      overdue: "exclamation-triangle",
    };
    return icons[status] || "question-circle";
  }

  getStatusText(status) {
    const texts = {
      paid: "E paguar",
      pending: "Në pritje",
      overdue: "E vonuar",
    };
    return texts[status] || "E panjohur";
  }

  updateSidebarCounters() {
    const stats = this.getStatistics();

    const pendingCount = document.getElementById("pendingCount");
    const totalCount = document.getElementById("totalCount");

    if (pendingCount) {
      pendingCount.textContent = stats.pendingInvoices;
    }

    if (totalCount) {
      totalCount.textContent = stats.totalInvoices;
    }
  }

  setupActionButtons() {
    document.querySelectorAll(".action-btn.view").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const invoiceId = e.currentTarget.dataset.id;
        this.viewInvoice(invoiceId);
      });
    });

    document.querySelectorAll(".action-btn.edit").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const invoiceId = e.currentTarget.dataset.id;
        this.editInvoice(invoiceId);
      });
    });

    document.querySelectorAll(".action-btn.delete").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const invoiceId = e.currentTarget.dataset.id;
        this.confirmDelete(invoiceId);
      });
    });
  }

  viewInvoice(id) {
    const invoice = this.getInvoice(id);
    if (!invoice) return;

    this.showInvoiceModal(invoice, false);
  }

  editInvoice(id) {
    const invoice = this.getInvoice(id);
    if (!invoice) return;

    if (window.location.pathname.includes("regjistrimi.html")) {
      // Populate the form with invoice data
      this.populateEditForm(invoice);
    } else {
      // Redirect to registration page with invoice data
      localStorage.setItem("edit_invoice", JSON.stringify(invoice));
      window.location.href = "regjistrimi.html";
    }
  }

  populateEditForm(invoice) {
    // This method would populate the form with invoice data
    // Implementation depends on your form structure
    console.log("Editing invoice:", invoice);
    this.showToast("Hapet forma për editim", "info");
  }

  confirmDelete(id) {
    const invoice = this.getInvoice(id);
    if (!invoice) return;

    if (confirm(`Jeni të sigurt që doni të fshini faturën ${invoice.id}?`)) {
      if (this.deleteInvoice(id)) {
        this.showToast(`Fatura ${invoice.id} u fshi me sukses!`, "success");
      } else {
        this.showToast("Gabim në fshirjen e faturës!", "error");
      }
    }
  }

  showInvoiceModal(invoice, editable = false) {
    // Create and show modal with invoice details
    const modalHtml = `
            <div class="modal-overlay" id="invoiceModal">
                <div class="modal">
                    <div class="modal-header">
                        <h2 class="modal-title">${invoice.id} - ${invoice.clientName}</h2>
                        <button class="modal-close" id="closeModal">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="modal-body">
                        <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 1.5rem; margin-bottom: 1.5rem;">
                            <div>
                                <label style="display: block; font-size: 0.875rem; color: var(--gray-600); margin-bottom: 0.25rem;">Klienti</label>
                                <div style="font-weight: 500;">${invoice.clientName}</div>
                            </div>
                            <div>
                                <label style="display: block; font-size: 0.875rem; color: var(--gray-600); margin-bottom: 0.25rem;">Shuma</label>
                                <div style="font-weight: 600; color: var(--primary-color); font-size: 1.25rem;">${this.formatCurrency(invoice.amount)}</div>
                            </div>
                            <div>
                                <label style="display: block; font-size: 0.875rem; color: var(--gray-600); margin-bottom: 0.25rem;">Data</label>
                                <div>${this.formatDate(invoice.date)}</div>
                            </div>
                            <div>
                                <label style="display: block; font-size: 0.875rem; color: var(--gray-600); margin-bottom: 0.25rem;">Statusi</label>
                                <span class="status-badge ${invoice.status}">
                                    ${this.getStatusText(invoice.status)}
                                </span>
                            </div>
                        </div>
                        ${
                          invoice.description
                            ? `
                            <div style="margin-bottom: 1.5rem;">
                                <label style="display: block; font-size: 0.875rem; color: var(--gray-600); margin-bottom: 0.25rem;">Përshkrimi</label>
                                <div>${invoice.description}</div>
                            </div>
                        `
                            : ""
                        }
                        <div style="background: var(--gray-100); padding: 1rem; border-radius: var(--border-radius);">
                            <div style="font-size: 0.875rem; color: var(--gray-600); margin-bottom: 0.5rem;">Informacione shtesë</div>
                            <div style="display: flex; gap: 2rem; font-size: 0.875rem;">
                                <div>
                                    <div style="color: var(--gray-600);">Data e krijimit</div>
                                    <div>${this.formatDate(invoice.createdAt)}</div>
                                </div>
                                <div>
                                    <div style="color: var(--gray-600);">Data e skadimit</div>
                                    <div>${invoice.dueDate ? this.formatDate(invoice.dueDate) : "N/A"}</div>
                                </div>
                                ${
                                  invoice.category
                                    ? `
                                    <div>
                                        <div style="color: var(--gray-600);">Kategoria</div>
                                        <div>${invoice.category}</div>
                                    </div>
                                `
                                    : ""
                                }
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button class="btn" id="printInvoice">Printo</button>
                        ${
                          editable
                            ? `
                            <button class="btn btn-primary" id="editInvoice">Edito</button>
                        `
                            : ""
                        }
                        <button class="btn btn-secondary" id="closeModalBtn">Mbyll</button>
                    </div>
                </div>
            </div>
        `;

    // Remove existing modal if any
    const existingModal = document.getElementById("invoiceModal");
    if (existingModal) existingModal.remove();

    // Add modal to body
    document.body.insertAdjacentHTML("beforeend", modalHtml);

    // Setup modal event listeners
    const modal = document.getElementById("invoiceModal");
    const closeBtn = document.getElementById("closeModal");
    const closeModalBtn = document.getElementById("closeModalBtn");
    const printBtn = document.getElementById("printInvoice");
    const editBtn = document.getElementById("editInvoice");

    const closeModal = () => modal.remove();

    closeBtn.addEventListener("click", closeModal);
    closeModalBtn.addEventListener("click", closeModal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });

    if (printBtn) {
      printBtn.addEventListener("click", () => {
        window.print();
      });
    }

    if (editBtn) {
      editBtn.addEventListener("click", () => {
        this.editInvoice(invoice.id);
        closeModal();
      });
    }
  }

  setupEventListeners() {
    // Mobile menu toggle
    const menuToggle = document.getElementById("menuToggle");
    const sidebar = document.getElementById("sidebar");

    if (menuToggle && sidebar) {
      menuToggle.addEventListener("click", () => {
        sidebar.classList.toggle("active");
      });
    }

    // User menu toggle
    const userMenu = document.getElementById("userMenu");
    const userDropdown = document.getElementById("userDropdown");

    if (userMenu && userDropdown) {
      userMenu.addEventListener("click", (e) => {
        e.stopPropagation();
        userDropdown.style.display =
          userDropdown.style.display === "block" ? "none" : "block";
      });

      // Close dropdown when clicking outside
      document.addEventListener("click", (e) => {
        if (!userMenu.contains(e.target) && !userDropdown.contains(e.target)) {
          userDropdown.style.display = "none";
        }
      });
    }

    // Logout button
    const logoutBtn = document.getElementById("logoutBtn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", () => {
        if (confirm("Jeni të sigurt që doni të dilni?")) {
          this.showToast("Ju keni dalë me sukses!", "info");
          // Redirect to login page or clear session
          setTimeout(() => {
            window.location.href = "login.html"; // Assuming you have a login page
          }, 1500);
        }
      });
    }

    // Search functionality
    const searchInput = document.querySelector(".search-input");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        const results = this.searchInvoices(e.target.value);
        this.updateSearchResults(results);
      });
    }

    // Listen for storage events (for cross-tab synchronization)
    window.addEventListener("storage", (e) => {
      if (e.key === "financpro_invoices") {
        this.invoices = JSON.parse(e.newValue || "[]");
        this.updateUI();
        this.showToast("Të dhënat u përditësuan!", "info");
      }
    });
  }

  updateSearchResults(results) {
    // Update UI with search results
    // Implementation depends on current page
    console.log("Search results:", results);
  }

  dispatchStorageEvent() {
    // Dispatch custom event for cross-tab sync
    window.dispatchEvent(
      new StorageEvent("storage", {
        key: "financpro_invoices",
        newValue: JSON.stringify(this.invoices),
      }),
    );
  }

  // Export functionality
  exportToJSON() {
    const dataStr = JSON.stringify(this.invoices, null, 2);
    const dataUri =
      "data:application/json;charset=utf-8," + encodeURIComponent(dataStr);
    const exportFileDefaultName = "financpro_invoices.json";

    const linkElement = document.createElement("a");
    linkElement.setAttribute("href", dataUri);
    linkElement.setAttribute("download", exportFileDefaultName);
    linkElement.click();

    this.showToast("Të dhënat u eksportuan si JSON!", "success");
  }

  exportToCSV() {
    if (this.invoices.length === 0) {
      this.showToast("Nuk ka të dhëna për eksportim!", "warning");
      return;
    }

    const headers = [
      "ID",
      "Klienti",
      "Shuma",
      "Data",
      "Statusi",
      "Përshkrimi",
      "Kategoria",
      "Data e Krijimit",
    ];
    const csvRows = [headers.join(",")];

    this.invoices.forEach((invoice) => {
      const row = [
        `"${invoice.id}"`,
        `"${invoice.clientName}"`,
        invoice.amount,
        `"${invoice.date}"`,
        `"${invoice.status}"`,
        `"${invoice.description || ""}"`,
        `"${invoice.category || ""}"`,
        `"${invoice.createdAt}"`,
      ];
      csvRows.push(row.join(","));
    });

    const csvString = csvRows.join("\n");
    const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "financpro_invoices.csv");
    link.click();

    this.showToast("Të dhënat u eksportuan si CSV!", "success");
  }
}

// Initialize the application
let financPro;

document.addEventListener("DOMContentLoaded", function () {
  financPro = new FinancPro();

  // Check if we need to edit an invoice
  const editInvoiceData = localStorage.getItem("edit_invoice");
  if (
    editInvoiceData &&
    window.location.pathname.includes("regjistrimi.html")
  ) {
    const invoice = JSON.parse(editInvoiceData);
    financPro.populateEditForm(invoice);
    localStorage.removeItem("edit_invoice");
  }
});

// Make financPro available globally for other scripts
window.financPro = financPro;
