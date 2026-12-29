import type { Locale, RhythmPattern, RhythmStep } from '../types';

export type RhythmLabCategory = 'all' | 'strum' | 'pluck' | 'hybrid';

export interface RhythmComparisonPreset {
  id: string;
  category: Exclude<RhythmLabCategory, 'all'>;
  patternAId: string;
  patternBId: string;
  defaultBpm: number;
  defaultStringZone: 'layered' | 'full';
  /** 1-indexed core difference beat (used by "Loop Beat N" shortcut) */
  focusBeat: number;
  /** Optional custom callout displayed when a specific step on Track B or Track A hits */
  callout?: {
    track: 'A' | 'B';
    stepIdx: number;
    text: Record<Locale, string>;
  };
  title: Record<Locale, string>;
  diffBadge: Record<Locale, string>;
  trackABadge: Record<Locale, string>;
  trackBBadge: Record<Locale, string>;
}

export const RHYTHM_COMPARISON_PRESETS: RhythmComparisonPreset[] = [
  // 1. Default Hero Preset — Exact match to the user's original lab prototype
  {
    id: 'front8back16-vs-dotted',
    category: 'strum',
    patternAId: 'strum-16-front8-back16',
    patternBId: 'strum-16-dotted-beat2',
    defaultBpm: 85,
    defaultStringZone: 'layered',
    focusBeat: 2,
    callout: {
      track: 'B',
      stepIdx: 6,
      text: {
        'zh-CN': '第 2 拍后半拍 (2-&)：右手继续向下空挥，不要碰弦！',
        'zh-TW': '第 2 拍後半拍 (2-&)：右手繼續向下空揮，不要碰弦！',
        en: 'Beat 2 offbeat (2-&): Keep swinging down through the air—do NOT touch the strings!',
        ja: '2拍目の裏 (2-&)：右手はそのまま下に空振り、弦に触れないで！',
        ko: '2박 뒷박 (2-&): 오른손은 그대로 아래로 허공 스윙—줄을 치지 마세요!',
      },
    },
    title: {
      'zh-CN': '前八后十六 vs 第 2 拍前附点',
      'zh-TW': '前八後十六 vs 第 2 拍前附點',
      en: '8th + Two 16ths vs Dotted 8th (Beat 2)',
      ja: '8分＋16分×2 vs 2拍目付点8分',
      ko: '8분+16분×2 vs 2박 점8분음표',
    },
    diffBadge: {
      'zh-CN': '核心差异：第 2 拍 2-& 实下 vs 空下',
      'zh-TW': '核心差異：第 2 拍 2-& 實下 vs 空下',
      en: 'Key Diff: Beat 2 (2-&) Real Down vs Ghost Down',
      ja: '核心の差：2拍目 2-& 実ストローク vs 空振り',
      ko: '핵심 차이: 2박 2-& 다운 스트로크 vs 헛스트로크',
    },
    trackABadge: {
      'zh-CN': '每小节 10 下实扫 · 推动感强',
      'zh-TW': '每小節 10 下實刷 · 推動感強',
      en: '10 strums/bar · Driving push',
      ja: '1小節10回・推進力重視',
      ko: '마디당 10회 · 추진감 강함',
    },
    trackBBadge: {
      'zh-CN': '每小节 9 下实扫 · 弹性呼吸感',
      'zh-TW': '每小節 9 下實刷 · 彈性呼吸感',
      en: '9 strums/bar · Bouncy breathing room',
      ja: '1小節9回・弾むグルーヴ感',
      ko: '마디당 9회 · 탄력적인 호흡감',
    },
  },
  // 2. Pop 8th vs Universal Folk (the famous Beat 3 ghost down!)
  {
    id: 'pop8-vs-folk-universal',
    category: 'strum',
    patternAId: 'pop-eighth',
    patternBId: 'folk-universal',
    defaultBpm: 84,
    defaultStringZone: 'layered',
    focusBeat: 3,
    callout: {
      track: 'B',
      stepIdx: 4,
      text: {
        'zh-CN': '第 3 拍正拍：右手向下空挥不碰弦，拉出民谣万能扫弦的灵魂切分！',
        'zh-TW': '第 3 拍正拍：右手向下空揮不碰弦，拉出民謠萬能刷弦的靈魂切分！',
        en: 'Beat 3 downbeat: Ghost down-swing over the strings—the signature folk syncopation!',
        ja: '3拍目表：弦を弾かずに下へ空振り！定番フォークのシンコペーションの核！',
        ko: '3박 정박: 줄을 치지 않고 아래로 허공 스윙—포크 싱코페이션의 핵심!',
      },
    },
    title: {
      'zh-CN': '八分满扫推拍 vs 民谣万能扫弦',
      'zh-TW': '八分滿刷推拍 vs 民謠萬能刷弦',
      en: 'Full 8th Drive vs Universal Folk',
      ja: '8ビート・フルストローク vs 定番フォーク',
      ko: '8비트 풀 드라이브 vs 만능 포크',
    },
    diffBadge: {
      'zh-CN': '核心差异：第 1-& 与第 3 拍空扫留白',
      'zh-TW': '核心差異：第 1-& 與第 3 拍空刷留白',
      en: 'Key Diff: Beat 1-& & Beat 3 Ghost Swings',
      ja: '核心の差：1拍裏＆3拍表の空振り',
      ko: '핵심 차이: 1-& 및 3박 허공 스윙',
    },
    trackABadge: {
      'zh-CN': '8 下满扫 · 稳定直线推进',
      'zh-TW': '8 下滿刷 · 穩定直線推進',
      en: '8 strums · Straight driving pulse',
      ja: '8回フル・直線的な推進',
      ko: '8회 풀 · 직선적 추진감',
    },
    trackBBadge: {
      'zh-CN': '6 下切分 · 第 3 拍空下弹性',
      'zh-TW': '6 下切分 · 第 3 拍空下彈性',
      en: '6 strums · Beat 3 ghost syncopation',
      ja: '6回シンコペーション・軽快',
      ko: '6회 싱코페이션 · 3박 허공 탄력',
    },
  },
  // 3. Universal Folk vs Percussive Chuck Funk
  {
    id: 'folk-vs-chuck',
    category: 'strum',
    patternAId: 'folk-universal',
    patternBId: 'chuck-funk',
    defaultBpm: 90,
    defaultStringZone: 'layered',
    focusBeat: 2,
    callout: {
      track: 'B',
      stepIdx: 2,
      text: {
        'zh-CN': '第 2 / 4 拍切音 (×)：大鱼际落弦瞬间下扫制音，制造小军鼓打击感！',
        'zh-TW': '第 2 / 4 拍切音 (×)：大魚際落弦瞬間下刷制音，製造小軍鼓打擊感！',
        en: 'Beats 2 & 4 Chuck (×): Mute with palm heel as you strum down for a crisp snare snap!',
        ja: '2・4拍目カッティング (×)：手刀でミュートしながら下へ弾きスネア感を演出！',
        ko: '2·4박 커팅 (×): 손바닥 날로 뮤트하며 다운 스트로크해 스네어 타격감 연출!',
      },
    },
    title: {
      'zh-CN': '民谣开放延音 vs 切音律动 (×)',
      'zh-TW': '民謠開放延音 vs 切音律動 (×)',
      en: 'Open Folk Strum vs Percussive Chuck',
      ja: '開放フォーク vs カッティング (×)',
      ko: '오픈 포크 vs 퍼커시브 커팅 (×)',
    },
    diffBadge: {
      'zh-CN': '核心差异：第 2 / 4 拍延音 vs 切音 ×',
      'zh-TW': '核心差異：第 2 / 4 拍延音 vs 切音 ×',
      en: 'Key Diff: Beats 2 & 4 Ring vs Muted Chuck ×',
      ja: '核心の差：2・4拍の響き vs ミュート ×',
      ko: '핵심 차이: 2·4박 울림 vs 뮤트 커팅 ×',
    },
    trackABadge: {
      'zh-CN': '全开放共鸣 · 温暖抒情',
      'zh-TW': '全開放共鳴 · 溫暖抒情',
      en: 'Open resonance · Warm & lyrical',
      ja: '開放響き・温かみのある伴奏',
      ko: '오픈 공명 · 따뜻한 서정미',
    },
    trackBBadge: {
      'zh-CN': '2/4 拍切音 × · 节奏律动感强',
      'zh-TW': '2/4 拍切音 × · 節奏律動感強',
      en: 'Beats 2 & 4 chuck × · Groovy backbeat',
      ja: '2/4拍×・タイトなグルーヴ',
      ko: '2/4박 커팅 × · 강한 백비트 그루브',
    },
  },
  // 4. Quarter Strum vs Ballad Push
  {
    id: 'quarter-vs-ballad-push',
    category: 'strum',
    patternAId: 'quarter-strum',
    patternBId: 'ballad-push',
    defaultBpm: 80,
    defaultStringZone: 'layered',
    focusBeat: 3,
    title: {
      'zh-CN': '四分基础扫弦 vs 抒情推进扫弦',
      'zh-TW': '四分基礎刷弦 vs 抒情推進刷弦',
      en: 'Quarter Strum vs Ballad Push',
      ja: '4分基礎 vs バラード推進',
      ko: '4분 기본 vs 발라드 푸시',
    },
    diffBadge: {
      'zh-CN': '核心差异：后半小节加入反拍上扫推进',
      'zh-TW': '核心差異：後半小節加入反拍上刷推進',
      en: 'Key Diff: Added upstrokes on Beats 3 & 4',
      ja: '核心の差：後半3・4拍にアップ追加',
      ko: '핵심 차이: 3·4박 업스트로크 추가로 추진',
    },
    trackABadge: {
      'zh-CN': '纯四分下扫 · 极简稳拍',
      'zh-TW': '純四分下刷 · 極簡穩拍',
      en: '4 downstrokes · Minimalist pulse',
      ja: '4回ダウン・シンプル基礎',
      ko: '4회 다운 · 미니멀 기초 박자',
    },
    trackBBadge: {
      'zh-CN': '前松后紧 · 段落情绪递进',
      'zh-TW': '前鬆後緊 · 段落情緒遞進',
      en: 'Spacious → driving build-up',
      ja: '前半ゆったり→後半盛り上げ',
      ko: '전반 여유 → 후반 감정 고조',
    },
  },
  // 5. 8th Ballad Push vs 16th Front-8 Back-16 (auto-aligned 16-step!)
  {
    id: 'ballad8-vs-strum16',
    category: 'strum',
    patternAId: 'ballad-push',
    patternBId: 'strum-16-front8-back16',
    defaultBpm: 82,
    defaultStringZone: 'layered',
    focusBeat: 2,
    title: {
      'zh-CN': '八分抒情推进 vs 十六分细密扫弦',
      'zh-TW': '八分抒情推進 vs 十六分細密刷弦',
      en: '8th Ballad Push vs 16th Groove',
      ja: '8分バラード vs 16分ストローク',
      ko: '8분 발라드 푸시 vs 16분 그루브',
    },
    diffBadge: {
      'zh-CN': '核心差异：八分骨架升级十六分律动',
      'zh-TW': '核心差異：八分骨架升級十六分律動',
      en: 'Key Diff: Upgrading 8th pulse to 16th subdivision',
      ja: '核心の差：8分から16分細分化へ進化',
      ko: '핵심 차이: 8분 골격에서 16분 세분화로 업그레이드',
    },
    trackABadge: {
      'zh-CN': '8 分宽广呼吸 · 适合主歌/预副歌',
      'zh-TW': '8 分寬廣呼吸 · 適合主歌/預副歌',
      en: '8th-note feel · Verse / Pre-chorus',
      ja: '8分音符・A/Bメロ向け',
      ko: '8분 느낌 · 벌스/프리코러스',
    },
    trackBBadge: {
      'zh-CN': '16 分 10 下实扫 · 副歌高潮推动',
      'zh-TW': '16 分 10 下實刷 · 副歌高潮推動',
      en: '16th-note 10 strums · Chorus energy',
      ja: '16分10回・サビの疾走感',
      ko: '16분 10회 · 코러스 고조감',
    },
  },
  // 6. Classic 53231323 vs Ballad Wave 53212323
  {
    id: 'classic-arp-vs-ballad-arp',
    category: 'pluck',
    patternAId: 'classic-arp',
    patternBId: 'ballad-arp',
    defaultBpm: 76,
    defaultStringZone: 'full',
    focusBeat: 2,
    title: {
      'zh-CN': '经典 53231323 vs 抒情折返 53212323',
      'zh-TW': '經典 53231323 vs 抒情折返 53212323',
      en: 'Classic 53231323 vs Ballad Wave',
      ja: '定番 53231323 vs バラード往復',
      ko: '클래식 53231323 vs 발라드 왕복',
    },
    diffBadge: {
      'zh-CN': '核心差异：最高音 1 弦落点（第 3 拍 vs 第 2-&）',
      'zh-TW': '核心差異：最高音 1 弦落點（第 3 拍 vs 第 2-&）',
      en: 'Key Diff: High 1st-string peak (Beat 3 vs Beat 2-&)',
      ja: '核心の差：1弦頂点の位置（3拍表 vs 2拍裏）',
      ko: '핵심 차이: 1번줄 최고음 위치 (3박 vs 2-&)',
    },
    trackABadge: {
      'zh-CN': '以 3 弦为轴心交替 · 方正稳定',
      'zh-TW': '以 3 弦為軸心交替 · 方正穩定',
      en: 'Pivots around 3rd string · Balanced',
      ja: '3弦を軸に往復・安定感',
      ko: '3번줄 축 교대 · 안정적 구조',
    },
    trackBBadge: {
      'zh-CN': '波浪上行折返 · 旋律起伏柔和',
      'zh-TW': '波浪上行折返 · 旋律起伏柔和',
      en: 'Smooth ascending/descending wave',
      ja: '波型の上下行・メロディアス',
      ko: '물결형 상하행 · 부드러운 선율감',
    },
  },
  // 7. Classic Arp vs Dyad Pinch Arp
  {
    id: 'classic-arp-vs-dyad',
    category: 'pluck',
    patternAId: 'classic-arp',
    patternBId: 'dyad-pinch-arp',
    defaultBpm: 78,
    defaultStringZone: 'full',
    focusBeat: 2,
    title: {
      'zh-CN': '单音经典分解 vs 柱式双音抓弦',
      'zh-TW': '單音經典分解 vs 柱式雙音抓弦',
      en: 'Single-Note Arp vs Dyad Pinch',
      ja: '単音アルペジオ vs 2音同時つま弾き',
      ko: '단음 아르페지오 vs 더블스톱 동시 뜯기',
    },
    diffBadge: {
      'zh-CN': '核心差异：第 2 / 4 拍 1+2 弦同时抓响',
      'zh-TW': '核心差異：第 2 / 4 拍 1+2 弦同時抓響',
      en: 'Key Diff: Simultaneous 1+2 string pinch on Beats 2 & 4',
      ja: '核心の差：2・4拍目で1+2弦同時ピッキング',
      ko: '핵심 차이: 2·4박 1+2번줄 동시 뜯기',
    },
    trackABadge: {
      'zh-CN': '纯单音线条 · 细腻通透',
      'zh-TW': '純單音線條 · 細膩通透',
      en: 'Pure single notes · Clean & airy',
      ja: '単音ライン・繊細で透明感',
      ko: '순수 단음 라인 · 섬세하고 맑음',
    },
    trackBBadge: {
      'zh-CN': '双音柱式伴奏 · 律动饱满扎实',
      'zh-TW': '雙音柱式伴奏 · 律動飽滿紮實',
      en: 'Dyad pinch · Rich harmonic punch',
      ja: '和音つま弾き・厚みのある伴奏',
      ko: '화음 뜯기 · 풍성한 반주감',
    },
  },
  // 8. Classic Arp vs Beat-1 Thumb+1st Pinch
  {
    id: 'classic-arp-vs-thumb-pinch',
    category: 'pluck',
    patternAId: 'classic-arp',
    patternBId: 'arp-thumb-pinch',
    defaultBpm: 76,
    defaultStringZone: 'full',
    focusBeat: 1,
    title: {
      'zh-CN': '单根音起手 vs 第 1 拍双弦抓响',
      'zh-TW': '單根音起手 vs 第 1 拍雙弦抓響',
      en: 'Bass Solo Entry vs Beat-1 Pinch (Bass+1)',
      ja: 'ルート単音開始 vs 1拍目ベース+1弦同時',
      ko: '단음 근음 시작 vs 1박 근음+1현 동시',
    },
    diffBadge: {
      'zh-CN': '核心差异：第 1 拍 根音单拨 vs 根+1 齐响',
      'zh-TW': '核心差異：第 1 拍 根音單撥 vs 根+1 齊響',
      en: 'Key Diff: Beat 1 Bass only vs Bass + 1st string pinch',
      ja: '核心の差：1拍目 ベース単音 vs ベース+1弦同時',
      ko: '핵심 차이: 1박 근음 단음 vs 근음+1현 동시',
    },
    trackABadge: {
      'zh-CN': '低音先行 · 循序铺垫',
      'zh-TW': '低音先行 · 循序鋪墊',
      en: 'Bass-first entry · Gentle build',
      ja: '低音から静かに入る定番',
      ko: '저음 선행 · 차분한 전개',
    },
    trackBBadge: {
      'zh-CN': 'P+a 同抓首拍 · 瞬间点亮和弦色彩',
      'zh-TW': 'P+a 同抓首拍 · 瞬間點亮和弦色彩',
      en: 'P+a beat-1 pinch · Instant chord sparkle',
      ja: 'P+a同時弾き・和音の彩りを強調',
      ko: 'P+a 첫박 동시 · 코드 색채 즉시 강조',
    },
  },
  // 9. Flowing 8th Arp vs 16th Folk Arp
  {
    id: 'flowing-arp-vs-arp16',
    category: 'pluck',
    patternAId: 'flowing-asc-arp',
    patternBId: 'arp-16-folk',
    defaultBpm: 70,
    defaultStringZone: 'full',
    focusBeat: 2,
    title: {
      'zh-CN': '八分流动分解 vs 十六分细密分解',
      'zh-TW': '八分流動分解 vs 十六分細密分解',
      en: '8th Flowing Arp vs 16th Double-Time Arp',
      ja: '8分流れるアルペジオ vs 16分アルペジオ',
      ko: '8분 플로잉 vs 16비트 아르페지오',
    },
    diffBadge: {
      'zh-CN': '核心差异：八分舒缓 vs 十六分双倍颗粒感',
      'zh-TW': '核心差異：八分舒緩 vs 十六分雙倍顆粒感',
      en: 'Key Diff: 8th calm flow vs 16th shimmering density',
      ja: '核心の差：8分の余裕 vs 16分の緻密な粒立ち',
      ko: '핵심 차이: 8분 여유로움 vs 16분 촘촘한 입자감',
    },
    trackABadge: {
      'zh-CN': '每小节 8 音 · 宽广抒情',
      'zh-TW': '每小節 8 音 · 寬廣抒情',
      en: '8 notes/bar · Spacious ballad',
      ja: '1小節8音・ゆったり抒情',
      ko: '마디당 8음 · 여유로운 발라드',
    },
    trackBBadge: {
      'zh-CN': '每小节 16 音 · 流水般丝滑密集',
      'zh-TW': '每小節 16 音 · 流水般絲滑密集',
      en: '16 notes/bar · Flowing silk texture',
      ja: '1小節16音・流れるような密度',
      ko: '마디당 16음 · 물 흐르는 밀도',
    },
  },
  // 10. Waltz 3/4 Arp vs 6/8 Blues Arp (6-step compound comparison)
  {
    id: 'waltz34-vs-blues68',
    category: 'pluck',
    patternAId: 'waltz-34-arp',
    patternBId: 'blues-68-arp',
    defaultBpm: 84,
    defaultStringZone: 'full',
    focusBeat: 1,
    title: {
      'zh-CN': '华尔兹 3/4 分解 vs 6/8 蓝调分解',
      'zh-TW': '華爾滋 3/4 分解 vs 6/8 藍調分解',
      en: 'Waltz 3/4 Arp vs 6/8 Blues Arp',
      ja: 'ワルツ 3/4 アルペジオ vs 6/8 ブルース',
      ko: '왈츠 3/4 아르페지오 vs 6/8 블루스',
    },
    diffBadge: {
      'zh-CN': '核心差异：3弦起音 vs 4弦起音逐弦上行',
      'zh-TW': '核心差異：3弦起音 vs 4弦起音逐弦上行',
      en: 'Key Diff: 3rd-string start vs 4th-string full climb',
      ja: '核心の差：3弦開始 vs 4弦からの順次上昇',
      ko: '핵심 차이: 3번줄 시작 vs 4번줄 순차 상행',
    },
    trackABadge: {
      'zh-CN': '根-3-2-1-2-3 · 轻盈三拍子圆舞曲',
      'zh-TW': '根-3-2-1-2-3 · 輕盈三拍子圓舞曲',
      en: 'B-3-2-1-2-3 · Light waltz sway',
      ja: 'B-3-2-1-2-3・軽やかなワルツ',
      ko: '근-3-2-1-2-3 · 경쾌한 왈츠',
    },
    trackBBadge: {
      'zh-CN': '根-4-3-2-1-2 · 厚实中低音摇曳感',
      'zh-TW': '根-4-3-2-1-2 · 厚實中低音搖曳感',
      en: 'B-4-3-2-1-2 · Deep 6/8 blues sway',
      ja: 'B-4-3-2-1-2・重厚な6/8揺れ',
      ko: '근-4-3-2-1-2 · 묵직한 6/8 스웨이',
    },
  },
  // 11. Hybrid: Verse Arp vs Chorus Folk Strum (4/4)
  {
    id: 'verse-arp-vs-chorus-strum',
    category: 'hybrid',
    patternAId: 'classic-arp',
    patternBId: 'folk-universal',
    defaultBpm: 82,
    defaultStringZone: 'layered',
    focusBeat: 3,
    title: {
      'zh-CN': '主歌分解 5323 vs 副歌万能扫弦',
      'zh-TW': '主歌分解 5323 vs 副歌萬能刷弦',
      en: 'Verse Arpeggio vs Chorus Folk Strum',
      ja: 'Aメロ・アルペジオ vs サビ定番フォーク',
      ko: '벌스 아르페지오 vs 코러스 만능 포크',
    },
    diffBadge: {
      'zh-CN': '实战衔接：同一 4/4 拍分解转扫弦切换',
      'zh-TW': '實戰銜接：同一 4/4 拍分解轉刷弦切換',
      en: 'Song Transition: Seamless 4/4 Pluck → Strum switch',
      ja: '実践繋ぎ：4/4 アルペジオ→ストローク切替',
      ko: '실전 연결: 4/4 아르페지오 → 스트로크 전환',
    },
    trackABadge: {
      'zh-CN': '主歌静谧分解 · 指尖控制',
      'zh-TW': '主歌靜謐分解 · 指尖控制',
      en: 'Verse arpeggio · Delicate finger control',
      ja: 'Aメロ・繊細なアルペジオ',
      ko: '벌스 아르페지오 · 섬세한 핑거링',
    },
    trackBBadge: {
      'zh-CN': '副歌扫弦爆发 · 律动瞬间打开',
      'zh-TW': '副歌刷弦爆發 · 律動瞬間打開',
      en: 'Chorus strum · Dynamic energy lift',
      ja: 'サビストローク・一気に広がる響き',
      ko: '코러스 스트로크 · 다이나믹 확장',
    },
  },
  // 12. Hybrid: Waltz 3/4 Arp vs Waltz 3/4 Strum
  {
    id: 'waltz-arp-vs-waltz-strum',
    category: 'hybrid',
    patternAId: 'waltz-34-arp',
    patternBId: 'waltz-34-strum',
    defaultBpm: 92,
    defaultStringZone: 'layered',
    focusBeat: 2,
    title: {
      'zh-CN': '华尔兹 3/4 分解 vs 3/4 扫弦',
      'zh-TW': '華爾滋 3/4 分解 vs 3/4 刷弦',
      en: 'Waltz 3/4 Arp vs 3/4 Strum',
      ja: 'ワルツ 3/4 アルペジオ vs ストローク',
      ko: '왈츠 3/4 아르페지오 vs 스트로크',
    },
    diffBadge: {
      'zh-CN': '实战衔接：三拍子主歌分解转副歌扫弦',
      'zh-TW': '實戰銜接：三拍子主歌分解轉副歌刷弦',
      en: 'Song Transition: 3/4 Verse Arp → Chorus Strum',
      ja: '実践繋ぎ：3拍子 アルペジオ→ストローク',
      ko: '실전 연결: 3박자 벌스 아르페지오 → 스트로크',
    },
    trackABadge: {
      'zh-CN': '3/4 轻柔分解 · 根-3-2-1-2-3',
      'zh-TW': '3/4 輕柔分解 · 根-3-2-1-2-3',
      en: '3/4 Arpeggio · Gentle sway',
      ja: '3/4 繊細アルペジオ',
      ko: '3/4 부드러운 아르페지오',
    },
    trackBBadge: {
      'zh-CN': '3/4 弹性扫弦 · 咚 · 哒擦 哒擦',
      'zh-TW': '3/4 彈性刷弦 · 咚 · 噠擦 噠擦',
      en: '3/4 Strum · Boom - chik-a chik-a',
      ja: '3/4 ストローク・ズンチャチャ',
      ko: '3/4 스트로크 · 쿵 짝짜 짝짜',
    },
  },
];

export interface AlignedLabStep {
  stepIdx: number;
  step: RhythmStep;
  /** Physical right-hand swing direction for strumming ('D' | 'U') */
  swingDir: 'D' | 'U';
  /** True when this step was inserted as a silent 16th-note filler while aligning an 8-step pattern to 16 steps */
  isFillerRest: boolean;
}

export function getCompatibilityGroup(pattern: RhythmPattern): '4/4' | '6-step' {
  return pattern.timeSignature === '4/4' ? '4/4' : '6-step';
}

export function getAlignedGridLength(patA: RhythmPattern, patB: RhythmPattern): number {
  if (patA.steps.length === patB.steps.length) return patA.steps.length;
  if (patA.timeSignature === '4/4' && patB.timeSignature === '4/4') return 16;
  return patA.steps.length;
}

export function getStepsPerBeatForGrid(gridLen: number, patA: RhythmPattern, patB: RhythmPattern): number {
  if (gridLen === 16) return 4;
  if (gridLen === 8) return 2;
  if (patA.timeSignature === '6/8' && patB.timeSignature === '6/8') return 3;
  return 2; // 3/4: 3 beats of 2 steps
}

export function getBeatCountForGrid(gridLen: number, stepsPerBeat: number): number {
  return Math.max(1, Math.round(gridLen / stepsPerBeat));
}

export function getGridStepLabels(gridLen: number, isCompound68: boolean): string[] {
  if (gridLen === 16) {
    return ['1', 'e', '&', 'a', '2', 'e', '&', 'a', '3', 'e', '&', 'a', '4', 'e', '&', 'a'];
  }
  if (gridLen === 8) {
    return ['1', '&', '2', '&', '3', '&', '4', '&'];
  }
  if (isCompound68) {
    return ['1', '2', '3', '4', '5', '6'];
  }
  return ['1', '&', '2', '&', '3', '&'];
}

export function alignPatternToGrid(pattern: RhythmPattern, targetLen: number): AlignedLabStep[] {
  if (pattern.steps.length === targetLen) {
    return pattern.steps.map((step, idx) => {
      const swingDir: 'D' | 'U' =
        step.type === 'rest'
          ? step.ghostDir ?? (idx % 2 === 0 ? 'D' : 'U')
          : step.economyDir === 'U'
            ? 'U'
            : 'D';
      return { stepIdx: idx, step, swingDir, isFillerRest: false };
    });
  }

  // Upscale 8-step 4/4 pattern onto a 16-step grid (even indices hold the 8th-note steps)
  if (pattern.steps.length === 8 && targetLen === 16) {
    const out: AlignedLabStep[] = [];
    for (let i = 0; i < 8; i++) {
      const src = pattern.steps[i];
      const swingDir: 'D' | 'U' =
        src.type === 'rest'
          ? src.ghostDir ?? (i % 2 === 0 ? 'D' : 'U')
          : src.economyDir === 'U'
            ? 'U'
            : 'D';
      out.push({ stepIdx: i * 2, step: src, swingDir, isFillerRest: false });
      out.push({
        stepIdx: i * 2 + 1,
        step: {
          label: i % 2 === 0 ? 'e' : 'a',
          type: 'rest',
          economyDir: 'rest',
          alternateDir: 'rest',
          ghostDir: 'U',
        },
        swingDir: 'U',
        isFillerRest: true,
      });
    }
    return out;
  }

  // Fallback: pad or slice safely
  const out: AlignedLabStep[] = [];
  for (let i = 0; i < targetLen; i++) {
    const src = pattern.steps[i];
    if (src) {
      out.push({
        stepIdx: i,
        step: src,
        swingDir: src.economyDir === 'U' ? 'U' : 'D',
        isFillerRest: false,
      });
    } else {
      out.push({
        stepIdx: i,
        step: { label: '·', type: 'rest', economyDir: 'rest', alternateDir: 'rest', ghostDir: i % 2 === 0 ? 'D' : 'U' },
        swingDir: i % 2 === 0 ? 'D' : 'U',
        isFillerRest: true,
      });
    }
  }
  return out;
}

function getStepSignature(aligned: AlignedLabStep): string {
  const s = aligned.step;
  if (s.type === 'rest') return 'rest';
  if (s.type === 'mute') return 'mute';
  if (s.type === 'strum') return `strum:${s.economyDir}`;
  if (s.type === 'pluck') {
    const targets = s.pluckTargets && s.pluckTargets.length > 0
      ? [...s.pluckTargets].map(String).sort().join('+')
      : String(s.pluckTarget ?? 'bass');
    return `pluck:${targets}`;
  }
  return 'other';
}

export function computeDiffSteps(alignedA: AlignedLabStep[], alignedB: AlignedLabStep[]): Set<number> {
  const diff = new Set<number>();
  const len = Math.min(alignedA.length, alignedB.length);
  for (let i = 0; i < len; i++) {
    if (getStepSignature(alignedA[i]) !== getStepSignature(alignedB[i])) {
      diff.add(i);
    }
  }
  return diff;
}

export interface MnemonicChip {
  text: string;
  steps: number[];
  isDiff?: boolean;
  isKeyGhost?: boolean;
  sep?: boolean;
}

/** Build synced mnemonic chips per beat for both Strumming and Plucking patterns */
export function buildMnemonicChips(
  aligned: AlignedLabStep[],
  category: 'strum' | 'pluck',
  stepsPerBeat: number,
  diffSteps: Set<number>,
  locale: Locale
): MnemonicChip[] {
  const chips: MnemonicChip[] = [];
  const beatCount = Math.max(1, Math.round(aligned.length / stepsPerBeat));

  const strumAccentWord = locale === 'en' ? 'BOOM' : locale === 'ja' ? 'ドン' : locale === 'ko' ? '쿵' : '咚';
  const strumDownWord = locale === 'en' ? 'da' : locale === 'ja' ? 'ジャ' : locale === 'ko' ? '따' : '哒';
  const strumUpWord = locale === 'en' ? 'ka' : locale === 'ja' ? 'カ' : locale === 'ko' ? '짜' : '擦';
  const muteWord = locale === 'en' ? 'chk' : locale === 'ja' ? 'チャ' : locale === 'ko' ? '착' : '切';
  const bassWord = locale === 'en' ? 'B' : locale === 'ja' ? 'B' : locale === 'ko' ? '근' : '根';

  for (let b = 0; b < beatCount; b++) {
    if (b > 0) chips.push({ text: '|', steps: [], sep: true });
    const start = b * stepsPerBeat;
    const end = Math.min(aligned.length, start + stepsPerBeat);

    if (category === 'strum') {
      // Group sustain rests cleanly (just like the original 咚 — | 哒 哒 擦 / 咚 — | 哒 — 擦)
      let i = start;
      while (i < end) {
        const cur = aligned[i];
        const s = cur.step;
        if (s.type !== 'rest') {
          const groupedSteps = [i];
          // Absorb immediately following non-diff silent filler rest (like 'e' in 16th beat)
          if (i + 1 < end && aligned[i + 1].step.type === 'rest' && !diffSteps.has(i + 1)) {
            groupedSteps.push(i + 1);
            i += 2;
          } else {
            i += 1;
          }
          const word =
            s.type === 'mute'
              ? muteWord
              : s.economyDir === 'U'
                ? strumUpWord
                : s.accent && b === 0
                  ? strumAccentWord
                  : strumDownWord;
          chips.push({
            text: word,
            steps: groupedSteps,
            isDiff: groupedSteps.some((idx) => diffSteps.has(idx)),
          });
        } else {
          // Rest chip (—): keep diff rest isolated as its own highlighted chip!
          if (diffSteps.has(i)) {
            chips.push({
              text: '—',
              steps: [i],
              isDiff: true,
              isKeyGhost: true,
            });
            i += 1;
          } else {
            const restSteps = [i];
            i += 1;
            while (i < end && aligned[i].step.type === 'rest' && !diffSteps.has(i)) {
              restSteps.push(i);
              i += 1;
            }
            chips.push({
              text: '—',
              steps: restSteps,
            });
          }
        }
      }
    } else {
      // Arpeggio / Plucking: show concise string sequence per beat
      for (let i = start; i < end; i++) {
        const cur = aligned[i];
        if (cur.isFillerRest) continue;
        const s = cur.step;
        let text = '·';
        if (s.type === 'pluck') {
          if (s.pluckTargets && s.pluckTargets.length > 0) {
            text = s.pluckTargets
              .map((t) => (t === 'bass' ? bassWord : String(t)))
              .join('+');
          } else if (s.pluckTarget === 'bass') {
            text = bassWord;
          } else if (s.pluckTarget) {
            text = String(s.pluckTarget);
          }
        }
        const steps = [i];
        if (i + 1 < end && aligned[i + 1].isFillerRest) {
          steps.push(i + 1);
        }
        chips.push({
          text,
          steps,
          isDiff: diffSteps.has(i),
        });
      }
    }
  }

  return chips;
}
