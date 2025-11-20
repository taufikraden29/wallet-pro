// Savings goals management and tracking

class GoalsManager {
    constructor() {
        this.goals = [];
        this.goalCategories = ['vacation', 'emergency', 'education', 'home', 'car', 'investment', 'other'];
        this.selectedGoal = null;

        this.initialize();
    }

    initialize() {
        this.loadGoals();
        this.setupGoalEvents();
        this.render();
    }

    loadGoals() {
        this.goals = storage.getGoals();
    }

    setupGoalEvents() {
        // Additional goal-specific event listeners can be added here
    }

    render() {
        this.renderGoalsList();
        this.renderGoalStatistics();
    }

    renderGoalsList() {
        const container = document.getElementById('goalsList');
        if (!container) return;

        if (this.goals.length === 0) {
            container.innerHTML = this.createEmptyState();
            return;
        }

        const goalsHtml = this.goals
            .sort((a, b) => {
                // Sort by completion percentage, then by deadline
                const aProgress = (a.current / a.target) * 100;
                const bProgress = (b.current / b.target) * 100;

                if (aProgress === 100 && bProgress !== 100) return 1; // Completed goals at bottom
                if (bProgress === 100 && aProgress !== 100) return -1;

                return new Date(a.deadline) - new Date(b.deadline);
            })
            .map(goal => this.createGoalCard(goal))
            .join('');

        container.innerHTML = goalsHtml;

        this.addGoalCardEvents();
    }

    createEmptyState() {
        return `
            <div class="text-center py-12">
                <div class="w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i class="fas fa-bullseye text-3xl text-gray-400 dark:text-gray-600"></i>
                </div>
                <h3 class="text-lg font-medium text-gray-900 dark:text-white mb-2">No Goals Yet</h3>
                <p class="text-gray-500 dark:text-gray-400 mb-6">Start by creating your first savings goal!</p>
                <button onclick="goalsManager.openCreateGoalModal()" class="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors">
                    <i class="fas fa-plus mr-2"></i>Create Goal
                </button>
            </div>
        `;
    }

    createGoalCard(goal) {
        const progress = (goal.current / goal.target) * 100;
        const isCompleted = progress >= 100;
        const isOverdue = !isCompleted && new Date(goal.deadline) < new Date();
        const daysLeft = this.calculateDaysLeft(goal.deadline);

        const progressColor = isCompleted ? 'green' :
            progress > 75 ? 'blue' :
                progress > 50 ? 'yellow' : 'red';

        const statusIcon = isCompleted ? 'fa-check-circle' :
            isOverdue ? 'fa-exclamation-triangle' :
                'fa-clock';

        const statusColor = isCompleted ? 'text-green-600 dark:text-green-400' :
            isOverdue ? 'text-red-600 dark:text-red-400' :
                'text-yellow-600 dark:text-yellow-400';

        return `
            <div class="goal-card bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border ${isCompleted ? 'border-green-200 dark:border-green-800' : isOverdue ? 'border-red-200 dark:border-red-800' : 'border-gray-200 dark:border-gray-700'}" data-goal-id="${goal.id}">
                <div class="goal-header flex items-start justify-between mb-4">
                    <div class="flex items-center space-x-3">
                        <div class="goal-icon-container w-12 h-12 rounded-full flex items-center justify-center" style="background-color: ${goal.color}20;">
                            <i class="fas ${goal.icon} text-lg" style="color: ${goal.color};"></i>
                        </div>
                        <div class="goal-info">
                            <h3 class="goal-title font-semibold text-gray-900 dark:text-white">${goal.name}</h3>
                            <div class="goal-meta flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
                                <span>Target: ${this.formatCurrency(goal.target)}</span>
                                <span>•</span>
                                <span class="${statusColor}">
                                    <i class="fas ${statusIcon} mr-1"></i>
                                    ${isCompleted ? 'Completed!' : isOverdue ? 'Overdue' : `${daysLeft} days left`}
                                </span>
                            </div>
                        </div>
                    </div>
                    <div class="goal-actions flex space-x-1">
                        <button onclick="goalsManager.editGoal(${goal.id})" class="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors touch-target">
                            <i class="fas fa-edit text-gray-500 dark:text-gray-400"></i>
                        </button>
                        <button onclick="goalsManager.deleteGoal(${goal.id})" class="p-2 rounded-lg hover:bg-red-100 dark:hover:bg-red-900 transition-colors touch-target">
                            <i class="fas fa-trash text-red-500 dark:text-red-400"></i>
                        </button>
                    </div>
                </div>
                
                <div class="goal-progress space-y-3">
                    <div class="flex justify-between text-sm">
                        <span class="text-gray-600 dark:text-gray-400">Progress</span>
                        <span class="goal-progress-text font-medium ${progress >= 100 ? 'text-green-600 dark:text-green-400' : 'text-gray-900 dark:text-white'}">
                            ${progress.toFixed(1)}%
                        </span>
                    </div>
                    
                    <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden">
                        <div class="goal-progress-bar progress-bar-fill h-full bg-${progressColor}-500 rounded-full transition-all duration-500 ease-out" style="width: ${Math.min(progress, 100)}%"></div>
                    </div>
                    
                    <div class="flex justify-between text-sm">
                        <span class="text-gray-600 dark:text-gray-400">Saved</span>
                        <span class="font-medium text-gray-900 dark:text-white">${this.formatCurrency(goal.current)}</span>
                    </div>
                    
                    ${this.generateMonthlySuggestion(goal)}
                </div>
                
                <div class="goal-footer mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <div class="goal-footer-buttons goal-action-buttons flex space-x-2">
                        <button onclick="goalsManager.addFunds(${goal.id})" class="bg-green-600 hover:bg-green-700 text-white py-2 px-3 rounded-lg text-sm transition-colors touch-target">
                            <i class="fas fa-plus mr-1"></i>Add Funds
                        </button>
                        <button onclick="goalsManager.viewDetails(${goal.id})" class="bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 py-2 px-3 rounded-lg text-sm transition-colors touch-target">
                            <i class="fas fa-chart-line mr-1"></i>Details
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    generateMonthlySuggestion(goal) {
        const progress = (goal.current / goal.target) * 100;
        if (progress >= 100) return '';

        const daysLeft = this.calculateDaysLeft(goal.deadline);
        if (daysLeft <= 0) return '';

        const remaining = goal.target - goal.current;
        const monthlySuggestion = remaining / (daysLeft / 30); // Convert to monthly suggestion

        return `
            <div class="bg-blue-50 dark:bg-blue-900/30 rounded-lg p-2 text-sm">
                <div class="flex items-center space-x-2">
                    <i class="fas fa-lightbulb text-blue-600 dark:text-blue-400"></i>
                    <span class="text-blue-700 dark:text-blue-300">
                        Save ${this.formatCurrency(monthlySuggestion)}/month to reach your goal
                    </span>
                </div>
            </div>
        `;
    }

    addGoalCardEvents() {
        // Add interactive events to goal cards
        const goalCards = document.querySelectorAll('.goal-card');

        goalCards.forEach(card => {
            card.addEventListener('mouseenter', () => {
                card.classList.add('transform', 'scale-105', 'shadow-lg');
            });

            card.addEventListener('mouseleave', () => {
                card.classList.remove('transform', 'scale-105', 'shadow-lg');
            });
        });
    }

    renderGoalStatistics() {
        const stats = this.calculateGoalStatistics();
        const container = document.getElementById('goalStatistics');
        if (!container) return;

        container.innerHTML = `
            <div class="grid grid-cols-2 gap-4">
                <div class="bg-white dark:bg-gray-800 rounded-xl p-4 text-center">
                    <div class="text-2xl font-bold text-blue-600 dark:text-blue-400">${stats.totalGoals}</div>
                    <div class="text-sm text-gray-600 dark:text-gray-400">Total Goals</div>
                </div>
                <div class="bg-white dark:bg-gray-800 rounded-xl p-4 text-center">
                    <div class="text-2xl font-bold text-green-600 dark:text-green-400">${stats.completedGoals}</div>
                    <div class="text-sm text-gray-600 dark:text-gray-400">Completed</div>
                </div>
                <div class="bg-white dark:bg-gray-800 rounded-xl p-4 text-center">
                    <div class="text-2xl font-bold text-yellow-600 dark:text-yellow-400">${this.formatCurrency(stats.totalTarget)}</div>
                    <div class="text-sm text-gray-600 dark:text-gray-400">Total Target</div>
                </div>
                <div class="bg-white dark:bg-gray-800 rounded-xl p-4 text-center">
                    <div class="text-2xl font-bold text-purple-600 dark:text-purple-400">${this.formatCurrency(stats.totalSaved)}</div>
                    <div class="text-sm text-gray-600 dark:text-gray-400">Total Saved</div>
                </div>
            </div>
        `;
    }

    calculateGoalStatistics() {
        const stats = {
            totalGoals: this.goals.length,
            completedGoals: 0,
            totalTarget: 0,
            totalSaved: 0
        };

        this.goals.forEach(goal => {
            stats.totalTarget += goal.target;
            stats.totalSaved += goal.current;

            if ((goal.current / goal.target) >= 1) {
                stats.completedGoals++;
            }
        });

        return stats;
    }

    // Goal CRUD operations
    createGoal(goalData) {
        const goal = {
            id: Date.now(),
            name: goalData.name,
            target: parseFloat(goalData.target),
            current: parseFloat(goalData.current) || 0,
            deadline: goalData.deadline,
            icon: goalData.icon || 'fa-bullseye',
            color: goalData.color || '#' + Math.floor(Math.random() * 16777215).toString(16),
            category: goalData.category || 'other',
            created: new Date().toISOString().split('T')[0],
            description: goalData.description || ''
        };

        const newGoal = storage.addGoal(goal);
        this.goals = storage.getGoals();
        this.render();

        return newGoal;
    }

    updateGoal(goalId, updates) {
        const goal = this.goals.find(g => g.id === goalId);
        if (!goal) return null;

        const updatedGoal = storage.updateGoal(goalId, updates);
        if (updatedGoal) {
            this.goals = storage.getGoals();
            this.render();
        }

        return updatedGoal;
    }

    deleteGoal(goalId) {
        const goal = this.goals.find(g => g.id === goalId);
        if (!goal) return false;

        if (!confirm(`Are you sure you want to delete "${goal.name}"? This action cannot be undone.`)) {
            return false;
        }

        const success = storage.deleteGoal(goalId);
        if (success) {
            this.goals = storage.getGoals();
            this.render();
            this.showNotification('Goal deleted successfully', 'success');
        }

        return success;
    }

    addFunds(goalId) {
        const goal = this.goals.find(g => g.id === goalId);
        if (!goal) return;

        const amount = prompt(`How much would you like to add to "${goal.name}"?`);
        if (amount && parseFloat(amount) > 0) {
            const updatedGoal = this.updateGoal(goalId, {
                current: goal.current + parseFloat(amount)
            });

            if (updatedGoal) {
                this.showNotification(`Added ${this.formatCurrency(parseFloat(amount))} to ${goal.name}`, 'success');

                // Check if goal is completed
                if (updatedGoal.current >= updatedGoal.target) {
                    this.celebrateGoalCompletion(updatedGoal);
                }
            }
        }
    }

    celebrateGoalCompletion(goal) {
        const modal = this.createCompletionModal(goal);
        document.body.appendChild(modal);

        // Show modal with animation
        setTimeout(() => {
            modal.classList.add('opacity-100');
            modal.querySelector('.transform').classList.remove('scale-95', 'opacity-0');
        }, 10);

        // Auto close after 5 seconds
        setTimeout(() => {
            this.closeCompletionModal(modal);
        }, 5000);
    }

    createCompletionModal(goal) {
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 opacity-0 transition-opacity duration-300';
        modal.innerHTML = `
            <div class="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-md w-full mx-4 transform transition-transform duration-300 scale-95 opacity-0 text-center p-8">
                <div class="w-20 h-20 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i class="fas fa-trophy text-4xl text-green-600 dark:text-green-400"></i>
                </div>
                <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-2">Congratulations! 🎉</h2>
                <p class="text-gray-600 dark:text-gray-400 mb-6">You've successfully completed your goal: <strong>${goal.name}</strong></p>
                <div class="bg-green-50 dark:bg-green-900/30 rounded-lg p-4 mb-6">
                    <div class="text-3xl font-bold text-green-600 dark:text-green-400">${this.formatCurrency(goal.current)}</div>
                    <div class="text-sm text-green-700 dark:text-green-300">Total Saved</div>
                </div>
                <button onclick="goalsManager.closeCompletionModal(this.closest('.fixed'))" class="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg transition-colors">
                    Awesome!
                </button>
            </div>
        `;

        return modal;
    }

    closeCompletionModal(modal) {
        modal.classList.add('opacity-0');
        modal.querySelector('.transform').classList.add('scale-95', 'opacity-0');

        setTimeout(() => {
            document.body.removeChild(modal);
        }, 300);
    }

    openCreateGoalModal() {
        const modal = this.createGoalModal();
        document.body.appendChild(modal);

        // Show modal with animation
        setTimeout(() => {
            modal.classList.add('opacity-100');
            modal.querySelector('.transform').classList.remove('scale-95', 'opacity-0');
        }, 10);
    }

    createGoalModal(goal = null) {
        const isEdit = !!goal;

        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 opacity-0 transition-opacity duration-300';
        modal.innerHTML = `
            <div class="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-md w-full mx-4 transform transition-transform duration-300 scale-95 opacity-0">
                <div class="p-6">
                    <h3 class="text-xl font-semibold text-gray-900 dark:text-white mb-6">
                        ${isEdit ? 'Edit Goal' : 'Create New Goal'}
                    </h3>

                    <form id="goalForm" class="space-y-4">
                        <div>
                            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Goal Name</label>
                            <input type="text" id="goalName" required value="${goal?.name || ''}"
                                class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                                placeholder="e.g., Emergency Fund, Vacation">
                        </div>

                        <div>
                            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Target Amount</label>
                            <input type="number" id="goalTarget" required min="1" step="1000" value="${goal?.target || ''}"
                                class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                                placeholder="10000000">
                        </div>

                        <div>
                            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Current Amount</label>
                            <input type="number" id="goalCurrent" min="0" step="1000" value="${goal?.current || ''}"
                                class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                                placeholder="0">
                        </div>

                        <div>
                            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Target Date</label>
                            <input type="date" id="goalDeadline" required value="${goal?.deadline || ''}"
                                class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                                min="${new Date().toISOString().split('T')[0]}">
                        </div>

                        <div>
                            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Category</label>
                            <select id="goalCategory" class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white">
                                ${this.goalCategories.map(cat => `
                                <option value="${cat}" ${goal?.category === cat ? 'selected' : ''}>
                                    ${cat.charAt(0).toUpperCase() + cat.slice(1)}
                                </option>
                            `).join('')}
                            </select>
                        </div>

                        <div>
                            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Icon</label>
                            <div class="grid grid-cols-6 gap-2">
                                ${['fa-bullseye', 'fa-plane', 'fa-home', 'fa-car', 'fa-graduation-cap', 'fa-shield-alt', 'fa-piggy-bank', 'fa-gift'].map(icon => `
                                <button type="button" class="icon-option p-2 border rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900 transition-colors ${goal?.icon === icon ? 'border-blue-500 bg-blue-50 dark:bg-blue-900' : 'border-gray-300 dark:border-gray-600'}"
                                        data-icon="${icon}">
                                    <i class="fas ${icon}"></i>
                                </button>
                            `).join('')}
                            </div>
                        </div>

                        <div class="flex space-x-3 pt-4">
                            <button type="submit" class="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg transition-colors">
                                ${isEdit ? 'Update Goal' : 'Create Goal'}
                            </button>
                            <button type="button" onclick="goalsManager.closeGoalModal(this.closest('.fixed'))"
                                class="flex-1 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 py-2 px-4 rounded-lg transition-colors">
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        `;

        // Add form submit event
        setTimeout(() => {
            const form = modal.querySelector('#goalForm');
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleGoalSubmit(goal?.id);
            });

            // Icon selection events
            modal.querySelectorAll('.icon-option').forEach(btn => {
                btn.addEventListener('click', () => {
                    modal.querySelectorAll('.icon-option').forEach(b => {
                        b.classList.remove('border-blue-500', 'bg-blue-50', 'dark:bg-blue-900');
                        b.classList.add('border-gray-300', 'dark:border-gray-600');
                    });
                    btn.classList.remove('border-gray-300', 'dark:border-gray-600');
                    btn.classList.add('border-blue-500', 'bg-blue-50', 'dark:bg-blue-900');
                });
            });
        }, 10);

        return modal;
    }

    handleGoalSubmit(goalId = null) {
        const selectedIcon = document.querySelector('.icon-option.border-blue-500')?.dataset.icon || 'fa-bullseye';

        const goalData = {
            name: document.getElementById('goalName').value,
            target: parseFloat(document.getElementById('goalTarget').value),
            current: parseFloat(document.getElementById('goalCurrent').value) || 0,
            deadline: document.getElementById('goalDeadline').value,
            category: document.getElementById('goalCategory').value,
            icon: selectedIcon,
            description: '' // Can be extended
        };

        if (goalId) {
            this.updateGoal(goalId, goalData);
            this.showNotification('Goal updated successfully!', 'success');
        } else {
            this.createGoal(goalData);
            this.showNotification('Goal created successfully!', 'success');
        }

        this.closeGoalModal(document.querySelector('.fixed'));
    }

    closeGoalModal(modal) {
        modal.classList.add('opacity-0');
        modal.querySelector('.transform').classList.add('scale-95', 'opacity-0');

        setTimeout(() => {
            document.body.removeChild(modal);
        }, 300);
    }

    editGoal(goalId) {
        const goal = this.goals.find(g => g.id === goalId);
        if (goal) {
            const modal = this.createGoalModal(goal);
            document.body.appendChild(modal);

            setTimeout(() => {
                modal.classList.add('opacity-100');
                modal.querySelector('.transform').classList.remove('scale-95', 'opacity-0');
            }, 10);
        }
    }

    viewDetails(goalId) {
        const goal = this.goals.find(g => g.id === goalId);
        if (goal) {
            // This could open a detailed view with charts, history, etc.
            this.showNotification(`Goal details for ${goal.name} coming soon!`, 'info');
        }
    }

    calculateDaysLeft(deadline) {
        const today = new Date();
        const deadlineDate = new Date(deadline);
        const diffTime = deadlineDate - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return Math.max(0, diffDays);
    }

    formatCurrency(amount) {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    }

    showNotification(message, type = 'info') {
        if (window.app && window.app.showNotification) {
            window.app.showNotification(message, type);
        }
    }

    // Export goals data
    exportGoals() {
        const exportData = {
            goals: this.goals,
            statistics: this.calculateGoalStatistics(),
            exportDate: new Date().toISOString()
        };

        const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = `goals-${new Date().toISOString().split('T')[0]}.json`;
        a.click();

        URL.revokeObjectURL(url);
    }
}

// Initialize goals manager
const goalsManager = new GoalsManager();
window.goalsManager = goalsManager;
