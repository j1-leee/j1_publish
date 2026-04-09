let map;
let markers = [];
let polylines = [];

// API Key: 1f68b7dcc97195d582cf4f196fd18c8d
// Note: Kakao Map requires a verified domain. For local testing, 
// usually localhost or 127.0.0.1 is allowed by default in the dev console.

document.addEventListener('DOMContentLoaded', () => {
    initMap();
    initUI();
});

function initMap() {
    const container = document.getElementById('map');
    const options = {
        center: new kakao.maps.LatLng(37.5665, 126.9780), // Seoul City Hall
        level: 4
    };

    map = new kakao.maps.Map(container, options);
    
    // Add custom markers for demonstration
    addMockBuses();
}

function initUI() {
    // Search input event
    const searchInput = document.getElementById('destination-input');
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            showRouteResults(searchInput.value);
        }
    });

    // Quick Action button clicks
    const actionBtns = document.querySelectorAll('.action-btn');
    actionBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            actionBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const type = btn.dataset.type;
            filterData(type);
        });
    });

    // Report button
    document.getElementById('report-btn').addEventListener('click', showReportModal);

    // Close modal
    document.querySelector('.close-modal-btn').addEventListener('click', () => {
        document.getElementById('modal-container').classList.add('hidden');
    });
}

function addMockBuses() {
    BUS_DATA.forEach(bus => {
        // Just placing markers near the center for demo
        const lat = 37.5665 + (Math.random() - 0.5) * 0.01;
        const lng = 126.9780 + (Math.random() - 0.5) * 0.01;
        const position = new kakao.maps.LatLng(lat, lng);

        const marker = new kakao.maps.Marker({
            position: position,
            map: map,
            title: bus.number
        });
        markers.push(marker);
    });
}

function showRouteResults(destination) {
    const sheetContent = document.querySelector('.sheet-content');
    sheetContent.innerHTML = `<h3>'${destination}' 검색 결과</h3><div class="route-list"></div>`;
    
    const routeList = sheetContent.querySelector('.route-list');
    
    // Sort logic: Sort by congestion (less congested first)
    const sortedData = [...BUS_DATA].sort((a, b) => getCongestionScore(a) - getCongestionScore(b));

    sortedData.forEach(bus => {
        const prob = calculateBoardingProbability(bus);
        const card = document.createElement('div');
        card.className = 'route-card';
        card.innerHTML = `
            <div class="route-header">
                <span class="bus-number">${bus.number}</span>
                <span class="eta">${bus.eta}분 후 도착</span>
            </div>
            <div class="prediction-area">
                <span class="prob-label">탑승 가능 확률:</span>
                <span class="prob-badge ${prob.class}">${prob.label} (${prob.value}%)</span>
            </div>
            <div class="congestion-info">
                이 경로는 화요일 10~11시에 가장 <span style="color:var(--accent-green);font-weight:700">여유</span>롭습니다.
            </div>
            <button class="detail-btn action-btn glass-panel" style="margin-top:15px; width:100%">시간대별 혼잡도 보기</button>
        `;
        
        card.querySelector('.detail-btn').addEventListener('click', () => showDetailCongestion(bus));
        routeList.appendChild(card);
    });

    // Draw route on map (simulated)
    drawRouteLine();
}

function drawRouteLine() {
    // Clear old lines
    polylines.forEach(p => p.setMap(null));
    polylines = [];

    const linePath = [
        new kakao.maps.LatLng(37.5665, 126.9780),
        new kakao.maps.LatLng(37.5675, 126.9800),
        new kakao.maps.LatLng(37.5695, 126.9810)
    ];

    const polyline = new kakao.maps.Polyline({
        path: linePath,
        strokeWeight: 6,
        strokeColor: '#3b82f6',
        strokeOpacity: 0.8,
        strokeStyle: 'solid'
    });

    polyline.setMap(map);
    polylines.push(polyline);
}

function showDetailCongestion(bus) {
    const modalContainer = document.getElementById('modal-container');
    const modalContent = document.getElementById('modal-content');
    
    modalContent.innerHTML = `
        <h2>${bus.number}번 시간대별 혼잡도</h2>
        <div class="chart-container" style="margin:20px 0; height:200px; background:rgba(255,255,255,0.05); border-radius:15px; display:flex; align-items:flex-end; justify-content:space-around; padding:10px;">
            <div class="bar" style="height:80%; width:30px; background:var(--accent-red); border-radius:5px 5px 0 0" title="08-09시: 매우혼잡"></div>
            <div class="bar" style="height:30%; width:30px; background:var(--accent-green); border-radius:5px 5px 0 0" title="10-11시: 여유"></div>
            <div class="bar" style="height:50%; width:30px; background:var(--accent-blue); border-radius:5px 5px 0 0" title="14-15시: 보통"></div>
            <div class="bar" style="height:90%; width:30px; background:var(--accent-red); border-radius:5px 5px 0 0" title="18-19시: 매우혼잡"></div>
        </div>
        <p style="color:var(--text-secondary); text-align:center">10시에서 11시 사이에 탑승하시는 것을 추천합니다.</p>
    `;
    
    modalContainer.classList.remove('hidden');
}

function showReportModal() {
    const modalContainer = document.getElementById('modal-container');
    const modalContent = document.getElementById('modal-content');
    
    modalContent.innerHTML = `
        <h2>이용자 제보</h2>
        <p style="margin-bottom:20px">현재 탑승 중인 버스의 정보를 공유해주세요.</p>
        <div class="report-options" style="display:grid; grid-template-columns: 1fr 1fr; gap:10px;">
            <button class="action-btn glass-panel report-opt">만차 제보</button>
            <button class="action-btn glass-panel report-opt">혼잡도 정보 보정</button>
            <button class="action-btn glass-panel report-opt">친절 기사 평가</button>
            <button class="action-btn glass-panel report-opt">불합리한 운전</button>
        </div>
        <textarea placeholder="추가 내용을 입력하세요..." style="width:100%; height:80px; margin-top:15px; background:rgba(0,0,0,0.2); border:1px solid var(--panel-border); border-radius:10px; padding:10px; color:white; font-family:inherit;"></textarea>
        <button id="submit-report" class="action-btn glass-panel" style="width:100%; margin-top:20px; background:var(--accent-blue); color:white">제출하기</button>
    `;
    
    modalContainer.classList.remove('hidden');
    
    document.getElementById('submit-report').addEventListener('click', () => {
        alert('제보가 성공적으로 접수되었습니다. 포인트 50점이 적립되었습니다!');
        modalContainer.classList.add('hidden');
    });
}

function filterData(type) {
    if (type === 'shuttle') {
        const sheetContent = document.querySelector('.sheet-content');
        sheetContent.innerHTML = `<h3>셔틀버스 정보</h3><div class="route-list"></div>`;
        const routeList = sheetContent.querySelector('.route-list');
        
        const shuttle = BUS_DATA.find(bus => bus.type === 'shuttle');
        const card = document.createElement('div');
        card.className = 'route-card';
        card.style.borderColor = 'var(--accent-purple)';
        card.innerHTML = `
            <div class="route-header">
                <span class="bus-number" style="color:var(--accent-purple)">${shuttle.number}</span>
                <span class="eta">${shuttle.eta}분 후 도착</span>
            </div>
            <p style="font-size:0.9rem; margin-bottom:10px">본 셔틀버스는 학생 및 교직원 전용입니다.</p>
            <div class="prediction-area">
                <span class="prob-label">탑승 가능 확률:</span>
                <span class="prob-badge prob-high">높음 (90%)</span>
            </div>
        `;
        routeList.appendChild(card);
        
        // Move map to shuttle route
        map.setCenter(new kakao.maps.LatLng(37.5665, 126.9780));
        drawShuttleRoute();
    } else if (type === 'all') {
        document.querySelector('.sheet-content').innerHTML = `
            <div class="initial-message">
                <h3>최적의 경로를 추천해 드려요</h3>
                <p>목적지를 입력하여 실시간 잔여석과 혼잡도를 확인하세요.</p>
            </div>
        `;
    }
}

function drawShuttleRoute() {
    polylines.forEach(p => p.setMap(null));
    polylines = [];
    
    const path = SHUTTLE_ROUTES[0].path.map(p => new kakao.maps.LatLng(p.lat, p.lng));
    const polyline = new kakao.maps.Polyline({
        path: path,
        strokeWeight: 8,
        strokeColor: '#8b5cf6',
        strokeOpacity: 0.8,
        strokeStyle: 'dash'
    });
    polyline.setMap(map);
    polylines.push(polyline);
}
