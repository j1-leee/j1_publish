const BUS_DATA = [
    {
        id: 'B101',
        number: '720',
        type: 'blue',
        eta: 4,
        remainingSeats: 8,
        totalCapacity: 45,
        stops: [
            { name: '광화문', boardRate: 15, alightRate: 5 },
            { name: '종로1가', boardRate: 12, alightRate: 8 },
            { name: '종로2가', boardRate: 10, alightRate: 12 }
        ],
        patterns: {
            tuesday: {
                "10-11": "여유",
                "08-09": "매우 혼잡",
                "18-19": "혼잡"
            }
        }
    },
    {
        id: 'B102',
        number: '143',
        type: 'blue',
        eta: 7,
        remainingSeats: 2,
        totalCapacity: 45,
        stops: [
            { name: '강남역', boardRate: 25, alightRate: 10 },
            { name: '논현역', boardRate: 15, alightRate: 15 }
        ],
        patterns: {
            tuesday: {
                "10-11": "보통",
                "08-09": "만차",
                "18-19": "매우 혼잡"
            }
        }
    },
    {
        id: 'S001',
        number: '캠퍼스 셔틀(A)',
        type: 'shuttle',
        eta: 2,
        remainingSeats: 15,
        totalCapacity: 25,
        stops: [
            { name: '정문', boardRate: 20, alightRate: 0 },
            { name: '도서관', boardRate: 5, alightRate: 15 }
        ],
        patterns: {
            tuesday: {
                "10-11": "여유",
                "09-10": "혼잡"
            }
        }
    }
];

const SHUTTLE_ROUTES = [
    {
        name: '캠퍼스 순환 A',
        path: [
            { lat: 37.5665, lng: 126.9780 },
            { lat: 37.5690, lng: 126.9790 },
            { lat: 37.5710, lng: 126.9760 }
        ]
    }
];

/**
 * 간단한 확률 모델 적용
 * (현재 잔여석 - 다음 정류장 예상 승차량) / 용량 기반
 */
function calculateBoardingProbability(bus) {
    const nextStop = bus.stops[0];
    const predictedBoard = nextStop.boardRate;
    const currentSeats = bus.remainingSeats;
    
    // 단순화된 로직: 현재 잔여석에서 예상 승차량을 뺀 값이 클수록 확률 높음
    const score = (currentSeats - (predictedBoard * 0.5)) / 10;
    
    if (score > 0.6) return { label: '높음', class: 'prob-high', value: 85 };
    if (score > 0.2) return { label: '보통', class: 'prob-medium', value: 55 };
    return { label: '낮음', class: 'prob-low', value: 15 };
}

/**
 * 혼잡도 점수 계산 (정렬용)
 */
function getCongestionScore(bus) {
    // 잔여석이 많을수록 낮은 점수(여유로움)
    return -bus.remainingSeats;
}
