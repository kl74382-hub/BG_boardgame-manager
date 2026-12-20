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
