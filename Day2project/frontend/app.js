let fraudData = {
    labels: ['Legitimate', 'Fraudulent'],
    datasets: [{
        data: [0, 0],
        backgroundColor: ['#00ff9d', '#ff2a2a'],
        borderWidth: 0
    }]
};

const ctx = document.getElementById('fraudChart').getContext('2d');
const fraudChart = new Chart(ctx, {
    type: 'doughnut',
    data: fraudData,
    options: {
        plugins: { 
            legend: { 
                display: true, 
                position: 'bottom',
                labels: { color: '#8b9bb4' } 
            } 
        },
        cutout: '70%'
    }
});

let pcaData = {
    datasets: [{
        label: 'Customers',
        data: [],
        backgroundColor: '#00f3ff',
        borderColor: '#b026ff',
        borderWidth: 1,
        pointRadius: 4,
        pointHoverRadius: 6
    }]
};
const pcaCtx = document.getElementById('pcaChart').getContext('2d');
const pcaChart = new Chart(pcaCtx, {
    type: 'scatter',
    data: pcaData,
    options: {
        plugins: { legend: { display: false } },
        scales: {
            x: { 
                title: { display: true, text: 'PCA 1', color: '#8b9bb4' },
                grid: { color: 'rgba(0, 243, 255, 0.1)' },
                ticks: { color: '#8b9bb4' }
            },
            y: { 
                title: { display: true, text: 'PCA 2', color: '#8b9bb4' },
                grid: { color: 'rgba(0, 243, 255, 0.1)' },
                ticks: { color: '#8b9bb4' }
            }
        }
    }
});

// New Chart Init: Fraud Rate Line Chart
let fraudRateData = {
    labels: [],
    datasets: [{
        label: 'Fraud Rate %',
        data: [],
        borderColor: '#b026ff',
        tension: 0.4
    }]
};
const frCtx = document.getElementById('fraudRateChart').getContext('2d');
const fraudRateChart = new Chart(frCtx, {
    type: 'line',
    data: fraudRateData,
    options: {
        plugins: { legend: { display: false } },
        scales: {
            x: { 
                title: { display: true, text: 'Time Step', color: '#8b9bb4' },
                grid: { color: 'rgba(0, 243, 255, 0.1)' }, 
                ticks: { color: '#8b9bb4' } 
            },
            y: { 
                title: { display: true, text: 'Fraud Rate (%)', color: '#8b9bb4' },
                grid: { color: 'rgba(0, 243, 255, 0.1)' }, 
                ticks: { color: '#8b9bb4' } 
            }
        }
    }
});

// New Chart Init: Volume Bar Chart
let volumeData = {
    labels: ['< $500', '$500-$2k', '$2k-$10k', '> $10k'],
    datasets: [{
        label: 'Transactions',
        data: [0, 0, 0, 0],
        backgroundColor: '#00f3ff'
    }]
};
const volCtx = document.getElementById('volumeChart').getContext('2d');
const volumeChart = new Chart(volCtx, {
    type: 'bar',
    data: volumeData,
    options: {
        plugins: { legend: { display: false } },
        scales: {
            x: { 
                title: { display: true, text: 'Transaction Amount Bucket', color: '#8b9bb4' },
                grid: { color: 'rgba(0, 243, 255, 0.1)' }, 
                ticks: { color: '#8b9bb4' } 
            },
            y: { 
                title: { display: true, text: 'Number of Transactions', color: '#8b9bb4' },
                grid: { color: 'rgba(0, 243, 255, 0.1)' }, 
                ticks: { color: '#8b9bb4' } 
            }
        }
    }
});

// Initialize Geographic Heatmap Matrix
const regions = ['North America', 'Europe', 'Asia Pacific', 'Latin America', 'Middle East', 'Africa', 'Oceania', 'Global Watchlist'];
const categories = ['Retail', 'E-commerce', 'ATM', 'Wire Transfer', 'Crypto'];
const heatmapGrid = document.getElementById('heatmap-grid');
const matrixY = document.getElementById('matrix-y');
const matrixX = document.getElementById('matrix-x');
const regionStats = {};

if (heatmapGrid && matrixY && matrixX) {
    // Setup Y Labels
    regions.forEach(r => {
        const lbl = document.createElement('div');
        lbl.innerText = r;
        matrixY.appendChild(lbl);
        regionStats[r] = {};
    });

    // Setup X Labels
    categories.forEach(c => {
        const lbl = document.createElement('div');
        lbl.innerText = c;
        matrixX.appendChild(lbl);
    });

    // Setup Grid
    heatmapGrid.style.gridTemplateColumns = `repeat(${categories.length}, 1fr)`;
    heatmapGrid.style.gridTemplateRows = `repeat(${regions.length}, 1fr)`;

    // Create Cells
    regions.forEach(r => {
        categories.forEach(c => {
            regionStats[r][c] = { txCount: 0, fraudCount: 0, risk: 'none' };
            const cell = document.createElement('div');
            cell.className = 'matrix-cell';
            cell.setAttribute('data-risk', 'none');
            cell.id = `cell-${r.replace(/\s+/g, '-')}-${c.replace(/\s+/g, '-')}`;
            
            cell.innerHTML = `
                <span class="cell-val" id="val-${r.replace(/\s+/g, '-')}-${c.replace(/\s+/g, '-')}">0</span>
                <div class="tooltip" id="tt-${r.replace(/\s+/g, '-')}-${c.replace(/\s+/g, '-')}">
                    <span class="tt-title">${r} - ${c}</span>Total TX: 0<br>Fraud Hits: 0
                </div>
            `;
            
            heatmapGrid.appendChild(cell);
        });
    });
}

// Global state
let totalVolume = 0;
let totalTxCount = 0;
let globalLegitCount = 0;
let globalFraudCount = 0;
let timeStep = 0;
let globalKycVerified = 0;
let globalPepMatches = 0;
let globalSanctionsHits = 0;
let sessionTransactions = [];

// Tab Switching Logic
document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', function() {
        document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
        this.classList.add('active');
        
        document.querySelectorAll('.dashboard-view').forEach(v => v.style.display = 'none');
        
        const targetId = this.id.replace('nav-', 'view-');
        const targetEl = document.getElementById(targetId);
        if (targetEl) targetEl.style.display = 'block';
        
        if (targetId === 'view-stats') {
            fetchStats();
        }
    });
});

async function fetchStats() {
    try {
        const response = await fetch('/system-stats');
        const data = await response.json();
        
        const container = document.getElementById('stats-container');
        if (container) {
            container.innerHTML = '';
            for (const [key, value] of Object.entries(data)) {
                const formattedKey = key.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
                container.innerHTML += `
                    <div class="card stat-card" style="padding: 1.5rem; text-align: center;">
                        <div style="font-size: 0.9rem; color: var(--text-secondary); margin-bottom: 10px;">${formattedKey}</div>
                        <div style="font-size: 1.5rem; font-weight: bold; color: var(--accent-cyan);">${value}</div>
                    </div>
                `;
            }
        }
    } catch (error) {
        console.error("Error fetching stats:", error);
    }
}

document.getElementById('run-simulation').addEventListener('click', () => {
    simulateTransactions();
});

document.getElementById('export-csv').addEventListener('click', () => {
    if (sessionTransactions.length === 0) {
        alert("No transactions to export yet. Run simulation first.");
        return;
    }
    
    const headers = Object.keys(sessionTransactions[0]).join(',');
    const rows = sessionTransactions.map(obj => Object.values(obj).join(',')).join('\n');
    const csvContent = headers + '\n' + rows;
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "cybernexus_session_report.csv");
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
});

async function simulateTransactions() {
    const stream = document.getElementById('transaction-stream');
    stream.innerHTML = ''; // Clear stream
    
    let legitCount = 0;
    let fraudCount = 0;

    for (let i = 0; i < 10; i++) {
        const region = regions[Math.floor(Math.random() * regions.length)];
        const category = categories[Math.floor(Math.random() * categories.length)];
        const txId = `TX-${Math.floor(Math.random()*900000)+100000}`;

        // Generate random transaction data
        const txData = {
            TransactionAmt: (Math.random() * 2000).toFixed(2),
            card1: Math.floor(Math.random() * 10000) + 1000,
            card2: Math.floor(Math.random() * 500) + 100,
            dist1: Math.random() * 100,
            behavioral_features: {}
        };

        // Fill 250 behavioral features with random values
        for (let v = 1; v <= 250; v++) {
            txData.behavioral_features[`V${v}`] = (Math.random() * 2 - 1).toFixed(4);
        }

        // Inject intentional fraud for demonstration
        if (i === 2 || i === 7) {
            txData.TransactionAmt = (12000 + Math.random() * 5000).toFixed(2); // Rule engine trigger
        } else if (i === 4) {
            txData.TransactionAmt = (800 + Math.random() * 200).toFixed(2); // High amount for ML
            txData.behavioral_features['V1'] = (2.0 + Math.random()).toFixed(4); // ML correlation trigger
            txData.behavioral_features['V2'] = (2.0 + Math.random()).toFixed(4);
        }


        try {
            // Real API call to the FastAPI backend
            const response = await fetch('/analyze-transaction', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(txData)
            });
            const data = await response.json();
            
            updateUI(txId, region, txData, data);
            
            totalTxCount++;
            totalVolume += parseFloat(txData.TransactionAmt);
            
            // Push to session history for CSV
            sessionTransactions.push({
                ID: txId,
                Region: region,
                Category: category,
                Amount: txData.TransactionAmt,
                FraudSuspicious: data.fraud_check.is_suspicious,
                Confidence: data.fraud_check.confidence,
                IdentityVerified: data.kyc_check.identity_verified,
                PEPMatch: data.kyc_check.pep_match,
                SanctionsHit: data.kyc_check.sanctions_hit,
                KYCRiskScore: data.kyc_check.risk_score
            });

            if (data.fraud_check.is_suspicious) {
                fraudCount++;
                globalFraudCount++;
            } else {
                legitCount++;
                globalLegitCount++;
            }

            // Update KYC Metrics
            if (data.kyc_check.identity_verified) globalKycVerified++;
            if (data.kyc_check.pep_match) globalPepMatches++;
            if (data.kyc_check.sanctions_hit) globalSanctionsHits++;

            const idRate = ((globalKycVerified / totalTxCount) * 100).toFixed(1);
            document.getElementById('kpi-id-rate').innerText = idRate + '%';
            document.getElementById('kpi-pep').innerText = globalPepMatches;
            document.getElementById('kpi-sanctions').innerText = globalSanctionsHits;

            // Handle KYC Alerts Feed
            if (!data.kyc_check.identity_verified || data.kyc_check.pep_match || data.kyc_check.sanctions_hit) {
                const kycStream = document.getElementById('kyc-stream');
                const emptyState = kycStream.querySelector('.empty-state');
                if(emptyState) emptyState.remove();

                const alertItem = document.createElement('div');
                alertItem.className = 'tx-item fraud';
                let reason = '';
                if(data.kyc_check.sanctions_hit) reason = '🚨 SANCTIONS LIST HIT';
                else if(data.kyc_check.pep_match) reason = '⚠️ PEP MATCH DETECTED';
                else reason = '❌ Identity Verification Failed';
                
                alertItem.innerHTML = `
                    <div class="tx-info">
                        <h4>ID: ${txId}</h4>
                        <div class="amt" style="font-size: 1.1rem; color: #ff2a2a;">${reason}</div>
                        <div class="tx-detail" style="color: #ff2a2a;">Risk Score: ${data.kyc_check.risk_score}/100 | Region: ${region}</div>
                    </div>
                `;
                kycStream.prepend(alertItem);
            }

            // Update Threat Matrix
            const stats = regionStats[region][category];
            stats.txCount++;
            if (data.fraud_check.is_suspicious) stats.fraudCount++;
            
            const rFraudRate = stats.fraudCount / stats.txCount;
            if (stats.fraudCount === 0) stats.risk = 'none';
            else if (stats.fraudCount >= 3 || rFraudRate > 0.4) stats.risk = 'high';
            else if (stats.fraudCount >= 1 || rFraudRate > 0.1) stats.risk = 'medium';
            else stats.risk = 'low';

            const cellId = `cell-${region.replace(/\s+/g, '-')}-${category.replace(/\s+/g, '-')}`;
            const valId = `val-${region.replace(/\s+/g, '-')}-${category.replace(/\s+/g, '-')}`;
            const ttId = `tt-${region.replace(/\s+/g, '-')}-${category.replace(/\s+/g, '-')}`;
            
            const cell = document.getElementById(cellId);
            const val = document.getElementById(valId);
            const tt = document.getElementById(ttId);
            
            if (cell && val && tt) {
                cell.setAttribute('data-risk', stats.risk);
                val.innerText = stats.fraudCount;
                tt.innerHTML = `<span class="tt-title">${region} - ${category}</span>Total TX: ${stats.txCount}<br>Fraud Hits: <span style="color: ${stats.fraudCount > 0 ? '#ff2a2a' : '#00ff9d'};">${stats.fraudCount}</span>`;
            }

            // Update Volume Chart
            const amt = parseFloat(txData.TransactionAmt);
            if (amt < 500) volumeChart.data.datasets[0].data[0]++;
            else if (amt < 2000) volumeChart.data.datasets[0].data[1]++;
            else if (amt < 10000) volumeChart.data.datasets[0].data[2]++;
            else volumeChart.data.datasets[0].data[3]++;
            volumeChart.update();
            
            // Update KPIs and Line Chart
            const overallRate = ((globalFraudCount / totalTxCount) * 100).toFixed(2);
            document.getElementById('kpi-volume').innerText = '$' + totalVolume.toLocaleString('en-US', {maximumFractionDigits: 0});
            document.getElementById('kpi-avg').innerText = '$' + (totalVolume / totalTxCount).toLocaleString('en-US', {maximumFractionDigits: 0});
            document.getElementById('kpi-rate').innerText = overallRate + '%';
            
            timeStep++;
            if (fraudRateChart.data.labels.length > 20) {
                fraudRateChart.data.labels.shift();
                fraudRateChart.data.datasets[0].data.shift();
            }
            fraudRateChart.data.labels.push(timeStep);
            fraudRateChart.data.datasets[0].data.push(overallRate);
            fraudRateChart.update();
            
            updateChart(globalLegitCount, globalFraudCount);
            updatePcaChart(data.insta_offer.pca_coords);
            
            // Artificial delay to make it look like real-time processing
            await new Promise(resolve => setTimeout(resolve, 800));
            
        } catch (error) {
            console.error("Simulation error:", error);
        }
    }
}

function updatePcaChart(coords) {
    if (pcaChart.data.datasets[0].data.length > 50) {
        pcaChart.data.datasets[0].data.shift(); // Keep last 50
    }
    pcaChart.data.datasets[0].data.push({x: coords[0], y: coords[1]});
    pcaChart.update();
}

function updateUI(txId, region, tx, res) {
    const stream = document.getElementById('transaction-stream');
    const item = document.createElement('div');
    item.className = `tx-item ${res.fraud_check.is_suspicious ? 'fraud' : ''}`;
    
    let detailHtml = '';
    if (res.fraud_check.rule_triggered) {
        detailHtml = `<div class="tx-detail rule">🚩 Flagged by Rule: ${res.fraud_check.rule_detail}</div>`;
    } else {
        const confClass = res.fraud_check.is_suspicious ? 'ml-fraud' : 'ml';
        detailHtml = `<div class="tx-detail ${confClass}">🤖 ML Confidence: ${res.fraud_check.confidence}%</div>`;
    }
    
    item.innerHTML = `
        <div class="tx-info">
            <h4>ID: ${txId} | Region: ${region}</h4>
            <div class="amt">$${tx.TransactionAmt}</div>
            ${detailHtml}
        </div>
        <div class="tx-status ${res.fraud_check.is_suspicious ? 'fraud' : 'legit'}">
            ${res.fraud_check.is_suspicious ? '🚩 Suspicious' : '✓ Verified'}
        </div>
    `;
    
    stream.prepend(item);
    
    // Update stats
    document.getElementById('latency-val').innerText = `${res.fraud_check.latency_ms} ms`;
    
    // Update offer
    const offerDisplay = document.getElementById('offer-display');
    offerDisplay.innerHTML = `
        <p>Recommended for Customer:</p>
        <div class="offer-name">${res.insta_offer.recommended_offer}</div>
    `;
}

function updateChart(legit, fraud) {
    fraudChart.data.datasets[0].data = [legit, fraud];
    fraudChart.update();
}
