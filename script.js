// Select elements
const transactionForm = document.querySelector('.transaction-form');
const transactionList = document.querySelector('.transaction-list');
const totalBalanceEl = document.querySelector('.financial-stats .stat-box:nth-child(1) .stat-value');
const totalIncomeEl = document.querySelector('.financial-stats .stat-box:nth-child(2) .stat-value');
const totalExpensesEl = document.querySelector('.financial-stats .stat-box:nth-child(3) .stat-value');
const categorySummaryTable = document.getElementById('categorySummary').querySelector('tbody');

let transactions = [];
let selectedType = null;

// Chart.js
const ctx = document.getElementById('transactionChart').getContext('2d');
let transactionChart = new Chart(ctx, {
    type: 'pie',
    data: { labels: ['No Data'], datasets: [{ data: [1], backgroundColor: ['#e0e0e0'] }] },
    options: {
        responsive: true,
        plugins: {
            legend: { position: 'bottom' },
            tooltip: { callbacks: { label: context => context.label + ': $' + context.parsed.toFixed(2) } }
        }
    }
});

// Load transactions from localStorage
window.addEventListener('load', () => {
    const storedTransactions = localStorage.getItem('transactions');
    if (storedTransactions) {
        transactions = JSON.parse(storedTransactions);
        renderTransactions();
        updateTotals();
        updateCategorySummary();
        updateChart();
    }
});

// Type selection
document.querySelectorAll('.type-box').forEach(box => {
    box.addEventListener('click', () => {
        document.querySelectorAll('.type-box').forEach(b => b.classList.remove('selected'));
        box.classList.add('selected');
        selectedType = box.classList.contains('income') ? 'income' : 'expense';
    });
});

// Form submit
transactionForm.addEventListener('submit', e => {
    e.preventDefault();
    const title = document.getElementById('title').value.trim();
    const amount = parseFloat(document.getElementById('amount').value);
    const category = document.getElementById('category').value || 'others';
    const date = document.getElementById('date').value || new Date().toISOString().split('T')[0];

    if (!title || isNaN(amount) || !selectedType) { 
        alert('Please fill all fields and select a type.'); 
        return; 
    }

    transactions.push({ title, amount, type: selectedType, category, date });
    saveTransactions();

    renderTransactions();
    updateTotals();
    updateCategorySummary();
    updateChart();

    transactionForm.reset();
    selectedType = null;
    document.querySelectorAll('.type-box').forEach(b => b.classList.remove('selected'));
});

// Save transactions to localStorage
function saveTransactions() {
    localStorage.setItem('transactions', JSON.stringify(transactions));
}

// Render transactions
function renderTransactions() {
    transactionList.innerHTML = '';
    transactions.forEach((tr, idx) => {
        const trItem = document.createElement('div');
        trItem.classList.add('transaction-item');
        trItem.innerHTML = `
            <span class="transaction-title">${tr.title}</span>
            <span class="transaction-amount ${tr.type}">${tr.type==='income'?'+':'-'}$${tr.amount.toFixed(2)}</span>
            <span class="transaction-date">${tr.date}</span>
            <button class="delete-btn-unique">Delete</button>
        `;
        trItem.querySelector('button').addEventListener('click', () => {
            transactions.splice(idx,1);
            saveTransactions();
            renderTransactions(); 
            updateTotals(); 
            updateCategorySummary(); 
            updateChart();
        });
        transactionList.appendChild(trItem);
    });
}

// Totals
function updateTotals() {
    let income=0, expenses=0;
    transactions.forEach(tr => tr.type==='income'? income+=tr.amount : expenses+=tr.amount);
    totalBalanceEl.textContent = `$${(income-expenses).toFixed(2)}`;
    totalIncomeEl.textContent = `$${income.toFixed(2)}`;
    totalExpensesEl.textContent = `$${expenses.toFixed(2)}`;
}

// Category summary
function updateCategorySummary() {
    const summary = {};
    transactions.forEach(tr => summary[tr.category] = (summary[tr.category]||0)+tr.amount);
    categorySummaryTable.innerHTML = '';

    for (const cat in summary) {
        // Determine color: green for income, red for expense
        const catType = transactions.find(tr => tr.category === cat).type;
        const color = catType==='income'? '#28a745' : '#dc3545';

        const displayCat = cat.charAt(0).toUpperCase() + cat.slice(1);
        const row = document.createElement('tr');
        row.innerHTML = `<td class="category" style="color:${color}">${displayCat}</td><td class="amount" style="color:${color}">$${summary[cat].toFixed(2)}</td>`;
        categorySummaryTable.appendChild(row);
    }
}

// Pie chart
function updateChart() {
    if(transactions.length===0){
        transactionChart.data.labels=['No Data'];
        transactionChart.data.datasets[0].data=[1];
        transactionChart.data.datasets[0].backgroundColor=['#e0e0e0'];
    } else {
        const categoryData = {}, colors=[];
        transactions.forEach(tr => categoryData[tr.category]=(categoryData[tr.category]||0)+tr.amount);

        const labels = Object.keys(categoryData);
        const data = Object.values(categoryData);

        // Assign colors per category + type
        labels.forEach(label => {
            const trType = transactions.find(t=>t.category===label).type;
            switch(label) {
                case 'food': colors.push('#FFA500'); break; // orange
                case 'rent': colors.push('#800080'); break; // purple
                case 'salary': colors.push('#28a745'); break; // green
                case 'shopping': colors.push('#00CED1'); break; // dark cyan
                case 'others': colors.push('#A52A2A'); break; // brown
                default: colors.push(trType==='income'? '#28a745':'#dc3545'); break;
            }
        });

        transactionChart.data.labels=labels;
        transactionChart.data.datasets[0].data=data;
        transactionChart.data.datasets[0].backgroundColor=colors;
    }
    transactionChart.update();
}

// Initial render
updateChart();
updateTotals();
updateCategorySummary();
