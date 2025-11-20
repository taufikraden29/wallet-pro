// Advanced transaction management features

class TransactionsManager {
    constructor() {
        this.transactions = [];
        this.currentSort = 'date-desc';
        this.currentFilter = 'all';
        this.searchQuery = '';

        this.initialize();
    }

    initialize() {
        this.loadTransactions();
        this.setupAdvancedFilters();
    }

    loadTransactions() {
        this.transactions = storage.getTransactions();
    }

    setupAdvancedFilters() {
        // This would set up advanced filtering options
        // For now, basic filters are handled in the main app
    }

    // Smart filtering with multiple criteria
    filterTransactions(criteria = {}) {
        let filtered = [...this.transactions];

        // Filter by type
        if (criteria.type && criteria.type !== 'all') {
            filtered = filtered.filter(t => t.type === criteria.type);
        }

        // Filter by category
        if (criteria.category) {
            filtered = filtered.filter(t => t.category === criteria.category);
        }

        // Filter by wallet
        if (criteria.wallet) {
            filtered = filtered.filter(t => t.wallet === criteria.wallet);
        }

        // Filter by date range
        if (criteria.startDate) {
            filtered = filtered.filter(t => t.date >= criteria.startDate);
        }
        if (criteria.endDate) {
            filtered = filtered.filter(t => t.date <= criteria.endDate);
        }

        // Filter by amount range
        if (criteria.minAmount) {
            filtered = filtered.filter(t => t.amount >= criteria.minAmount);
        }
        if (criteria.maxAmount) {
            filtered = filtered.filter(t => t.amount <= criteria.maxAmount);
        }

        // Search query
        if (criteria.search) {
            const search = criteria.search.toLowerCase();
            filtered = filtered.filter(t =>
                t.note?.toLowerCase().includes(search) ||
                this.getCategoryName(t.category).toLowerCase().includes(search) ||
                t.amount.toString().includes(search)
            );
        }

        // Special filters
        if (criteria.weekend) {
            filtered = filtered.filter(t => {
                const date = new Date(t.date);
                const day = date.getDay();
                return day === 0 || day === 6; // Sunday or Saturday
            });
        }

        if (criteria.large) {
            const avgExpense = this.getAverageExpense();
            filtered = filtered.filter(t => t.amount > avgExpense * 2);
        }

        if (criteria.recurring) {
            filtered = filtered.filter(t => t.recurring);
        }

        return this.sortTransactions(filtered, criteria.sort || this.currentSort);
    }

    sortTransactions(transactions, sortType) {
        const sorted = [...transactions];

        switch (sortType) {
            case 'date-asc':
                return sorted.sort((a, b) => new Date(a.date) - new Date(b.date));
            case 'date-desc':
                return sorted.sort((a, b) => new Date(b.date) - new Date(a.date));
            case 'amount-asc':
                return sorted.sort((a, b) => a.amount - b.amount);
            case 'amount-desc':
                return sorted.sort((a, b) => b.amount - a.amount);
            case 'name-asc':
                return sorted.sort((a, b) => (a.note || '').localeCompare(b.note || ''));
            case 'name-desc':
                return sorted.sort((a, b) => (b.note || '').localeCompare(a.note || ''));
            default:
                return sorted;
        }
    }

    getCategoryName(categoryId) {
        const categories = storage.getCategories();
        const allCategories = [...(categories.income || []), ...(categories.expense || [])];
        const category = allCategories.find(c => c.id === categoryId);
        return category?.name || 'Unknown';
    }

    getAverageExpense() {
        const expenses = this.transactions.filter(t => t.type === 'expense');
        if (expenses.length === 0) return 0;

        const total = expenses.reduce((sum, t) => sum + t.amount, 0);
        return total / expenses.length;
    }

    // Transaction statistics
    getTransactionStats(period = 'all') {
        const transactions = this.filterTransactions({
            startDate: this.getPeriodStartDate(period)
        });

        const stats = {
            totalTransactions: transactions.length,
            incomeCount: transactions.filter(t => t.type === 'income').length,
            expenseCount: transactions.filter(t => t.type === 'expense').length,
            totalIncome: transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0),
            totalExpense: transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0),
            averageTransaction: 0,
            largestIncome: 0,
            largestExpense: 0,
            mostActiveDay: null,
            mostActiveCategory: null
        };

        if (transactions.length > 0) {
            stats.averageTransaction = transactions.reduce((sum, t) => sum + t.amount, 0) / transactions.length;
            stats.largestIncome = Math.max(...transactions.filter(t => t.type === 'income').map(t => t.amount), 0);
            stats.largestExpense = Math.max(...transactions.filter(t => t.type === 'expense').map(t => t.amount), 0);

            stats.mostActiveDay = this.getMostActiveDay(transactions);
            stats.mostActiveCategory = this.getMostActiveCategory(transactions);
        }

        return stats;
    }

    getPeriodStartDate(period) {
        const now = new Date();

        switch (period) {
            case 'today':
                return now.toISOString().split('T')[0];
            case 'week':
                const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                return weekAgo.toISOString().split('T')[0];
            case 'month':
                const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
                return monthStart.toISOString().split('T')[0];
            case 'year':
                const yearStart = new Date(now.getFullYear(), 0, 1);
                return yearStart.toISOString().split('T')[0];
            default:
                return null;
        }
    }

    getMostActiveDay(transactions) {
        const dayCounts = {};

        transactions.forEach(t => {
            const day = new Date(t.date).toLocaleDateString('id-ID', { weekday: 'long' });
            dayCounts[day] = (dayCounts[day] || 0) + 1;
        });

        return Object.entries(dayCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || null;
    }

    getMostActiveCategory(transactions) {
        const categoryCounts = {};

        transactions.forEach(t => {
            const categoryName = this.getCategoryName(t.category);
            categoryCounts[categoryName] = (categoryCounts[categoryName] || 0) + 1;
        });

        return Object.entries(categoryCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || null;
    }

    // Batch operations
    bulkDelete(transactionIds) {
        transactionIds.forEach(id => {
            const transaction = this.transactions.find(t => t.id === id);
            if (transaction) {
                // Reverse wallet balance update
                storage.updateWalletBalance(transaction.wallet, transaction.amount, transaction.type === 'expense' ? 'income' : 'expense');
                storage.deleteTransaction(id);
            }
        });

        this.loadTransactions();
        return true;
    }

    bulkUpdate(transactionIds, updates) {
        transactionIds.forEach(id => {
            storage.updateTransaction(id, updates);
        });

        this.loadTransactions();
        return true;
    }

    // Transaction duplication
    duplicateTransaction(id) {
        const transaction = this.transactions.find(t => t.id === id);
        if (transaction) {
            const duplicated = {
                ...transaction,
                id: Date.now(),
                date: new Date().toISOString().split('T')[0],
                note: `${transaction.note} (Copy)`
            };

            storage.addTransaction(duplicated);
            storage.updateWalletBalance(duplicated.wallet, duplicated.amount, duplicated.type);
            this.loadTransactions();

            return duplicated;
        }
        return null;
    }

    // Transaction templates
    saveAsTemplate(transaction) {
        const templates = storage.get('transactionTemplates') || [];
        const template = {
            id: Date.now(),
            name: transaction.note || 'Untitled Template',
            type: transaction.type,
            amount: transaction.amount,
            category: transaction.category,
            wallet: transaction.wallet,
            note: transaction.note
        };

        templates.push(template);
        storage.set('transactionTemplates', templates);
        return template;
    }

    getTemplates() {
        return storage.get('transactionTemplates') || [];
    }

    applyTemplate(templateId) {
        const templates = this.getTemplates();
        const template = templates.find(t => t.id === templateId);

        if (template) {
            const transaction = {
                ...template,
                id: Date.now(),
                date: new Date().toISOString().split('T')[0]
            };

            storage.addTransaction(transaction);
            storage.updateWalletBalance(transaction.wallet, transaction.amount, transaction.type);
            this.loadTransactions();

            return transaction;
        }
        return null;
    }

    // Transaction export
    exportToCSV(transactionIds = null) {
        const transactionsToExport = transactionIds
            ? this.transactions.filter(t => transactionIds.includes(t.id))
            : this.transactions;

        const headers = ['Date', 'Type', 'Amount', 'Category', 'Wallet', 'Note'];
        const csvData = [headers];

        transactionsToExport.forEach(t => {
            const row = [
                t.date,
                t.type,
                t.amount,
                this.getCategoryName(t.category),
                this.getWalletName(t.wallet),
                t.note || ''
            ];
            csvData.push(row);
        });

        const csv = csvData.map(row => row.map(field => `"${field}"`).join(',')).join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = `transactions-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();

        URL.revokeObjectURL(url);
    }

    getWalletName(walletId) {
        const wallets = storage.getWallets();
        const wallet = wallets.find(w => w.id === walletId);
        return wallet?.name || 'Unknown';
    }

    // Transaction insights
    generateInsights() {
        const insights = [];
        const stats = this.getTransactionStats('month');

        // High spending warning
        if (stats.totalExpense > stats.totalIncome * 0.8) {
            insights.push({
                type: 'warning',
                title: 'High Spending Detected',
                message: 'Your expenses this month are high compared to your income.',
                action: 'review-expenses'
            });
        }

        // Low savings rate
        const savingsRate = (stats.totalIncome - stats.totalExpense) / stats.totalIncome;
        if (savingsRate < 0.2) {
            insights.push({
                type: 'info',
                title: 'Low Savings Rate',
                message: 'Consider saving at least 20% of your income.',
                action: 'set-savings-goal'
            });
        }

        // Frequent small transactions
        const smallTransactions = this.transactions
            .filter(t => t.type === 'expense' && t.amount < 50000)
            .length;

        if (smallTransactions > this.transactions.length * 0.5) {
            insights.push({
                type: 'tip',
                title: 'Many Small Transactions',
                message: 'Consider tracking these small expenses to identify saving opportunities.',
                action: 'analyze-categories'
            });
        }

        return insights;
    }

    // Spending patterns
    analyzeSpendingPatterns() {
        const patterns = {
            dailyAverage: {},
            weeklyAverage: {},
            monthlyTrend: []
        };

        // Calculate daily averages by category
        const categories = storage.getCategories().expense || [];
        categories.forEach(category => {
            const categoryTransactions = this.transactions
                .filter(t => t.type === 'expense' && t.category === category.id);

            if (categoryTransactions.length > 0) {
                const total = categoryTransactions.reduce((sum, t) => sum + t.amount, 0);
                patterns.dailyAverage[category.name] = total / 30; // Approximate daily average
            }
        });

        return patterns;
    }
}

// Initialize transactions manager
const transactionsManager = new TransactionsManager();
window.transactionsManager = transactionsManager;
