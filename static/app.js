document.addEventListener('DOMContentLoaded', () => {
    // State management
    let transactions = [];
    let thresholds = {};
    let isEditing = false;
    let currentEditId = null;
    let categoryChart = null;
    let trendChart = null;

    const categories = [
        "Housing", "Utilities", "Groceries", "Dining Out",
        "Transport", "Health & Medical", "Education",
        "Debt Repayment", "Savings", "Entertainment"
    ];


    // DOM Elements
    const transactionsTbody = document.getElementById('transactions-tbody');
    const totalBalanceEl = document.getElementById('total-balance');
    const totalExpensesEl = document.getElementById('total-expenses');
    const txnCountEl = document.getElementById('txn-count');
    const addTransactionBtn = document.getElementById('add-transaction-btn');
    const modalOverlay = document.getElementById('modal-overlay');
    const budgetModalOverlay = document.getElementById('budget-modal-overlay');
    const navBudgets = document.getElementById('nav-budgets');
    const closeBudgetModal = document.getElementById('close-budget-modal');
    const budgetList = document.getElementById('budget-list');
    const saveBudgetsBtn = document.getElementById('save-budgets-btn');

    const modalTitle = document.getElementById('modal-title');
    const closeModalBtn = document.getElementById('close-modal');
    const transactionForm = document.getElementById('transaction-form');
    const cancelBtn = document.getElementById('cancel-btn');
    const loader = document.getElementById('loader');

    // API Functions
    const fetchTransactions = async () => {
        try {
            showLoader(true);
            const response = await fetch('/transactions');
            transactions = await response.json();
            renderTransactions();
            updateStats();
            updateCharts();
        } catch (error) {
            console.error('Error fetching transactions:', error);
        } finally {
            showLoader(false);
        }
    };

    const fetchThresholds = async () => {
        try {
            const response = await fetch('/thresholds');
            const data = await response.json();
            thresholds = {};
            data.forEach(t => thresholds[t.category] = t.amount);
            renderTransactions();
        } catch (error) {
            console.error('Error fetching thresholds:', error);
        }
    };

    const fetchInsights = async () => {
        const insightText = document.getElementById('insight-text');
        try {
            const response = await fetch('/insights');
            const data = await response.json();
            if (data.insight) {
                insightText.textContent = data.insight;
            }
        } catch (error) {
            console.error('Error fetching insights:', error);
            insightText.textContent = "Unable to reach your advisor at the moment.";
        }
    };

    const saveThreshold = async (category, amount) => {
        try {
            await fetch('/thresholds', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ category, amount })
            });
        } catch (error) {
            console.error(`Error saving threshold for ${category}:`, error);
        }
    };

    const saveTransaction = async (data) => {
        try {
            const url = isEditing ? `/transactions/${currentEditId}` : '/transactions';
            const method = isEditing ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            if (response.ok) {
                await fetchTransactions();
                await fetchInsights();
                closeModal();
            }
        } catch (error) {
            console.error('Error saving transaction:', error);
        }
    };

    const deleteTransaction = async (id) => {
        if (!confirm('Are you sure you want to delete this transaction?')) return;

        try {
            const response = await fetch(`/transactions/${id}`, { method: 'DELETE' });
            if (response.ok) {
                await fetchTransactions();
                await fetchInsights();
            }
        } catch (error) {
            console.error('Error deleting transaction:', error);
        }
    };

    // UI Functions
    const renderTransactions = () => {
        transactionsTbody.innerHTML = '';
        const pulseGrid = document.getElementById('category-pulse-grid');
        pulseGrid.innerHTML = '';

        if (transactions.length === 0) {
            transactionsTbody.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 3rem; color: #94a3b8;">No transactions yet. Add one to get started!</td></tr>';
            pulseGrid.innerHTML = '<p style="color: #94a3b8; padding: 1rem;">Set thresholds to see your pulse.</p>';
            return;
        }

        const sorted = [...transactions].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

        // Group transactions by category
        const spendingByCategory = {};
        transactions.forEach(t => {
            spendingByCategory[t.category] = (spendingByCategory[t.category] || 0) + t.amount;
        });

        // Render Pulse Grid (Top Categories or all with thresholds)
        Object.keys(thresholds).forEach(cat => {
            const spent = spendingByCategory[cat] || 0;
            const limit = thresholds[cat];
            if (limit > 0) {
                const percent = Math.min((spent / limit) * 100, 100);
                const isOver = spent > limit;

                const card = document.createElement('div');
                card.className = 'pulse-card glass';
                card.innerHTML = `
                    <div class="pulse-info">
                        <h4>${cat}</h4>
                        <span class="pulse-amount">$${spent.toFixed(0)} / $${limit.toFixed(0)}</span>
                    </div>
                    <div class="progress-container">
                        <div class="progress-bar" style="width: ${percent}%; background: ${isOver ? 'var(--danger)' : 'var(--primary-color)'}"></div>
                    </div>
                    <span class="usage-text">${percent.toFixed(0)}% used</span>
                `;
                pulseGrid.appendChild(card);
            }
        });

        sorted.forEach(txn => {
            const date = new Date(txn.created_at).toLocaleDateString('en-US', {
                month: 'short', day: 'numeric', year: 'numeric'
            });

            // Budget alert logic
            const categorySpending = spendingByCategory[txn.category] || 0;
            const threshold = thresholds[txn.category];
            const isOver = threshold && categorySpending > threshold;

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>
                    <span class="category-tag" style="${isOver ? 'color: var(--danger); background: rgba(239, 68, 68, 0.1);' : ''}">
                        ${txn.category || 'Uncategorized'}
                        ${isOver ? ' <i class="fas fa-exclamation-triangle"></i>' : ''}
                    </span>
                </td>
                <td><span style="color: var(--text-primary);">${txn.description || '-'}</span></td>
                <td class="amount">$${txn.amount.toFixed(2)}</td>
                <td><span style="color: #94a3b8; font-size: 0.875rem;">${date}</span></td>
                <td>
                    <div class="actions-cell">
                        <button class="action-btn edit" onclick="window.editTxn(${txn.id})"><i class="fas fa-edit"></i></button>
                        <button class="action-btn delete" onclick="window.deleteTxn(${txn.id})"><i class="fas fa-trash"></i></button>
                    </div>
                </td>
            `;
            transactionsTbody.appendChild(tr);
        });
    };

    const updateCharts = () => {
        const categoryCanvas = document.getElementById('categoryChart');
        const trendCanvas = document.getElementById('trendChart');
        if (!categoryCanvas || !trendCanvas) return;

        const categoryCtx = categoryCanvas.getContext('2d');
        const trendCtx = trendCanvas.getContext('2d');

        // Prepare Category Data
        const spendingByCategory = {};
        transactions.forEach(t => {
            spendingByCategory[t.category] = (spendingByCategory[t.category] || 0) + t.amount;
        });

        const categoriesData = Object.keys(spendingByCategory).map(cat => ({
            label: cat,
            value: spendingByCategory[cat]
        })).sort((a, b) => b.value - a.value);

        // Prepare Trend Data (last 7 days)
        const dailySpend = {};
        const last7Days = [...Array(7)].map((_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - i);
            return d.toISOString().split('T')[0];
        }).reverse();

        last7Days.forEach(date => dailySpend[date] = 0);
        transactions.forEach(t => {
            const date = new Date(t.created_at).toISOString().split('T')[0];
            if (dailySpend[date] !== undefined) {
                dailySpend[date] += t.amount;
            }
        });

        // Category Chart (Doughnut)
        if (categoryChart) categoryChart.destroy();
        categoryChart = new Chart(categoryCtx, {
            type: 'doughnut',
            data: {
                labels: categoriesData.map(d => d.label),
                datasets: [{
                    data: categoriesData.map(d => d.value),
                    backgroundColor: [
                        '#6366f1', '#a855f7', '#ec4899', '#f43f5e', '#f97316',
                        '#eab308', '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6'
                    ],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'right',
                        labels: {
                            color: '#94a3b8',
                            padding: 20,
                            font: { family: 'Inter', size: 12 }
                        }
                    }
                }
            }
        });

        // Trend Chart (Line)
        if (trendChart) trendChart.destroy();
        trendChart = new Chart(trendCtx, {
            type: 'line',
            data: {
                labels: last7Days.map(d => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })),
                datasets: [{
                    label: 'Daily Spending',
                    data: last7Days.map(d => dailySpend[d]),
                    borderColor: '#6366f1',
                    backgroundColor: 'rgba(99, 102, 241, 0.1)',
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#6366f1',
                    pointBorderColor: '#fff',
                    pointHoverRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: { color: 'rgba(255,255,255,0.05)' },
                        ticks: {
                            color: '#94a3b8',
                            callback: value => '$' + value
                        }
                    },
                    x: {
                        grid: { display: false },
                        ticks: { color: '#94a3b8' }
                    }
                }
            }
        });
    };

    const updateStats = () => {
        const total = transactions.reduce((sum, txn) => sum + txn.amount, 0);
        totalBalanceEl.textContent = `$${total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        totalExpensesEl.textContent = `$${total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        txnCountEl.textContent = transactions.length;
    };

    const openBudgetModal = () => {
        budgetList.innerHTML = '';
        categories.forEach(cat => {
            const div = document.createElement('div');
            div.className = 'budget-item';
            div.innerHTML = `
                <label>${cat}</label>
                <input type="number" step="0.01" data-category="${cat}" value="${thresholds[cat] || 0}" placeholder="0.00">
            `;
            budgetList.appendChild(div);
        });
        budgetModalOverlay.classList.remove('hidden');
    };

    const closeBudgetModalFn = () => budgetModalOverlay.classList.add('hidden');

    const saveAllBudgets = async () => {
        const inputs = budgetList.querySelectorAll('input');
        const promises = [];
        inputs.forEach(input => {
            const amount = parseFloat(input.value) || 0;
            const category = input.dataset.category;
            if (amount !== (thresholds[category] || 0)) {
                promises.push(saveThreshold(category, amount));
            }
        });

        await Promise.all(promises);
        await fetchThresholds();
        closeBudgetModalFn();
    };

    const openModal = (txn = null) => {
        if (txn) {
            isEditing = true;
            currentEditId = txn.id;
            modalTitle.textContent = 'Edit Transaction';
            document.getElementById('amount').value = txn.amount;
            document.getElementById('category').value = txn.category || '';
            document.getElementById('description').value = txn.description || '';
        } else {
            isEditing = false;
            currentEditId = null;
            modalTitle.textContent = 'Add Transaction';
            transactionForm.reset();
        }
        modalOverlay.classList.remove('hidden');
    };

    const closeModal = () => modalOverlay.classList.add('hidden');

    const showLoader = (show) => {
        loader.style.display = show ? 'flex' : 'none';
        transactionsTbody.style.display = show ? 'none' : 'table-row-group';
    };

    // Event Listeners
    addTransactionBtn.addEventListener('click', () => openModal());
    closeModalBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);

    navBudgets.addEventListener('click', (e) => {
        e.preventDefault();
        openBudgetModal();
    });
    closeBudgetModal.addEventListener('click', closeBudgetModalFn);
    saveBudgetsBtn.addEventListener('click', saveAllBudgets);

    transactionForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const data = {
            amount: parseFloat(document.getElementById('amount').value),
            category: document.getElementById('category').value,
            description: document.getElementById('description').value
        };
        saveTransaction(data);
    });

    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) closeModal();
    });

    budgetModalOverlay.addEventListener('click', (e) => {
        if (e.target === budgetModalOverlay) closeBudgetModalFn();
    });

    window.editTxn = (id) => {
        const txn = transactions.find(t => t.id === id);
        if (txn) openModal(txn);
    };

    window.deleteTxn = (id) => deleteTransaction(id);

    // Initial load
    fetchTransactions();
    fetchThresholds();
    fetchInsights();
});


