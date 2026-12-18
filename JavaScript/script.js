
console.log("My Expense Journal is Working!");

// Get previously saved expenses
let expenses = JSON.parse(localStorage.getItem("expenses")) || [];

console.log(expenses);

// Display expenses in the history table

function displayExpenses() {

    let table = document.getElementById("expensesTable");

    if (!table) return;

    table.innerHTML = "";

    let searchInput = document.getElementById("searchExpense");
    let categoryFilter = document.getElementById("filterCategory");

    let searchText = searchInput ? searchInput.value.toLowerCase() : "";
    let selectedCategory = categoryFilter ? categoryFilter.value : "All";

    expenses.forEach(function(item, index) {

        let matchesSearch = item.merchant.toLowerCase().includes(searchText);

        let matchesCategory =
            selectedCategory === "All" ||
            item.category === selectedCategory;

        if (!matchesSearch || !matchesCategory) return;


let row = document.createElement("tr");

// Merchant
let merchantCell = document.createElement("td");
merchantCell.textContent = item.merchant;
row.appendChild(merchantCell);

// Amount
let amountCell = document.createElement("td");
amountCell.textContent = "₹" + Number(item.amount).toFixed(2);
row.appendChild(amountCell);

// Date
let dateCell = document.createElement("td");
dateCell.textContent = item.date;
row.appendChild(dateCell);

// Category Badge
let categoryCell = document.createElement("td");

let categoryBadge = document.createElement("span");
categoryBadge.textContent = item.category;
categoryBadge.className = "category-badge " + item.category.toLowerCase();

categoryCell.appendChild(categoryBadge);
row.appendChild(categoryCell);


        let actionCell = document.createElement("td");

        let deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "btn btn-danger btn-sm";

        deleteButton.addEventListener("click", function() {

            if (confirm("Are you sure you want to delete this expense?")) {

                expenses.splice(index, 1);

                localStorage.setItem("expenses", JSON.stringify(expenses));

                displayExpenses();
                updateDashboard();
                updateCategoryTotals();
                updateHistorySummary();
            }

        });

        actionCell.appendChild(deleteButton);
        row.appendChild(actionCell);

        table.appendChild(row);

    });

}


function updateHistorySummary() {

    let total = 0;
    let highest = 0;

    expenses.forEach(function(item) {

        let amount = Number(item.amount);

        total += amount;

        if (amount > highest) {
            highest = amount;
        }

    });

    let totalAmount = document.getElementById("historyTotalAmount");
    let transactionCount = document.getElementById("historyTransactionCount");
    let highestAmount = document.getElementById("historyHighestAmount");

    if (totalAmount)
        totalAmount.textContent = "₹" + total.toFixed(2);

    if (transactionCount)
        transactionCount.textContent = expenses.length;

    if (highestAmount)
        highestAmount.textContent = "₹" + highest.toFixed(2);
}

// Display saved expenses
displayExpenses();
updateHistorySummary();

let searchInput = document.getElementById("searchExpense");
let categoryFilter = document.getElementById("filterCategory");

if (searchInput) {
    searchInput.addEventListener("input", displayExpenses);
}

if (categoryFilter) {
    categoryFilter.addEventListener("change", displayExpenses);
}


// Update Dashboard Summary
function updateDashboard() {

    let total = 0;
    let monthlyTotal = 0;

    let currentMonth = new Date().toISOString().slice(0, 7);

    expenses.forEach(function(item) {

        total += Number(item.amount);

        if (item.date.slice(0, 7) === currentMonth) {
            monthlyTotal += Number(item.amount);
        }

    });

    let categories = [...new Set(
        expenses.map(function(item) {
            return item.category;
        })
    )];

    let totalExpense = document.getElementById("totalExpense");
    let monthlyExpense = document.getElementById("monthlyExpense");
    let totalTransactions = document.getElementById("totalTransactions");
    let totalCategories = document.getElementById("totalCategories");

    if (totalExpense) totalExpense.textContent = "₹" + total.toFixed(2);

    if (monthlyExpense) monthlyExpense.textContent = "₹" + monthlyTotal.toFixed(2);

    if (totalTransactions) totalTransactions.textContent = expenses.length;

    if (totalCategories) totalCategories.textContent = categories.length;
}

updateDashboard();


function updateCategoryTotals() {

    let categoryTotals = {
        Food: 0,
        Travel: 0,
        Shopping: 0,
        Education: 0,
        Other: 0
    };

    let categoryCounts = {
        Food: 0,
        Travel: 0,
        Shopping: 0,
        Education: 0,
        Other: 0
    };

    expenses.forEach(function(item) {

        if (categoryTotals[item.category] !== undefined) {
            categoryTotals[item.category] += Number(item.amount);
            categoryCounts[item.category]++;
        }

    });

    let grandTotal = Object.values(categoryTotals).reduce(
        (sum, amount) => sum + amount, 0
    );

    let categoryNames = ["Food", "Travel", "Shopping", "Education", "Other"];

    categoryNames.forEach(function(category) {

        let key = category.toLowerCase();

        let totalElement = document.getElementById(key + "Total");
        let countElement = document.getElementById(key + "Count");
        let progress = document.getElementById(key + "Progress");
        let percentageText = document.getElementById(key + "Percentage");

        let amount = categoryTotals[category];

        let percentage = grandTotal > 0
            ? (amount / grandTotal) * 100
            : 0;

        if (totalElement)
            totalElement.textContent = "₹" + amount.toFixed(2);

        if (countElement)
            countElement.textContent = categoryCounts[category];

        if (progress)
            progress.style.width = percentage + "%";

        if (percentageText)
            percentageText.textContent = percentage.toFixed(1) + "%";

    });

}
updateCategoryTotals();



// Add Expense Form
let form = document.getElementById("expenseForm");

if (form) {

    form.addEventListener("submit", function(event) {

        event.preventDefault();

        let newExpense = {
            merchant: form.elements["merchant"].value,
            amount: form.elements["amount"].value,
            date: form.elements["date"].value,
            category: form.elements["category"].value
        };

        expenses.push(newExpense);

        localStorage.setItem(
            "expenses",
            JSON.stringify(expenses)
        );

        form.reset();

        displayExpenses();
        updateDashboard();
        updateCategoryTotals();
        updateHistorySummary();

        let message = document.getElementById("successMessage");

if (message) {
    message.textContent = "Expense saved successfully!";
    message.style.display = "block";
    setTimeout(function() {
    message.style.display = "none";
}, 3000);
}

    });

}

