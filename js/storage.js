// localStorage utilities for FinanceTracker

class StorageManager {
    constructor() {
        this.keys = {
            transactions: 'finance_transactions',
            wallets: 'finance_wallets',
            categories: 'finance_categories',
            settings: 'finance_settings',
            recurring: 'finance_recurring',
            goals: 'finance_goals'
        };
        
        this.initializeDefaultData();
    }

    // Initialize default data if localStorage is empty
    initializeDefaultData() {
        if (!this.getTransactions()) {
            this.setTransactions(this.getDefaultTransactions());
        }
        
        if (!this.getWallets()) {
            this.setWallets(this.getDefaultWallets());
        }
        
        if (!this.getCategories()) {
            this.setCategories(this.getDefaultCategories());
        }
        
        if (!this.getSettings()) {
            this.setSettings(this.getDefaultSettings());
        }
        
        if (!this.getRecurring()) {
            this.setRecurring([]);
        }
        
        if (!this.getGoals()) {
            this.setGoals(this.getDefaultGoals());
        }
    }

    // Default data generators
    getDefaultTransactions() {
        return [
            {
                id: Date.now() - 86400000,
                type: 'expense',
                amount: 50000,
                category: 'makanan',
                wallet: 'cash',
                date: new Date().toISOString().split('T')[0],
                note: 'Makan siang di restoran',
                recurring: false
            },
            {
                id: Date.now() - 172800000,
                type: 'income',
                amount: 5000000,
                category: 'gaji',
                wallet: 'bank',
                date: new Date(Date.now() - 172800000).toISOString().split('T')[0],
                note: 'Gaji bulanan',
                recurring: true
            },
            {
                id: Date.now() - 259200000,
                type: 'expense',
                amount: 150000,
                category: 'transportasi',
                wallet: 'ewallet',
                date: new Date(Date.now() - 259200000).toISOString().split('T')[0],
                note: 'Bensin dan parkir',
                recurring: false
            }
        ];
    }

    getDefaultWallets() {
        return [
            { id: 'cash', name: 'Cash', balance: 500000, icon: 'fa-money-bill-wave', color: '#10b981' },
            { id: 'bank', name: 'Bank BCA', balance: 2500000, icon: 'fa-university', color: '#3b82f6' },
            { id: 'ewallet', name: 'GoPay', balance: 300000, icon: 'fa-wallet', color: '#8b5cf6' }
        ];
    }

    getDefaultCategories() {
        return {
            income: [
                { id: 'gaji', name: 'Gaji', icon: 'fa-briefcase', color: '#10b981' },
                { id: 'bonus', name: 'Bonus', icon: 'fa-gift', color: '#3b82f6' },
                { id: 'investasi', name: 'Investasi', icon: 'fa-chart-line', color: '#8b5cf6' },
                { id: 'transfer_in', name: 'Transfer In', icon: 'fa-exchange-alt', color: '#8b5cf6' },
                { id: 'lainnya', name: 'Lainnya', icon: 'fa-plus-circle', color: '#6b7280' }
            ],
            expense: [
                { id: 'makanan', name: 'Makanan & Minuman', icon: 'fa-utensils', color: '#ef4444' },
                { id: 'transportasi', name: 'Transportasi', icon: 'fa-car', color: '#f59e0b' },
                { id: 'belanja', name: 'Belanja', icon: 'fa-shopping-bag', color: '#ec4899' },
                { id: 'hiburan', name: 'Hiburan', icon: 'fa-gamepad', color: '#8b5cf6' },
                { id: 'tagihan', name: 'Tagihan', icon: 'fa-file-invoice', color: '#f97316' },
                { id: 'kesehatan', name: 'Kesehatan', icon: 'fa-heartbeat', color: '#ef4444' },
                { id: 'pendidikan', name: 'Pendidikan', icon: 'fa-graduation-cap', color: '#3b82f6' },
                { id: 'transfer_out', name: 'Transfer Out', icon: 'fa-exchange-alt', color: '#f59e0b' },
                { id: 'lainnya', name: 'Lainnya', icon: 'fa-ellipsis-h', color: '#6b7280' }
            ]
        };
    }

    getDefaultSettings() {
        return {
            darkMode: false,
            dailyBudget: 100000,
            currency: 'IDR',
            language: 'id',
            widgets: {
                balanceCard: true,
                quickStats: true,
                monthlyChart: true,
                recentTransactions: true
            },
            notifications: {
                budgetAlert: true,
                goalReminder: true,
                recurringReminder: true
            }
        };
    }

    getDefaultGoals() {
        return [
            {
                id: Date.now(),
                name: 'Liburan ke Bali',
                target: 5000000,
                current: 1500000,
                deadline: '2024-06-30',
                icon: 'fa-plane',
                color: '#3b82f6'
            },
            {
                id: Date.now() + 1000,
                name: 'Dana Darurat',
                target: 10000000,
                current: 3000000,
                deadline: '2024-12-31',
                icon: 'fa-shield-alt',
                color: '#10b981'
            }
        ];
    }

    // Generic storage methods
    get(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error(`Error getting ${key}:`, error);
            return null;
        }
    }

    set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error(`Error setting ${key}:`, error);
            return false;
        }
    }

    remove(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error(`Error removing ${key}:`, error);
            return false;
        }
    }

    // Transaction methods
    getTransactions() {
        return this.get(this.keys.transactions) || [];
    }

    setTransactions(transactions) {
        return this.set(this.keys.transactions, transactions);
    }

    addTransaction(transaction) {
        const transactions = this.getTransactions();
        const newTransaction = {
            ...transaction,
            id: Date.now(),
            date: transaction.date || new Date().toISOString().split('T')[0]
        };
        transactions.unshift(newTransaction);
        this.setTransactions(transactions);
        return newTransaction;
    }

    updateTransaction(id, updates) {
        const transactions = this.getTransactions();
        const index = transactions.findIndex(t => t.id === id);
        if (index !== -1) {
            transactions[index] = { ...transactions[index], ...updates };
            this.setTransactions(transactions);
            return transactions[index];
        }
        return null;
    }

    deleteTransaction(id) {
        const transactions = this.getTransactions();
        const filtered = transactions.filter(t => t.id !== id);
        this.setTransactions(filtered);
        return filtered.length < transactions.length;
    }

    // Wallet methods
    getWallets() {
        return this.get(this.keys.wallets) || [];
    }

    setWallets(wallets) {
        return this.set(this.keys.wallets, wallets);
    }

    addWallet(wallet) {
        const wallets = this.getWallets();
        const newWallet = {
            ...wallet,
            id: Date.now().toString(),
            balance: wallet.balance || 0
        };
        wallets.push(newWallet);
        this.setWallets(wallets);
        return newWallet;
    }

    updateWallet(id, updates) {
        const wallets = this.getWallets();
        const index = wallets.findIndex(w => w.id === id);
        if (index !== -1) {
            wallets[index] = { ...wallets[index], ...updates };
            this.setWallets(wallets);
            return wallets[index];
        }
        return null;
    }

    deleteWallet(id) {
        const wallets = this.getWallets();
        const filtered = wallets.filter(w => w.id !== id);
        this.setWallets(filtered);
        return filtered.length < wallets.length;
    }

    updateWalletBalance(walletId, amount, type) {
        const wallets = this.getWallets();
        const wallet = wallets.find(w => w.id === walletId);
        if (wallet) {
            if (type === 'income') {
                wallet.balance += amount;
            } else {
                wallet.balance -= amount;
            }
            this.setWallets(wallets);
            return wallet;
        }
        return null;
    }

    // Category methods
    getCategories() {
        return this.get(this.keys.categories) || this.getDefaultCategories();
    }

    setCategories(categories) {
        return this.set(this.keys.categories, categories);
    }

    addCategory(type, category) {
        const categories = this.getCategories();
        const newCategory = {
            ...category,
            id: Date.now().toString()
        };
        categories[type].push(newCategory);
        this.setCategories(categories);
        return newCategory;
    }

    // Settings methods
    getSettings() {
        return this.get(this.keys.settings) || this.getDefaultSettings();
    }

    setSettings(settings) {
        return this.set(this.keys.settings, settings);
    }

    updateSetting(key, value) {
        const settings = this.getSettings();
        settings[key] = value;
        this.setSettings(settings);
        return settings;
    }

    // Recurring transaction methods
    getRecurring() {
        return this.get(this.keys.recurring) || [];
    }

    setRecurring(recurring) {
        return this.set(this.keys.recurring, recurring);
    }

    addRecurring(recurring) {
        const recurringList = this.getRecurring();
        const newRecurring = {
            ...recurring,
            id: Date.now(),
            lastAdded: new Date().toISOString().split('T')[0]
        };
        recurringList.push(newRecurring);
        this.setRecurring(recurringList);
        return newRecurring;
    }

    // Goals methods
    getGoals() {
        return this.get(this.keys.goals) || [];
    }

    setGoals(goals) {
        return this.set(this.keys.goals, goals);
    }

    addGoal(goal) {
        const goals = this.getGoals();
        const newGoal = {
            ...goal,
            id: Date.now(),
            current: goal.current || 0,
            created: new Date().toISOString().split('T')[0]
        };
        goals.push(newGoal);
        this.setGoals(goals);
        return newGoal;
    }

    updateGoal(id, updates) {
        const goals = this.getGoals();
        const index = goals.findIndex(g => g.id === id);
        if (index !== -1) {
            goals[index] = { ...goals[index], ...updates };
            this.setGoals(goals);
            return goals[index];
        }
        return null;
    }

    deleteGoal(id) {
        const goals = this.getGoals();
        const filtered = goals.filter(g => g.id !== id);
        this.setGoals(filtered);
        return filtered.length < goals.length;
    }

    // Utility methods
    getTotalBalance() {
        const wallets = this.getWallets();
        return wallets.reduce((total, wallet) => total + wallet.balance, 0);
    }

    getTotalIncome(period = 'all') {
        const transactions = this.getTransactions();
        const filtered = this.filterTransactionsByPeriod(transactions, period);
        return filtered
            .filter(t => t.type === 'income')
            .reduce((total, t) => total + t.amount, 0);
    }

    getTotalExpense(period = 'all') {
        const transactions = this.getTransactions();
        const filtered = this.filterTransactionsByPeriod(transactions, period);
        return filtered
            .filter(t => t.type === 'expense')
            .reduce((total, t) => total + t.amount, 0);
    }

    filterTransactionsByPeriod(transactions, period) {
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        
        switch (period) {
            case 'today':
                return transactions.filter(t => {
                    const transactionDate = new Date(t.date);
                    return transactionDate >= today;
                });
            case 'week':
                const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
                return transactions.filter(t => {
                    const transactionDate = new Date(t.date);
                    return transactionDate >= weekAgo;
                });
            case 'month':
                const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
                return transactions.filter(t => {
                    const transactionDate = new Date(t.date);
                    return transactionDate >= monthStart;
                });
            case 'year':
                const yearStart = new Date(now.getFullYear(), 0, 1);
                return transactions.filter(t => {
                    const transactionDate = new Date(t.date);
                    return transactionDate >= yearStart;
                });
            default:
                return transactions;
        }
    }

    // Export/Import methods
    exportData() {
        return {
            transactions: this.getTransactions(),
            wallets: this.getWallets(),
            categories: this.getCategories(),
            settings: this.getSettings(),
            recurring: this.getRecurring(),
            goals: this.getGoals(),
            exportDate: new Date().toISOString()
        };
    }

    importData(data) {
        try {
            if (data.transactions) this.setTransactions(data.transactions);
            if (data.wallets) this.setWallets(data.wallets);
            if (data.categories) this.setCategories(data.categories);
            if (data.settings) this.setSettings(data.settings);
            if (data.recurring) this.setRecurring(data.recurring);
            if (data.goals) this.setGoals(data.goals);
            return true;
        } catch (error) {
            console.error('Error importing data:', error);
            return false;
        }
    }

    clearAllData() {
        Object.values(this.keys).forEach(key => {
            this.remove(key);
        });
        this.initializeDefaultData();
        return true;
    }

    // Backup and restore
    createBackup() {
        const data = this.exportData();
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `finance-tracker-backup-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    restoreFromFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const data = JSON.parse(e.target.result);
                    const success = this.importData(data);
                    if (success) {
                        resolve(data);
                    } else {
                        reject(new Error('Failed to import data'));
                    }
                } catch (error) {
                    reject(error);
                }
            };
            reader.onerror = () => reject(new Error('Failed to read file'));
            reader.readAsText(file);
        });
    }
}

// Initialize storage manager
const storage = new StorageManager();

// Make it globally available
window.storage = storage;
