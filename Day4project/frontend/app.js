// Setup Chart.js Defaults for Dark Theme
Chart.defaults.color = '#94a3b8';
Chart.defaults.font.family = "'Inter', sans-serif";
Chart.defaults.scale.grid.color = 'rgba(255, 255, 255, 0.05)';

document.addEventListener('DOMContentLoaded', () => {
    fetchDashboardStats();
    fetchSentimentData();
    fetchAmlActivities();
    setupInteractions();
});

// Fetch Top KPI Data
async function fetchDashboardStats() {
    try {
        const response = await fetch('/api/dashboard-stats');
        const data = await response.json();

        // Animate counting
        animateValue('kpi-alerts', 0, data.active_alerts, 1000);
        animateValue('kpi-risk', 0, data.risk_score, 1000, true);
        animateValue('kpi-flags', 0, data.aml_flags, 1000);
        
        const sentimentEl = document.getElementById('kpi-sentiment');
        sentimentEl.textContent = data.market_sentiment;
        
        // Colorize sentiment
        if(data.market_sentiment.includes('Positive')) sentimentEl.style.color = 'var(--accent-green)';
        else if(data.market_sentiment.includes('Negative')) sentimentEl.style.color = 'var(--accent-red)';
        else sentimentEl.style.color = 'var(--text-primary)';

        document.getElementById('alert-badge').textContent = data.active_alerts;
    } catch (error) {
        console.error('Error fetching stats:', error);
    }
}

// Fetch and render Chart
async function fetchSentimentData() {
    try {
        const response = await fetch('/api/sentiment-trend');
        const data = await response.json();

        const ctx = document.getElementById('sentimentChart').getContext('2d');
        
        // Gradient fills
        const posGradient = ctx.createLinearGradient(0, 0, 0, 400);
        posGradient.addColorStop(0, 'rgba(16, 185, 129, 0.5)');
        posGradient.addColorStop(1, 'rgba(16, 185, 129, 0.0)');

        const negGradient = ctx.createLinearGradient(0, 0, 0, 400);
        negGradient.addColorStop(0, 'rgba(239, 68, 68, 0.5)');
        negGradient.addColorStop(1, 'rgba(239, 68, 68, 0.0)');

        new Chart(ctx, {
            type: 'line',
            data: {
                labels: data.labels,
                datasets: [
                    {
                        label: 'Positive Sentiment',
                        data: data.positive,
                        borderColor: '#10b981',
                        backgroundColor: posGradient,
                        borderWidth: 2,
                        tension: 0.4,
                        fill: true
                    },
                    {
                        label: 'Negative Sentiment',
                        data: data.negative,
                        borderColor: '#ef4444',
                        backgroundColor: negGradient,
                        borderWidth: 2,
                        tension: 0.4,
                        fill: true
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top',
                        labels: { usePointStyle: true, boxWidth: 8 }
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false,
                        backgroundColor: 'rgba(15, 17, 26, 0.9)',
                        titleColor: '#fff',
                        bodyColor: '#94a3b8',
                        borderColor: 'rgba(255,255,255,0.1)',
                        borderWidth: 1
                    }
                },
                scales: {
                    y: { beginAtZero: true },
                    x: { grid: { display: false } }
                },
                interaction: {
                    mode: 'nearest',
                    axis: 'x',
                    intersect: false
                }
            }
        });
    } catch (error) {
        console.error('Error fetching sentiment data:', error);
    }
}

// Fetch Table Data
async function fetchAmlActivities() {
    try {
        const response = await fetch('/api/aml-activities');
        const data = await response.json();

        const tbody = document.getElementById('aml-table-body');
        const fullTbody = document.getElementById('aml-full-table-body');
        tbody.innerHTML = '';
        if(fullTbody) fullTbody.innerHTML = '';

        data.forEach(item => {
            const tr = document.createElement('tr');
            
            // Map risk to tag class
            let tagClass = 'tag-low';
            if (item.risk === 'Critical') tagClass = 'tag-critical';
            else if (item.risk === 'High') tagClass = 'tag-high';
            else if (item.risk === 'Medium') tagClass = 'tag-medium';

            tr.innerHTML = `
                <td><strong>${item.id}</strong></td>
                <td>${item.type}</td>
                <td>${item.amount}</td>
                <td><span class="status-tag ${tagClass}">${item.risk}</span></td>
                <td>${item.status}</td>
            `;
            tbody.appendChild(tr);

            if(fullTbody) {
                const fullTr = document.createElement('tr');
                fullTr.innerHTML = `
                    <td><strong>${item.id}</strong></td>
                    <td>${item.type}</td>
                    <td>${item.amount}</td>
                    <td><span class="status-tag ${tagClass}">${item.risk}</span></td>
                    <td>${item.status}</td>
                    <td><button class="btn-secondary" style="padding:0.2rem 0.5rem; font-size:0.8rem;" onclick="showToast('Action initiated for ${item.id}', 'success')">Review</button></td>
                `;
                fullTbody.appendChild(fullTr);
            }
        });
    } catch (error) {
        console.error('Error fetching AML activities:', error);
    }
}

// Utility: Number animation
function animateValue(id, start, end, duration, isFloat=false) {
    if (start === end) return;
    const obj = document.getElementById(id);
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        
        let current = progress * (end - start) + start;
        obj.innerHTML = isFloat ? current.toFixed(1) : Math.floor(current);
        
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    window.requestAnimationFrame(step);
}

// Interaction Setup
function setupInteractions() {
    // Navigation Tabs
    const navItems = document.querySelectorAll('.nav-item');
    const viewSections = document.querySelectorAll('.view-section');

    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Remove active from all nav items
            navItems.forEach(n => n.classList.remove('active'));
            // Hide all view sections
            viewSections.forEach(v => {
                v.classList.add('hidden');
                v.classList.remove('active');
            });

            // Add active to clicked nav item
            item.classList.add('active');
            
            // Show corresponding view section
            const targetId = item.getAttribute('data-target');
            if(targetId) {
                const targetView = document.getElementById(targetId);
                if(targetView) {
                    targetView.classList.remove('hidden');
                    targetView.classList.add('active');
                }
            }
        });
    });

    // Buttons
    document.getElementById('btn-generate-report')?.addEventListener('click', () => {
        showToast('Generating comprehensive risk report...', 'success');
        setTimeout(() => showToast('Report generated successfully.', 'success'), 2000);
    });

    document.getElementById('btn-notifications')?.addEventListener('click', () => {
        const badge = document.getElementById('alert-badge');
        const count = badge ? badge.textContent : '0';
        showToast(`You have ${count} unread alerts.`, 'info');
    });

    document.getElementById('btn-view-all-aml')?.addEventListener('click', () => {
        // Trigger click on AML Alerts tab
        const amlTab = document.querySelector('.nav-item[data-target="aml-view"]');
        if (amlTab) amlTab.click();
    });

    document.getElementById('btn-toggle-theme')?.addEventListener('click', () => {
        document.body.classList.toggle('high-contrast');
        const isActive = document.body.classList.contains('high-contrast');
        showToast(isActive ? 'High Contrast mode enabled' : 'High Contrast mode disabled', 'info');
    });

    const soundBtn = document.getElementById('btn-toggle-sound');
    if (soundBtn) {
        soundBtn.addEventListener('click', () => {
            if (soundBtn.textContent === 'Enable') {
                soundBtn.textContent = 'Disable';
                showToast('Notification sounds enabled', 'success');
            } else {
                soundBtn.textContent = 'Enable';
                showToast('Notification sounds disabled', 'info');
            }
        });
    }
}

// Toast System
window.showToast = function(message, type='info') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    
    container.appendChild(toast);
    
    // Remove after animation (3s total: 2.7s + 0.3s fade)
    setTimeout(() => {
        if (container.contains(toast)) {
            container.removeChild(toast);
        }
    }, 3000);
};
