// Base API URL
const API_BASE_URL = '/api';

// Chart Instances for destruction/updating
let charts = {};

// Default Chart.js Settings for Dark Theme
Chart.defaults.color = '#9CA3AF';
Chart.defaults.font.family = "'Inter', sans-serif";
Chart.defaults.plugins.tooltip.backgroundColor = 'rgba(11, 14, 20, 0.9)';
Chart.defaults.plugins.tooltip.padding = 12;
Chart.defaults.plugins.tooltip.titleFont = { size: 14, family: "'Outfit', sans-serif" };
Chart.defaults.plugins.tooltip.bodyFont = { size: 13 };
Chart.defaults.plugins.tooltip.borderColor = 'rgba(13, 138, 188, 0.3)';
Chart.defaults.plugins.tooltip.borderWidth = 1;

document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    loadRiskMetrics();
});

// --- Navigation Logic ---
function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const views = document.querySelectorAll('.view-section');

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            // Remove active from all nav
            navItems.forEach(n => n.classList.remove('active'));
            // Add active to clicked
            item.classList.add('active');

            // Hide all views
            views.forEach(v => {
                v.classList.remove('active-view');
                v.classList.add('hidden-view');
                v.style.display = 'none';
            });

            // Show target view
            const targetId = item.getAttribute('data-target');
            const targetView = document.getElementById(targetId);
            targetView.classList.remove('hidden-view');
            targetView.classList.add('active-view');
            targetView.style.display = 'block';

            // Load data based on view
            if (targetId === 'view-risk') loadRiskMetrics();
            if (targetId === 'view-integration') loadIntegrationStatus();
            if (targetId === 'view-board') loadBoardSummary();
        });
    });
}

// --- Data Fetching & Rendering ---

async function loadRiskMetrics() {
    try {
        const response = await fetch(`${API_BASE_URL}/risk-metrics`);
        const data = await response.json();
        
        renderLossRatioChart(data.lossRatios);
        renderPremiumLossChart(data.premiumVsExpectedLoss);
        renderRiskDistChart(data.priceRiskDistribution);
    } catch (error) {
        console.error("Error loading risk metrics:", error);
    }
}

async function loadIntegrationStatus() {
    try {
        const response = await fetch(`${API_BASE_URL}/integration`);
        const data = await response.json();
        
        // Update KPIs
        document.getElementById('int-health').innerText = `${data.healthScore}%`;
        document.getElementById('int-pipelines').innerText = data.activePipelines;
        document.getElementById('int-failed').innerText = data.failedEvents;
        
        // Render Table
        const tbody = document.getElementById('systems-table-body');
        tbody.innerHTML = '';
        data.systems.forEach(sys => {
            const statusClass = sys.status === 'Healthy' ? 'status-healthy' : 'status-warning';
            tbody.innerHTML += `
                <tr>
                    <td><strong>${sys.name}</strong></td>
                    <td><span class="status-indicator ${statusClass}">${sys.status}</span></td>
                    <td>${sys.latency}</td>
                    <td>${sys.uptime}</td>
                    <td><button class="secondary-btn" style="padding: 4px 10px; font-size: 0.8rem;">View Logs</button></td>
                </tr>
            `;
        });
        
        renderThroughputChart(data.syncThroughput);
    } catch (error) {
        console.error("Error loading integration status:", error);
    }
}

async function loadBoardSummary() {
    try {
        const response = await fetch(`${API_BASE_URL}/board-summary`);
        const data = await response.json();
        
        // Update Board KPIs
        document.getElementById('board-gwp').innerText = data.kpis.totalGWP;
        document.getElementById('board-gwp-trend').innerText = data.kpis.gwpGrowth;
        document.getElementById('board-ratio').innerText = data.kpis.combinedRatio;
        document.getElementById('board-ratio-trend').innerText = data.kpis.combinedRatioChange;
        document.getElementById('board-retention').innerText = data.kpis.customerRetention;
        document.getElementById('board-retention-trend').innerText = data.kpis.retentionChange;
        document.getElementById('board-savings').innerText = data.kpis.aiRiskSavings;
        document.getElementById('board-savings-trend').innerText = data.kpis.savingsGrowth;
        
        // Update Insights
        const insightsList = document.getElementById('board-insights');
        insightsList.innerHTML = '';
        data.strategicInsights.forEach(insight => {
            insightsList.innerHTML += `<li>${insight}</li>`;
        });
        
        // Reuse some chart logic for board view
        const riskData = await (await fetch(`${API_BASE_URL}/risk-metrics`)).json();
        renderBoardLossChart(riskData.lossRatios);
        
    } catch (error) {
        console.error("Error loading board summary:", error);
    }
}

// --- Chart rendering functions ---

function renderLossRatioChart(data) {
    const ctx = document.getElementById('lossRatioChart').getContext('2d');
    if (charts.lossRatio) charts.lossRatio.destroy();

    const gradientHist = ctx.createLinearGradient(0, 0, 0, 400);
    gradientHist.addColorStop(0, 'rgba(13, 138, 188, 0.5)');
    gradientHist.addColorStop(1, 'rgba(13, 138, 188, 0.0)');

    charts.lossRatio = new Chart(ctx, {
        type: 'line',
        data: {
            labels: data.months,
            datasets: [
                {
                    label: 'Historical Ratio (%)',
                    data: data.historical,
                    borderColor: '#0D8ABC',
                    backgroundColor: gradientHist,
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4
                },
                {
                    label: 'AI Projected (%)',
                    data: data.projected,
                    borderColor: '#8A2BE2',
                    borderDash: [5, 5],
                    borderWidth: 2,
                    fill: false,
                    tension: 0.4
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: { grid: { color: 'rgba(255, 255, 255, 0.05)' } },
                x: { grid: { display: false } }
            }
        }
    });
}

function renderPremiumLossChart(data) {
    const ctx = document.getElementById('premiumLossChart').getContext('2d');
    if (charts.premiumLoss) charts.premiumLoss.destroy();

    charts.premiumLoss = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [
                {
                    label: 'Collected Premiums',
                    data: data.premiums,
                    backgroundColor: 'rgba(16, 185, 129, 0.7)',
                    borderRadius: 4
                },
                {
                    label: 'Expected Loss',
                    data: data.expectedLoss,
                    backgroundColor: 'rgba(239, 68, 68, 0.7)',
                    borderRadius: 4
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: { 
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    title: { display: true, text: data.units }
                },
                x: { grid: { display: false } }
            }
        }
    });
}

function renderRiskDistChart(data) {
    const ctx = document.getElementById('riskDistChart').getContext('2d');
    if (charts.riskDist) charts.riskDist.destroy();

    charts.riskDist = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Low Risk', 'Medium Risk', 'High Risk', 'Extreme Risk'],
            datasets: [{
                data: [data.lowRisk, data.mediumRisk, data.highRisk, data.extremeRisk],
                backgroundColor: [
                    '#10B981', // Success green
                    '#3B82F6', // Blue
                    '#F59E0B', // Warning orange
                    '#EF4444'  // Danger red
                ],
                borderWidth: 0,
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '75%',
            plugins: {
                legend: { position: 'right' }
            }
        }
    });
}

function renderThroughputChart(data) {
    const ctx = document.getElementById('throughputChart').getContext('2d');
    if (charts.throughput) charts.throughput.destroy();

    charts.throughput = new Chart(ctx, {
        type: 'line',
        data: {
            labels: data.times,
            datasets: [{
                label: 'Records synced / min',
                data: data.recordsPerMinute,
                borderColor: '#00F0FF',
                backgroundColor: 'rgba(0, 240, 255, 0.1)',
                borderWidth: 2,
                fill: true,
                stepped: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: { grid: { color: 'rgba(255, 255, 255, 0.05)' } },
                x: { grid: { display: false } }
            }
        }
    });
}

function renderBoardLossChart(data) {
    const ctx = document.getElementById('boardLossChart').getContext('2d');
    if (charts.boardLoss) charts.boardLoss.destroy();

    charts.boardLoss = new Chart(ctx, {
        type: 'line',
        data: {
            labels: data.months,
            datasets: [{
                label: 'Combined Ratio',
                data: data.historical,
                borderColor: '#0D8ABC',
                borderWidth: 3,
                tension: 0.3,
                pointRadius: 4,
                pointBackgroundColor: '#0D8ABC'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: { grid: { color: 'rgba(255, 255, 255, 0.05)' } },
                x: { grid: { display: false } }
            }
        }
    });
}
