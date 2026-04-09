const cafes = [
  // --- 노원역 인근 ---
  {
    id: 1,
    name: "감각",
    category: "nowon",
    address: "서울 노원구 상계로 77",
    coords: [37.6545, 127.0607],
    desc: "앤티크한 분위기의 수플레 팬케이크 전문점",
    tags: ["수플레", "앤틱", "추천"]
  },
  {
    id: 2,
    name: "카페 페페",
    category: "nowon",
    address: "서울 노원구 노해로 459 1층",
    coords: [37.6565, 127.0608],
    desc: "아기자기한 감성의 디저트 맛집",
    tags: ["디저트", "감성"]
  },
  {
    id: 3,
    name: "물레",
    category: "nowon",
    address: "서울 노원구 노해로81길 12-20",
    coords: [37.6560, 127.0620],
    desc: "지하에 숨겨진 제주도 감성의 독특한 카페",
    tags: ["제주감성", "조용한"]
  },
  {
    id: 4,
    name: "더숲",
    category: "nowon",
    address: "서울 노원구 노해로 480",
    coords: [37.6550, 127.0610],
    desc: "책 읽기 좋은 넓고 쾌적한 복합 문화 공간",
    tags: ["대형", "독서"]
  },
  {
    id: 5,
    name: "플로레스 테이블",
    category: "nowon",
    address: "서울 노원구 상계로5길 12",
    coords: [37.6555, 127.0625],
    desc: "예쁜 플레이팅의 브런치와 디저트",
    tags: ["브런치", "데이트"]
  },
  {
    id: 6,
    name: "스윗레시피",
    category: "nowon",
    address: "서울 노원구 상계로1길 38",
    coords: [37.6548, 127.0600],
    desc: "달콤한 수제 케이크가 유명한 카페",
    tags: ["케이크", "포근함"]
  },
  {
    id: 7,
    name: "백오얏",
    category: "nowon",
    address: "서울 노원구 동일로 217가길 31",
    coords: [37.6530, 127.0615],
    desc: "조용히 작업하거나 대화 나누기 좋은 단아한 공간",
    tags: ["작업용", "조용한"]
  },

  // --- 공릉동 (공리단길) ---
  {
    id: 8,
    name: "비스킷플로어",
    category: "gongneung",
    address: "서울 노원구 동일로190길 6",
    coords: [37.6253, 127.0729],
    desc: "경춘선 숲길을 바라보는 따뜻한 우드톤 카페",
    tags: ["숲길뷰", "드립커피"]
  },
  {
    id: 9,
    name: "아고라커피",
    category: "gongneung",
    address: "서울 노원구 공릉로 379-23",
    coords: [37.6292, 127.0754],
    desc: "직접 로스팅하는 커피 맛에 진심인 공간",
    tags: ["로스터리", "전문적"]
  },
  {
    id: 10,
    name: "오피셜커피",
    category: "gongneung",
    address: "서울 노원구 동일로184길 69-7",
    coords: [37.6234, 127.0734],
    desc: "심플하고 모던한 감성이 돋보이는 공리단길 명소",
    tags: ["모던", "인증샷"]
  },
  {
    id: 11,
    name: "플랫커피",
    category: "gongneung",
    address: "서울 노원구 공릉로39길 20",
    coords: [37.6250, 127.0780],
    desc: "편안한 분위기에서 즐기는 맛있는 플랫화이트",
    tags: ["라떼맛집", "동네카페"]
  },
  {
    id: 12,
    name: "슬로우 스텝",
    category: "gongneung",
    address: "서울 노원구 공릉로 160",
    coords: [37.6255, 127.0790],
    desc: "여유로운 산책 후 들르기 좋은 아늑한 공간",
    tags: ["아늑한", "휴식"]
  },
  {
    id: 13,
    name: "던모스",
    category: "gongneung",
    address: "서울 노원구 동일로192길 43",
    coords: [37.6245, 127.0730],
    desc: "트렌디한 감성과 커피 향이 어우러진 카페",
    tags: ["감성", "추천"]
  },

  // --- 기타 지역 ---
  {
    id: 14,
    name: "카페 4rest",
    category: "etc",
    address: "서울 노원구 한글비석로12길 51-49",
    coords: [37.6661, 127.0911],
    desc: "불암산 힐링타운 내 자연과 함께하는 숲속 카페",
    tags: ["산뷰", "힐링", "대형"]
  },
  {
    id: 15,
    name: "두물마루",
    category: "etc",
    address: "서울 하계동 중랑천 동자전거길 1402",
    coords: [37.6320, 127.0650],
    desc: "중랑천 물멍을 즐길 수 있는 이색적인 카페",
    tags: ["물멍", "자전거"]
  },
  {
    id: 16,
    name: "당현마루",
    category: "etc",
    address: "서울 상계동 당현천 바닥분수 인근",
    coords: [37.6500, 127.0700],
    desc: "당현천 산책로에서 바로 즐기는 여유 한 잔",
    tags: ["천변뷰", "산책"]
  }
];

// Map Initialization
let map;
let markers = [];
const nowonCenter = [37.6450, 127.0700]; // Center point of Nowon-gu

function initMap() {
  map = L.map('map', {
    zoomControl: false // Manual positioning for a cleaner look
  }).setView(nowonCenter, 13);

  // CartoDB Dark Matter Tile Layer (Premium Dark Style)
  L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; OpenStreetMap contributors &copy; CARTO'
  }).addTo(map);

  // Re-add Zoom control to a better position
  L.control.zoom({ position: 'bottomright' }).addTo(map);

  loadMarkers('all');
}

function loadMarkers(filter) {
  // Clear existing markers
  markers.forEach(m => map.removeLayer(m));
  markers = [];

  const filteredCafes = filter === 'all' 
    ? cafes 
    : cafes.filter(c => c.category === filter);

  filteredCafes.forEach(cafe => {
    const marker = L.marker(cafe.coords).addTo(map);
    marker.bindPopup(`
      <div class="popup-title">${cafe.name}</div>
      <div class="popup-desc">${cafe.address}<br><strong>${cafe.desc}</strong></div>
    `);
    
    marker.on('click', () => {
      map.flyTo(cafe.coords, 16);
    });

    markers.push(marker);
  });

  renderList(filteredCafes);
}

function renderList(cafesToList) {
  const listContainer = document.getElementById('cafe-list');
  const countSpan = document.getElementById('cafe-count');
  
  listContainer.innerHTML = '';
  countSpan.innerText = cafesToList.length;

  cafesToList.forEach(cafe => {
    const div = document.createElement('div');
    div.className = 'cafe-item';
    
    const tagsHtml = cafe.tags.map(tag => `<span class="tag">#${tag}</span>`).join('');
    
    div.innerHTML = `
      <div class="cafe-name">${cafe.name}</div>
      <div class="cafe-address">${cafe.address}</div>
      <div class="cafe-tags">${tagsHtml}</div>
    `;

    div.addEventListener('click', () => {
      map.flyTo(cafe.coords, 16);
      
      // Find and open marker popup
      const marker = markers.find(m => {
        const c = m.getLatLng();
        return c.lat === cafe.coords[0] && c.lng === cafe.coords[1];
      });
      if (marker) marker.openPopup();
    });

    listContainer.appendChild(div);
  });
}

// Event Listeners
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    // UI Update
    document.querySelector('.filter-btn.active').classList.remove('active');
    e.target.classList.add('active');

    // Filter Data
    const filterId = e.target.getAttribute('data-id');
    loadMarkers(filterId);

    // Zoom to fit bounds or reset to center
    if (filterId === 'all') {
      map.flyTo(nowonCenter, 13);
    }
  });
});

// Start
document.addEventListener('DOMContentLoaded', initMap);
