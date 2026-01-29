// Faturat Page Specific Logic

class FaturatPage {
  constructor() {
    this.currentPage = 1;
    this.itemsPerPage = 10;
    this.currentFilter = {};
    this.selectedInvoices = new Set();
    this.initPage();
  }

  initPage() {
    this.setupEventListeners();
    this.loadInvoices();
    this.updateUI();
  }

  loadInvoices() {
    const financPro = window.financPro;
    if (!financPro) return;

    this.allInvoices = financPro.invoices;
    this.filteredInvoices = financPro.filterInvoices(this.currentFilter);
    this.totalPages = Math.ceil(
      this.filteredInvoices.length / this.itemsPerPage,
    );

    this.displayInvoices();
    this.updatePagination();
  }

  displayInvoices() {
    const tableBody = document.getElementById("invoicesTableBody");
    const noDataMessage = document.getElementById("noDataMessage");
    const invoiceCount = document.getElementById("invoiceCount");

    if (!tableBody) return;

    tableBody.innerHTML = "";

    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = Math.min(
      startIndex + this.itemsPerPage,
      this.filteredInvoices.length,
    );
    const currentInvoices = this.filteredInvoices.slice(startIndex, endIndex);

    // Update counts
    if (invoiceCount) {
      invoiceCount.textContent = this.filteredInvoices.length;
    }

    if (currentInvoices.length === 0) {
      tableBody.parentElement.style.display = "none";
      if (noDataMessage) noDataMessage.style.display = "block";
      return;
    }

    tableBody.parentElement.style.display = "block";
    if (noDataMessage) noDataMessage.style.display = "none";

    // Create table rows
    currentInvoices.forEach((invoice, index) => {
      const row = document.createElement("tr");
      const isSelected = this.selectedInvoices.has(invoice.id);

      row.innerHTML = `
                <td>
                    <input type="checkbox" class="invoice-checkbox" data-id="${invoice.id}" ${isSelected ? "checked" : ""}>
                </td>
                <td>
                    <div style="font-weight: 600; color: var(--primary-color);">${invoice.id}</div>
                    <div style="font-size: 0.75rem; color: var(--gray-500);">
                        ${financPro.formatDate(invoice.createdAt)}
                    </div>
                </td>
                <td>
                    <div style="font-weight: 500;">${invoice.clientName}</div>
                    ${
                      invoice.category
                        ? `
                        <div style="font-size: 0.75rem; color: var(--gray-500); background: var(--gray-100); padding: 0.125rem 0.5rem; border-radius: 10px; display: inline-block;">
                            ${invoice.category}
                        </div>
                    `
                        : ""
                    }
                </td>
                <td>
                    <div>${financPro.formatDate(invoice.date)}</div>
                    ${
                      invoice.dueDate
                        ? `
                        <div style="font-size: 0.75rem; color: var(--gray-500);">
                            Skadon: ${financPro.formatDate(invoice.dueDate)}
                        </div>
                    `
                        : ""
                    }
                </td>
                <td>
                    <div style="font-weight: 700; font-size: 1.1rem;">${financPro.formatCurrency(invoice.amount)}</div>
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
                        <button class="action-btn" data-id="${invoice.id}" title="Printo">
                            <i class="fas fa-print"></i>
                        </button>
                    </div>
                </td>
            `;

      tableBody.appendChild(row);
    });

    // Update pagination info
    this.updatePaginationInfo(startIndex, endIndex);

    // Setup event listeners for new rows
    this.setupRowEventListeners();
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

  updatePaginationInfo(startIndex, endIndex) {
    const startIndexEl = document.getElementById("startIndex");
    const endIndexEl = document.getElementById("endIndex");
    const totalItemsEl = document.getElementById("totalItems");

    if (startIndexEl) startIndexEl.textContent = startIndex + 1;
    if (endIndexEl) endIndexEl.textContent = endIndex;
    if (totalItemsEl) totalItemsEl.textContent = this.filteredInvoices.length;
  }

  updatePagination() {
    const prevBtn = document.getElementById("prevPage");
    const nextBtn = document.getElementById("nextPage");

    if (prevBtn) {
      prevBtn.disabled = this.currentPage === 1;
    }

    if (nextBtn) {
      nextBtn.disabled =
        this.currentPage === this.totalPages || this.totalPages === 0;
    }
  }

  setupRowEventListeners() {
    // Checkboxes
    document.querySelectorAll(".invoice-checkbox").forEach((checkbox) => {
      checkbox.addEventListener("change", (e) => {
        const invoiceId = e.target.dataset.id;
        if (e.target.checked) {
          this.selectedInvoices.add(invoiceId);
        } else {
          this.selectedInvoices.delete(invoiceId);
        }
        this.updateBulkActions();
      });
    });

    // Action buttons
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
        this.deleteInvoice(invoiceId);
      });
    });
  }

  setupEventListeners() {
    // Select All checkbox
    const selectAll = document.getElementById("selectAll");
    if (selectAll) {
      selectAll.addEventListener("change", (e) => {
        const checkboxes = document.querySelectorAll(".invoice-checkbox");
        checkboxes.forEach((checkbox) => {
          checkbox.checked = e.target.checked;
          const invoiceId = checkbox.dataset.id;
          if (e.target.checked) {
            this.selectedInvoices.add(invoiceId);
          } else {
            this.selectedInvoices.delete(invoiceId);
          }
        });
        this.updateBulkActions();
      });
    }

    // Filter toggle
    const filterToggle = document.getElementById("filterToggle");
    const filtersPanel = document.getElementById("filtersPanel");
    if (filterToggle && filtersPanel) {
      filterToggle.addEventListener("click", () => {
        filtersPanel.style.display =
          filtersPanel.style.display === "none" ? "block" : "none";
      });
    }

    // Apply filters
    const applyFilters = document.getElementById("applyFilters");
    if (applyFilters) {
      applyFilters.addEventListener("click", () => {
        this.applyFilters();
      });
    }

    // Clear filters
    const clearFilters = document.getElementById("clearFilters");
    if (clearFilters) {
      clearFilters.addEventListener("click", () => {
        this.clearFilters();
      });
    }

    // Export button
    const exportBtn = document.getElementById("exportBtn");
    if (exportBtn) {
      exportBtn.addEventListener("click", () => {
        this.showExportModal();
      });
    }

    // Pagination
    const prevBtn = document.getElementById("prevPage");
    const nextBtn = document.getElementById("nextPage");

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        if (this.currentPage > 1) {
          this.currentPage--;
          this.displayInvoices();
          this.updatePagination();
        }
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        if (this.currentPage < this.totalPages) {
          this.currentPage++;
          this.displayInvoices();
          this.updatePagination();
        }
      });
    }

    // Bulk actions
    const markAsPaid = document.getElementById("markAsPaid");
    const deleteSelected = document.getElementById("deleteSelected");

    if (markAsPaid) {
      markAsPaid.addEventListener("click", () => {
        this.markSelectedAsPaid();
      });
    }

    if (deleteSelected) {
      deleteSelected.addEventListener("click", () => {
        this.deleteSelectedInvoices();
      });
    }

    // Search
    const searchInput = document.querySelector(".search-input");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        const query = e.target.value;
        this.searchInvoices(query);
      });
    }

    // Export modal
    const closeExportModal = document.getElementById("closeExportModal");
    const cancelExport = document.getElementById("cancelExport");
    const confirmExport = document.getElementById("confirmExport");

    if (closeExportModal) {
      closeExportModal.addEventListener("click", () => {
        this.hideExportModal();
      });
    }

    if (cancelExport) {
      cancelExport.addEventListener("click", () => {
        this.hideExportModal();
      });
    }

    if (confirmExport) {
      confirmExport.addEventListener("click", () => {
        this.performExport();
      });
    }
  }

  applyFilters() {
    this.currentFilter = {
      status: document.getElementById("filterStatus").value,
      dateFrom: document.getElementById("filterDateFrom").value,
      dateTo: document.getElementById("filterDateTo").value,
      amountMin: document.getElementById("filterAmountMin").value,
      amountMax: document.getElementById("filterAmountMax").value,
    };

    this.currentPage = 1;
    this.selectedInvoices.clear();
    this.loadInvoices();
    this.updateBulkActions();
  }

  clearFilters() {
    document.getElementById("filterStatus").value = "";
    document.getElementById("filterDateFrom").value = "";
    document.getElementById("filterDateTo").value = "";
    document.getElementById("filterAmountMin").value = "";
    document.getElementById("filterAmountMax").value = "";

    this.currentFilter = {};
    this.currentPage = 1;
    this.selectedInvoices.clear();
    this.loadInvoices();
    this.updateBulkActions();
  }

  searchInvoices(query) {
    const financPro = window.financPro;
    if (!financPro) return;

    this.filteredInvoices = financPro.searchInvoices(query);
    this.totalPages = Math.ceil(
      this.filteredInvoices.length / this.itemsPerPage,
    );
    this.currentPage = 1;

    this.displayInvoices();
    this.updatePagination();
  }

  updateBulkActions() {
    const bulkActions = document.getElementById("bulkActions");
    const selectedCount = document.getElementById("selectedCount");

    if (bulkActions && selectedCount) {
      if (this.selectedInvoices.size > 0) {
        bulkActions.style.display = "block";
        selectedCount.textContent = this.selectedInvoices.size;
      } else {
        bulkActions.style.display = "none";
      }
    }

    // Update select all checkbox
    const selectAll = document.getElementById("selectAll");
    if (selectAll) {
      const checkboxes = document.querySelectorAll(".invoice-checkbox");
      selectAll.checked =
        checkboxes.length > 0 &&
        Array.from(checkboxes).every((cb) => cb.checked);
      selectAll.indeterminate =
        checkboxes.length > 0 &&
        !selectAll.checked &&
        Array.from(checkboxes).some((cb) => cb.checked);
    }
  }

  markSelectedAsPaid() {
    if (this.selectedInvoices.size === 0) return;

    if (
      confirm(
        `Jeni të sigurt që doni të shënoni ${this.selectedInvoices.size} faturat si të paguara?`,
      )
    ) {
      const financPro = window.financPro;
      if (!financPro) return;

      let updatedCount = 0;
      this.selectedInvoices.forEach((id) => {
        if (financPro.updateInvoice(id, { status: "paid" })) {
          updatedCount++;
        }
      });

      if (updatedCount > 0) {
        financPro.showToast(
          `${updatedCount} faturat u shënuan si të paguara!`,
          "success",
        );
        this.selectedInvoices.clear();
        this.loadInvoices();
        this.updateBulkActions();
      }
    }
  }

  deleteSelectedInvoices() {
    if (this.selectedInvoices.size === 0) return;

    if (
      confirm(
        `Jeni të sigurt që doni të fshini ${this.selectedInvoices.size} faturat? Ky veprim nuk mund të zhbëhet!`,
      )
    ) {
      const financPro = window.financPro;
      if (!financPro) return;

      let deletedCount = 0;
      this.selectedInvoices.forEach((id) => {
        if (financPro.deleteInvoice(id)) {
          deletedCount++;
        }
      });

      if (deletedCount > 0) {
        financPro.showToast(
          `${deletedCount} faturat u fshinë me sukses!`,
          "success",
        );
        this.selectedInvoices.clear();
        this.loadInvoices();
        this.updateBulkActions();
      }
    }
  }

  viewInvoice(id) {
    const financPro = window.financPro;
    if (financPro) {
      financPro.viewInvoice(id);
    }
  }

  editInvoice(id) {
    const financPro = window.financPro;
    if (financPro) {
      financPro.editInvoice(id);
    }
  }

  deleteInvoice(id) {
    const financPro = window.financPro;
    if (financPro) {
      financPro.confirmDelete(id);
    }
  }

  showExportModal() {
    const modal = document.getElementById("exportModal");
    if (modal) {
      modal.style.display = "flex";
    }
  }

  hideExportModal() {
    const modal = document.getElementById("exportModal");
    if (modal) {
      modal.style.display = "none";
    }
  }

  performExport() {
    const format = document.querySelector(
      'input[name="exportFormat"]:checked',
    ).value;
    const filteredOnly = document.getElementById("filteredOnly").checked;
    const selectedOnly = document.getElementById("selectedOnly").checked;

    const financPro = window.financPro;
    if (!financPro) return;

    let dataToExport = this.allInvoices;

    if (filteredOnly) {
      dataToExport = this.filteredInvoices;
    }

    if (selectedOnly) {
      dataToExport = dataToExport.filter((inv) =>
        this.selectedInvoices.has(inv.id),
      );
    }

    if (dataToExport.length === 0) {
      financPro.showToast("Nuk ka të dhëna për eksportim!", "warning");
      return;
    }

    if (format === "json") {
      financPro.exportToJSON();
    } else if (format === "csv") {
      financPro.exportToCSV();
    } else if (format === "pdf") {
      this.exportToPDF(dataToExport);
    }

    this.hideExportModal();
  }

  exportToPDF(data) {
    // PDF export implementation would go here
    // This is a placeholder - you would need a PDF library like jsPDF
    const financPro = window.financPro;
    financPro.showToast("Eksporti PDF nuk është implementuar akoma!", "info");
  }

  updateUI() {
    // Additional UI updates can go here
  }
}

// Initialize the page
document.addEventListener("DOMContentLoaded", function () {
  setTimeout(() => {
    const faturatPage = new FaturatPage();
    window.faturatPage = faturatPage;
  }, 100);
});

// Update when invoices change
window.addEventListener("storage", function (e) {
  if (e.key === "financpro_invoices" && window.faturatPage) {
    window.faturatPage.loadInvoices();
  }
});
