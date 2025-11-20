// Chart management for FinanceTracker

class ChartsManager {
    constructor() {
        this.monthlyChart = null;
        this.incomeExpenseChart = null;
        this.categoryChart = null;

        this.initializeCharts();
    }

    initializeCharts() {
        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                this.setupCharts();
            });
        } else {
            this.setupCharts();
        }
    }

    setupCharts() {
        this.setupMonthlyChart();
        this.setupIncomeExpenseChart();
        this.setupCategoryChart();
    }

    setupMonthlyChart() {
        const ctx = document.getElementById('monthlyChart');
        if (!ctx) return;

        const data = this.getMonthlyChartData();

        this.monthlyChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: data.labels,
                datasets: [{
                    label: 'Income',
                    data: data.income,
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    borderWidth: 2,
                    tension: 0.4,
                    fill: true
                }, {
                    label: 'Expense',
                    data: data.expense,
                    borderColor: '#ef4444',
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    borderWidth: 2,
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: true,
                        position: 'bottom',
                        labels: {
                            usePointStyle: true,
                            padding: 15,
                            font: {
                                size: 11
                            }
                        }
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false,
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        titleColor: '#fff',
                        bodyColor: '#fff',
                        borderColor: '#ddd',
                        borderWidth: 1,
                        padding: 10,
                        displayColors: true,
                        callbacks: {
                            label: function (context) {
                                let label = context.dataset.label || '';
                                if (label) {
                                    label += ': ';
                                }
                                label += new Intl.NumberFormat('id-ID', {
                                    style: 'currency',
                                    currency: 'IDR',
                                    minimumFractionDigits: 0,
                                    maximumFractionDigits: 0
                                }).format(context.parsed.y);
                                return label;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        grid: {
                            display: false
                        },
                        ticks: {
                            font: {
                                size: 10
                            }
                        }
                    },
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: 'rgba(0, 0, 0, 0.05)'
                        },
                        ticks: {
                            font: {
                                size: 10
                            },
                            callback: function (value) {
                                return new Intl.NumberFormat('id-ID', {
                                    style: 'currency',
                                    currency: 'IDR',
                                    minimumFractionDigits: 0,
                                    maximumFractionDigits: 0
                                }).format(value);
                            }
                        }
                    }
                },
                interaction: {
                    mode: 'nearest',
                    axis: 'x',
                    intersect: false
                }
            }
        });
    }

    setupIncomeExpenseChart() {
        const ctx = document.getElementById('incomeExpenseChart');
        if (!ctx) return;

        const data = this.getIncomeExpenseChartData('month');

        this.incomeExpenseChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Income', 'Expense'],
                datasets: [{
                    data: [data.income, data.expense],
                    backgroundColor: [
                        'rgba(16, 185, 129, 0.8)',
                        'rgba(239, 68, 68, 0.8)'
                    ],
                    borderColor: [
                        '#10b981',
                        '#ef4444'
                    ],
                    borderWidth: 2,
                    borderRadius: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        titleColor: '#fff',
                        bodyColor: '#fff',
                        borderColor: '#ddd',
                        borderWidth: 1,
                        padding: 10,
                        callbacks: {
                            label: function (context) {
                                let label = context.label || '';
                                if (label) {
                                    label += ': ';
                                }
                                label += new Intl.NumberFormat('id-ID', {
                                    style: 'currency',
                                    currency: 'IDR',
                                    minimumFractionDigits: 0,
                                    maximumFractionDigits: 0
                                }).format(context.parsed.y);
                                return label;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        grid: {
                            display: false
                        },
                        ticks: {
                            font: {
                                size: 11
                            }
                        }
                    },
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: 'rgba(0, 0, 0, 0.05)'
                        },
                        ticks: {
                            font: {
                                size: 10
                            },
                            callback: function (value) {
                                return new Intl.NumberFormat('id-ID', {
                                    style: 'currency',
                                    currency: 'IDR',
                                    minimumFractionDigits: 0,
                                    maximumFractionDigits: 0
                                }).format(value);
                            }
                        }
                    }
                }
            }
        });
    }

    setupCategoryChart() {
        const ctx = document.getElementById('categoryChart');
        if (!ctx) return;

        const data = this.getCategoryChartData('month');

        this.categoryChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: data.labels,
                datasets: [{
                    data: data.values,
                    backgroundColor: data.colors,
                    borderColor: '#fff',
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: true,
                        position: 'bottom',
                        labels: {
                            usePointStyle: true,
                            padding: 15,
                            font: {
                                size: 10
                            }
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        titleColor: '#fff',
                        bodyColor: '#fff',
                        borderColor: '#ddd',
                        borderWidth: 1,
                        padding: 10,
                        callbacks: {
                            label: function (context) {
                                let label = context.label || '';
                                if (label) {
                                    label += ': ';
                                }
                                const value = new Intl.NumberFormat('id-ID', {
                                    style: 'currency',
                                    currency: 'IDR',
                                    minimumFractionDigits: 0,
                                    maximumFractionDigits: 0
                                }).format(context.parsed);
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = ((context.parsed / total) * 100).toFixed(1);
                                label += `${value} (${percentage}%)`;
                                return label;
                            }
                        }
                    }
                },
                cutout: '60%'
            }
        });
    }

    getMonthlyChartData() {
        const transactions = storage.getTransactions();
        const categories = storage.getCategories();
        const today = new Date();
        const labels = [];
        const income = [];
        const expense = [];

        // Get last 7 days
        for (let i = 6; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            const dayName = date.toLocaleDateString('id-ID', { weekday: 'short' });

            labels.push(dayName);

            const dayTransactions = transactions.filter(t => t.date === dateStr);
            const dayIncome = dayTransactions
                .filter(t => t.type === 'income')
                .reduce((sum, t) => sum + t.amount, 0);
            const dayExpense = dayTransactions
                .filter(t => t.type === 'expense')
                .reduce((sum, t) => sum + t.amount, 0);

            income.push(dayIncome);
            expense.push(dayExpense);
        }

        return { labels, income, expense };
    }

    getIncomeExpenseChartData(period = 'month') {
        const transactions = this.getTransactionsByPeriod(period);

        const totalIncome = transactions
            .filter(t => t.type === 'income')
            .reduce((sum, t) => sum + t.amount, 0);
        const totalExpense = transactions
            .filter(t => t.type === 'expense')
            .reduce((sum, t) => sum + t.amount, 0);

        return { income: totalIncome, expense: totalExpense };
    }

    getCategoryChartData(period = 'month') {
        const transactions = this.getTransactionsByPeriod(period);
        const categories = storage.getCategories();

        // Group expenses by category
        const categoryTotals = {};
        transactions
            .filter(t => t.type === 'expense')
            .forEach(t => {
                if (!categoryTotals[t.category]) {
                    categoryTotals[t.category] = 0;
                }
                categoryTotals[t.category] += t.amount;
            });

        // Sort by amount and get top 5
        const sortedCategories = Object.entries(categoryTotals)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5);

        const labels = [];
        const values = [];
        const colors = [];

        sortedCategories.forEach(([categoryId, amount]) => {
            const category = categories.expense?.find(c => c.id === categoryId);
            labels.push(category?.name || 'Unknown');
            values.push(amount);
            colors.push(category?.color || '#6b7280');
        });

        return { labels, values, colors };
    }

    getTransactionsByPeriod(period) {
        const transactions = storage.getTransactions();

        switch (period) {
            case 'today':
                const today = new Date().toISOString().split('T')[0];
                return transactions.filter(t => t.date === today);
            case 'week':
                const weekAgo = new Date();
                weekAgo.setDate(weekAgo.getDate() - 7);
                return transactions.filter(t => new Date(t.date) >= weekAgo);
            case 'month':
                const monthStart = new Date();
                monthStart.setDate(1);
                return transactions.filter(t => new Date(t.date) >= monthStart);
            case 'year':
                const yearStart = new Date();
                yearStart.setMonth(0, 1);
                return transactions.filter(t => new Date(t.date) >= yearStart);
            default:
                return transactions;
        }
    }

    updateMonthlyChart() {
        if (this.monthlyChart) {
            const data = this.getMonthlyChartData();
            this.monthlyChart.data.labels = data.labels;
            this.monthlyChart.data.datasets[0].data = data.income;
            this.monthlyChart.data.datasets[1].data = data.expense;
            this.monthlyChart.update('none');
        }
    }

    updateIncomeExpenseChart(period = 'month') {
        if (this.incomeExpenseChart) {
            const data = this.getIncomeExpenseChartData(period);
            this.incomeExpenseChart.data.datasets[0].data = [data.income, data.expense];
            this.incomeExpenseChart.update('none');
        }
    }

    updateCategoryChart(period = 'month') {
        if (this.categoryChart) {
            const data = this.getCategoryChartData(period);
            this.categoryChart.data.labels = data.labels;
            this.categoryChart.data.datasets[0].data = data.values;
            this.categoryChart.data.datasets[0].backgroundColor = data.colors;
            this.categoryChart.update('none');
        }
    }

    updateAnalytics(period = 'month') {
        this.updateIncomeExpenseChart(period);
        this.updateCategoryChart(period);
        this.updateAnalyticsStats(period);
    }

    updateAnalyticsStats(period = 'month') {
        const transactions = this.getTransactionsByPeriod(period);

        // Calculate average daily spending
        const expenses = transactions.filter(t => t.type === 'expense');
        const totalExpense = expenses.reduce((sum, t) => sum + t.amount, 0);

        let daysCount = 1;
        switch (period) {
            case 'today':
                daysCount = 1;
                break;
            case 'week':
                daysCount = 7;
                break;
            case 'month':
                daysCount = new Date().getDate(); // Current day of month
                break;
            case 'year':
                daysCount = Math.floor((new Date() - new Date(new Date().getFullYear(), 0, 0)) / (1000 * 60 * 60 * 24));
                break;
        }

        const avgSpending = totalExpense / daysCount;
        document.getElementById('avgSpending').textContent = new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(avgSpending);

        // Find largest category
        const categoryTotals = {};
        expenses.forEach(t => {
            if (!categoryTotals[t.category]) {
                categoryTotals[t.category] = 0;
            }
            categoryTotals[t.category] += t.amount;
        });

        const categories = storage.getCategories();
        const largestCategory = Object.entries(categoryTotals)
            .sort((a, b) => b[1] - a[1])[0];

        if (largestCategory) {
            const [categoryId, amount] = largestCategory;
            const category = categories.expense?.find(c => c.id === categoryId);
            document.getElementById('largestCategory').textContent = category?.name || 'Unknown';
        } else {
            document.getElementById('largestCategory').textContent = '-';
        }
    }

    // Create additional chart types
    createTrendChart(canvasId, data, type = 'line') {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return null;

        return new Chart(ctx, {
            type: type,
            data: data,
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: type === 'pie' || type === 'doughnut',
                        position: 'bottom'
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        titleColor: '#fff',
                        bodyColor: '#fff',
                        borderColor: '#ddd',
                        borderWidth: 1,
                        padding: 10,
                        callbacks: {
                            label: function (context) {
                                let label = context.dataset.label || context.label || '';
                                if (label) {
                                    label += ': ';
                                }
                                label += new Intl.NumberFormat('id-ID', {
                                    style: 'currency',
                                    currency: 'IDR',
                                    minimumFractionDigits: 0,
                                    maximumFractionDigits: 0
                                }).format(context.parsed.y || context.parsed);
                                return label;
                            }
                        }
                    }
                },
                scales: type === 'pie' || type === 'doughnut' ? {} : {
                    x: {
                        grid: {
                            display: false
                        }
                    },
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: 'rgba(0, 0, 0, 0.05)'
                        },
                        ticks: {
                            callback: function (value) {
                                return new Intl.NumberFormat('id-ID', {
                                    style: 'currency',
                                    currency: 'IDR',
                                    minimumFractionDigits: 0,
                                    maximumFractionDigits: 0
                                }).format(value);
                            }
                        }
                    }
                }
            }
        });
    }

    // Export chart as image
    exportChart(chartId, filename) {
        const chart = this[chartId];
        if (chart) {
            const url = chart.toBase64Image();
            const link = document.createElement('a');
            link.download = filename;
            link.href = url;
            link.click();
        }
    }

    // Destroy all charts
    destroyAllCharts() {
        if (this.monthlyChart) {
            this.monthlyChart.destroy();
            this.monthlyChart = null;
        }
        if (this.incomeExpenseChart) {
            this.incomeExpenseChart.destroy();
            this.incomeExpenseChart = null;
        }
        if (this.categoryChart) {
            this.categoryChart.destroy();
            this.categoryChart = null;
        }
    }

    // Refresh all charts
    refreshAllCharts() {
        this.updateMonthlyChart();
        this.updateIncomeExpenseChart();
        this.updateCategoryChart();
    }
}

// Initialize charts manager
const chartsManager = new ChartsManager();
window.chartsManager = chartsManager;
