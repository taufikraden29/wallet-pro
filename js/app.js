// Main Application Controller for FinanceTracker

class FinanceTracker {
    constructor() {
        this.currentView = 'dashboard';
        this.currentTransactionType = 'expense';
        this.currentFilter = 'all';
        this.transactions = [];
        this.wallets = [];
        this.categories = {};
        this.settings = {};
        this.goals = [];

        this.initializeApp();
    }

    initializeApp() {
        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.init());
        } else {
            this.init();
        }
    }

    init() {
        this.loadData();
        this.setupEventListeners();
        this.setupTheme();
        this.updateDashboard();
        this.showView('dashboard');
        this.checkRecurringTransactions();
        this.checkDailyBudget();
    }

    loadData() {
        this.transactions = storage.getTransactions();
        this.wallets = storage.getWallets();
        this.categories = storage.getCategories();
        this.settings = storage.getSettings();
        this.goals = storage.getGoals();
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const view = e.currentTarget.dataset.view;
                this.showView(view);
            });
        });

        // Theme toggle
        document.getElementById('themeToggle').addEventListener('click', () => {
            this.toggleTheme();
        });

        // Add transaction button
        document.getElementById('addTransactionBtn').addEventListener('click', () => {
            this.openTransactionModal();
        });

        // Transaction modal
        document.getElementById('closeModal').addEventListener('click', () => {
            this.closeTransactionModal();
        });

        document.getElementById('modalOverlay').addEventListener('click', () => {
            this.closeTransactionModal();
        });

        // Transaction type buttons
        document.getElementById('incomeBtn').addEventListener('click', () => {
            this.setTransactionType('income');
        });

        document.getElementById('expenseBtn').addEventListener('click', () => {
            this.setTransactionType('expense');
        });

        // Transaction form
        document.getElementById('transactionForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleTransactionSubmit();
        });

        // Search
        document.getElementById('searchBtn').addEventListener('click', () => {
            this.openSearchModal();
        });

        document.getElementById('closeSearch').addEventListener('click', () => {
            this.closeSearchModal();
        });

        document.getElementById('searchOverlay').addEventListener('click', () => {
            this.closeSearchModal();
        });

        document.getElementById('searchInput').addEventListener('input', (e) => {
            this.handleSearch(e.target.value);
        });

        // Filter pills
        document.querySelectorAll('.filter-pill').forEach(pill => {
            pill.addEventListener('click', (e) => {
                this.setFilter(e.currentTarget.dataset.filter);
            });
        });

        // Settings
        document.getElementById('saveBudgetBtn').addEventListener('click', () => {
            this.saveDailyBudget();
        });

        document.getElementById('exportBtn').addEventListener('click', () => {
            this.exportData();
        });

        document.getElementById('importBtn').addEventListener('click', () => {
            document.getElementById('importFile').click();
        });

        document.getElementById('importFile').addEventListener('change', (e) => {
            this.importData(e.target.files[0]);
        });

        document.getElementById('clearDataBtn').addEventListener('click', () => {
            if (confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
                this.clearAllData();
            }
        });

        // Period buttons for analytics
        document.querySelectorAll('.period-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.setAnalyticsPeriod(e.currentTarget.dataset.period);
            });
        });

        // Calendar navigation
        document.getElementById('prevMonth').addEventListener('click', () => {
            this.changeCalendarMonth(-1);
        });

        document.getElementById('nextMonth').addEventListener('click', () => {
            this.changeCalendarMonth(1);
        });

        // Add wallet button
        document.getElementById('addWalletBtn').addEventListener('click', () => {
            this.addWallet();
        });

        // Wallet modal
        document.getElementById('closeWalletModal').addEventListener('click', () => {
            this.closeWalletModal();
        });

        document.getElementById('walletModalOverlay').addEventListener('click', () => {
            this.closeWalletModal();
        });

        document.getElementById('walletForm').addEventListener('submit', (e) => {
            this.handleWalletSubmit(e);
        });

        // Wallet icon selection
        document.querySelectorAll('.wallet-icon-option').forEach(option => {
            option.addEventListener('click', (e) => {
                e.preventDefault();
                const icon = e.currentTarget.dataset.icon;
                const color = e.currentTarget.dataset.color;

                // Remove selected class from all options
                document.querySelectorAll('.wallet-icon-option').forEach(opt => {
                    opt.classList.remove('selected');
                });

                // Add selected class to clicked option
                e.currentTarget.classList.add('selected');

                // Update hidden form fields
                document.getElementById('walletIcon').value = icon;
                document.getElementById('walletColor').value = color;
            });
        });

        // Transfer funds button
        const transferFundsBtn = document.getElementById('transferFundsBtn');
        if (transferFundsBtn) {
            transferFundsBtn.addEventListener('click', () => {
                this.openTransferModal();
            });
        }

        // Add goal button
        document.getElementById('addGoalBtn').addEventListener('click', () => {
            this.addGoal();
        });

        // Menu button
        document.getElementById('menuBtn').addEventListener('click', () => {
            this.toggleMenu();
        });
    }

    // View Management
    showView(viewName) {
        // Hide all views
        document.querySelectorAll('[id$="View"]').forEach(view => {
            view.classList.add('hidden');
        });

        // Show selected view
        const selectedView = document.getElementById(`${viewName}View`);
        if (selectedView) {
            selectedView.classList.remove('hidden');
        }

        // Update navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.remove('text-blue-600', 'dark:text-blue-400');
            btn.classList.add('text-gray-500', 'dark:text-gray-400');
        });

        const activeBtn = document.querySelector(`[data-view="${viewName}"]`);
        if (activeBtn) {
            activeBtn.classList.remove('text-gray-500', 'dark:text-gray-400');
            activeBtn.classList.add('text-blue-600', 'dark:text-blue-400');
        }

        this.currentView = viewName;

        // Update view-specific content
        this.updateViewContent(viewName);
    }

    updateViewContent(viewName) {
        switch (viewName) {
            case 'dashboard':
                this.updateDashboard();
                break;
            case 'transactions':
                this.updateTransactionsList();
                break;
            case 'analytics':
                this.updateAnalytics();
                break;
            case 'calendar':
                this.updateCalendar();
                break;
            case 'settings':
                this.updateSettings();
                break;
            case 'wallets':
                this.updateWallets();
                break;
            case 'goals':
                this.updateGoals();
                break;
        }
    }

    // Theme Management
    setupTheme() {
        const isDark = this.settings.darkMode || false;
        if (isDark) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    }

    toggleTheme() {
        const isDark = document.documentElement.classList.toggle('dark');
        storage.updateSetting('darkMode', isDark);
        this.settings.darkMode = isDark;
    }

    // Dashboard Updates
    updateDashboard() {
        this.updateBalanceDisplay();
        this.updateQuickStats();
        this.updateRecentTransactions();
        if (window.chartsManager) {
            window.chartsManager.updateMonthlyChart();
        }
    }

    updateBalanceDisplay() {
        const totalBalance = storage.getTotalBalance();
        const totalIncome = storage.getTotalIncome('month');
        const totalExpense = storage.getTotalExpense('month');

        document.getElementById('totalBalance').textContent = this.formatCurrency(totalBalance);
        document.getElementById('totalIncome').textContent = `+${this.formatCurrency(totalIncome)}`;
        document.getElementById('totalExpense').textContent = `-${this.formatCurrency(totalExpense)}`;
    }

    updateQuickStats() {
        const dailyBudget = this.settings.dailyBudget || 0;
        const todayExpense = storage.getTotalExpense('today');
        const budgetRemaining = dailyBudget - todayExpense;

        document.getElementById('dailyBudget').textContent = this.formatCurrency(dailyBudget);
        document.getElementById('budgetRemaining').textContent = `${this.formatCurrency(budgetRemaining)} left`;

        // Update budget indicator
        const budgetElement = document.getElementById('dailyBudget').parentElement.parentElement;
        budgetElement.classList.remove('budget-warning', 'budget-danger');

        if (budgetRemaining < 0) {
            budgetElement.classList.add('budget-danger');
        } else if (budgetRemaining < dailyBudget * 0.2) {
            budgetElement.classList.add('budget-warning');
        }

        // Update savings goal progress
        this.updateSavingsProgress();
    }

    updateSavingsProgress() {
        if (this.goals.length > 0) {
            const mainGoal = this.goals[0];
            const progress = Math.round((mainGoal.current / mainGoal.target) * 100);

            document.getElementById('savingsProgress').textContent = `${progress}%`;
            document.getElementById('savingsProgressBar').style.width = `${progress}%`;
        }
    }

    updateRecentTransactions() {
        const recentTransactions = this.transactions.slice(0, 5);
        const container = document.getElementById('recentTransactions');

        if (recentTransactions.length === 0) {
            container.innerHTML = '<p class="text-gray-500 dark:text-gray-400 text-sm">No transactions yet</p>';
            return;
        }

        container.innerHTML = recentTransactions.map(transaction =>
            this.createTransactionItem(transaction, true)
        ).join('');
    }

    // Transaction Management
    openTransactionModal(transaction = null) {
        const modal = document.getElementById('addTransactionModal');
        const form = document.getElementById('transactionForm');

        modal.classList.remove('hidden');
        setTimeout(() => {
            modal.querySelector('#modalContent').classList.add('bottom-sheet-enter-active');
        }, 10);

        // Reset form
        form.reset();

        // Set today's date as default
        document.getElementById('date').value = new Date().toISOString().split('T')[0];

        // Populate categories and wallets
        this.populateCategories();
        this.populateWallets();

        // If editing, populate form
        if (transaction) {
            this.editTransaction(transaction);
        } else {
            this.setTransactionType('expense');
        }
    }

    closeTransactionModal() {
        const modal = document.getElementById('addTransactionModal');
        const content = modal.querySelector('#modalContent');

        content.classList.remove('bottom-sheet-enter-active');
        setTimeout(() => {
            modal.classList.add('hidden');
        }, 300);
    }

    setTransactionType(type) {
        this.currentTransactionType = type;

        const incomeBtn = document.getElementById('incomeBtn');
        const expenseBtn = document.getElementById('expenseBtn');

        if (type === 'income') {
            incomeBtn.classList.add('border-green-500', 'text-green-600');
            incomeBtn.classList.remove('border-gray-300', 'text-gray-600');
            expenseBtn.classList.add('border-gray-300', 'text-gray-600');
            expenseBtn.classList.remove('border-red-500', 'text-red-600');
        } else {
            expenseBtn.classList.add('border-red-500', 'text-red-600');
            expenseBtn.classList.remove('border-gray-300', 'text-gray-600');
            incomeBtn.classList.add('border-gray-300', 'text-gray-600');
            incomeBtn.classList.remove('border-green-500', 'text-green-600');
        }

        this.populateCategories();
    }

    populateCategories() {
        const categorySelect = document.getElementById('category');
        const categories = this.categories[this.currentTransactionType] || [];

        categorySelect.innerHTML = '<option value="">Select category</option>' +
            categories.map(cat =>
                `<option value="${cat.id}">${cat.name}</option>`
            ).join('');
    }

    populateWallets() {
        const walletSelect = document.getElementById('wallet');

        walletSelect.innerHTML = '<option value="">Select wallet</option>' +
            this.wallets.map(wallet =>
                `<option value="${wallet.id}">${wallet.name} (${this.formatCurrency(wallet.balance)})</option>`
            ).join('');
    }

    handleTransactionSubmit() {
        const formData = new FormData(document.getElementById('transactionForm'));
        const transaction = {
            type: this.currentTransactionType,
            amount: parseFloat(formData.get('amount')),
            category: formData.get('category'),
            wallet: formData.get('wallet'),
            date: formData.get('date'),
            note: formData.get('note'),
            recurring: formData.get('recurring') === 'on'
        };

        if (this.validateTransaction(transaction)) {
            const newTransaction = storage.addTransaction(transaction);

            // Update wallet balance
            storage.updateWalletBalance(transaction.wallet, transaction.amount, transaction.type);

            // Handle recurring transactions
            if (transaction.recurring) {
                storage.addRecurring(transaction);
            }

            this.transactions = storage.getTransactions();
            this.wallets = storage.getWallets();

            this.closeTransactionModal();
            this.updateDashboard();
            this.showNotification('Transaction added successfully!', 'success');
        }
    }

    validateTransaction(transaction) {
        if (!transaction.amount || transaction.amount <= 0) {
            this.showNotification('Please enter a valid amount', 'error');
            return false;
        }

        if (!transaction.category) {
            this.showNotification('Please select a category', 'error');
            return false;
        }

        if (!transaction.wallet) {
            this.showNotification('Please select a wallet', 'error');
            return false;
        }

        // Check wallet balance for expenses
        if (transaction.type === 'expense') {
            const wallet = this.wallets.find(w => w.id === transaction.wallet);
            if (wallet && wallet.balance < transaction.amount) {
                this.showNotification('Insufficient balance in selected wallet', 'error');
                return false;
            }
        }

        return true;
    }

    // Transactions List
    updateTransactionsList() {
        const container = document.getElementById('transactionsList');
        let filteredTransactions = this.getFilteredTransactions();

        if (filteredTransactions.length === 0) {
            container.innerHTML = '<p class="text-gray-500 dark:text-gray-400 text-center py-8">No transactions found</p>';
            return;
        }

        container.innerHTML = filteredTransactions.map(transaction =>
            this.createTransactionItem(transaction, false)
        ).join('');

        // Add swipe gestures
        this.addSwipeGestures();
    }

    getFilteredTransactions() {
        let filtered = [...this.transactions];

        switch (this.currentFilter) {
            case 'income':
                filtered = filtered.filter(t => t.type === 'income');
                break;
            case 'expense':
                filtered = filtered.filter(t => t.type === 'expense');
                break;
            case 'large':
                filtered = filtered.filter(t => t.amount > 500000);
                break;
            case 'weekend':
                filtered = filtered.filter(t => {
                    const date = new Date(t.date);
                    const day = date.getDay();
                    return day === 0 || day === 6; // Sunday or Saturday
                });
                break;
        }

        return filtered;
    }

    setFilter(filter) {
        this.currentFilter = filter;

        // Update filter pills
        document.querySelectorAll('.filter-pill').forEach(pill => {
            pill.classList.remove('bg-blue-600', 'text-white');
            pill.classList.add('bg-gray-200', 'dark:bg-gray-700', 'text-gray-700', 'dark:text-gray-300');
        });

        const activePill = document.querySelector(`[data-filter="${filter}"]`);
        if (activePill) {
            activePill.classList.remove('bg-gray-200', 'dark:bg-gray-700', 'text-gray-700', 'dark:text-gray-300');
            activePill.classList.add('bg-blue-600', 'text-white');
        }

        this.updateTransactionsList();
    }

    createTransactionItem(transaction, compact = false) {
        const category = this.categories[transaction.type]?.find(c => c.id === transaction.category);
        const wallet = this.wallets.find(w => w.id === transaction.wallet);
        const isIncome = transaction.type === 'income';

        const iconColor = category?.color || '#6b7280';
        const iconName = category?.icon || 'fa-circle';
        const amountClass = isIncome ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400';
        const amountSign = isIncome ? '+' : '-';

        if (compact) {
            return `
                <div class="flex items-center justify-between p-2 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors">
                    <div class="flex items-center space-x-3">
                        <div class="w-8 h-8 rounded-full flex items-center justify-center" style="background-color: ${iconColor}20;">
                            <i class="fas ${iconName} text-xs" style="color: ${iconColor};"></i>
                        </div>
                        <div>
                            <p class="text-sm font-medium text-gray-800 dark:text-white">${category?.name || 'Unknown'}</p>
                            <p class="text-xs text-gray-500 dark:text-gray-400">${transaction.note || 'No note'}</p>
                        </div>
                    </div>
                    <div class="text-right">
                        <p class="${amountClass} font-semibold text-sm">${amountSign}${this.formatCurrency(transaction.amount)}</p>
                        <p class="text-xs text-gray-500 dark:text-gray-400">${this.formatDate(transaction.date)}</p>
                    </div>
                </div>
            `;
        }

        return `
            <div class="transaction-item bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm" data-id="${transaction.id}">
                <div class="flex items-center justify-between">
                    <div class="flex items-center space-x-3">
                        <div class="w-10 h-10 rounded-full flex items-center justify-center" style="background-color: ${iconColor}20;">
                            <i class="fas ${iconName}" style="color: ${iconColor};"></i>
                        </div>
                        <div>
                            <p class="font-medium text-gray-800 dark:text-white">${category?.name || 'Unknown'}</p>
                            <p class="text-sm text-gray-500 dark:text-gray-400">${wallet?.name || 'Unknown'} • ${transaction.note || 'No note'}</p>
                        </div>
                    </div>
                    <div class="text-right">
                        <p class="${amountClass} font-bold">${amountSign}${this.formatCurrency(transaction.amount)}</p>
                        <p class="text-xs text-gray-500 dark:text-gray-400">${this.formatDate(transaction.date)}</p>
                    </div>
                </div>
                <div class="flex space-x-2 mt-3">
                    <button onclick="app.editTransactionById(${transaction.id})" class="flex-1 py-1 text-xs bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300 rounded hover:bg-blue-200 dark:hover:bg-blue-800 transition-colors">
                        <i class="fas fa-edit mr-1"></i> Edit
                    </button>
                    <button onclick="app.deleteTransactionById(${transaction.id})" class="flex-1 py-1 text-xs bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-300 rounded hover:bg-red-200 dark:hover:bg-red-800 transition-colors">
                        <i class="fas fa-trash mr-1"></i> Delete
                    </button>
                </div>
            </div>
        `;
    }

    editTransactionById(id) {
        const transaction = this.transactions.find(t => t.id === id);
        if (transaction) {
            this.openTransactionModal(transaction);
        }
    }

    deleteTransactionById(id) {
        if (confirm('Are you sure you want to delete this transaction?')) {
            const transaction = this.transactions.find(t => t.id === id);
            if (transaction) {
                storage.deleteTransaction(id);
                // Reverse wallet balance update
                storage.updateWalletBalance(transaction.wallet, transaction.amount, transaction.type === 'expense' ? 'income' : 'expense');

                this.transactions = storage.getTransactions();
                this.wallets = storage.getWallets();
                this.updateDashboard();
                this.showNotification('Transaction deleted successfully!', 'success');
            }
        }
    }

    // Search functionality
    openSearchModal() {
        document.getElementById('searchModal').classList.remove('hidden');
        document.getElementById('searchInput').focus();
    }

    closeSearchModal() {
        document.getElementById('searchModal').classList.add('hidden');
        document.getElementById('searchInput').value = '';
        document.getElementById('searchResults').innerHTML = '';
    }

    handleSearch(query) {
        const results = this.transactions.filter(transaction => {
            const searchStr = query.toLowerCase();
            return transaction.note?.toLowerCase().includes(searchStr) ||
                transaction.category?.toLowerCase().includes(searchStr) ||
                transaction.amount.toString().includes(searchStr);
        });

        const resultsContainer = document.getElementById('searchResults');

        if (results.length === 0) {
            resultsContainer.innerHTML = '<p class="text-gray-500 dark:text-gray-400 text-center py-4">No results found</p>';
            return;
        }

        resultsContainer.innerHTML = results.slice(0, 10).map(transaction =>
            this.createTransactionItem(transaction, true)
        ).join('');
    }

    // Analytics
    updateAnalytics() {
        if (window.analyticsManager) {
            window.analyticsManager.updateAnalytics();
        }
    }

    setAnalyticsPeriod(period) {
        // Update period buttons
        document.querySelectorAll('.period-btn').forEach(btn => {
            btn.classList.remove('bg-blue-600', 'text-white');
            btn.classList.add('bg-gray-200', 'dark:bg-gray-700', 'text-gray-700', 'dark:text-gray-300');
        });

        const activeBtn = document.querySelector(`[data-period="${period}"]`);
        if (activeBtn) {
            activeBtn.classList.remove('bg-gray-200', 'dark:bg-gray-700', 'text-gray-700', 'dark:text-gray-300');
            activeBtn.classList.add('bg-blue-600', 'text-white');
        }

        this.updateAnalytics();
    }

    // Calendar
    updateCalendar() {
        if (window.calendarManager) {
            window.calendarManager.render();
        }
    }

    changeCalendarMonth(direction) {
        if (window.calendarManager) {
            window.calendarManager.changeMonth(direction);
        }
    }

    // Wallets
    updateWallets() {
        const container = document.getElementById('walletsList');

        // Update total balance display
        const totalBalance = storage.getTotalBalance();
        const totalBalanceElement = document.getElementById('walletsTotalBalance');
        if (totalBalanceElement) {
            totalBalanceElement.textContent = this.formatCurrency(totalBalance);
        }

        if (this.wallets.length === 0) {
            container.innerHTML = `
                <div class="text-center py-12">
                    <div class="w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                        <i class="fas fa-wallet text-3xl text-gray-400 dark:text-gray-600"></i>
                    </div>
                    <h3 class="text-lg font-medium text-gray-900 dark:text-white mb-2">No Wallets Yet</h3>
                    <p class="text-gray-500 dark:text-gray-400 mb-6">Start by creating your first wallet!</p>
                    <button id="addWalletBtnEmpty" class="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors">
                        <i class="fas fa-plus mr-2"></i>Create Wallet
                    </button>
                </div>
            `;

            // Add event listener to the empty state button
            document.getElementById('addWalletBtnEmpty').addEventListener('click', () => {
                this.addWallet();
            });
        } else {
            container.innerHTML = this.wallets.map(wallet => `
                <div class="wallet-card bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
                    <div class="flex items-center justify-between">
                        <div class="flex items-center space-x-3">
                            <div class="wallet-icon-container w-10 h-10 rounded-full flex items-center justify-center" style="background-color: ${wallet.color}20;">
                                <i class="fas ${wallet.icon}" style="color: ${wallet.color};"></i>
                            </div>
                            <div>
                                <p class="font-medium text-gray-800 dark:text-white">${wallet.name}</p>
                                <p class="text-sm text-gray-500 dark:text-gray-400">Balance</p>
                            </div>
                        </div>
                        <div class="text-right">
                            <p class="wallet-amount font-bold text-gray-800 dark:text-white">${this.formatCurrency(wallet.balance)}</p>
                            <div class="wallet-actions flex space-x-1 mt-1">
                                <button onclick="app.viewWalletTransactions('${wallet.id}')" class="text-xs text-blue-600 dark:text-blue-400">
                                    <i class="fas fa-history"></i>
                                </button>
                                <button onclick="app.editWallet('${wallet.id}')" class="text-xs text-blue-600 dark:text-blue-400">
                                    <i class="fas fa-edit"></i>
                                </button>
                                <button onclick="app.deleteWallet('${wallet.id}')" class="text-xs text-red-600 dark:text-red-400">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </div>
                        </div>
                    </div>

                    <!-- Show recent transactions if wallet has transactions -->
                    <div class="wallet-transaction-section mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                        <div class="flex justify-between text-sm">
                            <span class="text-gray-500 dark:text-gray-400">Recent Transactions:</span>
                            <button onclick="app.viewWalletTransactions('${wallet.id}')" class="text-blue-600 dark:text-blue-400 hover:underline">
                                See All
                            </button>
                        </div>
                        <div id="recent-transactions-${wallet.id}" class="wallet-transaction-list text-xs mt-2 space-y-1">
                            <!-- Recent transactions will be loaded here -->
                        </div>
                    </div>
                </div>
            `).join('');

            // Load recent transactions for each wallet
            this.wallets.forEach(wallet => {
                this.loadRecentTransactionsForWallet(wallet.id);
            });
        }
    }

    addWallet() {
        this.openWalletModal();
    }

    openWalletModal(wallet = null) {
        const modal = document.getElementById('addWalletModal');
        const form = document.getElementById('walletForm');
        const title = document.getElementById('walletModalTitle');
        const saveBtn = document.getElementById('saveWalletBtn');

        modal.classList.remove('hidden');
        setTimeout(() => {
            document.getElementById('walletModalContent').classList.add('bottom-sheet-enter-active');
        }, 10);

        // Reset form
        form.reset();

        // Set default values
        document.getElementById('walletIcon').value = 'fa-wallet';
        document.getElementById('walletColor').value = '#3b82f6';

        // Reset icon selection
        document.querySelectorAll('.wallet-icon-option').forEach(option => {
            option.classList.remove('selected');
        });
        // Set first icon as selected by default
        document.querySelector('.wallet-icon-option[data-icon="fa-wallet"]').classList.add('selected');

        if (wallet) {
            // Editing existing wallet
            title.textContent = 'Edit Wallet';
            saveBtn.textContent = 'Update Wallet';
            document.getElementById('walletName').value = wallet.name;
            document.getElementById('walletBalance').value = wallet.balance;

            // Set the selected icon
            document.querySelectorAll('.wallet-icon-option').forEach(option => {
                option.classList.remove('selected');
                if (option.dataset.icon === wallet.icon) {
                    option.classList.add('selected');
                }
            });
            document.getElementById('walletIcon').value = wallet.icon;
            document.getElementById('walletColor').value = wallet.color;

            // Store wallet ID for later use in update
            saveBtn.dataset.walletId = wallet.id;
        } else {
            // Adding new wallet
            title.textContent = 'Add Wallet';
            saveBtn.textContent = 'Add Wallet';
            document.getElementById('walletBalance').value = 0;

            // Remove any existing wallet ID from the button
            delete saveBtn.dataset.walletId;
        }
    }

    closeWalletModal() {
        const modal = document.getElementById('addWalletModal');
        const content = document.getElementById('walletModalContent');

        content.classList.remove('bottom-sheet-enter-active');
        setTimeout(() => {
            modal.classList.add('hidden');
        }, 300);
    }

    handleWalletSubmit(event) {
        event.preventDefault();

        const walletData = {
            name: document.getElementById('walletName').value,
            balance: parseFloat(document.getElementById('walletBalance').value) || 0,
            icon: document.getElementById('walletIcon').value,
            color: document.getElementById('walletColor').value
        };

        if (!walletData.name) {
            this.showNotification('Please enter a wallet name', 'error');
            return;
        }

        // For simplicity, we'll just update the UI - the actual logic will be in the save function
        this.saveWallet(walletData);
    }

    saveWallet(walletData) {
        const saveBtn = document.getElementById('saveWalletBtn');
        const walletId = saveBtn.dataset.walletId;

        if (walletId) {
            // Editing existing wallet
            const updatedWallet = {
                ...walletData
            };

            storage.updateWallet(walletId, updatedWallet);
            this.wallets = storage.getWallets();
            this.updateWallets();
            this.closeWalletModal();
            this.showNotification('Wallet updated successfully!', 'success');
        } else {
            // Adding new wallet
            const newWallet = {
                ...walletData
            };

            storage.addWallet(newWallet);
            this.wallets = storage.getWallets();
            this.updateWallets();
            this.closeWalletModal();
            this.showNotification('Wallet added successfully!', 'success');
        }
    }

    loadRecentTransactionsForWallet(walletId) {
        const recentTransactions = this.transactions
            .filter(t => t.wallet === walletId)
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .slice(0, 3); // Get last 3 transactions

        const container = document.getElementById(`recent-transactions-${walletId}`);
        if (!container) return;

        if (recentTransactions.length === 0) {
            container.innerHTML = '<p class="text-gray-500 dark:text-gray-400">No transactions yet</p>';
            return;
        }

        container.innerHTML = recentTransactions.map(transaction => {
            const category = this.categories[transaction.type]?.find(c => c.id === transaction.category);
            const isIncome = transaction.type === 'income';
            const amountSign = isIncome ? '+' : '-';
            const amountClass = isIncome ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400';

            return `
                <div class="wallet-transaction-item flex justify-between items-center py-1">
                    <div class="flex items-center space-x-2">
                        <i class="fas ${category?.icon || 'fa-circle'} text-xs" style="color: ${category?.color || '#6b7280'};"></i>
                        <span class="text-gray-700 dark:text-gray-300">${category?.name || 'Unknown'}</span>
                    </div>
                    <span class="${amountClass}">${amountSign}${this.formatCurrency(transaction.amount)}</span>
                </div>
            `;
        }).join('');
    }

    viewWalletTransactions(walletId) {
        const wallet = this.wallets.find(w => w.id === walletId);
        if (!wallet) return;

        // Filter transactions for this wallet and show in a modal
        const walletTransactions = this.transactions
            .filter(t => t.wallet === walletId)
            .sort((a, b) => new Date(b.date) - new Date(a.date));

        // Create a modal to show wallet transactions
        this.showWalletTransactionsModal(wallet, walletTransactions);
    }

    showWalletTransactionsModal(wallet, transactions) {
        // Create modal element
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50';
        modal.innerHTML = `
            <div class="bg-white dark:bg-gray-800 rounded-xl shadow-xl w-11/12 max-w-md max-h-[80vh] overflow-hidden flex flex-col">
                <div class="p-4 border-b border-gray-200 dark:border-gray-700">
                    <div class="flex items-center justify-between">
                        <div class="flex items-center space-x-3">
                            <div class="w-10 h-10 rounded-full flex items-center justify-center" style="background-color: ${wallet.color}20;">
                                <i class="fas ${wallet.icon}" style="color: ${wallet.color};"></i>
                            </div>
                            <div>
                                <h3 class="font-semibold text-gray-800 dark:text-white">${wallet.name}</h3>
                                <p class="text-sm text-gray-500 dark:text-gray-400">${this.formatCurrency(wallet.balance)}</p>
                            </div>
                        </div>
                        <button id="closeWalletTransactionsModal" class="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
                            <i class="fas fa-times text-gray-600 dark:text-gray-300"></i>
                        </button>
                    </div>
                </div>

                <div class="overflow-y-auto flex-1 p-4">
                    <div id="walletTransactionsList" class="space-y-3">
                        ${transactions.length === 0
                            ? '<p class="text-gray-500 dark:text-gray-400 text-center py-4">No transactions yet</p>'
                            : transactions.map(transaction => {
                                const category = this.categories[transaction.type]?.find(c => c.id === transaction.category);
                                const isIncome = transaction.type === 'income';
                                const amountSign = isIncome ? '+' : '-';
                                const amountClass = isIncome ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400';

                                return `
                                    <div class="bg-gray-50 dark:bg-gray-700 rounded-lg p-3">
                                        <div class="flex items-center justify-between">
                                            <div class="flex items-center space-x-3">
                                                <div class="w-8 h-8 rounded-full flex items-center justify-center" style="background-color: ${category?.color}20;">
                                                    <i class="fas ${category?.icon || 'fa-circle'}" style="color: ${category?.color || '#6b7280'};"></i>
                                                </div>
                                                <div>
                                                    <p class="font-medium text-gray-800 dark:text-white">${category?.name || 'Unknown'}</p>
                                                    <p class="text-xs text-gray-500 dark:text-gray-400">${transaction.note || 'No note'}</p>
                                                </div>
                                            </div>
                                            <div class="text-right">
                                                <p class="${amountClass} font-semibold">${amountSign}${this.formatCurrency(transaction.amount)}</p>
                                                <p class="text-xs text-gray-500 dark:text-gray-400">${this.formatDate(transaction.date)}</p>
                                            </div>
                                        </div>
                                    </div>
                                `;
                            }).join('')
                        }
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // Add event listener to close button
        document.getElementById('closeWalletTransactionsModal').addEventListener('click', () => {
            document.body.removeChild(modal);
        });
    }

    editWallet(id) {
        const wallet = this.wallets.find(w => w.id === id);
        if (wallet) {
            this.openWalletModal(wallet);
        }
    }

    deleteWallet(id) {
        const wallet = this.wallets.find(w => w.id === id);
        if (wallet && confirm(`Are you sure you want to delete ${wallet.name}?`)) {
            storage.deleteWallet(id);
            this.wallets = storage.getWallets();
            this.updateWallets();
            this.showNotification('Wallet deleted successfully!', 'success');
        }
    }

    openTransferModal() {
        if (this.wallets.length < 2) {
            this.showNotification('You need at least 2 wallets to transfer funds', 'error');
            return;
        }

        // Create transfer modal
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50';
        modal.innerHTML = `
            <div class="bg-white dark:bg-gray-800 rounded-xl shadow-xl w-11/12 max-w-md p-6">
                <div class="flex items-center justify-between mb-4">
                    <h3 class="text-lg font-semibold text-gray-800 dark:text-white">Transfer Funds</h3>
                    <button id="closeTransferModal" class="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
                        <i class="fas fa-times text-gray-600 dark:text-gray-300"></i>
                    </button>
                </div>

                <form id="transferForm">
                    <div class="mb-4">
                        <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">From Wallet</label>
                        <select id="transferFromWallet" required
                            class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-white">
                            ${this.wallets.map(wallet => `
                                <option value="${wallet.id}">${wallet.name} (${this.formatCurrency(wallet.balance)})</option>
                            `).join('')}
                        </select>
                    </div>

                    <div class="mb-4">
                        <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">To Wallet</label>
                        <select id="transferToWallet" required
                            class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-white">
                            ${this.wallets.map(wallet => `
                                <option value="${wallet.id}">${wallet.name} (${this.formatCurrency(wallet.balance)})</option>
                            `).join('')}
                        </select>
                    </div>

                    <div class="mb-4">
                        <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Amount</label>
                        <div class="relative">
                            <span class="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">Rp</span>
                            <input type="number" id="transferAmount" required min="1" step="100"
                                class="w-full pl-8 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-white"
                                placeholder="0">
                        </div>
                    </div>

                    <div class="mb-4">
                        <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Note</label>
                        <input type="text" id="transferNote"
                            class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-white"
                            placeholder="Transfer note">
                    </div>

                    <div class="flex space-x-3">
                        <button type="submit" class="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg transition-colors">
                            Transfer
                        </button>
                        <button type="button" id="cancelTransfer" class="flex-1 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 py-2 px-4 rounded-lg transition-colors">
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        `;

        document.body.appendChild(modal);

        // Add event listeners to the modal
        document.getElementById('closeTransferModal').addEventListener('click', () => {
            document.body.removeChild(modal);
        });

        document.getElementById('cancelTransfer').addEventListener('click', () => {
            document.body.removeChild(modal);
        });

        document.getElementById('transferForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleTransferSubmit();
            document.body.removeChild(modal);
        });

        // Ensure "from" and "to" wallets are different
        const fromSelect = document.getElementById('transferFromWallet');
        const toSelect = document.getElementById('transferToWallet');

        fromSelect.addEventListener('change', () => {
            const fromValue = fromSelect.value;
            const newOptions = Array.from(this.wallets)
                .filter(wallet => wallet.id !== fromValue)
                .map(wallet => `
                    <option value="${wallet.id}">${wallet.name} (${this.formatCurrency(wallet.balance)})</option>
                `);

            toSelect.innerHTML = newOptions.join('');
        });

        toSelect.addEventListener('change', () => {
            const toValue = toSelect.value;
            const newOptions = Array.from(this.wallets)
                .filter(wallet => wallet.id !== toValue)
                .map(wallet => `
                    <option value="${wallet.id}">${wallet.name} (${this.formatCurrency(wallet.balance)})</option>
                `);

            fromSelect.innerHTML = newOptions.join('');
        });
    }

    handleTransferSubmit() {
        const fromWalletId = document.getElementById('transferFromWallet').value;
        const toWalletId = document.getElementById('transferToWallet').value;
        const amount = parseFloat(document.getElementById('transferAmount').value);
        const note = document.getElementById('transferNote').value;

        // Validate input
        if (!fromWalletId || !toWalletId || !amount || amount <= 0) {
            this.showNotification('Please enter valid transfer details', 'error');
            return;
        }

        if (fromWalletId === toWalletId) {
            this.showNotification('Cannot transfer to the same wallet', 'error');
            return;
        }

        // Check if source wallet has sufficient balance
        const fromWallet = this.wallets.find(w => w.id === fromWalletId);
        if (fromWallet && fromWallet.balance < amount) {
            this.showNotification('Insufficient balance in source wallet', 'error');
            return;
        }

        // Perform the transfer
        // 1. Deduct from source wallet
        storage.updateWalletBalance(fromWalletId, amount, 'expense');

        // 2. Add to destination wallet
        storage.updateWalletBalance(toWalletId, amount, 'income');

        // 3. Create transfer transactions for both wallets
        const transferDate = new Date().toISOString().split('T')[0];

        // Transfer out transaction
        const transferOutTransaction = {
            type: 'expense',
            amount: amount,
            category: 'transfer_out',
            wallet: fromWalletId,
            date: transferDate,
            note: note ? `Transfer to ${this.wallets.find(w => w.id === toWalletId).name}: ${note}` : `Transfer to ${this.wallets.find(w => w.id === toWalletId).name}`,
            recurring: false
        };

        // Transfer in transaction
        const transferInTransaction = {
            type: 'income',
            amount: amount,
            category: 'transfer_in',
            wallet: toWalletId,
            date: transferDate,
            note: note ? `Transfer from ${this.wallets.find(w => w.id === fromWalletId).name}: ${note}` : `Transfer from ${this.wallets.find(w => w.id === fromWalletId).name}`,
            recurring: false
        };

        storage.addTransaction(transferOutTransaction);
        storage.addTransaction(transferInTransaction);

        // Update local data
        this.wallets = storage.getWallets();
        this.transactions = storage.getTransactions();

        this.updateWallets();
        this.updateDashboard();
        this.showNotification('Transfer completed successfully!', 'success');
    }

    // Goals
    updateGoals() {
        if (window.goalsManager) {
            window.goalsManager.render();
        }
    }

    addGoal() {
        // Use the goals manager's modal instead of prompts
        if (window.goalsManager) {
            window.goalsManager.openCreateGoalModal();
        }
    }

    // Settings
    updateSettings() {
        document.getElementById('dailyBudgetInput').value = this.settings.dailyBudget || 0;

        // Update widget toggles
        const widgetContainer = document.getElementById('widgetToggles');
        const widgets = this.settings.widgets || {};

        widgetContainer.innerHTML = Object.entries(widgets).map(([key, value]) => `
            <label class="flex items-center justify-between">
                <span class="text-sm text-gray-700 dark:text-gray-300">${this.formatWidgetName(key)}</span>
                <input type="checkbox" class="custom-checkbox" ${value ? 'checked' : ''} 
                       onchange="app.updateWidget('${key}', this.checked)">
            </label>
        `).join('');
    }

    formatWidgetName(key) {
        return key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
    }

    updateWidget(key, value) {
        const widgets = { ...this.settings.widgets };
        widgets[key] = value;
        storage.updateSetting('widgets', widgets);
        this.settings.widgets = widgets;
        this.updateDashboard();
    }

    saveDailyBudget() {
        const budget = parseFloat(document.getElementById('dailyBudgetInput').value);
        if (budget && budget > 0) {
            storage.updateSetting('dailyBudget', budget);
            this.settings.dailyBudget = budget;
            this.updateDashboard();
            this.showNotification('Daily budget updated successfully!', 'success');
        }
    }

    // Export/Import
    exportData() {
        storage.createBackup();
        this.showNotification('Data exported successfully!', 'success');
    }

    importData(file) {
        if (file) {
            storage.restoreFromFile(file).then(() => {
                this.loadData();
                this.updateDashboard();
                this.showNotification('Data imported successfully!', 'success');
            }).catch(error => {
                this.showNotification('Failed to import data: ' + error.message, 'error');
            });
        }
    }

    clearAllData() {
        storage.clearAllData();
        this.loadData();
        this.updateDashboard();
        this.showNotification('All data cleared successfully!', 'success');
    }

    // Utility functions
    formatCurrency(amount) {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        const today = new Date();
        const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);

        if (date.toDateString() === today.toDateString()) {
            return 'Today';
        } else if (date.toDateString() === yesterday.toDateString()) {
            return 'Yesterday';
        } else {
            return date.toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'short'
            });
        }
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `fixed top-4 right-4 left-4 max-w-md mx-auto p-4 rounded-lg shadow-lg z-50 transform transition-all duration-300 ${type === 'success' ? 'bg-green-500 text-white' :
            type === 'error' ? 'bg-red-500 text-white' :
                'bg-blue-500 text-white'
            }`;

        notification.innerHTML = `
            <div class="flex items-center space-x-3">
                <i class="fas ${type === 'success' ? 'fa-check-circle' :
                type === 'error' ? 'fa-exclamation-circle' :
                    'fa-info-circle'
            }"></i>
                <span>${message}</span>
            </div>
        `;

        document.body.appendChild(notification);

        // Animate in
        setTimeout(() => {
            notification.classList.add('translate-y-0');
        }, 10);

        // Remove after 3 seconds
        setTimeout(() => {
            notification.classList.add('translate-y-full', 'opacity-0');
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }

    // Swipe gestures for mobile
    addSwipeGestures() {
        const transactionItems = document.querySelectorAll('.transaction-item');

        transactionItems.forEach(item => {
            let startX = 0;
            let currentX = 0;
            let isDragging = false;

            const handleStart = (e) => {
                startX = e.type.includes('mouse') ? e.clientX : e.touches[0].clientX;
                isDragging = true;
                item.style.transition = 'none';
            };

            const handleMove = (e) => {
                if (!isDragging) return;

                currentX = e.type.includes('mouse') ? e.clientX : e.touches[0].clientX;
                const diffX = currentX - startX;

                // Apply transform
                item.style.transform = `translateX(${diffX}px)`;

                // Add visual feedback
                if (diffX < -50) {
                    item.style.backgroundColor = 'rgba(239, 68, 68, 0.1)';
                } else if (diffX > 50) {
                    item.style.backgroundColor = 'rgba(34, 197, 94, 0.1)';
                } else {
                    item.style.backgroundColor = '';
                }
            };

            const handleEnd = () => {
                if (!isDragging) return;

                isDragging = false;
                item.style.transition = 'transform 0.3s ease, background-color 0.3s ease';

                const diffX = currentX - startX;
                const threshold = 100;

                if (Math.abs(diffX) > threshold) {
                    if (diffX < 0) {
                        // Swipe left - delete
                        const id = parseInt(item.dataset.id);
                        this.deleteTransactionById(id);
                    } else {
                        // Swipe right - edit
                        const id = parseInt(item.dataset.id);
                        this.editTransactionById(id);
                    }
                } else {
                    // Reset position
                    item.style.transform = '';
                    item.style.backgroundColor = '';
                }

                startX = 0;
                currentX = 0;
            };

            // Mouse events
            item.addEventListener('mousedown', handleStart);
            item.addEventListener('mousemove', handleMove);
            item.addEventListener('mouseup', handleEnd);
            item.addEventListener('mouseleave', handleEnd);

            // Touch events
            item.addEventListener('touchstart', handleStart, { passive: true });
            item.addEventListener('touchmove', handleMove, { passive: true });
            item.addEventListener('touchend', handleEnd);
        });
    }

    // Recurring transactions check
    checkRecurringTransactions() {
        const recurring = storage.getRecurring();
        const today = new Date().toISOString().split('T')[0];

        recurring.forEach(rec => {
            const lastAdded = new Date(rec.lastAdded);
            const nextDate = new Date(lastAdded);

            // Add 1 month for monthly recurring
            nextDate.setMonth(nextDate.getMonth() + 1);

            if (nextDate <= new Date()) {
                // Add recurring transaction
                const transaction = {
                    ...rec,
                    date: today,
                    note: `${rec.note} (Recurring)`
                };

                storage.addTransaction(transaction);
                storage.updateWalletBalance(transaction.wallet, transaction.amount, transaction.type);

                // Update last added date
                storage.updateRecurring(rec.id, { lastAdded: today });
            }
        });
    }

    // Daily budget check
    checkDailyBudget() {
        const todayExpense = storage.getTotalExpense('today');
        const dailyBudget = this.settings.dailyBudget || 0;

        if (dailyBudget > 0) {
            const percentage = (todayExpense / dailyBudget) * 100;

            if (percentage >= 100) {
                this.showNotification('You have exceeded your daily budget!', 'error');
            } else if (percentage >= 80) {
                this.showNotification('You are approaching your daily budget limit!', 'warning');
            }
        }
    }

    // Menu toggle
    toggleMenu() {
        // This could open a side menu with additional options
        this.showNotification('Menu feature coming soon!', 'info');
    }
}

// Initialize the app
const app = new FinanceTracker();
window.app = app;
