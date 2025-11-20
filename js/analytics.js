// Advanced analytics and reporting for FinanceTracker

class AnalyticsManager {
    constructor() {
        this.currentPeriod = 'month';
        this.analyticsData = {};

        this.initialize();
    }

    initialize() {
        this.loadAnalyticsData();
        this.setupAnalyticsEventListeners();
    }

    loadAnalyticsData() {
        this.transactions = storage.getTransactions();
        this.categories = storage.getCategories();
        this.wallets = storage.getWallets();
        this.settings = storage.getSettings();
    }

    setupAnalyticsEventListeners() {
        // Additional analytics-specific event listeners can be added here
    }

    // Comprehensive analytics update
    updateAnalytics() {
        this.loadAnalyticsData();
        this.updateIncomeExpenseChart();
        this.updateCategoryChart();
        this.updateAnalyticsStats();
        this.generateInsights();
    }

    updateIncomeExpenseChart() {
        if (window.chartsManager) {
            window.chartsManager.updateIncomeExpenseChart(this.currentPeriod);
        }
    }

    updateCategoryChart() {
        if (window.chartsManager) {
            window.chartsManager.updateCategoryChart(this.currentPeriod);
        }
    }

    updateAnalyticsStats() {
        if (window.chartsManager) {
            window.chartsManager.updateAnalyticsStats(this.currentPeriod);
        }
    }

    // Advanced analytics calculations
    calculateFinancialHealth() {
        const periodTransactions = this.getTransactionsByPeriod(this.currentPeriod);
        const totalIncome = periodTransactions
            .filter(t => t.type === 'income')
            .reduce((sum, t) => sum + t.amount, 0);
        const totalExpense = periodTransactions
            .filter(t => t.type === 'expense')
            .reduce((sum, t) => sum + t.amount, 0);

        const health = {
            savingsRate: totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome * 100) : 0,
            netIncome: totalIncome - totalExpense,
            expenseToIncomeRatio: totalIncome > 0 ? (totalExpense / totalIncome * 100) : 0,
            financialFreedomScore: this.calculateFinancialFreedomScore(),
            riskLevel: this.calculateRiskLevel()
        };

        return health;
    }

    calculateFinancialFreedomScore() {
        const totalBalance = storage.getTotalBalance();
        const monthlyExpenses = this.getMonthlyAverageExpense();

        if (monthlyExpenses === 0) return 100;

        // How many months can you survive without income?
        const monthsOfFreedom = totalBalance / monthlyExpenses;

        // Score out of 100 (6+ months = 100, 0 months = 0)
        return Math.min(100, (monthsOfFreedom / 6) * 100);
    }

    calculateRiskLevel() {
        const totalBalance = storage.getTotalBalance();
        const monthlyExpenses = this.getMonthlyAverageExpense();
        const emergencyFund = monthlyExpenses * 6; // 6 months emergency fund

        if (totalBalance >= emergencyFund) return 'low';
        if (totalBalance >= emergencyFund * 0.5) return 'medium';
        return 'high';
    }

    getMonthlyAverageExpense() {
        const last3Months = this.getTransactionsByPeriod('quarter');
        const expenses = last3Months.filter(t => t.type === 'expense');

        if (expenses.length === 0) return 0;

        const totalExpense = expenses.reduce((sum, t) => sum + t.amount, 0);
        return totalExpense / 3; // Average per month
    }

    getTransactionsByPeriod(period) {
        const transactions = this.transactions;
        const now = new Date();

        switch (period) {
            case 'today':
                const today = now.toISOString().split('T')[0];
                return transactions.filter(t => t.date === today);
            case 'week':
                const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                return transactions.filter(t => new Date(t.date) >= weekAgo);
            case 'month':
                const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
                return transactions.filter(t => new Date(t.date) >= monthStart);
            case 'quarter':
                const quarterStart = new Date(now.getFullYear(), now.getMonth() - 3, 1);
                return transactions.filter(t => new Date(t.date) >= quarterStart);
            case 'year':
                const yearStart = new Date(now.getFullYear(), 0, 1);
                return transactions.filter(t => new Date(t.date) >= yearStart);
            default:
                return transactions;
        }
    }

    // Category performance analysis
    analyzeCategoryPerformance() {
        const periodTransactions = this.getTransactionsByPeriod(this.currentPeriod);
        const expenseTransactions = periodTransactions.filter(t => t.type === 'expense');

        const categoryAnalysis = {};

        expenseTransactions.forEach(t => {
            if (!categoryAnalysis[t.category]) {
                categoryAnalysis[t.category] = {
                    amount: 0,
                    count: 0,
                    transactions: []
                };
            }

            categoryAnalysis[t.category].amount += t.amount;
            categoryAnalysis[t.category].count += 1;
            categoryAnalysis[t.category].transactions.push(t);
        });

        // Calculate averages and trends
        Object.keys(categoryAnalysis).forEach(categoryId => {
            const analysis = categoryAnalysis[categoryId];
            analysis.average = analysis.amount / analysis.count;

            // Calculate trend (compare with previous period)
            analysis.trend = this.calculateCategoryTrend(categoryId, expenseTransactions);

            // Get category info
            const category = this.categories.expense?.find(c => c.id === categoryId);
            analysis.name = category?.name || 'Unknown';
            analysis.color = category?.color || '#6b7280';
            analysis.icon = category?.icon || 'fa-circle';
        });

        // Sort by amount
        const sorted = Object.entries(categoryAnalysis)
            .sort((a, b) => b[1].amount - a[1].amount)
            .map(([id, data]) => ({ id, ...data }));

        return {
            categories: sorted,
            totalExpense: expenseTransactions.reduce((sum, t) => sum + t.amount, 0),
            topCategory: sorted[0] || null,
            categoryCount: sorted.length
        };
    }

    calculateCategoryTrend(categoryId, currentTransactions) {
        // Simple trend calculation - compare with previous period
        const previousPeriod = this.getPreviousPeriodTransactions();
        const previousCategoryTransactions = previousPeriod.filter(t =>
            t.type === 'expense' && t.category === categoryId
        );

        const currentAmount = currentTransactions
            .filter(t => t.category === categoryId)
            .reduce((sum, t) => sum + t.amount, 0);
        const previousAmount = previousCategoryTransactions.reduce((sum, t) => sum + t.amount, 0);

        if (previousAmount === 0) return currentAmount > 0 ? 'up' : 'stable';

        const change = ((currentAmount - previousAmount) / previousAmount) * 100;

        if (change > 10) return 'up';
        if (change < -10) return 'down';
        return 'stable';
    }

    getPreviousPeriodTransactions() {
        const now = new Date();
        let startDate, endDate;

        switch (this.currentPeriod) {
            case 'month':
                // Previous month
                startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
                endDate = new Date(now.getFullYear(), now.getMonth(), 0);
                break;
            case 'week':
                // Previous week
                const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                startDate = new Date(weekAgo.getTime() - 7 * 24 * 60 * 60 * 1000);
                endDate = weekAgo;
                break;
            default:
                return [];
        }

        return this.transactions.filter(t => {
            const date = new Date(t.date);
            return date >= startDate && date <= endDate;
        });
    }

    // Wallet performance analysis
    analyzeWalletPerformance() {
        const periodTransactions = this.getTransactionsByPeriod(this.currentPeriod);

        const walletAnalysis = {};

        // Initialize wallets
        this.wallets.forEach(wallet => {
            walletAnalysis[wallet.id] = {
                name: wallet.name,
                icon: wallet.icon,
                color: wallet.color,
                balance: wallet.balance,
                income: 0,
                expense: 0,
                transactions: 0,
                netFlow: 0
            };
        });

        // Calculate performance
        periodTransactions.forEach(t => {
            if (walletAnalysis[t.wallet]) {
                if (t.type === 'income') {
                    walletAnalysis[t.wallet].income += t.amount;
                } else {
                    walletAnalysis[t.wallet].expense += t.amount;
                }
                walletAnalysis[t.wallet].transactions += 1;
            }
        });

        // Calculate net flow and efficiency
        Object.keys(walletAnalysis).forEach(walletId => {
            const analysis = walletAnalysis[walletId];
            analysis.netFlow = analysis.income - analysis.expense;
            analysis.efficiency = analysis.expense > 0 ?
                (analysis.income / analysis.expense) * 100 : 100;
        });

        return Object.values(walletAnalysis);
    }

    // Spending patterns analysis
    analyzeSpendingPatterns() {
        const periodTransactions = this.getTransactionsByPeriod(this.currentPeriod);
        const expenseTransactions = periodTransactions.filter(t => t.type === 'expense');

        const patterns = {
            dailyPatterns: this.analyzeDailyPatterns(expenseTransactions),
            weeklyPatterns: this.analyzeWeeklyPatterns(expenseTransactions),
            monthlyPatterns: this.analyzeMonthlyPatterns(expenseTransactions),
            recurringExpenses: this.identifyRecurringExpenses(expenseTransactions)
        };

        return patterns;
    }

    analyzeDailyPatterns(transactions) {
        const dayOfWeek = {
            'Sunday': 0, 'Monday': 0, 'Tuesday': 0, 'Wednesday': 0,
            'Thursday': 0, 'Friday': 0, 'Saturday': 0
        };

        transactions.forEach(t => {
            const day = new Date(t.date).toLocaleDateString('en-US', { weekday: 'long' });
            dayOfWeek[day] += t.amount;
        });

        const total = Object.values(dayOfWeek).reduce((sum, amount) => sum + amount, 0);

        return Object.entries(dayOfWeek).map(([day, amount]) => ({
            day,
            amount,
            percentage: total > 0 ? (amount / total * 100).toFixed(1) : 0
        }));
    }

    analyzeWeeklyPatterns(transactions) {
        const weeks = {};

        transactions.forEach(t => {
            const date = new Date(t.date);
            const weekNumber = Math.floor(date.getDate() / 7);
            const weekKey = `Week ${weekNumber + 1}`;

            if (!weeks[weekKey]) {
                weeks[weekKey] = 0;
            }
            weeks[weekKey] += t.amount;
        });

        return Object.entries(weeks).map(([week, amount]) => ({ week, amount }));
    }

    analyzeMonthlyPatterns(transactions) {
        const monthlyData = {};

        // Last 6 months
        for (let i = 5; i >= 0; i--) {
            const date = new Date();
            date.setMonth(date.getMonth() - i);
            const monthKey = date.toLocaleDateString('id-ID', { month: 'short', year: 'numeric' });

            const monthTransactions = transactions.filter(t => {
                const tDate = new Date(t.date);
                return tDate.getMonth() === date.getMonth() &&
                    tDate.getFullYear() === date.getFullYear();
            });

            monthlyData[monthKey] = monthTransactions.reduce((sum, t) => sum + t.amount, 0);
        }

        return Object.entries(monthlyData).map(([month, amount]) => ({ month, amount }));
    }

    identifyRecurringExpenses(transactions) {
        const patterns = {};

        // Group by category and approximate amount
        transactions.forEach(t => {
            const key = `${t.category}-${Math.round(t.amount / 10000) * 10000}`; // Group by 10k ranges

            if (!patterns[key]) {
                patterns[key] = {
                    category: t.category,
                    amount: t.amount,
                    count: 0,
                    transactions: []
                };
            }

            patterns[key].count += 1;
            patterns[key].transactions.push(t);
        });

        // Find potential recurring expenses (appears 3+ times)
        return Object.values(patterns)
            .filter(p => p.count >= 3)
            .sort((a, b) => b.count - a.count);
    }

    // Generate insights and recommendations
    generateInsights() {
        const insights = [];
        const financialHealth = this.calculateFinancialHealth();
        const categoryAnalysis = this.analyzeCategoryPerformance();
        const spendingPatterns = this.analyzeSpendingPatterns();

        // Savings rate insights
        if (financialHealth.savingsRate < 10) {
            insights.push({
                type: 'warning',
                icon: 'fa-exclamation-triangle',
                title: 'Low Savings Rate',
                message: `Your savings rate is only ${financialHealth.savingsRate.toFixed(1)}%. Consider increasing it to at least 20%.`,
                action: 'reduce-expenses',
                priority: 'high'
            });
        } else if (financialHealth.savingsRate > 30) {
            insights.push({
                type: 'success',
                icon: 'fa-check-circle',
                title: 'Excellent Savings Rate',
                message: `Great job! Your savings rate is ${financialHealth.savingsRate.toFixed(1)}%.`,
                action: 'invest-savings',
                priority: 'low'
            });
        }

        // Category insights
        if (categoryAnalysis.topCategory) {
            const topCategory = categoryAnalysis.topCategory;
            const percentage = ((topCategory.amount / categoryAnalysis.totalExpense) * 100).toFixed(1);

            if (percentage > 40) {
                insights.push({
                    type: 'info',
                    icon: 'fa-chart-pie',
                    title: 'Top Spending Category',
                    message: `${topCategory.name} represents ${percentage}% of your expenses. Consider reviewing this category.`,
                    action: 'analyze-category',
                    data: { categoryId: topCategory.id }
                });
            }
        }

        // Financial freedom insights
        if (financialHealth.financialFreedomScore < 30) {
            insights.push({
                type: 'warning',
                icon: 'fa-shield-alt',
                title: 'Build Emergency Fund',
                message: `Your financial freedom score is ${financialHealth.financialFreedomScore.toFixed(0)}. Consider building an emergency fund.`,
                action: 'create-emergency-fund',
                priority: 'high'
            });
        }

        // Spending pattern insights
        const dailyPatterns = spendingPatterns.dailyPatterns;
        const weekendSpending = dailyPatterns
            .filter(p => p.day === 'Saturday' || p.day === 'Sunday')
            .reduce((sum, p) => sum + p.amount, 0);
        const weekdaySpending = dailyPatterns
            .filter(p => p.day !== 'Saturday' && p.day !== 'Sunday')
            .reduce((sum, p) => sum + p.amount, 0);

        if (weekendSpending > weekdaySpending / 5 * 2) { // Weekend > 40% of weekday average
            insights.push({
                type: 'tip',
                icon: 'fa-calendar-week',
                title: 'Weekend Spending Alert',
                message: 'Your weekend spending is significantly higher than weekdays. Consider setting a weekend budget.',
                action: 'set-weekend-budget'
            });
        }

        return insights;
    }

    // Export analytics report
    exportAnalyticsReport() {
        const report = {
            generated: new Date().toISOString(),
            period: this.currentPeriod,
            financialHealth: this.calculateFinancialHealth(),
            categoryAnalysis: this.analyzeCategoryPerformance(),
            walletPerformance: this.analyzeWalletPerformance(),
            spendingPatterns: this.analyzeSpendingPatterns(),
            insights: this.generateInsights()
        };

        const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = `analytics-report-${new Date().toISOString().split('T')[0]}.json`;
        a.click();

        URL.revokeObjectURL(url);
    }
}

// Initialize analytics manager
const analyticsManager = new AnalyticsManager();
window.analyticsManager = analyticsManager;
