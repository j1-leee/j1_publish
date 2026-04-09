/**
 * 상명대학교 스마트 버스 시스템 실데이터 (2026학년도 1학기 기준)
 */

// 1. 상명대 셔틀버스(S-BUS) 운행 시간표
const SMU_SHUTTLE_TIMETABLE = [
    "08:40", "08:50", "09:00", "09:10", 
    "09:40", "09:50", "10:00", 
    "10:30", "10:40", "10:50"
];

// 2. 주요 거점 좌표
const SMU_LOCATIONS = {
    GYEONGBOKGUNG_STN: { lat: 37.5770, lng: 126.9727, name: "경복궁역 3번 출구" },
    SMU_ENTRANCE: { lat: 37.6006, lng: 126.9589, name: "상명대입구(세검정)" },
    SMU_CAMPUS: { lat: 37.6026, lng: 126.9552, name: "상명대 본관(사슴상)" }
};

// 3. 관련 시내버스 데이터 (7016, 1711 등)
const BUS_DATA = [
    {
        id: 'B7016',
        number: '7016',
        type: 'blue',
        eta: 5,
        remainingSeats: 12,
        totalCapacity: 45,
        stops: [
            { name: '경복궁역', lat: 37.5770, lng: 126.9727 },
            { name: '상명대입구', lat: 37.6006, lng: 126.9589 },
            { name: '상명대정문', lat: 37.6020, lng: 126.9560 }
        ],
        patterns: {
            tuesday: {
                "08-09": { status: "매우 혼잡", averageWait: 15 },
                "09-10": { status: "혼잡", averageWait: 10 },
                "10-11": { status: "보통", averageWait: 5 }
            }
        }
    },
    {
        id: 'B1711',
        number: '1711',
        type: 'blue',
        eta: 8,
        remainingSeats: 5,
        totalCapacity: 45,
        stops: [
            { name: '경복궁역', lat: 37.5770, lng: 126.9727 },
            { name: '상명대입구', lat: 37.6006, lng: 126.9589 }
        ],
        patterns: {
            tuesday: {
                "08-09": { status: "혼잡", averageWait: 12 },
                "09-10": { status: "보통", averageWait: 8 }
            }
        }
    }
];

// 4. 셔틀버스 노선 시각화 데이터
const SHUTTLE_ROUTES = [
    {
        name: 'S-BUS (셔틀)',
        color: '#8b5cf6',
        path: [
            { lat: 37.6006, lng: 126.9589 }, // 입구
            { lat: 37.6015, lng: 126.9575 },
            { lat: 37.6026, lng: 126.9552 }  // 본관
        ],
        stops: [
            { name: '상명대입구(S-OIL 앞)', lat: 37.6006, lng: 126.9589, info: '셔틀 기점' },
            { name: '상명대 본관(사슴상 앞)', lat: 37.6026, lng: 126.9552, info: '종점' }
        ]
    }
];

/**
 * 간단한 확률 모델 적용 (기존 로직 유지)
 */
function calculateBoardingProbability(bus) {
    if (!bus.remainingSeats) return { label: '만차', class: 'prob-low', value: 0 };
    const score = bus.remainingSeats / bus.totalCapacity;
    
    if (score > 0.4) return { label: '높음', class: 'prob-high', value: 85 };
    if (score > 0.1) return { label: '보통', class: 'prob-medium', value: 55 };
    return { label: '낮음', class: 'prob-low', value: 15 };
}

function getCongestionScore(bus) {
    return -bus.remainingSeats;
}
