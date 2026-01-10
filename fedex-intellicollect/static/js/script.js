/*
 * IntelliCollect Platform - Main JavaScript
 * Version: 1.0
 */

// ===== GLOBAL VARIABLES =====
const APP_CONFIG = {
    apiBaseUrl: '',
    refreshInterval: 60000, // 60 seconds
    notificationDuration: 3000,
    chartColors: {
        primary: '#4d148c',
        secondary: '#ff6600',
        success: '#28a745',
        warning: '#ffc107',
        danger: '#dc3545',
        info: '#17a2b8'
    }
};

// ===== UTILITY FUNCTIONS =====
class IntelliUtils {
    static formatCurrency(amount) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    }

    static formatPercentage(value) {
        return `${value.toFixed(1)}%`;
    }

    static formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    static formatDateTime(dateString) {
        const date = new Date(dateString);
        return date.toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    static debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    static getPriorityColor(priority) {
        const colors = {
            'CRITICAL': '#8b0000',
            'HIGH': '#dc3545',
            'MEDIUM': '#ffc107',
            'LOW': '#28a745'
        };
        return colors[priority.toUpperCase()] || '#6c757d';
    }

    static getStatusColor(status) {
        const colors = {
            'New': '#17a2b8',
            'Assigned': '#007bff',
            'In Progress': '#ffc107',
            'Resolved': '#28a745',
            'Escalated': '#dc3545'
        };
        return colors[status] || '#6c757d';
    }
}

// ===== NOTIFICATION SYSTEM =====
class NotificationManager {
    constructor() {
        this.container = null;
        this.init();
    }

    init() {
        // Create notification container if it doesn't exist
        if (!document.getElementById('notification-container')) {
            this.container = document.createElement('div');
            this.container.id = 'notification-container';
            this.container.style.cssText = `
                position: fixed;
                top: 80px;
                right: 20px;
                z-index: 9999;
                max-width: 350px;
                display: flex;
                flex-direction: column;
                gap: 10px;
            `;
            document.body.appendChild(this.container);
        } else {
            this.container = document.getElementById('notification-container');
        }
    }

    show(message, type = 'info', duration = APP_CONFIG.notificationDuration) {
        const notification = document.createElement('div');
        notification.className = `alert alert-intelli alert-intelli-${type} alert-dismissible fade show`;
        notification.style.cssText = `
            animation: slideIn 0.3s ease-out;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        `;

        const icons = {
            'success': '✓',
            'warning': '⚠',
            'danger': '✗',
            'info': 'ℹ'
        };

        notification.innerHTML = `
            <strong>${icons[type] || 'ℹ'}</strong> ${message}
            <button type="button" class="btn-close" onclick="this.parentElement.remove()"></button>
        `;

        this.container.appendChild(notification);

        // Auto remove after duration
        setTimeout(() => {
            if (notification.parentNode) {
                notification.style.animation = 'slideOut 0.3s ease-out';
                setTimeout(() => notification.remove(), 300);
            }
        }, duration);

        // Add CSS animations
        this.addAnimationStyles();
    }

    addAnimationStyles() {
        if (!document.getElementById('notification-animations')) {
            const style = document.createElement('style');
            style.id = 'notification-animations';
            style.textContent = `
                @keyframes slideIn {
                    from {
                        transform: translateX(100%);
                        opacity: 0;
                    }
                    to {
                        transform: translateX(0);
                        opacity: 1;
                    }
                }
                
                @keyframes slideOut {
                    from {
                        transform: translateX(0);
                        opacity: 1;
                    }
                    to {
                        transform: translateX(100%);
                        opacity: 0;
                    }
                }
            `;
            document.head.appendChild(style);
        }
    }
}

// ===== CHART MANAGER =====
class ChartManager {
    constructor() {
        this.charts = new Map();
    }

    createRecoveryChart(canvasId, data) {
        const ctx = document.getElementById(canvasId).getContext('2d');
        
        const chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: data.labels || ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
                datasets: [{
                    label: 'Recovery Rate',
                    data: data.values || [45, 47, 48, 50, 52, 51, 53, 54, 55, 54, 56, 57],
                    borderColor: APP_CONFIG.chartColors.primary,
                    backgroundColor: 'rgba(77, 20, 140, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: APP_CONFIG.chartColors.primary,
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 5,
                    pointHoverRadius: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top',
                        labels: {
                            font: {
                                size: 14,
                                family: "'Segoe UI', sans-serif"
                            },
                            color: '#333'
                        }
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false,
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        titleFont: {
                            size: 14
                        },
                        bodyFont: {
                            size: 13
                        },
                        padding: 12,
                        cornerRadius: 6
                    }
                },
                scales: {
                    y: {
                        beginAtZero: false,
                        min: 40,
                        max: 60,
                        grid: {
                            color: 'rgba(0, 0, 0, 0.05)'
                        },
                        ticks: {
                            callback: function(value) {
                                return value + '%';
                            },
                            font: {
                                size: 12
                            },
                            color: '#666'
                        },
                        title: {
                            display: true,
                            text: 'Recovery Rate (%)',
                            color: '#666',
                            font: {
                                size: 14,
                                weight: '600'
                            }
                        }
                    },
                    x: {
                        grid: {
                            color: 'rgba(0, 0, 0, 0.05)'
                        },
                        ticks: {
                            font: {
                                size: 12
                            },
                            color: '#666'
                        }
                    }
                },
                interaction: {
                    intersect: false,
                    mode: 'nearest'
                },
                animation: {
                    duration: 1000,
                    easing: 'easeOutQuart'
                }
            }
        });

        this.charts.set(canvasId, chart);
        return chart;
    }

    createDCAChart(canvasId, data) {
        const ctx = document.getElementById(canvasId).getContext('2d');
        
        const chart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: data.labels || ['Alpha', 'Beta', 'Gamma', 'Delta'],
                datasets: [{
                    label: 'Recovery Rate',
                    data: data.values || [58, 52, 56, 51],
                    backgroundColor: [
                        'rgba(77, 20, 140, 0.8)',
                        'rgba(77, 20, 140, 0.6)',
                        'rgba(77, 20, 140, 0.8)',
                        'rgba(77, 20, 140, 0.6)'
                    ],
                    borderColor: [
                        'rgba(77, 20, 140, 1)',
                        'rgba(77, 20, 140, 1)',
                        'rgba(77, 20, 140, 1)',
                        'rgba(77, 20, 140, 1)'
                    ],
                    borderWidth: 1,
                    borderRadius: 6,
                    borderSkipped: false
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
                        callbacks: {
                            label: function(context) {
                                return `${context.dataset.label}: ${context.parsed.y}%`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        grid: {
                            color: 'rgba(0, 0, 0, 0.05)'
                        },
                        ticks: {
                            callback: function(value) {
                                return value + '%';
                            },
                            font: {
                                size: 12
                            },
                            color: '#666'
                        },
                        title: {
                            display: true,
                            text: 'Recovery Rate (%)',
                            color: '#666',
                            font: {
                                size: 14,
                                weight: '600'
                            }
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        },
                        ticks: {
                            font: {
                                size: 12
                            },
                            color: '#666'
                        }
                    }
                },
                animation: {
                    duration: 1000,
                    easing: 'easeOutQuart'
                }
            }
        });

        this.charts.set(canvasId, chart);
        return chart;
    }

    createPriorityChart(canvasId, data) {
        const ctx = document.getElementById(canvasId).getContext('2d');
        
        const chart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['High Priority', 'Medium Priority', 'Low Priority', 'Critical'],
                datasets: [{
                    data: data.values || [25, 40, 30, 5],
                    backgroundColor: [
                        APP_CONFIG.chartColors.danger,
                        APP_CONFIG.chartColors.warning,
                        APP_CONFIG.chartColors.success,
                        '#8b0000'
                    ],
                    borderColor: '#fff',
                    borderWidth: 2,
                    hoverOffset: 15
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '65%',
                plugins: {
                    legend: {
                        position: 'right',
                        labels: {
                            padding: 20,
                            font: {
                                size: 12
                            },
                            color: '#666'
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const label = context.label || '';
                                const value = context.parsed;
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = Math.round((value / total) * 100);
                                return `${label}: ${value} cases (${percentage}%)`;
                            }
                        }
                    }
                },
                animation: {
                    animateScale: true,
                    animateRotate: true,
                    duration: 1000
                }
            }
        });

        this.charts.set(canvasId, chart);
        return chart;
    }

    updateChart(canvasId, newData) {
        const chart = this.charts.get(canvasId);
        if (chart) {
            chart.data.datasets[0].data = newData.values;
            if (newData.labels) chart.data.labels = newData.labels;
            chart.update();
        }
    }

    destroyChart(canvasId) {
        const chart = this.charts.get(canvasId);
        if (chart) {
            chart.destroy();
            this.charts.delete(canvasId);
        }
    }
}

// ===== API MANAGER =====
class APIManager {
    constructor(baseUrl = '') {
        this.baseUrl = baseUrl;
        this.notificationManager = new NotificationManager();
    }

    async fetchKPIs() {
        try {
            const response = await fetch(`${this.baseUrl}/api/kpis`);
            if (!response.ok) throw new Error('Failed to fetch KPIs');
            return await response.json();
        } catch (error) {
            this.notificationManager.show('Failed to fetch KPIs. Using cached data.', 'warning');
            console.error('Error fetching KPIs:', error);
            return this.getFallbackKPIs();
        }
    }

    async fetchCases(limit = 50) {
        try {
            const response = await fetch(`${this.baseUrl}/api/cases?limit=${limit}`);
            if (!response.ok) throw new Error('Failed to fetch cases');
            return await response.json();
        } catch (error) {
            this.notificationManager.show('Failed to fetch cases.', 'warning');
            console.error('Error fetching cases:', error);
            return [];
        }
    }

    async predictPriority(data) {
        try {
            const response = await fetch(`${this.baseUrl}/predict`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
                });
                if (!response.ok) throw new Error('Prediction failed');
                return await response.json();
            } catch (error) {
                this.notificationManager.show('Using simulated prediction.', 'warning');
                console.error('Error predicting priority:', error);
                return this.simulatePrediction(data);
            }
        }

        simulatePrediction(data) {
            // Simple simulation for demo purposes
            const score = Math.min(
                100,
                (data.debt_amount / 10000 * 40) +
                (data.days_overdue / 365 * 30) +
                (data.customer_type === 'Enterprise' ? 25 : data.customer_type === 'B2B' ? 15 : 5) -
                (data.industry_risk === 'High' ? 10 : 0)
            );

            let priority = 'MEDIUM';
            if (score > 75) priority = 'HIGH';
            if (score < 40) priority = 'LOW';

            return {
                success: true,
                prediction: {
                    priority_level: priority,
                    priority_score: Math.round(score * 10) / 10,
                    recommended_action: priority === 'HIGH' ? 'Immediate Assignment' :
                                       priority === 'MEDIUM' ? 'Queue for Review' : 'Monitor'
                }
            };
        }

        getFallbackKPIs() {
            return {
                total_cases: 1247,
                active_cases: 583,
                recovery_rate: '54.2%',
                avg_days_delinquent: 84,
                sla_compliance: '91.5%',
                escalation_rate: '9.2%',
                total_recovered: '$2.8M',
                monthly_target: '$450K',
                dca_performance: [
                    {name: 'Alpha Recovery', recovery_rate: '58%', sla: '94%'},
                    {name: 'Beta Collectors', recovery_rate: '52%', sla: '89%'},
                    {name: 'Gamma Solutions', recovery_rate: '56%', sla: '92%'},
                    {name: 'Delta Partners', recovery_rate: '51%', sla: '88%'}
                ]
            };
        }
    }

    // ===== DASHBOARD MANAGER =====
    class DashboardManager {
        constructor() {
            this.apiManager = new APIManager();
            this.chartManager = new ChartManager();
            this.notificationManager = new NotificationManager();
            this.lastUpdateTime = null;
            this.refreshInterval = null;
            this.autoRefreshEnabled = true;
        }

        async init() {
            this.setupEventListeners();
            await this.loadDashboardData();
            this.startAutoRefresh();
            this.updateLastUpdatedTime();
        }

        setupEventListeners() {
            // Refresh button
            document.getElementById('refreshBtn')?.addEventListener('click', () => this.refreshDashboard());
            
            // Export button
            document.getElementById('exportBtn')?.addEventListener('click', () => this.exportReport());
            
            // Predict button
            document.getElementById('predictBtn')?.addEventListener('click', () => this.handlePrediction());
            
            // Auto-refresh toggle
            document.getElementById('autoRefreshToggle')?.addEventListener('change', (e) => {
                this.autoRefreshEnabled = e.target.checked;
                if (this.autoRefreshEnabled) {
                    this.startAutoRefresh();
                } else {
                    this.stopAutoRefresh();
                }
            });
            
            // Case search
            const searchInput = document.getElementById('caseSearch');
            if (searchInput) {
                searchInput.addEventListener('input', IntelliUtils.debounce(() => {
                    this.searchCases(searchInput.value);
                }, 300));
            }
        }

        async loadDashboardData() {
            try {
                this.showLoading();
                
                // Fetch KPIs
                const kpis = await this.apiManager.fetchKPIs();
                this.updateKPIcards(kpis);
                
                // Fetch cases
                const cases = await this.apiManager.fetchCases(20);
                this.updateCasesTable(cases);
                
                // Initialize charts
                this.initializeCharts(kpis, cases);
                
                this.notificationManager.show('Dashboard data loaded successfully', 'success');
            } catch (error) {
                this.notificationManager.show('Error loading dashboard data', 'danger');
                console.error('Error loading dashboard:', error);
            } finally {
                this.hideLoading();
            }
        }

        updateKPIcards(kpis) {
            // Update recovery rate
            const recoveryElement = document.getElementById('kpiRecovery');
            if (recoveryElement) {
                recoveryElement.textContent = kpis.recovery_rate;
            }
            
            // Update days delinquent
            const daysElement = document.getElementById('kpiDays');
            if (daysElement) {
                daysElement.textContent = `${kpis.avg_days_delinquent} days`;
            }
            
            // Update SLA compliance
            const slaElement = document.getElementById('kpiSLA');
            if (slaElement) {
                slaElement.textContent = kpis.sla_compliance;
            }
            
            // Update total recovered
            const recoveredElement = document.getElementById('kpiRecovered');
            if (recoveredElement) {
                recoveredElement.textContent = kpis.total_recovered;
            }
            
            // Update active cases
            const activeElement = document.getElementById('kpiActive');
            if (activeElement) {
                activeElement.textContent = kpis.active_cases;
            }
            
            // Update escalation rate
            const escalationElement = document.getElementById('kpiEscalation');
            if (escalationElement) {
                escalationElement.textContent = kpis.escalation_rate;
            }
        }

        updateCasesTable(cases) {
            const tableBody = document.getElementById('casesTableBody');
            if (!tableBody) return;
            
            tableBody.innerHTML = '';
            
            cases.forEach(caseItem => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>
                        <strong>${caseItem.id}</strong>
                        <br>
                        <small class="text-muted">${IntelliUtils.formatDate(caseItem.created_date)}</small>
                    </td>
                    <td>
                        ${caseItem.customer_name}
                        <br>
                        <small class="text-muted">${caseItem.customer_type}</small>
                    </td>
                    <td class="fw-bold">${IntelliUtils.formatCurrency(caseItem.debt_amount)}</td>
                    <td>
                        <div class="d-flex align-items-center">
                            <span class="me-2">${caseItem.days_overdue} days</span>
                            ${caseItem.days_overdue > 180 ? 
                                '<span class="badge bg-danger">Critical</span>' : 
                                caseItem.days_overdue > 120 ? 
                                '<span class="badge bg-warning">Warning</span>' : ''}
                        </div>
                    </td>
                    <td>
                        <span class="priority-badge priority-${caseItem.priority.toLowerCase()}">
                            ${caseItem.priority}
                        </span>
                    </td>
                    <td>${caseItem.assigned_to}</td>
                    <td>
                        <span class="status-dot status-${caseItem.status.toLowerCase().replace(' ', '-')}"></span>
                        ${caseItem.status}
                    </td>
                    <td>
                        <button class="btn btn-sm btn-outline-fedex" onclick="dashboardManager.viewCase('${caseItem.id}')">
                            <i class="fas fa-eye"></i>
                        </button>
                    </td>
                `;
                tableBody.appendChild(row);
            });
        }

        initializeCharts(kpis, cases) {
            // Recovery trend chart
            this.chartManager.createRecoveryChart('recoveryChart', {
                values: [45, 47, 48, 50, 52, 51, 53, 54, 55, 54, 56, 57]
            });
            
            // DCA performance chart
            this.chartManager.createDCAChart('dcaChart', {
                values: kpis.dca_performance.map(dca => parseFloat(dca.recovery_rate))
            });
            
            // Priority distribution chart
            const priorityCounts = {
                'HIGH': cases.filter(c => c.priority === 'HIGH').length,
                'MEDIUM': cases.filter(c => c.priority === 'MEDIUM').length,
                'LOW': cases.filter(c => c.priority === 'LOW').length,
                'CRITICAL': cases.filter(c => c.priority === 'CRITICAL').length
            };
            
            this.chartManager.createPriorityChart('priorityChart', {
                values: Object.values(priorityCounts)
            });
        }

        async handlePrediction() {
            const debtAmount = parseFloat(document.getElementById('debtAmount').value);
            const daysOverdue = parseInt(document.getElementById('daysOverdue').value);
            const customerType = document.getElementById('customerType').value;
            const industryRisk = document.getElementById('industryRisk').value;
            
            if (!debtAmount || !daysOverdue) {
                this.notificationManager.show('Please enter valid debt amount and days overdue', 'warning');
                return;
            }
            
            try {
                // Show loading state
                const predictBtn = document.getElementById('predictBtn');
                const originalText = predictBtn.innerHTML;
                predictBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-1"></i> Predicting...';
                predictBtn.disabled = true;
                
                const predictionData = {
                    debt_amount: debtAmount,
                    days_overdue: daysOverdue,
                    customer_type: customerType,
                    previous_payments: 3,
                    credit_score: 650,
                    industry_risk: industryRisk,
                    location: 'Urban'
                };
                
                const result = await this.apiManager.predictPriority(predictionData);
                
                if (result.success) {
                    this.displayPredictionResult(result.prediction);
                }
            } catch (error) {
                this.notificationManager.show('Prediction failed', 'danger');
            } finally {
                // Restore button
                const predictBtn = document.getElementById('predictBtn');
                predictBtn.innerHTML = '<i class="fas fa-bolt me-1"></i> Predict Priority';
                predictBtn.disabled = false;
            }
        }

        displayPredictionResult(prediction) {
            const resultDiv = document.getElementById('predictionResult');
            const priorityDisplay = document.getElementById('priorityDisplay');
            const predScore = document.getElementById('predScore');
            const predAction = document.getElementById('predAction');
            
            // Update priority display
            const priorityClass = `priority-${prediction.priority_level.toLowerCase()}`;
            const icon = prediction.priority_level === 'HIGH' ? 'fa-exclamation-triangle' :
                        prediction.priority_level === 'LOW' ? 'fa-check-circle' : 'fa-exclamation-circle';
            
            priorityDisplay.innerHTML = `
                <span class="priority-badge ${priorityClass} p-3">
                    <i class="fas ${icon} me-2"></i>
                    ${prediction.priority_level} PRIORITY
                </span>
            `;
            
            // Update score and action
            predScore.textContent = `${prediction.priority_score}%`;
            predAction.textContent = prediction.recommended_action;
            
            // Show result
            resultDiv.style.display = 'block';
            
            // Scroll to result
            resultDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
            
            // Show success notification
            this.notificationManager.show('AI prediction complete!', 'success');
        }

        viewCase(caseId) {
            this.notificationManager.show(`Loading case ${caseId} details...`, 'info');
            // In a real implementation, this would open a modal or navigate to case details
            setTimeout(() => {
                alert(`Case ${caseId} Details\n\nIn the full implementation, this would show:\n- Customer history\n- Payment attempts\n- Communication logs\n- DCA assignment timeline\n- Recovery probability`);
            }, 300);
        }

        searchCases(query) {
            const rows = document.querySelectorAll('#casesTableBody tr');
            rows.forEach(row => {
                const text = row.textContent.toLowerCase();
                row.style.display = text.includes(query.toLowerCase()) ? '' : 'none';
            });
        }

        async refreshDashboard() {
            this.notificationManager.show('Refreshing dashboard data...', 'info');
            await this.loadDashboardData();
            this.updateLastUpdatedTime();
            this.notificationManager.show('Dashboard refreshed successfully', 'success');
        }

        updateLastUpdatedTime() {
            this.lastUpdateTime = new Date();
            const timeString = this.lastUpdateTime.toLocaleTimeString([], { 
                hour: '2-digit', 
                minute: '2-digit',
                second: '2-digit'
            });
            
            const lastUpdatedElement = document.getElementById('lastUpdated');
            if (lastUpdatedElement) {
                lastUpdatedElement.textContent = `Last updated: ${timeString}`;
            }
        }

        startAutoRefresh() {
            if (this.refreshInterval) {
                clearInterval(this.refreshInterval);
            }
            
            this.refreshInterval = setInterval(() => {
                if (this.autoRefreshEnabled) {
                    this.refreshDashboard();
                }
            }, APP_CONFIG.refreshInterval);
        }

        stopAutoRefresh() {
            if (this.refreshInterval) {
                clearInterval(this.refreshInterval);
                this.refreshInterval = null;
            }
        }

        exportReport() {
            this.notificationManager.show('Generating report...', 'info');
            
            // Simulate report generation
            setTimeout(() => {
                // In a real implementation, this would generate and download a PDF
                const reportContent = `
                    IntelliCollect Platform Report
                    Generated: ${new Date().toLocaleDateString()}
                    
                    Summary:
                    - Total Cases: 1247
                    - Active Cases: 583
                    - Recovery Rate: 54.2%
                    - Average Days Delinquent: 84
                    - SLA Compliance: 91.5%
                    - Total Recovered: $2.8M
                    
                    Top Performers:
                    - Alpha Recovery: 58% recovery rate
                    - Gamma Solutions: 56% recovery rate
                    - Beta Collectors: 52% recovery rate
                    
                    High Priority Cases: ${cases.filter(c => c.priority === 'HIGH').length}
                    
                    This is a demo report. In the full implementation,
                    this would be a comprehensive PDF with charts and analysis.
                `;
                
                alert('Report generated successfully!\n\n' + reportContent);
                this.notificationManager.show('Report ready for download', 'success');
            }, 1500);
        }

        showLoading() {
            const loadingElement = document.getElementById('loadingOverlay');
            if (loadingElement) {
                loadingElement.style.display = 'flex';
            }
        }

        hideLoading() {
            const loadingElement = document.getElementById('loadingOverlay');
            if (loadingElement) {
                loadingElement.style.display = 'none';
            }
        }
    }

    // ===== INITIALIZATION =====
    document.addEventListener('DOMContentLoaded', function() {
        // Initialize dashboard manager
        window.dashboardManager = new DashboardManager();
        dashboardManager.init();
        
        // Initialize notification manager
        window.notificationManager = new NotificationManager();
        
        // Add CSS for loading overlay if not exists
        if (!document.getElementById('loading-overlay-style')) {
            const style = document.createElement('style');
            style.id = 'loading-overlay-style';
            style.textContent = `
                #loadingOverlay {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0, 0, 0, 0.5);
                    backdrop-filter: blur(5px);
                    display: none;
                    align-items: center;
                    justify-content: center;
                    z-index: 9999;
                }
                
                .loading-spinner-large {
                    width: 60px;
                    height: 60px;
                    border: 5px solid rgba(255, 255, 255, 0.3);
                    border-radius: 50%;
                    border-top-color: white;
                    animation: spin 1s ease-in-out infinite;
                }
            `;
            document.head.appendChild(style);
        }
        
        // Create loading overlay if not exists
        if (!document.getElementById('loadingOverlay')) {
            const loadingOverlay = document.createElement('div');
            loadingOverlay.id = 'loadingOverlay';
            loadingOverlay.innerHTML = '<div class="loading-spinner-large"></div>';
            document.body.appendChild(loadingOverlay);
        }
        
        console.log('IntelliCollect Platform initialized successfully');
    });

    // ===== GLOBAL FUNCTIONS =====
    window.refreshDashboard = function() {
        if (window.dashboardManager) {
            window.dashboardManager.refreshDashboard();
        }
    };

    window.predictPriority = function() {
        if (window.dashboardManager) {
            window.dashboardManager.handlePrediction();
        }
    };

    window.exportReport = function() {
        if (window.dashboardManager) {
            window.dashboardManager.exportReport();
        }
    };

    window.viewCase = function(caseId) {
        if (window.dashboardManager) {
            window.dashboardManager.viewCase(caseId);
        }
    };

    window.showNotification = function(message, type = 'info') {
        if (window.notificationManager) {
            window.notificationManager.show(message, type);
        }
    };