let map;
let markers = [];
let polylines = [];
let infowindow;

document.addEventListener('DOMContentLoaded', () => {
    // API 로드 후 초기화 진행
    if (typeof kakao !== 'undefined' && kakao.maps) {
        kakao.maps.load(() => {
            initMap();
            initUI();
        });
    } else {
        console.error('Kakao Map API script not loaded');
        alert('지도 API를 불러오지 못했습니다. 인터넷 연결이나 API 키를 확인해주세요.');
    }
});

function initMap() {
    const container = document.getElementById('map');
    if (!container) return;

    const options = {
        center: new kakao.maps.LatLng(SMU_LOCATIONS.SMU_ENTRANCE.lat, SMU_LOCATIONS.SMU_ENTRANCE.lng), 
        level: 4
    };

    try {
        map = new kakao.maps.Map(container, options);
        infowindow = new kakao.maps.InfoWindow({ zIndex: 1 });
        // 초기 로딩 시 불필요한 핀 제거 (요청사항)
    } catch (e) {
        console.error('Kakao Map Init Error:', e);
    }
}

function initUI() {
    const searchInput = document.getElementById('destination-input');
    const backBtn = document.getElementById('global-back-btn');

    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            showRouteResults(searchInput.value);
            backBtn.classList.remove('hidden');
        }
    });

    backBtn.addEventListener('click', () => {
        resetToInitial();
        backBtn.classList.add('hidden');
    });

    const actionBtns = document.querySelectorAll('.action-btn');
    actionBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            if (btn.id === 'report-btn' || btn.classList.contains('detail-btn')) return;
            actionBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            filterData(btn.dataset.type);
        });
    });

    document.getElementById('report-btn').addEventListener('click', showReportModal);
    document.querySelector('.close-modal-btn').addEventListener('click', () => {
        document.getElementById('modal-container').classList.add('hidden');
    });
}

function resetToInitial() {
    clearMap();
    map.setCenter(new kakao.maps.LatLng(SMU_LOCATIONS.SMU_ENTRANCE.lat, SMU_LOCATIONS.SMU_ENTRANCE.lng));
    map.setLevel(4);
    
    document.querySelector('.sheet-content').innerHTML = `
        <div class="initial-message">
            <h3>최적의 경로를 추천해 드려요</h3>
            <p>목적지를 입력하여 실시간 정보를 확인하세요.</p>
        </div>
    `;
    document.getElementById('destination-input').value = '';
}

function clearMap() {
    markers.forEach(m => m.setMap(null));
    polylines.forEach(p => p.setMap(null));
    markers = [];
    polylines = [];
    if (infowindow) infowindow.close();
}

function addMockBuses() {
    BUS_DATA.forEach((bus, i) => {
        const lat = 37.5665 + (0.005 * (i % 3 - 1));
        const lng = 126.9780 + (0.005 * (Math.floor(i / 3) - 1));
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
    if (!destination) return;
    clearMap();

    // 1. "상명대" 키워드 포함 시 특화 안내
    if (destination.includes('상명대') || destination.includes('상명대학교')) {
        showSMURoute(destination);
        return;
    }

    // 2. 일반 장소 검색 (카카오맵 서비스 활용)
    const ps = new kakao.maps.services.Places();
    ps.keywordSearch(destination, (data, status) => {
        if (status === kakao.maps.services.Status.OK) {
            const place = data[0];
            const pos = new kakao.maps.LatLng(place.y, place.x);
            
            map.setCenter(pos);
            const marker = new kakao.maps.Marker({ position: pos, map: map });
            markers.push(marker);

            document.querySelector('.sheet-content').innerHTML = `
                <div class="route-summary">
                    <h3>${place.place_name}</h3>
                    <p style="color:var(--text-secondary); margin-top:5px;">${place.address_name}</p>
                    <div class="route-card" style="margin-top:20px;">
                        <p>이 목적지의 버스 노선 정보를 찾으시나요?</p>
                        <button class="action-btn glass-panel" style="width:100%; margin-top:10px;">주변 버스 정류장 확인</button>
                    </div>
                </div>
            `;
        } else {
            alert('검색 결과를 찾을 수 없습니다.');
        }
    });
}

function showSMURoute(destination) {
    const sheetContent = document.querySelector('.sheet-content');
    const shuttleInfo = getNextShuttleInfo();

    sheetContent.innerHTML = `
        <div class="route-summary">
            <h3 style="margin-bottom:15px;">'상명대학교' 추천 경로</h3>
            
            <div class="route-step">
                <div class="step-icon"><div class="icon-circle" style="background:#555"></div><div class="icon-line"></div></div>
                <div class="step-info">
                    <div class="step-title">3호선 경복궁역 3번 출구</div>
                </div>
            </div>

            <div class="route-step">
                <div class="step-icon"><div class="icon-circle" style="background:var(--accent-blue)"></div><div class="icon-line"></div></div>
                <div class="step-info">
                    <div class="step-title">7016, 1711번 버스 환승</div>
                    <div class="step-desc">상명대입구 하차 (약 10분)</div>
                </div>
            </div>

            <div class="route-step">
                <div class="step-icon"><div class="icon-circle" style="background:var(--accent-purple)"></div></div>
                <div class="step-info">
                    <div class="step-title">상명대 셔틀버스(S-BUS) 탑승</div>
                    <div class="step-desc">${shuttleInfo.message}</div>
                </div>
            </div>
        </div>
        
        <div class="route-list">
            <div class="section-title" style="margin:20px 0 10px; font-weight:600;">실시간 버스 정보</div>
        </div>
    `;

    const routeList = sheetContent.querySelector('.route-list');
    BUS_DATA.forEach(bus => {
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
                <span class="prob-badge ${prob.class}">${prob.label}</span>
            </div>
        `;
        routeList.appendChild(card);
    });

    // 지도 표시
    const path = [
        new kakao.maps.LatLng(SMU_LOCATIONS.GYEONGBOKGUNG_STN.lat, SMU_LOCATIONS.GYEONGBOKGUNG_STN.lng),
        new kakao.maps.LatLng(SMU_LOCATIONS.SMU_ENTRANCE.lat, SMU_LOCATIONS.SMU_ENTRANCE.lng),
        new kakao.maps.LatLng(SMU_LOCATIONS.SMU_CAMPUS.lat, SMU_LOCATIONS.SMU_CAMPUS.lng)
    ];

    const polyline = new kakao.maps.Polyline({
        path: path,
        strokeWeight: 6, strokeColor: '#3b82f6', strokeOpacity: 0.8
    });
    polyline.setMap(map);
    polylines.push(polyline);

    path.forEach((p, i) => {
        const marker = new kakao.maps.Marker({ position: p, map: map });
        markers.push(marker);
    });

    const bounds = new kakao.maps.LatLngBounds();
    path.forEach(p => bounds.extend(p));
    map.setBounds(bounds);
}

function filterData(type) {
    clearMap();
    const sheetContent = document.querySelector('.sheet-content');

    if (type === 'shuttle') {
        const info = getNextShuttleInfo();
        sheetContent.innerHTML = `
            <h3>상명대 S-BUS 안내</h3>
            <p style="color:var(--text-secondary); margin-bottom:20px;">2026학년도 1학기 한시적 운행 노선입니다.</p>
            <div class="route-list">
                <div class="route-card" style="border-color:var(--accent-purple)">
                    <div class="route-header">
                        <span class="bus-number" style="color:var(--accent-purple)">S-BUS</span>
                        <span class="eta">${info.status}</span>
                    </div>
                    <div class="prediction-area" style="margin-top:10px;">
                        <span class="prob-label" style="font-size:0.9rem">${info.message}</span>
                    </div>
                    <button id="view-timetable-btn" class="action-btn glass-panel" style="margin-top:20px; width:100%; font-size:0.9rem">시간표 전체보기</button>
                </div>
            </div>
        `;

        document.getElementById('view-timetable-btn').addEventListener('click', showFullTimetable);
        drawShuttleVisualization();
    } else {
        resetToInitial();
    }
}

function getNextShuttleInfo() {
    const now = new Date();
    const currentStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    
    const nextTime = SMU_SHUTTLE_TIMETABLE.find(t => t > currentStr);
    
    if (nextTime) {
        const [nh, nm] = nextTime.split(':').map(Number);
        const diff = (nh * 60 + nm) - (now.getHours() * 60 + now.getMinutes());
        return {
            status: `${diff}분 후 출발`,
            message: `다음 출발 시간: ${nextTime}`,
            next: nextTime
        };
    } else {
        return {
            status: '운행 종료',
            message: '오늘의 셔틀 운행이 종료되었습니다.',
            next: null
        };
    }
}

function showFullTimetable() {
    const modalContent = document.getElementById('modal-content');
    modalContent.innerHTML = `
        <h2 style="margin-bottom:20px;">2026 1학기 S-BUS 시간표</h2>
        <div class="timetable-grid">
            <table style="width:100%; border-collapse: collapse; color: white;">
                <thead>
                    <tr style="border-bottom: 2px solid rgba(255,255,255,0.1);">
                        <th style="padding:10px; text-align:left;">회차</th>
                        <th style="padding:10px; text-align:right;">출발 시간</th>
                    </tr>
                </thead>
                <tbody>
                    ${SMU_SHUTTLE_TIMETABLE.map((time, i) => `
                        <tr style="border-bottom: 1px solid rgba(255,255,255,0.05);">
                            <td style="padding:10px;">${i + 1}회</td>
                            <td style="padding:10px; text-align:right; font-weight:600; color:var(--accent-purple);">${time}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
        <p style="margin-top:20px; font-size:0.8rem; color:var(--text-secondary);">
            * 출발 장소: 상명대입구 S-OIL 주유소 앞<br>
            * 평일 학기 중에만 운행합니다.
        </p>
    `;
    document.getElementById('modal-container').classList.remove('hidden');
}

function drawShuttleVisualization() {
    const route = SHUTTLE_ROUTES[0];
    const path = route.path.map(p => new kakao.maps.LatLng(p.lat, p.lng));
    
    const polyline = new kakao.maps.Polyline({
        path: path,
        strokeWeight: 8, strokeColor: route.color, strokeOpacity: 0.8, strokeStyle: 'dash'
    });
    polyline.setMap(map);
    polylines.push(polyline);

    route.stops.forEach(stop => {
        const pos = new kakao.maps.LatLng(stop.lat, stop.lng);
        const marker = new kakao.maps.Marker({
            position: pos,
            map: map,
            image: new kakao.maps.MarkerImage('https://t1.daumcdn.net/localimg/localimages/07/mapapidoc/marker_red.png', new kakao.maps.Size(31, 35))
        });
        
        kakao.maps.event.addListener(marker, 'click', () => {
            infowindow.setContent(`<div style="padding:10px; color:#333; font-size:12px;"><b>${stop.name}</b><br>${stop.info}</div>`);
            infowindow.open(map, marker);
        });
        markers.push(marker);
    });

    const bounds = new kakao.maps.LatLngBounds();
    path.forEach(p => bounds.extend(p));
    map.setBounds(bounds);
}

function showDetailCongestion(bus) {
    const modalContent = document.getElementById('modal-content');
    const dayPatterns = bus.patterns.tuesday;
    const currentHour = "10-11";
    const data = dayPatterns[currentHour];

    modalContent.innerHTML = `
        <h2 style="margin-bottom:10px">${bus.number}번 상세 혼잡도</h2>
        <p style="color:var(--text-secondary); margin-bottom:20px;">요일별 통계 기반 실시간 예측 데이터입니다.</p>
        
        <div class="congestion-stats" style="background:rgba(255,255,255,0.05); padding:20px; border-radius:15px; margin-bottom:20px;">
            <div style="display:flex; justify-content:space-between; margin-bottom:10px;">
                <span>현재 시간대 (${currentHour})</span>
                <span class="prob-badge prob-medium">${data.status}</span>
            </div>
            <div style="font-size:1.2rem; font-weight:700; color:var(--accent-blue);">평균 대기 인원: ${data.averageWait}명</div>
        </div>

        <h3>시간대별 추이</h3>
        <div class="chart-container" style="margin-top:15px; height:150px; background:rgba(0,0,0,0.2); border-radius:15px; display:flex; align-items:flex-end; justify-content:space-around; padding:10px;">
            ${Object.entries(dayPatterns).map(([time, val]) => `
                <div class="bar-group" style="display:flex; flex-direction:column; align-items:center; gap:5px;">
                    <div class="bar" style="height:${val.averageWait * 3}px; min-height:10px; width:25px; background:${val.averageWait > 20 ? 'var(--accent-red)' : 'var(--accent-blue)'}; border-radius:5px 5px 0 0"></div>
                    <span style="font-size:0.7rem; color:var(--text-secondary)">${time}</span>
                </div>
            `).join('')}
        </div>
    `;
    document.getElementById('modal-container').classList.remove('hidden');
}

function showReportModal() {
    const modalContent = document.getElementById('modal-content');
    const now = new Date();
    const currentTime = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;

    modalContent.innerHTML = `
        <h2>이용자 실시간 제보</h2>
        <p style="margin-bottom:20px">정확한 정보 공유를 위해 탑승 정보를 입력해주세요. (50P 적립)</p>
        
        <div class="report-form">
            <div class="form-group">
                <label>탑승 버스</label>
                <select class="form-select" id="report-bus">
                    ${BUS_DATA.map(bus => `<option value="${bus.number}">${bus.number}번</option>`).join('')}
                </select>
            </div>
            <div class="form-group">
                <label>탑승 시간</label>
                <input type="time" class="form-input" id="report-time" value="${currentTime}">
            </div>
            <div class="form-group">
                <label>현재 혼잡도</label>
                <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:10px;">
                    <button class="action-btn glass-panel report-opt">여구</button>
                    <button class="action-btn glass-panel report-opt">보통</button>
                    <button class="action-btn glass-panel report-opt active">혼잡</button>
                </div>
            </div>
            <textarea class="form-input" placeholder="추가 상황을 입력하세요 (예: 사고, 우회 등)" style="height:80px;"></textarea>
            <button id="submit-report" class="action-btn" style="width:100%; margin-top:10px; background:var(--accent-blue); color:white; padding:15px; border-radius:15px;">제보 제출하기</button>
        </div>
    `;
    
    document.getElementById('modal-container').classList.remove('hidden');
    document.getElementById('submit-report').addEventListener('click', () => {
        const bus = document.getElementById('report-bus').value;
        const time = document.getElementById('report-time').value;
        alert(`제보 감사합니다! \n[${bus}번 / ${time} 탑승] 정보가 시스템에 반영되었습니다.`);
        document.getElementById('modal-container').classList.add('hidden');
    });
}
