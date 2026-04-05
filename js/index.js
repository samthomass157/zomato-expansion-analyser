// Initialize map and load district data
let map;
let districtsData = [];

// Initialize the map
function initMap() {
    map = L.map('map').setView([20.5937, 78.9629], 5);
    
    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);
    
    // Load district data
    loadDistrictsData();
}

// Load districts data from JSON
async function loadDistrictsData() {
    try {
        const response = await fetch('./data/districts.json');
        districtsData = await response.json();
        addDistrictMarkers();
    } catch (error) {
        console.error('Error loading districts data:', error);
    }
}

// Get color based on hostel students count
function getColorByHostelStudents(hostelStudents) {
    if (hostelStudents > 30000) return '#E23744'; // Very High - Zomato red
    if (hostelStudents >= 10000) return '#F5A623'; // High - amber
    if (hostelStudents >= 3000) return '#F7D488'; // Medium - yellow
    return '#E8E8E8'; // Low - grey
}

// Get circle radius based on total colleges
function getRadiusByColleges(totalColleges) {
    const minRadius = 20000; // 20km in meters
    const maxRadius = 80000; // 80km in meters
    
    // Normalize college count to radius (assuming max colleges around 1000)
    const normalized = Math.min(totalColleges / 1000, 1);
    return minRadius + (maxRadius - minRadius) * normalized;
}

// Add district markers to the map
function addDistrictMarkers() {
    districtsData.forEach(district => {
        const { latitude, longitude, district: districtName, state, total_colleges, est_hostel_students } = district;
        
        // Create circle marker
        const circle = L.circleMarker([latitude, longitude], {
            radius: 8, // Fixed radius for the marker itself
            fillColor: getColorByHostelStudents(est_hostel_students),
            color: '#fff',
            weight: 2,
            opacity: 1,
            fillOpacity: 0.6
        });
        
        // Create popup content
        const popupContent = `
            <div class="popup-content">
                <div class="popup-title">${districtName}</div>
                <div class="popup-info"><strong>State:</strong> ${state}</div>
                <div class="popup-info"><strong>Total Colleges:</strong> ${total_colleges.toLocaleString()}</div>
                <div class="popup-info"><strong>Hostel Students:</strong> ${est_hostel_students.toLocaleString()}</div>
                <a href="district.html?district=${encodeURIComponent(districtName)}&state=${encodeURIComponent(state)}" class="popup-button">View Diagnostics</a>
            </div>
        `;
        
        circle.bindPopup(popupContent);
        
        // Add hover effect
        circle.on('mouseover', function() {
            this.setStyle({
                weight: 3,
                fillOpacity: 0.8
            });
        });
        
        circle.on('mouseout', function() {
            this.setStyle({
                weight: 2,
                fillOpacity: 0.6
            });
        });
        
        circle.addTo(map);
    });
}

// Initialize map when page loads
document.addEventListener('DOMContentLoaded', initMap);
