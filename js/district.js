// District page functionality
let districtsData = [];
let currentDistrict = null;

// Load URL parameters
function getUrlParams() {
    const params = new URLSearchParams(window.location.search);
    return {
        district: params.get('district'),
        state: params.get('state')
    };
}

// Load districts data
async function loadDistrictsData() {
    try {
        const response = await fetch('./data/districts.json');
        districtsData = await response.json();
        initializeDistrict();
    } catch (error) {
        console.error('Error loading districts data:', error);
        showError('Failed to load district data');
    }
}

// Initialize district page
function initializeDistrict() {
    const params = getUrlParams();
    
    if (!params.district || !params.state) {
        showError('Missing district or state parameter');
        return;
    }
    
    // Find matching district
    currentDistrict = districtsData.find(d => 
        d.district.toLowerCase() === params.district.toLowerCase() && 
        d.state.toLowerCase() === params.state.toLowerCase()
    );
    
    if (!currentDistrict) {
        showError('District not found');
        return;
    }
    
    updateDistrictInfo();
    createCollegeChart();
    calculateFinancials();
    generateRecommendation();
}

// Update district information on the page
function updateDistrictInfo() {
    // Update header
    document.getElementById('district-name').textContent = currentDistrict.district;
    document.getElementById('state-name').textContent = currentDistrict.state;
    document.getElementById('rank-badge').textContent = `Rank #${currentDistrict.rank}`;
    
    // Update metric cards
    document.getElementById('total-colleges').textContent = currentDistrict.total_colleges.toLocaleString();
    document.getElementById('total-students').textContent = currentDistrict.est_total_students.toLocaleString();
    document.getElementById('hostel-students').textContent = currentDistrict.est_hostel_students.toLocaleString();
    
    // Generate why this district summary
    generateWhySummary();
    
    // Update demand analysis
    updateDemandAnalysis();
    
    // Update feasibility analysis
    updateFeasibilityAnalysis();
}

// Generate "Why this district" summary
function generateWhySummary() {
    const { district, state, rank, total_colleges, est_total_students, est_hostel_students, hostel_pct } = currentDistrict;
    
    let summary = `${district} ranks #${rank} nationally and is located in ${state}. `;
    summary += `With ${total_colleges.toLocaleString()} total colleges serving approximately ${est_total_students.toLocaleString()} students, `;
    summary += `this district shows significant educational infrastructure. `;
    summary += `Notably, ${est_hostel_students.toLocaleString()} students (${hostel_pct}%) live in hostels, `;
    summary += `indicating a concentrated population that relies on food delivery services. `;
    summary += `This high density of hostel students creates a reliable customer base for food delivery platforms.`;
    
    document.getElementById('why-summary').textContent = summary;
}

// Update demand analysis
function updateDemandAnalysis() {
    const hostelPercentage = currentDistrict.hostel_pct;
    const maxHostelStudents = 82130; // From the data
    const demandScore = Math.round((currentDistrict.est_hostel_students / maxHostelStudents) * 100);
    
    document.getElementById('hostel-percentage').textContent = hostelPercentage.toFixed(1);
    document.getElementById('demand-score').textContent = demandScore;
}

// Update feasibility analysis
function updateFeasibilityAnalysis() {
    const { total_colleges, est_hostel_students, district } = currentDistrict;
    
    let analysis = `<strong>Delivery Infrastructure Assessment:</strong><br><br>`;
    
    if (est_hostel_students > 30000) {
        analysis += `With ${est_hostel_students.toLocaleString()} hostel students, ${district} has excellent delivery potential. `;
        analysis += `The high concentration of students justifies establishing 2-3 cloud kitchens strategically located near major college clusters. `;
        analysis += `Peak demand periods will be lunch (12-2 PM) and dinner (7-10 PM), with additional late-night orders.`;
    } else if (est_hostel_students > 10000) {
        analysis += `With ${est_hostel_students.toLocaleString()} hostel students, ${district} shows good delivery potential. `;
        analysis += `A single cloud kitchen positioned centrally can serve the student population effectively. `;
        analysis += `Focus on lunch and dinner delivery windows with optimized routing during peak hours.`;
    } else {
        analysis += `With ${est_hostel_students.toLocaleString()} hostel students, ${district} requires careful market analysis. `;
        analysis += `Consider starting with a pilot delivery zone covering the highest-density college areas. `;
        analysis += `Partnerships with existing local restaurants may be more cost-effective initially.`;
    }
    
    analysis += `<br><br><strong>Operational Requirements:</strong><br>`;
    analysis += `• Kitchen space: 500-800 sq ft<br>`;
    analysis += `• Delivery fleet: 5-15 riders depending on demand<br>`;
    analysis += `• Peak capacity: ${Math.round(est_hostel_students * 0.1)} orders per day<br>`;
    analysis += `• Storage: Focus on ready-to-eat and quick-prep items`;
    
    document.getElementById('feasibility-analysis').innerHTML = analysis;
}

// Create college breakdown chart
function createCollegeChart() {
    const ctx = document.getElementById('college-chart').getContext('2d');
    
    const data = {
        labels: ['Engineering', 'Medical', 'Education', 'Arts', 'Management', 'Law', 'Other'],
        datasets: [{
            label: 'Number of Colleges',
            data: [
                currentDistrict.eng_colleges,
                currentDistrict.med_colleges,
                currentDistrict.edu_colleges,
                currentDistrict.arts_colleges,
                currentDistrict.mgmt_colleges,
                currentDistrict.law_colleges,
                currentDistrict.other_colleges
            ],
            backgroundColor: [
                '#E23744',
                '#F5A623',
                '#F7D488',
                '#28A745',
                '#007BFF',
                '#6F42C1',
                '#6C757D'
            ],
            borderWidth: 0
        }]
    };
    
    new Chart(ctx, {
        type: 'bar',
        data: data,
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return context.parsed.x + ' colleges';
                        }
                    }
                }
            },
            scales: {
                x: {
                    beginAtZero: true,
                    grid: {
                        display: false
                    }
                },
                y: {
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

// Calculate financial metrics
function calculateFinancials() {
    const hostelStudents = currentDistrict.est_hostel_students;
    const avgOrderValue = 130;
    const workingDays = 26;
    const platformCommission = 0.25;
    const cloudKitchenCost = 85000;
    
    // Calculate metrics
    const ordersPerDay = Math.round(hostelStudents * 0.08);
    const grossMonthlyRevenue = ordersPerDay * avgOrderValue * workingDays;
    const platformCommissionAmount = grossMonthlyRevenue * platformCommission;
    const netMonthlyProfit = grossMonthlyRevenue - platformCommissionAmount - cloudKitchenCost;
    const breakevenMonths = netMonthlyProfit > 0 ? Math.ceil(150000 / netMonthlyProfit) : 'Not profitable';
    
    // Update DOM
    document.getElementById('orders-per-day').textContent = ordersPerDay.toLocaleString();
    document.getElementById('gross-revenue').textContent = `Rs ${grossMonthlyRevenue.toLocaleString()}`;
    document.getElementById('platform-commission').textContent = `Rs ${platformCommissionAmount.toLocaleString()}`;
    document.getElementById('net-profit').innerHTML = `<strong>Rs ${netMonthlyProfit.toLocaleString()}</strong>`;
    document.getElementById('breakeven').innerHTML = `<strong>${breakevenMonths} months</strong>`;
}

// Generate recommendation verdict
function generateRecommendation() {
    const hostelStudents = currentDistrict.est_hostel_students;
    const netProfitElement = document.getElementById('net-profit');
    const netProfitText = netProfitElement.textContent.replace(/[^\d]/g, '');
    const netProfit = parseInt(netProfitText) || 0;
    
    const recommendationDiv = document.getElementById('recommendation');
    const verdictText = document.getElementById('verdict-text');
    const verdictReason = document.getElementById('verdict-reason');
    
    let verdict, reason, cardClass;
    
    if (hostelStudents > 30000 && netProfit > 0) {
        verdict = 'EXPAND';
        reason = `High hostel population (${hostelStudents.toLocaleString()}) with positive profitability`;
        cardClass = 'expand';
    } else if (hostelStudents > 10000 && netProfit > 0) {
        verdict = 'PILOT';
        reason = `Moderate hostel population (${hostelStudents.toLocaleString()}) with viable returns`;
        cardClass = 'pilot';
    } else {
        verdict = 'MONITOR';
        reason = `Limited hostel population (${hostelStudents.toLocaleString()}) requires further analysis`;
        cardClass = 'monitor';
    }
    
    verdictText.textContent = verdict;
    verdictReason.textContent = reason;
    recommendationDiv.innerHTML = `<div class="verdict-card ${cardClass}"><span class="verdict-text">${verdict}</span><span class="verdict-reason">${reason}</span></div>`;
}

// Show error message
function showError(message) {
    const container = document.querySelector('.container');
    container.innerHTML = `
        <div style="text-align: center; padding: 4rem;">
            <h2>Error</h2>
            <p>${message}</p>
            <a href="index.html" class="back-link">← Back to Map</a>
        </div>
    `;
}

// Initialize page when DOM is loaded
document.addEventListener('DOMContentLoaded', loadDistrictsData);
