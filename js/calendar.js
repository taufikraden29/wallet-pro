// Interactive calendar with spending visualization

class CalendarManager {
    constructor() {
        this.currentDate = new Date();
        this.currentMonth = this.currentDate.getMonth();
        this.currentYear = this.currentDate.getFullYear();
        this.transactions = [];
        this.calendarData = {};

        this.initialize();
    }

    initialize() {
        this.loadTransactions();
        this.setupCalendarEvents();
    }

    loadTransactions() {
        this.transactions = storage.getTransactions();
        this.generateCalendarData();
    }

    setupCalendarEvents() {
        // Additional calendar-specific event listeners can be added here
    }

    generateCalendarData() {
        this.calendarData = {};

        this.transactions.forEach(transaction => {
            const date = transaction.date;
            if (!this.calendarData[date]) {
                this.calendarData[date] = {
                    income: 0,
                    expense: 0,
                    transactions: [],
                    netFlow: 0
                };
            }

            if (transaction.type === 'income') {
                this.calendarData[date].income += transaction.amount;
            } else {
                this.calendarData[date].expense += transaction.amount;
            }

            this.calendarData[date].transactions.push(transaction);
            this.calendarData[date].netFlow =
                this.calendarData[date].income - this.calendarData[date].expense;
        });
    }

    render() {
        this.updateMonthDisplay();
        this.renderCalendarGrid();
    }

    updateMonthDisplay() {
        const monthNames = [
            'January', 'February', 'March', 'April', 'May', 'June',
            'July', 'August', 'September', 'October', 'November', 'December'
        ];

        const monthDisplay = `${monthNames[this.currentMonth]} ${this.currentYear}`;
        document.getElementById('currentMonth').textContent = monthDisplay;
    }

    renderCalendarGrid() {
        const grid = document.getElementById('calendarGrid');
        const firstDay = new Date(this.currentYear, this.currentMonth, 1);
        const lastDay = new Date(this.currentYear, this.currentMonth + 1, 0);
        const daysInMonth = lastDay.getDate();
        const startingDayOfWeek = firstDay.getDay();

        let html = '';

        // Empty cells for days before month starts
        for (let i = 0; i < startingDayOfWeek; i++) {
            html += '<div class="h-12"></div>';
        }

        // Days of the month
        for (let day = 1; day <= daysInMonth; day++) {
            const dateStr = this.formatDateStr(day);
            const dayData = this.calendarData[dateStr];
            const isToday = this.isToday(day);
            const isWeekend = this.isWeekend(day);

            html += this.createCalendarDay(day, dateStr, dayData, isToday, isWeekend);
        }

        grid.innerHTML = html;

        // Add click events to calendar days
        this.addCalendarDayEvents();
    }

    formatDateStr(day) {
        const date = new Date(this.currentYear, this.currentMonth, day);
        return date.toISOString().split('T')[0];
    }

    isToday(day) {
        const today = new Date();
        return day === today.getDate() &&
            this.currentMonth === today.getMonth() &&
            this.currentYear === today.getFullYear();
    }

    isWeekend(day) {
        const date = new Date(this.currentYear, this.currentMonth, day);
        const dayOfWeek = date.getDay();
        return dayOfWeek === 0 || dayOfWeek === 6; // Sunday or Saturday
    }

    createCalendarDay(day, dateStr, dayData, isToday, isWeekend) {
        let baseClasses = 'calendar-day h-12 p-1 rounded-lg border cursor-pointer transition-all duration-200 relative overflow-hidden ';

        // Base styling
        if (isToday) {
            baseClasses += 'bg-blue-100 dark:bg-blue-900 border-blue-500 ';
        } else if (isWeekend) {
            baseClasses += 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 ';
        } else {
            baseClasses += 'bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 ';
        }

        let spendingIndicator = '';
        let tooltip = '';

        if (dayData) {
            const netFlow = dayData.netFlow;
            const hasTransactions = dayData.transactions.length > 0;

            // Color based on spending
            if (netFlow < 0) {
                const expenseRatio = Math.min(Math.abs(netFlow) / 100000, 1); // Normalize to 0-1 based on 100k
                const intensity = Math.floor(expenseRatio * 4); // 0-4 levels

                baseClasses += `border-red-${200 + intensity * 100} `;

                if (intensity >= 1) {
                    baseClasses += `bg-red-${50 + intensity * 25} dark:bg-red-${900 - intensity * 100} `;
                }
            } else if (netFlow > 0) {
                baseClasses += 'border-green-300 bg-green-50 dark:bg-green-900 ';
            }

            // Add indicator dots
            if (hasTransactions) {
                const transactionCount = dayData.transactions.length;
                const indicatorColor = netFlow < 0 ? 'red' : 'green';

                spendingIndicator = `
                    <div class="absolute top-1 right-1">
                        <div class="w-2 h-2 bg-${indicatorColor}-500 rounded-full"></div>
                        ${transactionCount > 1 ? `<div class="w-2 h-2 bg-${indicatorColor}-500 rounded-full mt-0.5"></div>` : ''}
                    </div>
                `;

                // Create tooltip
                tooltip = `
                    <div class="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 p-2 bg-gray-800 text-white text-xs rounded-lg shadow-lg z-10 hidden whitespace-nowrap">
                        <div class="font-semibold mb-1">${new Date(dateStr).toLocaleDateString('id-ID', { weekday: 'short', month: 'short', day: 'numeric' })}</div>
                        <div class="space-y-1">
                            ${dayData.income > 0 ? `<div class="text-green-400">Income: ${this.formatCurrency(dayData.income)}</div>` : ''}
                            ${dayData.expense > 0 ? `<div class="text-red-400">Expense: ${this.formatCurrency(dayData.expense)}</div>` : ''}
                            ${dayData.transactions.length > 0 ? `<div class="text-gray-300">${dayData.transactions.length} transaction(s)</div>` : ''}
                        </div>
                        <div class="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-800"></div>
                    </div>
                `;
            }
        }

        return `
            <div class="${baseClasses}" data-date="${dateStr}" data-day="${day}">
                <div class="text-xs ${isToday ? 'font-bold text-blue-600 dark:text-blue-400' : 'text-gray-700 dark:text-gray-300'}">
                    ${day}
                </div>
                ${spendingIndicator}
                ${tooltip}
            </div>
        `;
    }

    addCalendarDayEvents() {
        const calendarDays = document.querySelectorAll('.calendar-day');

        calendarDays.forEach(day => {
            const dateStr = day.dataset.date;
            const dayNum = parseInt(day.dataset.day);
            const dayData = this.calendarData[dateStr];

            // Click event - show day details
            day.addEventListener('click', (e) => {
                e.stopPropagation();
                this.showDayDetails(dateStr, dayNum, dayData);
            });

            // Hover events - show tooltip
            const tooltip = day.querySelector('.absolute');
            if (tooltip) {
                day.addEventListener('mouseenter', () => {
                    tooltip.classList.remove('hidden');
                });

                day.addEventListener('mouseleave', () => {
                    tooltip.classList.add('hidden');
                });
            }
        });
    }

    showDayDetails(dateStr, dayNum, dayData) {
        if (!dayData || dayData.transactions.length === 0) {
            this.showNotification(`No transactions on ${new Date(dateStr).toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}`, 'info');
            return;
        }

        const modal = this.createDayDetailsModal(dateStr, dayNum, dayData);
        document.body.appendChild(modal);

        // Show modal with animation
        setTimeout(() => {
            modal.classList.add('opacity-100');
            modal.querySelector('.transform').classList.remove('scale-95', 'opacity-0');
        }, 10);

        // Close modal events
        modal.addEventListener('click', (e) => {
            if (e.target === modal || e.target.classList.contains('close-modal')) {
                this.closeDayDetailsModal(modal);
            }
        });
    }

    createDayDetailsModal(dateStr, dayNum, dayData) {
        const date = new Date(dateStr);
        const formattedDate = date.toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

        const transactionsHtml = dayData.transactions
            .sort((a, b) => b.id - a.id)
            .map(t => this.createTransactionItem(t))
            .join('');

        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 opacity-0 transition-opacity duration-300';
        modal.innerHTML = `
            <div class="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-md w-full mx-4 max-h-96 overflow-hidden transform transition-transform duration-300 scale-95 opacity-0">
                <div class="p-4 border-b border-gray-200 dark:border-gray-700">
                    <div class="flex items-center justify-between">
                        <h3 class="text-lg font-semibold text-gray-800 dark:text-white">${formattedDate}</h3>
                        <button class="close-modal p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                            <i class="fas fa-times text-gray-500 dark:text-gray-400"></i>
                        </button>
                    </div>
                    <div class="mt-3 flex justify-between text-sm">
                        <div class="text-green-600 dark:text-green-400">
                            <span class="font-medium">Income:</span> ${this.formatCurrency(dayData.income)}
                        </div>
                        <div class="text-red-600 dark:text-red-400">
                            <span class="font-medium">Expense:</span> ${this.formatCurrency(dayData.expense)}
                        </div>
                        <div class="${dayData.netFlow >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}">
                            <span class="font-medium">Net:</span> ${this.formatCurrency(dayData.netFlow)}
                        </div>
                    </div>
                </div>
                <div class="flex-1 overflow-y-auto p-4">
                    <div class="space-y-2">
                        ${transactionsHtml}
                    </div>
                </div>
            </div>
        `;

        return modal;
    }

    createTransactionItem(transaction) {
        const category = this.getCategoryInfo(transaction.category);
        const wallet = this.getWalletInfo(transaction.wallet);
        const isIncome = transaction.type === 'income';

        return `
            <div class="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div class="flex items-center space-x-3">
                    <div class="w-8 h-8 rounded-full flex items-center justify-center" style="background-color: ${category.color}20;">
                        <i class="fas ${category.icon} text-xs" style="color: ${category.color};"></i>
                    </div>
                    <div>
                        <p class="text-sm font-medium text-gray-800 dark:text-white">${category.name}</p>
                        <p class="text-xs text-gray-500 dark:text-gray-400">${wallet.name} • ${transaction.note || 'No note'}</p>
                    </div>
                </div>
                <div class="text-right">
                    <p class="${isIncome ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'} font-semibold text-sm">
                        ${isIncome ? '+' : '-'}${this.formatCurrency(transaction.amount)}
                    </p>
                </div>
            </div>
        `;
    }

    closeDayDetailsModal(modal) {
        modal.classList.add('opacity-0');
        modal.querySelector('.transform').classList.add('scale-95', 'opacity-0');

        setTimeout(() => {
            document.body.removeChild(modal);
        }, 300);
    }

    getCategoryInfo(categoryId) {
        const categories = storage.getCategories();
        const allCategories = [...(categories.income || []), ...(categories.expense || [])];
        const category = allCategories.find(c => c.id === categoryId);
        return category || { name: 'Unknown', icon: 'fa-circle', color: '#6b7280' };
    }

    getWalletInfo(walletId) {
        const wallets = storage.getWallets();
        const wallet = wallets.find(w => w.id === walletId);
        return wallet || { name: 'Unknown' };
    }

    formatCurrency(amount) {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    }

    changeMonth(direction) {
        this.currentMonth += direction;

        if (this.currentMonth < 0) {
            this.currentMonth = 11;
            this.currentYear--;
        } else if (this.currentMonth > 11) {
            this.currentMonth = 0;
            this.currentYear++;
        }

        this.render();
    }

    // Calendar statistics
    getMonthStatistics() {
        const firstDay = new Date(this.currentYear, this.currentMonth, 1);
        const lastDay = new Date(this.currentYear, this.currentMonth + 1, 0);
        const daysInMonth = lastDay.getDate();

        let totalIncome = 0;
        let totalExpense = 0;
        let daysWithTransactions = 0;
        let highestExpense = 0;
        let highestExpenseDate = null;

        for (let day = 1; day <= daysInMonth; day++) {
            const dateStr = this.formatDateStr(day);
            const dayData = this.calendarData[dateStr];

            if (dayData && dayData.transactions.length > 0) {
                daysWithTransactions++;
                totalIncome += dayData.income;
                totalExpense += dayData.expense;

                if (dayData.expense > highestExpense) {
                    highestExpense = dayData.expense;
                    highestExpenseDate = dateStr;
                }
            }
        }

        return {
            totalIncome,
            totalExpense,
            netFlow: totalIncome - totalExpense,
            daysWithTransactions,
            daysInMonth,
            averageDailyExpense: daysWithTransactions > 0 ? totalExpense / daysWithTransactions : 0,
            highestExpense,
            highestExpenseDate
        };
    }

    showNotification(message, type = 'info') {
        if (window.app && window.app.showNotification) {
            window.app.showNotification(message, type);
        }
    }

    // Export calendar data
    exportCalendarData() {
        const stats = this.getMonthStatistics();
        const exportData = {
            month: this.currentMonth + 1,
            year: this.currentYear,
            statistics: stats,
            dailyData: this.calendarData
        };

        const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = `calendar-${this.currentYear}-${(this.currentMonth + 1).toString().padStart(2, '0')}.json`;
        a.click();

        URL.revokeObjectURL(url);
    }
}

// Initialize calendar manager
const calendarManager = new CalendarManager();
window.calendarManager = calendarManager;
