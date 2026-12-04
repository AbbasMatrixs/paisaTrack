/* ==========================================================
   PaisaTrack - Expense Tracker
   Lab 08 (JavaScript), Lab 09 (jQuery), Lab 10 (Bootstrap)
   ========================================================== */

// ===== 1. DATA (kept in a JavaScript array, no database) =====
let expenses = [
  { id: 1, title: "Canteen lunch", amount: 250, category: "Food" },
  { id: 2, title: "Bus fare", amount: 80, category: "Transport" }
];
let nextId = 3;               // counter for unique ids
let sortAscending = true;     // used by the sort button
let pendingDeleteId = null;   // expense chosen in the delete modal

// ===== 2. FUNCTIONS =====

// Returns a value: sum of all amounts (reduce)
function calculateTotal(list) {
  return list.reduce(function (sum, item) { return sum + item.amount; }, 0);
}

// Returns a value: average amount (0 when list is empty)
function calculateAverage(list) {
  if (list.length === 0) { return 0; }
  return Math.round(calculateTotal(list) / list.length);
}

// Has parameters: shows a message in the on-page alert box (not alert())
function showMessage(text, type) {
  const box = $("#formAlert");
  box.removeClass("alert-danger alert-success").addClass("alert-" + type);
  box.text(text).hide().removeClass("d-none").fadeIn(300);   // effect 1: fadeIn
}

// Validation: returns an error string, or "" when everything is valid
function validateForm(title, amount, email, password) {
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (title === "" || amount === "" || email === "" || password === "") {
    return "Please fill in all fields.";
  }
  if (Number(amount) <= 0) { return "Amount must be greater than zero."; }
  if (!emailPattern.test(email)) { return "Please enter a valid email address."; }
  if (password.length < 6) { return "Password must be at least 6 characters."; }
  return "";
}

// Builds one expense card and appends it to the grid
function addExpenseCard(item) {
  const card = $(
    '<div class="col-12 col-md-6 expense-item" data-id="' + item.id + '">' +
      '<div class="card expense-card shadow-sm"><div class="card-body">' +
        '<h3 class="h6 mb-1 expense-title"></h3>' +
        '<span class="badge bg-secondary mb-2"></span>' +
        '<p class="mb-2 fw-bold">Rs. ' + item.amount + '</p>' +
        '<button class="btn btn-sm btn-outline-danger delete-btn" type="button">Delete</button>' +
      '</div></div></div>'
  );
  card.find(".expense-title").text(item.title);   // .text() avoids HTML injection
  card.find(".badge").text(item.category);
  card.hide();
  $("#expenseGrid").append(card);                 // dynamic add
  card.fadeIn(400);
}

// Refreshes totals, count, average and the empty message
function refreshSummary() {
  const total = calculateTotal(expenses);
  $("#totalAmount").text(total);
  $("#heroTotal").text(total);
  $("#itemCount").text(expenses.length);
  $("#avgAmount").text(calculateAverage(expenses));
  $("#emptyMsg").toggle(expenses.length === 0);
}

// Redraws the whole grid (used by sort)
function renderAll() {
  $("#expenseGrid").empty();
  expenses.forEach(addExpenseCard);
  refreshSummary();
}

// ===== 3. PAGE READY (jQuery) =====
$(document).ready(function () {

  renderAll();

  // --- Form submit event (validation) ---
  $("#expenseForm").on("submit", function (e) {
    e.preventDefault();                              // stop submitting
    const title = $("#title").val().trim();
    const amount = $("#amount").val();
    const email = $("#email").val().trim();
    const password = $("#password").val();

    $("#expenseForm .form-control").removeClass("is-invalid");
    const error = validateForm(title, amount, email, password);

    if (error !== "") {
      showMessage(error, "danger");
      $("#expenseForm .form-control").filter(function () { return $(this).val() === ""; }).addClass("is-invalid");
      return;
    }

    const newItem = { id: nextId++, title: title, amount: Number(amount), category: $("#category").val() };
    expenses.push(newItem);
    addExpenseCard(newItem);
    refreshSummary();
    showMessage("Expense added successfully.", "success");
    this.reset();
    $("#charCount").text("Title length: 0");
    setTimeout(function () { $("#formAlert").fadeOut(500); }, 2500);
  });

  // --- Input event: live title counter ---
  $("#title").on("input", function () {
    $("#charCount").text("Title length: " + $(this).val().length);
  });

  // --- Own feature: live search filter ---
  $("#searchBox").on("input", function () {
    const term = $(this).val().toLowerCase();
    $(".expense-item").each(function () {
      const match = $(this).find(".expense-title").text().toLowerCase().includes(term);
      $(this).toggle(match);
    });
  });

  // --- Sort button ---
  $("#sortBtn").on("click", function () {
    expenses.sort(function (a, b) { return sortAscending ? a.amount - b.amount : b.amount - a.amount; });
    sortAscending = !sortAscending;
    renderAll();
  });

  // --- Delete: open modal, then remove ---
  $("#expenseGrid").on("click", ".delete-btn", function () {
    pendingDeleteId = Number($(this).closest(".expense-item").data("id"));
    const item = expenses.find(function (x) { return x.id === pendingDeleteId; });
    $("#deleteName").text(item.title);
    new bootstrap.Modal(document.getElementById("deleteModal")).show();
  });

  $("#confirmDelete").on("click", function () {
    expenses = expenses.filter(function (x) { return x.id !== pendingDeleteId; });
    $('.expense-item[data-id="' + pendingDeleteId + '"]').slideUp(300, function () {
      $(this).remove();                                // dynamic remove
      refreshSummary();
    });
    bootstrap.Modal.getInstance(document.getElementById("deleteModal")).hide();
  });

  // --- Mouseover event: highlight card ---
  $("#expenseGrid").on("mouseenter", ".expense-card", function () { $(this).addClass("highlight"); });
  $("#expenseGrid").on("mouseleave", ".expense-card", function () { $(this).removeClass("highlight"); });

  // --- slideToggle effect ---
  $("#toggleStats").on("click", function () { $("#statsPanel").slideToggle(300); });

  // --- Dark mode toggle + .attr()/.prop() ---
  $("#themeToggle").on("click", function () {
    $("body").toggleClass("dark");
    const isDark = $("body").hasClass("dark");
    $(this).text(isDark ? "Light mode" : "Dark mode");
    $("#helpLink").attr("href", isDark ? "https://getbootstrap.com/docs/5.3/customize/color-modes/" : "https://getbootstrap.com");
    $("#password").prop("placeholder", isDark ? "Dark mode on" : "");
  });

  // --- animate effect on hero total ---
  $("#heroTotal").parent().animate({ opacity: 0.5 }, 300).animate({ opacity: 1 }, 300);
});
