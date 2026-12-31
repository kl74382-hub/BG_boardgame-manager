import { Game } from '@/types';

export const MANUAL_BASE_URL = 'https://kl74382-hub.github.io/BG';
export const MANUAL_HUB_URL = 'https://kl74382-hub.github.io/BG/';

export interface ManualEntry {
  id: string;
  title: string;
  subtitle?: string;
  file: string;
  aidFile?: string;
  matchTitles: string[];
  bggIds?: number[];
  boardlifeIds?: number[];
  description?: string;
}

export const KNOWN_MANUALS: ManualEntry[] = [
  {
    id: 'rock-hard-1977',
    title: 'Rock Hard: 1977 (록 하드: 1977)',
    subtitle: '매뉴얼 & 공식 에라타·FAQ 32선',
    file: 'RockHard1977.html',
    aidFile: 'RockHard_player_aid_v1.2_KO.html',
    matchTitles: ['록 하드: 1977', '록 하드', '록하드', 'rock hard: 1977', 'rock hard', 'rockhard'],
    bggIds: [402679],
    boardlifeIds: [19615],
    description: '3대 능력치, 3개 페이즈, 캔디 시스템, 공식 에라타 & 디자이너 FAQ 32선, 하우스 룰 & 메모',
  },
  {
    id: 'recall',
    title: 'Recall (리콜)',
    subtitle: '개인 참조표 v1.2',
    file: 'Recall.html',
    aidFile: 'Recall_player_aid_v1.2_KO.html',
    matchTitles: ['리콜', 'recall'],
    bggIds: [418217],
    description: '키카드 사용, 행동 상자(A~F), 리콜 및 생산, 개발 액션(건설/발굴), 이동 규칙, 하우스 룰 & 메모',
  },
  {
    id: '23-knives',
    title: '23 Knives (23개의 칼)',
    subtitle: '전체 규칙서 & 개인 참조표 v1.0',
    file: '23Knives.html',
    aidFile: '23Knives_player_aid_v1.0_KO.html',
    matchTitles: ['23개의 칼', '23칼', '23 knives', '23knives'],
    bggIds: [418204],
    description: '3대 진영(충성파/해방파/기회주의자) 1:1 상쇄 규칙, 5개 장소 액션, 포룸 & 추방 투표, 원로원 23개 칼 개표 계산기 및 하우스 룰 & 메모',
  },
  {
    id: 'greenwood',
    title: 'Greenwood (그린우드)',
    subtitle: '개인 참조표 & 클랜·위협 가이드 v1.0',
    file: 'Greenwood.html',
    aidFile: 'Greenwood_player_aid_v1.0_KO.html',
    matchTitles: ['그린우드', 'greenwood'],
    description: '3라운드 4개 시간대(황혼·출정·밤·새벽) & 복귀 흐름, 에너지·스파이·탐사, 4대 숲 행동 및 잠수함 배치, 위협 15종·타워 효과·동료 FAQ 및 7개 클랜 모드',
  },
  {
    id: 'orloj',
    title: 'Orloj (오를로이: 프라하 천문시계)',
    subtitle: '개인 참조표 & 프로모·1인(요세프) 통합 가이드 v1.0',
    file: 'Orloj.html',
    aidFile: 'Orloj_player_aid_v1.0_KO.html',
    matchTitles: ['오를로이', '오를로이: 프라하 천문시계', 'orloj', 'orloj: the prague astronomical clock'],
    description: '천문·시계 이중 원판 조작, 3대 지식 트랙(혁신/정밀/관찰), 바깥 고리 6종 & 조각가 4종, 보조 행동 6종, 수탉 울음 및 프로모(첨탑·망치 2장) + 1인(요세프)',
  },
  {
    id: 'anunnaki',
    title: 'Anunnaki: Dawn of the Gods (아눈나키: 신들의 새벽)',
    subtitle: '개인 참조표 & 4대 가문·신 32명·유물 6종 통합 가이드 v1.0',
    file: 'Anunnaki.html',
    aidFile: 'Anunnaki_player_aid_v1.0_KO.html',
    matchTitles: ['아눈나키', '아눈나키: 신들의 새벽', 'anunnaki', 'anunnaki: dawn of the gods'],
    bggIds: [344105],
    boardlifeIds: [15708],
    description: '5단계 턴 흐름, 10종 액션 타일(기본/개발), 6종 마나 행동, 신 소환·상업 협정, 전투(비밀 무기)·아틀란티스·문화 토큰, 4대 가문 신 32명 및 유물 6종 완벽 정리',
  },
  {
    id: 'mysthea',
    title: 'Mysthea (미스테아)',
    subtitle: '통합 웹 매뉴얼 & 커맨드(80)·조우(30)·The Fall 확장 v1.0',
    file: 'Mysthea.html',
    aidFile: 'Mysthea_player_aid_v1.0_KO.html',
    matchTitles: ['미스테아', '미스테아: 더 폴', 'mysthea', 'mysthea: the fall', 'mystheathefall'],
    bggIds: [242653, 276551],
    boardlifeIds: [10778],
    description: '3시대 부유섬 이동·조율, 일반(행동·개발·명상)·특별 액션(전투·조우), 챔피언 7종·조율 5종·몬스터 7종, 커맨드 80종·조우 30종 및 Mysthea: The Fall 협력 확장 완전 수록',
  },
  {
    id: 'world-order',
    title: 'World Order (월드 오더)',
    subtitle: '통합 웹 매뉴얼 & 혼란에 빠진 세계·외교와 지배(오토마)·FAQ v1.0',
    file: 'WorldOrder.html',
    aidFile: 'WorldOrder_player_aid_v1.0_KO.html',
    matchTitles: ['월드 오더', '월드오더', '월드 오더: 혼란에 빠진 세계', '월드 오더: 외교와 지배', 'world order', 'worldorder'],
    bggIds: [403150],
    boardlifeIds: [20129],
    description: '4대 강대국 6라운드 패권 경쟁, 8대 행동·7종 자원 무역·위협 해결·행정 명령, 확장 2종(혼란에 빠진 세계 스마트 파워·이벤트 5종 / 외교와 지배 오토마·초강대국 목표) 및 공식 FAQ 14선',
  },
  {
    id: 'john-company',
    title: 'John Company: Second Edition (존 컴퍼니: 제2판)',
    subtitle: '공식 규칙서 v1.1 · 무역 독점 해제(상회) · 왕실 핸드북 v1.1 (1~2인 AI)',
    file: 'JohnCompany.html',
    aidFile: 'JohnCompany_player_aid_v1.0_KO.html',
    matchTitles: [
      '존 컴퍼니',
      '존컴퍼니',
      '존 컴퍼니: 제2판',
      '존컴퍼니 제2판',
      'john company',
      'john company: second edition',
      'johncompany',
    ],
    bggIds: [332686],
    boardlifeIds: [15644],
    description: '영국 동인도 회사 1710/1758/1813 시나리오, 라운드 9단계, 직책 고용·회사 운영·약탈금 분배·인도 이벤트·의회 소집, 무역 독점 해제(상회) 및 1~2인 왕실 AI(5성향·25종 법안) 완전 수록',
  },
  {
    id: 'seti',
    title: 'SETI: Search for Extraterrestrial Intelligence (세티)',
    subtitle: '외계 지성체 탐사 전략 게임 — 기본판 2판 + 8대 외계종 + 우주 기관 확장 + 1인 라이벌 + 공식 FAQ/에라타',
    file: 'SETI.html',
    aidFile: 'SETI_player_aid_v1.0_KO.html',
    matchTitles: ['세티', '세티: 외계 지성체 탐사', '세티: 외계의 지성체를 찾아서', '세티 우주 기관', 'seti', 'seti: search for extraterrestrial intelligence', 'setisearchforextraterrestrialintelligence', 'seti: space agencies', 'setispaceagencies'],
    bggIds: [418059, 445048],
    description: '태양계 공전 원판 위에서 탐사선 발사·궤도 탐사·착륙·항성 스캔·데이터 분석으로 외계 지성체를 탐사하는 중·고급 전략 게임. 기본판 2판, 8대 외계종(기본 5종+확장 3종), 우주 기관 확장(Space Agencies), 1인 라이벌 모드, BGG 공식 FAQ 및 공식 수정 카드 4장(에라타) 통합 참조표.',
  },
  {
    id: 'gaia-project',
    title: 'Gaia Project (가이아 프로젝트)',
    subtitle: '은하계 18종족 테라포밍 · 가이아 프로젝트 · 잃어버린 함대 · 오토마 통합 참조표',
    file: 'GaiaProject.html',
    aidFile: 'GaiaProject_player_aid_v1.0_KO.html',
    matchTitles: ['가이아 프로젝트', '가이아프로젝트', '가이아', '가프', '가이아 프로젝트: 잃어버린 함대', '가이아 프로젝트 잃어버린 함대', 'gaia project', 'gaiaproject', 'gaia project: the lost fleet'],
    bggIds: [220308, 396802],
    description: '테라 미스티카 은하계에서 14개(+확장 4개) 비대칭 종족을 이끌고 테라포밍·가이아 프로젝트·6대 연구·연방 구축·잃어버린 함대 탐사를 펼치는 초고밀도 유로 전략 게임 통합 참조서 (본판 v0.2 + 잃어버린 함대 v1.0 + 오토마 + 공식 FAQ/BGG).',
  },
  {
    id: 'god-of-war-card-game',
    title: 'God of War: The Card Game (갓 오브 워 카드 게임)',
    subtitle: '노르니르의 운명을 따라 퀘스트 2개와 최종 보스 1명을 돌파하는 1~4인 협력 시나리오 덱빌딩 카드 게임',
    file: 'GodOfWarCardGame.html',
    aidFile: 'GodOfWarCardGame_player_aid_v1.0_KO.html',
    matchTitles: ['갓 오브 워 카드 게임', '갓 오브 워: 카드 게임', '갓 오브 워 : 카드 게임', '갓오브워 카드게임', '갓오브워 카드 게임', '갓오브워', 'god of war: the card game', 'god of war the card game', 'god of war card game', 'godofwarthecardgame', 'godofwarcardgame'],
    bggIds: [278120],
    description: '1~4인 협력 시나리오 덱빌딩 카드 게임. 5대 영웅(크레토스·아트레우스·미미르·프레이야·브록과 신드리)으로 퀘스트 2개와 최종 보스 1명을 돌파하는 기본 규칙, 1인 솔로 모드, 수록 퀘스트·보스 요약 및 보드엠 공식 FAQ 12선 통합 참조표.',
  },
  {
    id: 'frog-soup',
    title: 'Frog Soup (개구리 수프)',
    subtitle: '마녀의 가마솥 탈출 협력 덱스터리티 & 박쥐·난이도 변형 참조표 v1.0',
    file: 'FrogSoup.html',
    aidFile: 'FrogSoup_player_aid_v1.0_KO.html',
    matchTitles: ['개구리 수프', '개구리수프', '개구리스프', '개구리 스프', 'frog soup', 'frogsoup'],
    bggIds: [266155],
    description: '5세 이상 1~4인 협력 덱스터리티 게임 개구리 수프(Frog Soup) 완벽 정리 — 4단계 세팅, 3회 점프·조준 규칙, 6종 점프 결과 판정 & 보호의 원 제거, 박쥐 보너스 모듈, 연령·난이도별 변형 규칙 및 하우스 룰 메모',
  },
  {
    id: 'galaxy-trucker',
    title: 'Galaxy Trucker (갤럭시 트러커 2판)',
    subtitle: '하수 파이프 우주선 실시간 조립 · 은하계 생존 운송 (기본판 + 2대 확장·16임무)',
    file: 'GalaxyTrucker.html',
    aidFile: 'GalaxyTrucker_player_aid_v1.0_KO.html',
    matchTitles: ['갤럭시 트러커', '갤럭시트러커', '갤럭시 트러커 2판', '갤럭시트러커2판', '갤럭시 트러커 (2판)', '갤트', 'galaxy trucker', 'galaxytrucker', 'galaxy trucker second edition', 'galaxy trucker (second edition)'],
    bggIds: [336794],
    boardlifeIds: [15629],
    description: '실시간으로 부품을 용접해 우주선을 조립하고 유성군·해적·교전 지대를 돌파하는 우주 운송 서바이벌. 2판 기본 규칙, 은하계 횡단 비행(타이틀), 확장 1(트러커는 멈추지 않아), 확장 2(트러커는 당황하지 않아·16개 공식 임무·턴 방식), 공식 FAQ 10선을 통합 수록.',
  },
  {
    id: 'galactic-cruise',
    title: 'Galactic Cruise (갤럭틱 크루즈)',
    subtitle: '우주 럭셔리 크루즈 기업 경영 · 일꾼 배치 & 네트워크 구축 헤비 유로',
    file: 'GalacticCruise.html',
    aidFile: 'GalacticCruise_player_aid_v1.0_KO.html',
    matchTitles: ['갤럭틱 크루즈', '갤럭틱크루즈', '갤크', 'galactic cruise', 'galacticcruise'],
    bggIds: [391137],
    boardlifeIds: [17208],
    description: '장기 체류 우주 럭셔리 크루즈 회사의 관리자가 되어 우주선 건조·홍보·발사, 네트워크 개발품, 기술 발명, 회사 목표를 수행하고 3차 연례 총회 후 차기 CEO 자리를 차지하는 헤비 유로 게임. 기본판(v1.1) + 2인 NPC + 1인 레이첼 + 진보/숙박 시설 확장(특화 구획 48종) + 공식 정오표/FAQ 22건 완벽 수록.',
  },
  {
    id: 'gambler-x-gamble',
    title: 'Gambler x Gamble! (갬블러x갬블!)',
    subtitle: '운명 카드 합산 심리전 & 슈퍼 모드 카지노 파산 갬블',
    file: 'GamblerXGamble.html',
    aidFile: 'GamblerXGamble_player_aid_v1.0_KO.html',
    matchTitles: ['갬블러x갬블!', '갬블러x갬블', '갬블러 x 갬블!', '갬블러 x 갬블', '갬블러갬블', 'gambler x gamble!', 'gambler x gamble', 'gambler gamble', 'gamblerxgamble'],
    bggIds: [197071],
    boardlifeIds: [8923],
    description: '3~4인 15~30분 심리전 카드 게임 갬블러x갬블!(Gambler x Gamble!)의 세팅, 7단계 라운드 흐름, 1~9 갬블러 도감, 슈퍼 모드, 당첨 불발, 4/8 특수 승리 및 공식 규칙 명확화 7선 통합 참조표.',
  },
  {
    id: 'the-gate',
    title: 'The Gate (게이트)',
    subtitle: '차원문을 열어 영웅을 소환하고 상대의 게이트를 공략하는 2인 대전 덱빌딩 카드게임',
    file: 'TheGate.html',
    aidFile: 'TheGate_player_aid_v1.0_KO.html',
    matchTitles: ['게이트', '더 게이트', '더게이트', 'the gate', 'thegate', 'gate'],
    bggIds: [182273],
    description: '황소망 작가·보드엠 팩토리의 2인 대전 전략 덱빌딩 카드게임 게이트(The Gate) 공식 규칙, 소환·가디언·5대 강화 아이콘, 6단계 전투 순서, 게이트 폐문 및 덱 아웃 예외를 정리한 통합 참조표.',
  },
  {
    id: 'gentes',
    title: 'Gentes (겐테스)',
    subtitle: '기원전 1000년 동지중해 문명 전략 · 시간 트랙 & 모래시계 (공식 한국어판 표기: 젠테스)',
    file: 'Gentes.html',
    aidFile: 'Gentes_player_aid_v1.0_KO.html',
    matchTitles: ['겐테스', '젠테스', '겐테스 디럭스', '젠테스 디럭스', '겐테스디럭스', '젠테스디럭스', 'gentes', 'gentes deluxified', 'gentes deluxified edition', 'gentesdeluxified'],
    bggIds: [217780, 257365],
    description: 'Stefan Risthaus의 고대 동지중해 문명 전략 게임 겐테스(공식 한국어판: 젠테스) 통합 웹 매뉴얼 및 A4 플레이어 에이드. 기본 규칙, 시간 트랙·모래시계, 6대 주요 행동, 지도·고향·표시 큐브, 54장 문명 카드 완전 도감, 새 도시 확장, 1~2인 솔로/2인 규칙 및 공식 해설 Q&A 수록.',
  },
  {
    id: 'get-packing',
    title: 'Get Packing (겟 패킹)',
    subtitle: '2~4인(1인 지원) · 15분 · 6세+ · 실시간 3D 공간지각 가방 싸기 퍼즐',
    file: 'GetPacking.html',
    aidFile: 'GetPacking_player_aid_v1.0_KO.html',
    matchTitles: ['겟 패킹', '겟패킹', 'get packing', 'getpacking'],
    bggIds: [258665],
    description: '목적지 카드에 표시된 여행 물품을 2층 구조 여행 가방에 빈틈없이 채워 뚜껑을 딸깍 닫고 목적지 카드 3장을 먼저 모으는 실시간 3D 공간지각 퍼즐 게임. 13가지 물품 4색 분류, 2가지 검증 체크포인트, 어린이·어른 비주손 핸디캡, 1인 30초 타이머 및 30개 여행지 난이도별 도감 수록.',
  },
  {
    id: 'gogo-city',
    title: '5x5 City (고고시티)',
    subtitle: '1~4인 · 30분 · 총 12라운드 · Hisashi Hayashi (OKAZU brand)',
    file: 'GogoCity.html',
    aidFile: 'GogoCity_player_aid_v1.0_KO.html',
    matchTitles: ['고고시티', '고고 시티', '5x5 city', '5x5city', '5×5 city', 'gogo city', 'gogocity'],
    bggIds: [264638],
    boardlifeIds: [16723],
    description: '매 라운드 지정되는 12개 구획 안에 건물 타일 세트를 배치해 5×5 도시를 건설하는 타일 배치·드래프팅 퍼즐(1~4인) — 기본 규칙, A/B면 10종 건물 도감, 확장 계획 카드 12종, 1인 호칭표 통합 참조표',
  },
  {
    id: 'kyoto-no-neko',
    title: 'Kyoto no Neko (교토의 고양이)',
    subtitle: '교토 거리를 탐험하며 실패를 통해 배우고 성장하는 고양이 어드벤처 보드게임',
    file: 'KyotoNoNeko.html',
    aidFile: 'KyotoNoNeko_player_aid_v1.0_KO.html',
    matchTitles: ['교토의 고양이', '교토의고양이', '교토 고양이', '교토고양이', '교토 노 네코', 'kyoto no neko', 'kyotononeko'],
    bggIds: [417155],
    description: '2~4인용 교토 고양이 탐험·성장 어드벤처 보드게임(Cédric Millet, HIT Games/Matagot v1.0). 세팅 10단계, 이동·덤불/지붕·도로 자전거 회피, 능력 판정 및 실패 학습(+1/+2), 발바닥 이동·고양이 도망, 4대 능력(민첩·우정·전투·사냥), 일반 임무 5종·메달·전원 일괄 성장·종료 조건, 변형 규칙 및 핵심 예외를 완비한 통합 참조표입니다.',
  },
  {
    id: 'thats-a-question',
    title: 'That\'s a Question! (그것이 문제로다)',
    subtitle: '블라다 흐바틸의 양자택일 심리 추측 · 다람쥐 산악 경주 파티 게임',
    file: 'ThatsAQuestion.html',
    aidFile: 'ThatsAQuestion_player_aid_v1.0_KO.html',
    matchTitles: ['그것이 문제로다', '그것이 문제로다!', '그것이문제로다', '그것이문제로다!', '그문', 'that\'s a question!', 'that\'s a question', 'thats a question', 'thatsaquestion'],
    bggIds: [226322],
    boardlifeIds: [7439],
    description: '블라다 흐바틸(Vlaada Chvátil)의 3~6인 양자택일 심리 추측 파티 게임. 산을 오르는 다람쥐가 되어 3색 질문 보드와 답변 카드로 난감한 질문을 만들고, 3배·힘든 질문 키커와 호수/초원 회수, 3~4인 전용 규칙 및 날쌘 3마리 다람쥐 변형, 공식 FAQ 8선을 완결 정리한 한국어 참조표.',
  },
  {
    id: 'imagician',
    title: 'Imagician (그려줘! 상상마법사)',
    subtitle: '마법 주문 해독 · 실시간 선 잇기 추리 보드게임 (2~4명 · 20분)',
    file: 'Imagician.html',
    aidFile: 'Imagician_player_aid_v1.0_KO.html',
    matchTitles: ['그려줘! 상상마법사', '그려줘 상상마법사', '상상마법사', '그려줘상상마법사', 'imagician', 'imagicien', 'imagenius'],
    bggIds: [298624],
    boardlifeIds: [13840],
    description: '주문 카드에 적힌 재료를 개인판에서 펜으로 연결해 숨겨진 그림을 가장 빠르게 추리하는 실시간 관찰·선 잇기 드로잉 보드게임입니다. 4대 마법 기호(열린 선·닫힌 선·동그라미·곡선), 30초 모래시계 선점 규칙, 2별 획득자 흑백면 핸디캡, 스포일러 방지 184개 공식 정답 사전을 완벽 수록했습니다.',
  },
  {
    id: 'gloomhaven-buttons-and-bugs',
    title: 'Gloomhaven: Buttons & Bugs (글룸헤이븐: 단추와 곤충)',
    subtitle: '1인 전용 초소형 전술 전투 캠페인 · 양면 카드 4장 · 주사위 공격 수정치 표',
    file: 'GloomhavenButtonsAndBugs.html',
    aidFile: 'GloomhavenButtonsAndBugs_player_aid_v1.0_KO.html',
    matchTitles: ['글룸헤이븐: 단추와 곤충', '글룸헤이븐 단추와 곤충', '단추와 곤충', '단추와곤충', '버튼앤벅스', '버튼 앤 벅스', '글룸헤이븐 버튼앤벅스', 'gloomhaven: buttons & bugs', 'gloomhaven buttons and bugs', 'gloomhaven buttons & bugs', 'buttons & bugs', 'buttons and bugs', 'gloomhavenbuttonsandbugs', 'bnb'],
    bggIds: [393672],
    description: '마법으로 작아진 용병이 20개의 선형 시나리오를 돌파하는 1인용 초소형 전술 카드 전투 캠페인. 6개 클래스, A/B 양면 능력 카드 4장 순환, 주사위 공격 수정치 표, 42종 아이템 색인 및 공식 에라타·FAQ 완전 정리.',
  },
  {
    id: 'court-of-miracles',
    title: 'The Court of Miracles (기적의 궁전)',
    subtitle: '16세기 파리 뒷골목, 거지왕을 향한 길드들의 비밀 영향력 쟁탈전',
    file: 'CourtOfMiracles.html',
    aidFile: 'CourtOfMiracles_player_aid_v1.0_KO.html',
    matchTitles: ['기적의 궁전', '기적의궁전', 'the court of miracles', 'thecourtofmiracles', 'court of miracles', 'courtofmiracles', 'la cour des miracles', 'lacourdesmiracles'],
    bggIds: [270956],
    description: '16세기 파리 뒷골목을 배경으로 5개 거지 길드가 비공개 부랑자 토큰을 구역에 배치하고 분쟁을 거쳐 명성 토큰 6개를 먼저 올려놓는 영향력·블러핑 전략 보드게임 (보드엠 한국어판 규칙서 및 공식 에라타·FAQ 반영).',
  },
  {
    id: 'gizmos',
    title: 'Gizmos (기즈모)',
    subtitle: '에너지 볼과 연쇄 콤보 엔진을 조립하는 과학 박람회 발명 대결',
    file: 'Gizmos.html',
    aidFile: 'Gizmos_player_aid_v1.0_KO.html',
    matchTitles: ['기즈모', '기즈모 2판', '기즈모2판', 'gizmos', 'gizmos2ndedition', 'gizmos 2nd edition', 'gizmo'],
    bggIds: [246192],
    description: '네 종류의 에너지 볼을 조합해 기즈모를 제작하고, 수집·획득·제작·연구 행동과 변환기·업그레이드 연쇄 반응으로 과학 박람회 최고 득점을 노리는 2~4인 엔진 빌딩 보드게임 참조표.',
  },
  {
    id: 'guildhall',
    title: 'Guildhall (길드홀)',
    subtitle: '중세 길드 5색 셋 컬렉션 · 기술레벨 콤보 & 상호작용 카드 게임',
    file: 'Guildhall.html',
    aidFile: 'Guildhall_player_aid_v1.0_KO.html',
    matchTitles: ['길드홀', '길드 홀', 'guildhall', 'guild hall'],
    bggIds: [132372],
    description: '5가지 색의 기술자카드를 모아 길드를 완성하고, 길드홀에 쌓인 동명 카드 수에 따라 강해지는 6종 기술자 능력과 승점카드 콤보로 먼저 20점을 달성하는 중세 길드 셋 컬렉션 카드 게임(길드홀) 통합 웹 매뉴얼 및 A4 플레이어 에이드입니다.',
  },
  {
    id: 'explorers-of-navoria',
    title: 'Explorers of Navoria (나보리아의 탐험가)',
    subtitle: '기본판 v1.0 · 확장 《잊혀진 땅》 · 1인 5챕터 캠페인 · 공식 에라타/FAQ 통합 참조표',
    file: 'ExplorersOfNavoria.html',
    aidFile: 'ExplorersOfNavoria_player_aid_v1.0_KO.html',
    matchTitles: ['나보리아의 탐험가', '나보리아의탐험가', '나보리아', '나보리아의 탐험가: 잊혀진 땅', '잊혀진 땅', 'explorers of navoria', 'explorersofnavoria', 'navoria'],
    bggIds: [371932, 411026],
    boardlifeIds: [18565],
    description: '바다에서 솟아난 신대륙을 개척하는 주머니 토큰 드래프트·일꾼 놓기·태블로 빌딩 게임. 기본 규칙서(2~4인), 확장 《잊혀진 땅》(1~5인·수집가 카드·계약/기술·라운드 목표·종족 토큰), 1인 5챕터 캠페인, Dranda Games/BGG 공식 에라타 및 Q&A 8선을 완벽 수록.',
  },
  {
    id: 'naishi',
    title: 'Naishi (나이시)',
    subtitle: '2인 전용 일본 황실 2×5 영지 구축 & 카드 위치 고정 퍼즐 (기본판 + 전설 & 여행자 확장 통합)',
    file: 'Naishi.html',
    aidFile: 'Naishi_player_aid_v1.0_KO.html',
    matchTitles: ['나이시', 'naishi', '나이시 전설과 여행자', '나이시전설과여행자', '나이시 전설 & 여행자', 'naishi legends', 'naishilegends'],
    bggIds: [423648],
    description: '일본 봉건 시대 황실을 배경으로 가로열 5장과 손패 5장의 카드 위치를 임의로 바꿀 수 없는 제약 속에서 2×5 영지를 최적화하는 2인 전용 전략 카드 게임. 기본판 12종 카드 도감, 황실 보드 추가 행동·칙령 규칙, 전설 & 여행자 확장(전설 7종·여행자 6종·료칸), 공식 FAQ 8선을 통합 수록.',
  },
  {
    id: 'next-station-london',
    title: 'Next Station: London (넥스트 스테이션: 런던)',
    subtitle: '통합 웹 매뉴얼 · 추가 모듈(공용 목표·색연필 능력) · 오픈 데이 · 1인 · 공식 FAQ 10선 v1.0',
    file: 'NextStationLondon.html',
    aidFile: 'NextStationLondon_player_aid_v1.0_KO.html',
    matchTitles: ['넥스트 스테이션: 런던', '넥스트 스테이션 - 런던', '넥스트 스테이션 런던', '넥스트스테이션 런던', '넥스트스테이션런던', '넥스런', 'next station: london', 'next station london', 'nextstationlondon'],
    bggIds: [353545],
    boardlifeIds: [15433],
    description: '런던 4색 지하철 노선 설계 플립 앤 라이트 — 4라운드·역 카드 11장·7대 건설 규칙·선로 전환기·관광지 트랙·환승역 점수·추가 모듈 2종(공용 목표 5/색연필 능력 4)·오픈 데이 프로모·1인 모드 및 공식 FAQ 10선 통합 참조표',
  },
  {
    id: 'sheriff-of-nottingham',
    title: 'Sheriff of Nottingham (노팅엄의 보안관 / 노팅엄의 지방관)',
    subtitle: '3~6인 · 블러핑·협상·뇌물·밀수 파티 게임 (2판 기본 + 왕실 진상품·6인 부관·암시장 확장 통합)',
    file: 'SheriffOfNottingham.html',
    aidFile: 'SheriffOfNottingham_player_aid_v1.0_KO.html',
    matchTitles: ['노팅엄의 보안관', '노팅엄의 지방관', '노팅엄의보안관', '노팅엄의지방관', '노팅엄 보안관', '노팅엄 지방관', '노팅엄', 'sheriff of nottingham', 'sheriffofnottingham', 'sheriff of nottingham 2nd edition', 'sheriff of nottingham: 2nd edition'],
    bggIds: [298638, 157969],
    description: '3~6인 블러핑·협상·뇌물·밀수 보드게임. CMON 2판(보드엠 팩토리 한글판 \'노팅엄의 지방관\') 기준 기본 규칙, 라운드 5단계, 검문·뇌물·파산·도둑들의 에티켓, 왕과 여왕 보너스, 전체 216장 상품 카드표, 왕실 진상품·6인 부관·암시장 확장 및 공식 BGG FAQ 10선 통합 참조표.',
  },
  {
    id: 'nucleum',
    title: 'Nucleum (뉴클리엄)',
    subtitle: '19세기 작센의 원자력 산업혁명 · 철도망과 전력 공급 전략 (기본+호주+진보의 궁정+솔로+프로모)',
    file: 'Nucleum.html',
    aidFile: 'Nucleum_player_aid_v1.0_KO.html',
    matchTitles: ['뉴클리엄', '뉴클리엄: 호주', '뉴클리엄: 진보의 궁정', '뉴클리엄 호주', '뉴클리엄 진보의 궁정', '뉴클', 'nucleum', 'nucleum australia', 'nucleum court of progress'],
    bggIds: [396790],
    boardlifeIds: [17447],
    description: '19세기 작센을 배경으로 행동 타일을 개인판에 내려놓거나 지도에 선로로 깔아 철도망과 우라늄·석탄 전력망을 구축하는 헤비 유로 전략 게임 (기본판 + 호주 + 진보의 궁정 + 남작 솔로 + 프로모 2종 통합 참조표)',
  },
  {
    id: 'nippon-zaibatsu',
    title: 'Nippon: Zaibatsu (니폰: 자이바츠)',
    subtitle: '메이지 시대 일본 산업 혁명과 자이바츠 경영 경제 전략 — 규칙서 v1.1.2 · 60공장 도감 · 솔로 · 공식 에라타',
    file: 'NipponZaibatsu.html',
    aidFile: 'NipponZaibatsu_player_aid_v1.0_KO.html',
    matchTitles: ['니폰: 자이바츠', '니폰 자이바츠', '니폰자이바츠', '니폰 - 자이바츠', '니폰', '자이바츠', 'nippon: zaibatsu', 'nippon zaibatsu', 'nipponzaibatsu'],
    bggIds: [434367],
    description: '메이지 유신 시기 일본의 기업 집단(자이바츠)을 경영해 공장을 건설·근대화하고 6종 생산품을 공급하며 지역 영향력과 계약을 통해 번영을 겨루는 1~4인 경제 전략 게임 (규칙서 v1.1.2, 60공장 도감, 솔로 오토마, 공식 에라타 13선 통합).',
  },
  {
    id: 'dice-throne',
    title: 'Dice Throne (다이스 쓰론)',
    subtitle: '영웅 주사위 결투 & 카드 전투 · 한국어판 규칙서 v2.5 + 공식 다인플(3~6인) + 쉬운말 해설 + 공식 FAQ 통합',
    file: 'DiceThrone.html',
    aidFile: 'DiceThrone_player_aid_v1.0_KO.html',
    matchTitles: ['다이스 쓰론', '다이스쓰론', '마블 다이스 쓰론', '마블다이스쓰론', '다이스 쓰론 시즌1', '다이스 쓰론 시즌2', '다쓰', 'dice throne', 'dicethrone', 'marvel dice throne', 'marveldicethrone'],
    bggIds: [268201, 291794, 244271, 348406, 216734],
    boardlifeIds: [16342],
    description: '매드 킹의 토너먼트에서 고유 영웅의 주사위 콤보와 카드·상태 효과로 맞붙는 고속 전투 게임. 한국어판 공식 규칙서 v2.5, 공식 다인플(2v2·언덕 위의 제왕·3v3·2v2v2), 주요 사항 쉬운말 설명(2025.06), 공식 에라타 및 FAQ 12선을 통합 수록했습니다.',
  },
  {
    id: 'daitoshi',
    title: 'Daitoshi (다이토시)',
    subtitle: '증기기관의 혁신과 요우카이의 분노 사이에서 도시를 번영시키는 스팀펑크 유로 전략',
    file: 'Daitoshi.html',
    aidFile: 'Daitoshi_player_aid_v1.0_KO.html',
    matchTitles: ['다이토시', '다이 도시', 'daitoshi', '케무시 사가 다이토시', 'daitoshi board game'],
    bggIds: [402677],
    description: '증기기관과 메가머신으로 도시를 확장·전력화하며 자연 채굴에 따른 요우카이 적대 상태와 사원 복원 사이의 균형을 조율하는 스팀펑크 유로 전략 게임 다이토시(Daitoshi)의 통합 웹 매뉴얼(규칙·18종 도시 효과·1인 시장 모드·참모 10종·공식 에라타/FAQ) 및 A4 플레이어 에이드입니다.',
  },
  {
    id: 'dark-providence',
    title: 'Cthulhu: Dark Providence (다크 프로비던스)',
    subtitle: '대공황 미국을 배경으로 조사자·추종자·변절자가 맞붙는 크툴루 덱빌딩·영향력·히든롤 전략 게임',
    file: 'DarkProvidence.html',
    aidFile: 'DarkProvidence_player_aid_v1.0_KO.html',
    matchTitles: ['다크 프로비던스', '다크프로비던스', '크툴루: 다크 프로비던스', '크툴루 다크 프로비던스', '다프', 'dark providence', 'darkprovidence', 'cthulhu: dark providence', 'cthulhu dark providence'],
    bggIds: [404509],
    description: '대공황 시기 미국 동부를 배경으로 조사자·추종자·변절자가 비밀리에 경쟁하는 크툴루 덱빌딩·영향력·히든롤 전략 게임. 최하위 진영 전원 탈락 규칙과 1인 솔로 모드(vs 고대의 존재), BGG 공식 확인·FAQ를 통합 수록했습니다.',
  },
  {
    id: 'kuukiyomi',
    title: 'Kuukiyomi: The Ultimate Two Choices (다함께 쿠키요미)',
    subtitle: '서로의 가치관을 분위기를 읽고 판단하는 궁극의 이지선다 파티 게임',
    file: 'Kuukiyomi.html',
    aidFile: 'Kuukiyomi_player_aid_v1.0_KO.html',
    matchTitles: ['다함께 쿠키요미', '다함께쿠키요미', '다함께 쿠키요미, 궁극의 이지선다', '다함께 쿠키요미: 궁극의 이지선다', '쿠키요미', '쿠키요미 궁극의 이지선다', 'kuukiyomi', 'kuukiyomi: the ultimate two choices', 'kuukiyomi the ultimate two choices', 'kuukiyomitheultimatetwochoices', 'everyone read the air', 'minna de kuukiyomi'],
    description: '선이 4가지 테마(생활·업무·연애·자유)의 이지선다 주제 카드에서 비밀리에 선택한 빨강/파랑 선택지를 나머지 플레이어들이 토론과 눈치로 맞히는 3~8인 파티 커뮤니케이션 게임. 전원 일치 시 선도 \'행복 포인트\' 토큰을 획득하며, 1~3바퀴 후 최다 토큰 보유자가 쿠키요미 왕·여왕이 됩니다.',
  },
  {
    id: 'dollars-to-donuts',
    title: 'Dollars to Donuts (달러 투 도넛)',
    subtitle: '도넛 반쪽을 맞춰 고객에게 대접하고 불일치 도넛으로 달러를 모아 6×6 개인판을 완성하는 타일 배치 퍼즐',
    file: 'DollarsToDonuts.html',
    aidFile: 'DollarsToDonuts_player_aid_v1.0_KO.html',
    matchTitles: ['달러 투 도넛', '달러투도넛', '달러 투 도-넛', '달투도', 'dollars to donuts', 'dollarstodonuts'],
    bggIds: [307862],
    description: '공용판에서 재료 타일을 구매해 6×6 개인판에 배치하고, 짝이 맞는 도넛으로 고객 주문을 처리하거나 불일치 도넛으로 달러 타일을 획득해 빈 칸을 채우는 1–4인 퍼즐형 타일 배치 게임입니다.',
  },
  {
    id: 'kamisado',
    title: 'Kamisado (달빛 아래에서 수를)',
    subtitle: '한국 전통 문양과 색채로 재탄생한 2인 추상 전략 수싸움 (카미사도)',
    file: 'Kamisado.html',
    aidFile: 'Kamisado_player_aid_v1.0_KO.html',
    matchTitles: ['달빛 아래에서 수를', '달빛아래에서수를', '달아수', '카미사도', 'kamisado', 'kamisado: under the moonlight', 'under the moonlight'],
    bggIds: [38545],
    description: '한국 전통 8대 문양과 색채로 재탄생한 피터 벌리(Peter Burley)의 2인 추상 전략 보드게임(원제: 카미사도). 상대가 멈춘 칸의 색상이 다음 활성화 기물을 지정하며, 단판·3/5/7점 승점제·고리 기물 밀기·36종 초기 배치 토큰(630가지 조합) 규칙을 완벽 수록했습니다.',
  },
  {
    id: 'dungeoneer',
    title: 'Dungeoneer (던저니어)',
    subtitle: '그림 판타지 던전 크롤 · 영광과 위험도의 이중 역할 경쟁 (공식 규칙서 v2.2 + Atlas Games FAQ)',
    file: 'Dungeoneer.html',
    aidFile: 'Dungeoneer_player_aid_v1.0_KO.html',
    matchTitles: ['던저니어', '던저니어: 툼 오브 더 리치 로드', '던저니어 툼 오브 더 리치로드', 'dungeoneer', 'dungeoneer: tomb of the lich lord', 'dungeoneer tomb of the lich lord'],
    bggIds: [5576],
    description: '히어로로 던전을 탐험해 3개의 퀘스트를 완수하거나, 던전로드로 상대의 위험도(Peril)를 소모해 다른 모든 히어로를 격파하는 카드 기반 그림 판타지 던전 크롤. 공식 규칙서 v2.2, 야생+던전 세트 결합, 상급 옵션 8종 및 Atlas Games 공식 에라타·FAQ 9건 수록.',
  },
  {
    id: 'dead-mans-draw',
    title: 'Dead Man\'s Draw (데드 맨스 드로우)',
    subtitle: '10종 해적 전리품 푸시 유어 럭 카드 게임 — 기본 규칙 · 10대 전리품 기능 · 18종 특수 카드 · 인어/변형/파티 & 공식 FAQ',
    file: 'DeadMansDraw.html',
    aidFile: 'DeadMansDraw_player_aid_v1.0_KO.html',
    matchTitles: ['데드 맨스 드로우', '데드맨스드로우', '데드맨스 드로우', '데맨드', 'dead man\'s draw', 'dead mans draw', 'deadmansdraw'],
    bggIds: [151460],
    description: '10종 해적 전리품 카드를 한 장씩 뽑아 기능을 강제 연쇄 발동하고 \'꽝!\'이 터지기 전에 수집하는 푸시 유어 럭 카드 게임. 기본 규칙, 10종 전리품 기능, 18종 특수 카드, 인어·변형·5~8인 파티 모드 및 공식 에라타·FAQ 10선을 수록.',
  },
  {
    id: 'daybreak',
    title: 'Daybreak (데이브레이크)',
    subtitle: '기후변화를 막고 드로다운을 달성하는 1~4인 동시 진행 협력 엔진 빌딩 보드게임',
    file: 'Daybreak.html',
    aidFile: 'Daybreak_player_aid_v1.0_KO.html',
    matchTitles: ['데이브레이크', '데이 브레이크', '데브', 'daybreak'],
    bggIds: [334986],
    description: '미국·중국·유럽·다수세계 4대 주요 지역을 이끌며 탈탄소 프로젝트 엔진과 사회 복원력을 구축해 6라운드 안에 드로다운(Drawdown)을 달성하고 기후 위기에서 생존하는 1~4인 동시 진행 협력 보드게임(Matt Leacock & Matteo Menapace, CMYK / 코리아보드게임즈).',
  },
  {
    id: 'danger-danger',
    title: 'Danger Danger (데인저 데인저)',
    subtitle: '숨겨진 60초 타이머와 팀 릴레이 스피드 카드 게임',
    file: 'DangerDanger.html',
    aidFile: 'DangerDanger_player_aid_v1.0_KO.html',
    matchTitles: ['데인저 데인저', '데인저데인저', '데인저', 'danger danger', 'dangerdanger'],
    bggIds: [411403],
    description: '숨겨진 60초 타이머가 울리기 전에 ±1 순환 규칙으로 상대 가방을 덮고 팀 전원 양손을 테이블에 붙여 \'끝!\'을 선언해 점수 토큰 3개를 선취하는 실시간 팀전 스피드 카드 게임.',
  },
  {
    id: 'deckers',
    title: 'Deckers (덱커스)',
    subtitle: '초거대 AI(SMC) 네트워크 침투 · 15장 덱빌딩 협력 사이버펑크 전략',
    file: 'Deckers.html',
    aidFile: 'Deckers_player_aid_v1.0_KO.html',
    matchTitles: ['덱커스', '덱커', 'deckers', 'decker'],
    bggIds: [443306],
    description: '1~4인 협력 사이버펑크 덱빌딩·네트워크 제어 게임. 5개 서버 네트워크에 침투해 15장 커맨드 덱과 5색 프로그램·시스템을 운용하며 SMC의 스파크·가디언을 통제하고 최종 골드 목표를 달성하는 통합 웹 매뉴얼 및 A4 플레이어 에이드.',
  },
  {
    id: 'fugitive',
    title: 'Fugitive (도망자)',
    subtitle: '42번 은신처 탈출과 체포를 겨루는 초고속 2인 추리·블러핑 추격전 (변형 이벤트 4종 & 공식 FAQ 수록)',
    file: 'Fugitive.html',
    aidFile: 'Fugitive_player_aid_v1.0_KO.html',
    matchTitles: ['도망자', '도망자 보드게임', 'fugitive', 'the fugitive', '퓨지티브', '푸지티브'],
    bggIds: [197443],
    boardlifeIds: [10558],
    description: '0~42번 은신처 카드를 사용해 42번 지점으로 탈출하려는 도망자와, 소거 추리로 모든 비공개 은신처를 밝혀내려는 수사관의 초고속 2인 비대칭 추리·블러핑 게임 도망자(Fugitive)의 공식 한국어판 규칙서, 이벤트 변형 4종, BGG 공식 FAQ 및 인쇄용 0~42 추적표 에이드.',
  },
  {
    id: 'tokyo-highway-rainbow-city',
    title: 'Tokyo Highway: Rainbow City (도쿄 하이웨이 무지개 도시)',
    subtitle: '3D 입체 고속도로 건설 · 기본 규칙 + 임무 11종 + 특별 랜드마크 3종',
    file: 'TokyoHighwayRainbowCity.html',
    aidFile: 'TokyoHighwayRainbowCity_player_aid_v1.0_KO.html',
    matchTitles: ['도쿄 하이웨이 무지개 도시', '도쿄 하이웨이: 무지개 도시', '도쿄하이웨이 무지개도시', '도쿄 하이웨이', '도쿄하이웨이', '무지개 도시', 'tokyo highway: rainbow city', 'tokyo highway rainbow city', 'tokyohighwayrainbowcity', 'tokyo highway'],
    bggIds: [404513],
    description: '도쿄 수도고속도로에서 영감을 받은 3D 입체 고속도로 건설 보드게임. 기본 규칙(기둥 ±1단·최초 교차 자동차 배치·노란 분기점·고속도로 출구·벌칙·구역 활용), 임무 규칙 11종, 특별 구성물 및 랜드마크 3종(아사쿠사·요트 항구·놀이공원), 공식 규칙서 Q&A 6선을 통합 정리했습니다.',
  },
  {
    id: 'the-dome',
    title: 'The Dome (돔)',
    subtitle: '핵전쟁 이후 거대 돔 속 뉴로스내처들의 사이버펑크 해킹·자원 대결 카드게임',
    file: 'TheDome.html',
    aidFile: 'TheDome_player_aid_v1.0_KO.html',
    matchTitles: ['돔', '더 돔', '더돔', '돔 듀얼 오브 뉴로스내처스', 'the dome', 'thedome', 'dome'],
    bggIds: [174403],
    description: '핵폭발 이후 거대 돔 속에서 만능입자 C-입자를 다루는 크래커 \'뉴로스내처\'들의 대전 카드게임. 3 AP로 다운로드·리소스할당·설치·크래킹을 실행하고, 3~4인에서는 1 vs 다수 마스터마인드 모드로 대결합니다.',
  },
  {
    id: 'do-eat',
    title: 'Do Eat! (두 잇!)',
    subtitle: '숲 속 너구리와 여우의 2인 전용 동시 카드 공개 · 액션 프로그래밍 심리 블러핑 (2025 개정 규칙 + 확장 규칙)',
    file: 'DoEat.html',
    aidFile: 'DoEat_player_aid_v1.0_KO.html',
    matchTitles: ['두 잇!', '두 잇', '두잇!', '두잇', 'do eat!', 'do eat', 'doeat'],
    bggIds: [212902],
    boardlifeIds: [1325],
    description: '너구리와 여우가 5장의 카드를 1→2→2장씩 비밀 프로그래밍해 음식 토큰 3개를 차지하는 정연민 작가의 2인 전용 심리 블러핑 게임. 보드엠 2025 개정 규칙(라운드 토큰 타이브레이커) 및 양면 음식 토큰 3종 확장 규칙 통합.',
  },
  {
    id: 'merchants-of-dunhuang',
    title: 'Merchants of Dunhuang (둔황의 상인)',
    subtitle: '실크로드 교역 도시 둔황의 낙타 론델 · 가판대/창고 이중 다수결 카드 게임',
    file: 'MerchantsOfDunhuang.html',
    aidFile: 'MerchantsOfDunhuang_player_aid_v1.0_KO.html',
    matchTitles: ['둔황의 상인', '둔황의상인', '둔황', 'merchants of dunhuang', 'merchant of dunhuang', 'merchantsofdunhuang', 'merchantofdunhuang'],
    bggIds: [283924],
    description: '실크로드의 관문 둔황에서 낙타를 타고 8개의 양면 캐릭터 타일 시장을 순회하며 가판대(상품 토큰 쟁탈)와 창고(손패 최다 점수)에 교역품을 모으는 2~4인 전략 카드 게임. 5단계 차례, 16종 양면 캐릭터 도감, 한자 商 방어 및 최종 점수 계산을 정리한 공식 참조표.',
  },
  {
    id: 'dune-war-for-arrakis',
    title: 'Dune: War for Arrakis (듄: 아라키스 전쟁)',
    subtitle: '아라키스 스파이스·예지·패권 비대칭 대전쟁 (본판·솔로 \'마디\'·우주 조합·밀수업자·FAQ 3.2)',
    file: 'DuneWarForArrakis.html',
    aidFile: 'DuneWarForArrakis_player_aid_v1.0_KO.html',
    matchTitles: ['듄: 아라키스 전쟁', '듄 - 아라키스 전쟁', '듄 아라키스 전쟁', '듄아라키스전쟁', '아라키스 전쟁', '아라키스전쟁', 'dune: war for arrakis', 'dune war for arrakis', 'dunewarforarrakis'],
    bggIds: [367150],
    boardlifeIds: [16087],
    description: '아트레이데스(예지·모래벌레·게릴라)와 하코넨(패권·스파이스 수확·오니솝터)이 격돌하는 비대칭 전략 워게임. 본판(2인·3~4인·1인 \'마디\'·사막의 노인·가능성 있는 이야기 7종), 우주 조합·밀수업자 확장 2종 및 공식 FAQ 3.2(48선) 통합 참조표.',
  },
  {
    id: 'dune-imperium',
    title: 'Dune: Imperium (듄: 임페리움)',
    subtitle: '아라키스의 스파이스와 4대 팩션·전투 패권을 겨루는 덱빌딩 일꾼 놓기 전략 게임',
    file: 'DuneImperium.html',
    aidFile: 'DuneImperium_player_aid_v1.0_KO.html',
    matchTitles: ['듄: 임페리움', '듄 임페리움', '듄임페리움', '듄', 'dune: imperium', 'dune imperium', 'duneimperium'],
    bggIds: [316554],
    description: '스파이스 멜란지를 둘러싼 아라키스의 정치·전투 패권 경쟁! 덱빌딩과 일꾼 놓기를 결합한 1~4인 전략 게임 듄: 임페리움의 기본 규칙, 22개 보드 장소, 4대 팩션 동맹, 1인·2인 하갈 가문 규칙, 공식 에라타·FAQ 14건 통합 참조표.',
  },
  {
    id: 'drecksau-deluxe',
    title: 'Drecksau Deluxe (드렉사우 딜럭스)',
    subtitle: '진흙탕 돼지 보호 · 아름다운 돼지 확장 · 토너먼트 규칙 통합 참조표',
    file: 'DrecksauDeluxe.html',
    aidFile: 'DrecksauDeluxe_player_aid_v1.0_KO.html',
    matchTitles: ['드렉사우 딜럭스', '드렉사우딜럭스', '드렉사우', '더티 피그', '더티피그', 'drecksau deluxe', 'drecksau', 'drecksaudeluxe', 'dirty pig', 'dirtypig', 'sauschön'],
    bggIds: [118410, 191685],
    description: '농부의 목욕과 비를 피해 자신의 돼지를 모두 더러운 돼지로 만드는 2~4인 가족·파티 카드 게임. 기본판(66장), 아름다운 돼지 확장(32장), 토너먼트 규칙 및 공식 FAQ 8선을 통합 수록했습니다.',
  },
  {
    id: 'dvonn',
    title: 'DVONN (드본)',
    subtitle: '기프 프로젝트(GIPF Project) #4 — 말 쌓기 & 드본 연결성 유지 추상 전략',
    file: 'DVONN.html',
    aidFile: 'DVONN_player_aid_v1.0_KO.html',
    matchTitles: ['드본', '드본 (DVONN)', 'dvonn', '기프 프로젝트 드본', 'gipf project dvonn'],
    bggIds: [2346],
    description: '2인 전용 추상 전략 기프 프로젝트(GIPF Project) 4번째 작품. 49칸 육각 보드에서 말을 쌓고 빨간 드본 말과의 연결을 끝까지 유지하며 가장 많은 말을 조종하는 게임.',
  },
  {
    id: 'die-macher',
    title: 'Die Macher (디 마허)',
    subtitle: '독일 5대 정당의 연방 총선 패권 경쟁 — 2019 개정판 기본 4회 투표 · 재야내각 8인 · 숙련자 7회 투표 · 공식 에라타 & FAQ 통합 참조표',
    file: 'DieMacher.html',
    aidFile: 'DieMacher_player_aid_v1.0_KO.html',
    matchTitles: ['디 마허', '디마허', 'die macher', 'diemacher'],
    bggIds: [1],
    boardlifeIds: [827],
    description: '독일 5대 정당의 당대표가 되어 강령 수정·미디어 장악·전당대회·재야내각·여론조사 경매로 연방 총선을 제패하는 클래식 정치 전략 게임 디 마허(2019 개정판)의 기본 4회 투표, 재야내각 8인 도감, 숙련자 7회 투표 및 공식 에라타·FAQ 통합 참조표',
  },
  {
    id: 'ra-sun-god',
    title: 'RA: Sun God Edition (라 선 갓)',
    subtitle: '라이너 크니지아의 고대 이집트 3시대 경매·세트 컬렉션 명작 (2~5인)',
    file: 'RaSunGod.html',
    aidFile: 'RaSunGod_player_aid_v1.0_KO.html',
    matchTitles: ['라 선 갓', '라선갓', '라 선 갓 에디션', '라: 선 갓 에디션', '태양신 라', '라', 'ra sun god', 'rasungod', 'ra: sun god edition', 'ra'],
    bggIds: [12, 365516],
    description: '고대 이집트 3번의 시대 동안 한정된 태양으로 1바퀴 경매를 벌여 문명·유적·파라오·나일강·범람·신·금 타일을 모으는 라이너 크니지아의 클래식 경매·세트 컬렉션 게임 (Sun God Edition 한국어판 공식 규칙서 및 BGG FAQ 12선 완전 수록).',
  },
  {
    id: 'ra-and-write',
    title: 'Ra & Write (라 앤 라이트)',
    subtitle: '고대 이집트 3시대 플립 앤 라이트 · 연쇄 보너스 참조표',
    file: 'RaAndWrite.html',
    aidFile: 'RaAndWrite_player_aid_v1.0_KO.html',
    matchTitles: ['라 앤 라이트', '라앤라이트', '태양신 라 앤 라이트', '태양신라앤라이트', 'ra & write', 'ra and write', 'ra&write', 'raandwrite'],
    bggIds: [422796],
    description: '고왕국·중왕국·신왕국 3시대 동안 3장 중 1장의 카드를 선택해 신·파라오·나일강·문명·유적 5대 영역을 기록하고 연쇄 보너스로 점수를 겨루는 Reiner Knizia의 플립 앤 라이트 보드게임.',
  },
  {
    id: 'ra-the-dice-game',
    title: 'Ra: The Dice Game (라 주사위 게임)',
    subtitle: '라이너 크니지아의 고전 〈라〉를 5색 주사위 푸시 유어 럭으로 재탄생시킨 3시대 이집트 문명 게임 (25th Century / 다이스 트리 에디션 + 1인 4대 신 모드)',
    file: 'RaTheDiceGame.html',
    aidFile: 'RaTheDiceGame_player_aid_v1.0_KO.html',
    matchTitles: ['라 주사위 게임', '라주사위게임', '라: 주사위 게임', '태양신 라 주사위 게임', '태양신 라: 주사위 게임', '라 주사위', 'ra: the dice game', 'ra the dice game', 'rathedicegame', 'ra dice'],
    bggIds: [35503],
    description: '5색 주사위를 최대 2회 재굴림하며 파라오·나일강·문명·피라미드를 발전시키고 태양신 라의 심판과 재앙을 다루는 라이너 크니지아의 3시대 주사위 게임. 2025/2026 25th Century Games·다이스 트리 한국어판 공식 규칙과 1인 게임 4대 신(아문·하피·토트·아누비스) 세팅, 공식 FAQ 8선을 완전 수록했습니다.',
  },
  {
    id: 'ra-traders',
    title: 'Ra: Traders (라 트레이더스)',
    subtitle: '나일 강 교역선으로 왕조를 확장하는 태양신 라(Ra) 공식 확장 — 구성품·준비·배 타일·상품 획득·시대 정산 완전 참조표',
    file: 'RaTraders.html',
    aidFile: 'RaTraders_player_aid_v1.0_KO.html',
    matchTitles: ['라 트레이더스', '라트레이더스', '라: 트레이더스', '태양신 라: 트레이더스', '태양신 라 트레이더스', 'ra: traders', 'ra traders', 'ratraders', 'ra traders expansion'],
    bggIds: [426753],
    description: '라이너 크니치아의 고전 경매 게임 라(Ra)의 공식 확장판. 항구 보드, 배 타일 20개, 작은·큰 상품 40개, 10점 토큰 10개를 추가하여 타인이 배 타일을 획득할 때마다 자신의 배 타일 수만큼 상품을 얻고 시대 종료 시 정산하는 규칙을 정리한 참조표입니다.',
  },
  {
    id: 'la-granja-deluxe',
    title: 'La Granja: Deluxe Master Set (라그랑하 디럭스)',
    subtitle: '마요르카 에스폴레스 농장 경영 · 다용도 카드 · 주사위 드래프팅 · 12개 확장 모듈 & 솔로(레온)',
    file: 'LaGranjaDeluxe.html',
    aidFile: 'LaGranjaDeluxe_player_aid_v1.0_KO.html',
    matchTitles: ['라그랑하 디럭스', '라 그랑하 디럭스', '라그랑하 디럭스 마스터 세트', '라 그랑하 디럭스 마스터 세트', '라그랑하 디럭스 마스터 셋', '라그랑하', '라 그랑하', 'la granja deluxe master set', 'la granja: deluxe master set', 'la granja deluxe', 'la granja', 'lagranjadeluxe', 'lagranja'],
    bggIds: [341945],
    description: '마요르카 섬 에스폴레스 농장을 배경으로 다용도 카드 4면 활용과 주사위 드래프팅, 배달과 시장 점령을 겨루는 전략 유로게임. 기본 규칙, 12개 확장 모듈, 조력자 126장 해설, 오리지널·레온 솔로 모드, 공식 FAQ·정오 통합 참조표.',
  },
];

export interface GameReferenceInfo {
  hasDedicatedManual: boolean;
  title: string;
  url: string;
  aidUrl?: string;
  hubUrl: string;
  hubSearchUrl: string;
  description?: string;
}

function cleanTitle(str?: string | null): string {
  if (!str) return '';
  return str.toLowerCase().replace(/[\s:_\-–—]/g, '');
}

/**
 * Validates and normalizes an external URL, allowing only http: and https: protocols.
 * Rejects dangerous schemes such as javascript:, data:, vbscript:, etc.
 */
export function sanitizeExternalUrl(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function getGameReferenceInfo(game: Game): GameReferenceInfo {
  // 1. Custom URL directly assigned to the game (only allow http/https URLs)
  const safeCustomUrl = sanitizeExternalUrl(game.manualUrl);
  if (safeCustomUrl) {
    return {
      hasDedicatedManual: true,
      title: `${game.titleKr} 전용 참조표`,
      url: safeCustomUrl,
      hubUrl: MANUAL_HUB_URL,
      hubSearchUrl: `${MANUAL_HUB_URL}?q=${encodeURIComponent(game.titleKr)}`,
      description: '사용자 지정 전용 참조표 링크',
    };
  }

  // 2. Match against registered known manuals (title match first to prevent ID collisions, then BGG/Boardlife IDs)
  const normKr = cleanTitle(game.titleKr);
  const normEn = cleanTitle(game.titleEn);

  const matchesTitle = (m: ManualEntry) =>
    m.matchTitles.some((alias) => {
      const normAlias = cleanTitle(alias);
      if (!normAlias) return false;
      return (
        (normKr.length > 0 && (normKr.includes(normAlias) || normAlias.includes(normKr))) ||
        (normEn.length > 0 && (normEn.includes(normAlias) || normAlias.includes(normEn)))
      );
    });

  const matched =
    KNOWN_MANUALS.find(matchesTitle) ||
    KNOWN_MANUALS.find((m) => Boolean(game.bggId && m.bggIds && m.bggIds.includes(game.bggId))) ||
    KNOWN_MANUALS.find((m) => Boolean(game.boardlifeId && m.boardlifeIds && m.boardlifeIds.includes(game.boardlifeId)));

  if (matched) {
    return {
      hasDedicatedManual: true,
      title: matched.title,
      url: `${MANUAL_BASE_URL}/${matched.file}`,
      aidUrl: matched.aidFile ? `${MANUAL_BASE_URL}/${matched.aidFile}` : undefined,
      hubUrl: MANUAL_HUB_URL,
      hubSearchUrl: `${MANUAL_HUB_URL}?q=${encodeURIComponent(game.titleKr)}`,
      description: matched.description,
    };
  }

  // 3. Fallback: Reference Hub with query search
  return {
    hasDedicatedManual: false,
    title: '보드게임 참조표 모음',
    url: `${MANUAL_HUB_URL}?q=${encodeURIComponent(game.titleKr || game.titleEn || '')}`,
    hubUrl: MANUAL_HUB_URL,
    hubSearchUrl: `${MANUAL_HUB_URL}?q=${encodeURIComponent(game.titleKr || game.titleEn || '')}`,
    description: '참조표 허브에서 관련 규칙 및 참조표 검색',
  };
}
