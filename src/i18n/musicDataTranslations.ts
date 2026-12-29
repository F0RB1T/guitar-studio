import type {
  CagedShapeId,
  FingerActionKey,
  FingerId,
  HarmonicFunction,
  Locale,
  ScalePracticeModule,
  TransitionAnalysis,
} from '../types';
import { stringIdxToNumber } from '../data/musicTheory';

export type StepTagKey =
  | 'up'
  | 'down'
  | 'thirdsUp'
  | 'thirdsDown'
  | 'pentatonicDemo'
  | 'manualAudition';

export const FINGER_NAMES_I18N: Record<Locale, Record<FingerId, string>> = {
  'zh-CN': { 1: '食指', 2: '中指', 3: '无名指', 4: '小指', T: '大拇指' },
  'zh-TW': { 1: '食指', 2: '中指', 3: '無名指', 4: '小指', T: '大拇指' },
  en: { 1: 'Index', 2: 'Middle', 3: 'Ring', 4: 'Pinky', T: 'Thumb' },
  ja: { 1: '人差し指', 2: '中指', 3: '薬指', 4: '小指', T: '親指' },
  ko: { 1: '검지', 2: '중지', 3: '약지', 4: '소지', T: '엄지' },
};

export const HARMONIC_FUNC_I18N: Record<Locale, Record<HarmonicFunction, string>> = {
  'zh-CN': { tonic: '主功能', subdominant: '下属功能', dominant: '属功能', borrowed: '色彩借用' },
  'zh-TW': { tonic: '主功能', subdominant: '下屬功能', dominant: '屬功能', borrowed: '色彩借用' },
  en: { tonic: 'Tonic', subdominant: 'Subdominant', dominant: 'Dominant', borrowed: 'Borrowed' },
  ja: { tonic: 'トニック', subdominant: 'サブドミナント', dominant: 'ドミナント', borrowed: '借用和音' },
  ko: { tonic: '토닉', subdominant: '서브도미넌트', dominant: '도미넌트', borrowed: '차용 화음' },
};

export const ACTION_LABELS_I18N: Record<Locale, Record<FingerActionKey, string>> = {
  'zh-CN': {
    anchorKeep: '锚点保留',
    anchorAdjust: '锚点微调',
    slide: '同弦滑移',
    jump: '换弦落位',
    lift: '抬起放松',
    place: '落指按弦',
    cross: '交叉换弦',
  },
  'zh-TW': {
    anchorKeep: '錨點保留',
    anchorAdjust: '錨點微調',
    slide: '同弦滑移',
    jump: '換弦落位',
    lift: '抬起放鬆',
    place: '落指按弦',
    cross: '交叉換弦',
  },
  en: {
    anchorKeep: 'Anchor',
    anchorAdjust: 'Anchor Shift',
    slide: 'Slide',
    jump: 'String Shift',
    lift: 'Lift',
    place: 'Place',
    cross: 'Crossover',
  },
  ja: {
    anchorKeep: '軸指キープ',
    anchorAdjust: '軸指微調整',
    slide: '同弦スライド',
    jump: '弦移動',
    lift: '離す',
    place: '押弦',
    cross: '交差移動',
  },
  ko: {
    anchorKeep: '앵커 유지',
    anchorAdjust: '앵커 미세조정',
    slide: '동일현 슬라이드',
    jump: '현 이동',
    lift: '떼기',
    place: '누르기',
    cross: '교차 이동',
  },
};

export const STEP_TAG_I18N: Record<Locale, Record<StepTagKey, string>> = {
  'zh-CN': {
    up: '上行',
    down: '下行',
    thirdsUp: '上行三度',
    thirdsDown: '下行三度',
    pentatonicDemo: '五声乐句示范',
    manualAudition: '手动试音',
  },
  'zh-TW': {
    up: '上行',
    down: '下行',
    thirdsUp: '上行三度',
    thirdsDown: '下行三度',
    pentatonicDemo: '五聲樂句示範',
    manualAudition: '手動試音',
  },
  en: {
    up: 'Ascending',
    down: 'Descending',
    thirdsUp: 'Asc. Thirds',
    thirdsDown: 'Desc. Thirds',
    pentatonicDemo: 'Pentatonic Lick',
    manualAudition: 'Audition',
  },
  ja: {
    up: '上行',
    down: '下行',
    thirdsUp: '上行3度',
    thirdsDown: '下行3度',
    pentatonicDemo: 'ペンタフレーズ',
    manualAudition: '手動試聴',
  },
  ko: {
    up: '상행',
    down: '하행',
    thirdsUp: '상행 3도',
    thirdsDown: '하행 3도',
    pentatonicDemo: '펜타토닉 프레이즈',
    manualAudition: '수동 시연',
  },
};

export const BORROWED_DEGREE_LABEL: Record<Locale, string> = {
  'zh-CN': '色',
  'zh-TW': '色',
  en: 'Alt',
  ja: '借',
  ko: '차용',
};

export function formatKeyNameI18n(
  locale: Locale,
  keyId: string,
  mode: 'major' | 'minor',
  naturalLabel = false
): string {
  const displayKey = keyId === 'F#' && mode === 'major' ? 'F#/Gb' : keyId;
  switch (locale) {
    case 'zh-CN':
      return mode === 'major'
        ? `${displayKey} 大调`
        : `${displayKey} ${naturalLabel ? '自然小调' : '小调'}`;
    case 'zh-TW':
      return mode === 'major'
        ? `${displayKey} 大調`
        : `${displayKey} ${naturalLabel ? '自然小調' : '小調'}`;
    case 'en':
      return mode === 'major'
        ? `${displayKey} Major`
        : `${displayKey} ${naturalLabel ? 'Natural Minor' : 'Minor'}`;
    case 'ja':
      return mode === 'major'
        ? `${displayKey} メジャー`
        : `${displayKey} ${naturalLabel ? 'ナチュラルマイナー' : 'マイナー'}`;
    case 'ko':
      return mode === 'major'
        ? `${displayKey} 장조`
        : `${displayKey} ${naturalLabel ? '자연단조' : '단조'}`;
  }
}

export function formatScaleKeyLabelI18n(
  locale: Locale,
  majorName: string,
  relativeMinorName: string
): string {
  switch (locale) {
    case 'zh-CN':
      return `${majorName} 大调 / ${relativeMinorName} 小调`;
    case 'zh-TW':
      return `${majorName} 大調 / ${relativeMinorName} 小調`;
    case 'en':
      return `${majorName} Major / ${relativeMinorName} Minor`;
    case 'ja':
      return `${majorName} メジャー / ${relativeMinorName} マイナー`;
    case 'ko':
      return `${majorName} 장조 / ${relativeMinorName} 단조`;
  }
}

export function formatCapoPlanI18n(
  locale: Locale,
  fingeredKeyShortName: string,
  capoFret: number
): { badgeText: string; reason: string } {
  if (capoFret === 0) {
    switch (locale) {
      case 'zh-CN':
        return {
          badgeText: '原把位零夹',
          reason: `直接使用 ${fingeredKeyShortName} 调开放指法，无需变调夹`,
        };
      case 'zh-TW':
        return {
          badgeText: '原把位零夾',
          reason: `直接使用 ${fingeredKeyShortName} 調開放指法，無需移調夾`,
        };
      case 'en':
        return {
          badgeText: 'Open Position',
          reason: `Play open ${fingeredKeyShortName} chord shapes directly without a capo`,
        };
      case 'ja':
        return {
          badgeText: '開放ポジション',
          reason: `カポなしで ${fingeredKeyShortName} キーの開放フォームをそのまま演奏`,
        };
      case 'ko':
        return {
          badgeText: '개방 포지션',
          reason: `카포 없이 ${fingeredKeyShortName} 키 개방 운지를 그대로 연주`,
        };
    }
  }
  if (capoFret <= 5) {
    switch (locale) {
      case 'zh-CN':
        return {
          badgeText: '黄金把位 1-5品',
          reason: `变调夹夹 ${capoFret} 品，兼顾顺手开放指法与饱满琴体共鸣`,
        };
      case 'zh-TW':
        return {
          badgeText: '黃金把位 1-5格',
          reason: `移調夾夾 ${capoFret} 格，兼顧順手開放指法與飽滿琴體共鳴`,
        };
      case 'en':
        return {
          badgeText: 'Sweet Spot 1–5',
          reason: `Capo on fret ${capoFret} balances effortless open shapes with full body resonance`,
        };
      case 'ja':
        return {
          badgeText: '黄金ポジション 1–5F',
          reason: `カポ ${capoFret}F で弾きやすい開放フォームと豊かなボディ鳴りを両立`,
        };
      case 'ko':
        return {
          badgeText: '황금 구간 1–5F',
          reason: `${capoFret}프렛 카포로 편한 개방 운지와 풍성한 바디 울림을 동시에 확보`,
        };
    }
  }
  if (capoFret <= 8) {
    switch (locale) {
      case 'zh-CN':
        return {
          badgeText: '高把位明亮',
          reason: `夹 ${capoFret} 品品距更窄、音色偏清脆，适合双吉他错位叠录`,
        };
      case 'zh-TW':
        return {
          badgeText: '高把位明亮',
          reason: `夾 ${capoFret} 格格距較窄、音色偏清脆，適合雙吉他錯位疊錄`,
        };
      case 'en':
        return {
          badgeText: 'Bright High Pos.',
          reason: `Capo ${capoFret} offers narrower frets and bright chime—great for layered guitars`,
        };
      case 'ja':
        return {
          badgeText: 'ハイポジション明瞭',
          reason: `カポ ${capoFret}F はフレット幅が狭く煌びやかな音色で、2本目の重ね録りに最適`,
        };
      case 'ko':
        return {
          badgeText: '하이 포지션 청량',
          reason: `${capoFret}프렛은 프렛 간격이 좁고 맑은 톤으로 듀얼 기타 레이어링에 적합`,
        };
    }
  }
  switch (locale) {
    case 'zh-CN':
      return {
        badgeText: '超高把位',
        reason: `夹 ${capoFret} 品音区极高，仅适合特殊清脆铺底`,
      };
    case 'zh-TW':
      return {
        badgeText: '超高把位',
        reason: `夾 ${capoFret} 格音區極高，僅適合特殊清脆鋪底`,
      };
    case 'en':
      return {
        badgeText: 'Ultra High',
        reason: `Capo ${capoFret} sits in a very high register—best reserved for sparkling textures`,
      };
    case 'ja':
      return {
        badgeText: '超ハイポジション',
        reason: `カポ ${capoFret}F は非常に高音域のため、特殊な装飾パート向け`,
      };
    case 'ko':
      return {
        badgeText: '초고음 구간',
        reason: `${capoFret}프렛은 매우 높은 음역대로 특수한 맑은 텍스처 반주에 적합`,
      };
  }
}

export function formatCoachTipI18n(analysis: TransitionAnalysis, locale: Locale): string {
  const fName = (f: FingerId) => FINGER_NAMES_I18N[locale][f];
  const { anchorCount, slideCount, hasCrossOver, isParallelSlide, barreChanges, fingerDetails } =
    analysis;

  if (hasCrossOver) {
    const sep =
      locale === 'zh-CN' || locale === 'zh-TW'
        ? '与'
        : locale === 'ja'
          ? 'と'
          : locale === 'ko'
            ? '와 '
            : ' & ';
    const sepTw = locale === 'zh-TW' ? '與' : sep;
    const names = fingerDetails
      .filter((d) => d.isCrossed)
      .map((d) => fName(d.finger))
      .join(sepTw);
    switch (locale) {
      case 'zh-CN':
        return `注意：${names}发生换弦交叉，容易绊手拖拍！建议切换备用指法变体，或在换指前提前 1/8 拍松压预备。`;
      case 'zh-TW':
        return `注意：${names}發生換弦交叉，容易絆手拖拍！建議切換備用指法變體，或在換指前提前 1/8 拍鬆壓預備。`;
      case 'en':
        return `Watch out: ${names} cross strings during this shift, which easily causes timing drag. Try an alternate voicing or release pressure an eighth-note early.`;
      case 'ja':
        return `注意：${names}の弦移動が交差しており、リズムがもたつきやすい箇所です。別ボイシングへの変更か、8分音符分早めに力を抜く準備が効果的です。`;
      case 'ko':
        return `주의: ${names}의 줄 이동이 교차되어 박자가 밀리기 쉽습니다. 대체 보이싱을 선택하거나 전환 직전 8분음표 앞서 힘을 빼고 준비하세요.`;
    }
  }

  if (isParallelSlide) {
    const slider = fingerDetails.find((d) => d.action === 'slide')!;
    const delta = slider.toPos!.fret - slider.fromPos!.fret;
    const absD = Math.abs(delta);
    switch (locale) {
      case 'zh-CN': {
        const dir = delta > 0 ? `向高把位滑移 +${delta} 品` : `向低把位滑移 ${delta} 品`;
        return `极佳的平行滑移手型！保持整体指架不变，轻微卸力贴弦${dir}即可一步到位。`;
      }
      case 'zh-TW': {
        const dir = delta > 0 ? `向高把位滑移 +${delta} 格` : `向低把位滑移 ${delta} 格`;
        return `極佳的平行滑移手型！保持整體指架不變，輕微卸力貼弦${dir}即可一步到位。`;
      }
      case 'en': {
        const dir = delta > 0 ? `up +${absD} frets` : `down ${absD} frets`;
        return `Ideal parallel slide! Keep the whole hand frame locked, lighten finger pressure slightly, and glide ${dir} in one motion.`;
      }
      case 'ja': {
        const dir = delta > 0 ? `ハイ側へ +${absD} フレット` : `ロー側へ ${absD} フレット`;
        return `理想的な平行スライドです！フォームを崩さず押弦圧を少し緩め、弦に触れたまま${dir}滑らせるだけで移行できます。`;
      }
      case 'ko': {
        const dir = delta > 0 ? `하이 포지션으로 +${absD}프렛` : `로우 포지션으로 ${absD}프렛`;
        return `이상적인 평행 슬라이드입니다! 손 모양을 그대로 유지한 채 힘만 살짝 빼고 줄을 타고 ${dir} 미끄러지듯 이동하세요.`;
      }
    }
  }

  if (anchorCount >= 2) {
    const sep = locale === 'en' ? ', ' : locale === 'ko' ? ', ' : '、';
    const anchors = fingerDetails
      .filter((d) => d.action === 'anchor')
      .map((d) => fName(d.finger))
      .join(sep);
    switch (locale) {
      case 'zh-CN':
        return `拥有 ${anchorCount} 个黄金锚点（${anchors}）！全程死死贴弦做支点，其余手指就近轻落，零顿挫完成过渡。`;
      case 'zh-TW':
        return `擁有 ${anchorCount} 個黃金錨點（${anchors}）！全程緊貼琴弦作支點，其餘手指就近輕落，零頓挫完成過渡。`;
      case 'en':
        return `${anchorCount} golden anchor fingers (${anchors})! Keep them planted as your pivot while the remaining fingers drop effortlessly into place.`;
      case 'ja':
        return `${anchorCount}本の黄金軸指（${anchors}）があります！弦に付けたまま支点にし、残りの指を最短距離で着地させましょう。`;
      case 'ko':
        return `${anchorCount}개의 황금 앵커 손가락(${anchors})이 있습니다! 줄에 단단히 고정해 축으로 삼고 나머지 손가락만 가볍게 옮기세요.`;
    }
  }

  if (anchorCount === 1) {
    const anchor = fingerDetails.find((d) => d.action === 'anchor')!;
    const sNum = stringIdxToNumber(anchor.toPos!.stringIdx);
    const fret = anchor.toPos!.fret;
    switch (locale) {
      case 'zh-CN':
        return `牢牢锁住 ${fName(anchor.finger)}（${sNum}弦${fret}品）作为旋转支点，以它为轴带动其余手指落位。`;
      case 'zh-TW':
        return `牢牢鎖住 ${fName(anchor.finger)}（${sNum}弦${fret}格）作為旋轉支點，以它為軸帶動其餘手指落位。`;
      case 'en':
        return `Lock ${fName(anchor.finger)} (String ${sNum}, Fret ${fret}) as your pivot point and rotate the rest of your hand smoothly around it.`;
      case 'ja':
        return `${fName(anchor.finger)}（${sNum}弦${fret}F）を回転軸として固定し、それを支点に他の指を導きましょう。`;
      case 'ko':
        return `${fName(anchor.finger)}(${sNum}번줄 ${fret}프렛)를 회전축으로 고정하고 나머지 손가락을 자연스럽게 착지시키세요.`;
    }
  }

  if (slideCount >= 1) {
    const slider = fingerDetails.find((d) => d.action === 'slide')!;
    const sNum = stringIdxToNumber(slider.toPos!.stringIdx);
    const f1 = slider.fromPos!.fret;
    const f2 = slider.toPos!.fret;
    switch (locale) {
      case 'zh-CN':
        return `利用 ${fName(slider.finger)} 沿 ${sNum} 弦从 ${f1} 品滑至 ${f2} 品作为导轨，可大幅提高换把精准度。`;
      case 'zh-TW':
        return `利用 ${fName(slider.finger)} 沿 ${sNum} 弦從 ${f1} 格滑至 ${f2} 格作為導軌，可大幅提高換把精準度。`;
      case 'en':
        return `Use ${fName(slider.finger)} as a guide rail sliding along String ${sNum} from fret ${f1} to ${f2} for rock-solid positioning.`;
      case 'ja':
        return `${fName(slider.finger)}を${sNum}弦の${f1}Fから${f2}Fへガイド指として滑らせると、ポジション移動の精度が大きく上がります。`;
      case 'ko':
        return `${fName(slider.finger)}를 ${sNum}번줄 ${f1}프렛에서 ${f2}프렛으로 가이드 레일처럼 슬라이드하면 정확도가 크게 높아집니다.`;
    }
  }

  if (barreChanges > 0) {
    switch (locale) {
      case 'zh-CN':
        return '此段涉及横按切换，先确定食指横按品格或拇指支点，让低音根音先落地再顺带压实高音弦。';
      case 'zh-TW':
        return '此段涉及封閉切換，先確定食指封閉格位或拇指支點，讓低音根音先落地再順帶壓實高音弦。';
      case 'en':
        return 'This shift involves a barre change—set your index barre or thumb pivot first, land the bass root, then seat the treble strings.';
      case 'ja':
        return 'セーハ切替を伴う移行です。まず人差し指のセーハ位置または親指の支点を決め、低音ルートから先に着地させましょう。';
      case 'ko':
        return '바레 전환이 포함된 구간입니다. 검지 바레 위치나 엄지 지지점을 먼저 잡고 저음 근음부터 착지시킨 뒤 고음현을 눌러주세요.';
    }
  }

  switch (locale) {
    case 'zh-CN':
      return '无共享锚点，练习时将目标和弦想象成一个整体手型，在空中预先摆好指距后同时垂直落弦。';
    case 'zh-TW':
      return '無共享錨點，練習時將目標和弦想像成一個整體手型，於空中預先擺好指距後同時垂直落弦。';
    case 'en':
      return 'No shared anchor—visualize the target chord as one unified grip, pre-shape it in mid-air, and land all fingers together.';
    case 'ja':
      return '共通の軸指はありません。移行先コードを一つの塊としてイメージし、空中で形を作ってから同時に着弦しましょう。';
    case 'ko':
      return '공유 앵커가 없는 전환입니다. 목표 코드를 하나의 블록으로 떠올리며 공중에서 미리 손 모양을 잡은 뒤 동시에 착지하세요.';
  }
}

export const TEMPLATE_I18N: Record<
  string,
  Record<Locale, { name: string; description: string }>
> = {
  'maj-1645': {
    'zh-CN': { name: '流行黄金四和弦', description: '最经典百搭流行循环' },
    'zh-TW': { name: '流行黃金四和弦', description: '最經典百搭流行循環' },
    en: { name: '50s / Classic Pop', description: 'Timeless versatile pop loop' },
    ja: { name: '王道ポップス4コード', description: '最も定番で万能な循環進行' },
    ko: { name: '팝 골든 4코드', description: '가장 클래식한 만능 팝 루프' },
  },
  'maj-1564': {
    'zh-CN': { name: '欧美爆款进行', description: '现代流行副歌高频套路' },
    'zh-TW': { name: '歐美爆款進行', description: '現代流行副歌高頻進行' },
    en: { name: 'Axis of Awesome', description: 'Modern pop chorus workhorse' },
    ja: { name: '洋楽ヒット進行', description: '現代ポップスのサビ超定番' },
    ko: { name: '글로벌 히트 진행', description: '현대 팝 후렴구 대표 패턴' },
  },
  'maj-4536': {
    'zh-CN': { name: '华语/日系王道', description: '抒情走心副歌黄金套路' },
    'zh-TW': { name: '華語/日系王道', description: '抒情走心副歌黃金進行' },
    en: { name: 'Royal Road (J-Pop)', description: 'Emotional ballad chorus staple' },
    ja: { name: '王道進行 (4536)', description: '切なく盛り上がるサビの黄金進行' },
    ko: { name: '왕도 발라드 진행', description: '감성적인 발라드 후렴 황금 패턴' },
  },
  'maj-6415': {
    'zh-CN': { name: '史诗小起大落', description: '现代流行与影视配乐高频' },
    'zh-TW': { name: '史詩小起大落', description: '現代流行與影視配樂高頻' },
    en: { name: 'Sensitive Female / Epic', description: 'Modern pop & cinematic staple' },
    ja: { name: '小室系・エピック進行', description: '現代ポップス・劇伴の定番' },
    ko: { name: '에픽 모던 팝 진행', description: '현대 팝과 영화 OST 단골 진행' },
  },
  'maj-15764': {
    'zh-CN': { name: '斜杠低音顺阶下行', description: '根音半音/全音丝滑下行' },
    'zh-TW': { name: '斜線低音順階下行', description: '根音半音/全音絲滑下行' },
    en: { name: 'Slash Bass Walkdown', description: 'Smooth stepwise bass descent' },
    ja: { name: '分数コード低音下降', description: 'ベース音が滑らかに順次下降' },
    ko: { name: '슬래시 베이스 하행', description: '근음이 부드럽게 순차 하행' },
  },
  'maj-walkdown6': {
    'zh-CN': { name: '完整低音阶梯下行', description: '六小节连贯顺阶低音线' },
    'zh-TW': { name: '完整低音階梯下行', description: '六小節連貫順階低音線' },
    en: { name: '6-Bar Bass Walkdown', description: 'Continuous 6-bar stepwise bass line' },
    ja: { name: '6小節ベース下降ライン', description: '6小節続く滑らかなクリシェ進行' },
    ko: { name: '6마디 베이스 워킹 하행', description: '6마디 연속 순차 하행 베이스라인' },
  },
  'maj-144m1': {
    'zh-CN': { name: '大转小借用色彩', description: '四级大转小浪漫收束' },
    'zh-TW': { name: '大轉小借用色彩', description: '四級大轉小浪漫收束' },
    en: { name: 'Minor Plagal (IV–iv)', description: 'Nostalgic major-to-minor iv cadence' },
    ja: { name: 'サブドミナントマイナー', description: 'IV→iv の切なくロマンチックな終止' },
    ko: { name: '서브도미넌트 마이너', description: '4도 장→단 전환의 낭만적 종지' },
  },
  'maj-1344m': {
    'zh-CN': { name: '复古催泪大转小', description: '经典抒情摇滚情感升华' },
    'zh-TW': { name: '復古催淚大轉小', description: '經典抒情搖滾情感昇華' },
    en: { name: 'Creep / Vintage Ballad', description: 'Classic emotional rock swell' },
    ja: { name: 'ヴィンテージ泣き進行', description: '名曲バラードの感情を高める進行' },
    ko: { name: '빈티지 감성 발라드', description: '클래식 록 발라드 감정 고조 진행' },
  },
  'maj-4536251': {
    'zh-CN': { name: '华语抒情大闭环', description: '经典七和弦完整副歌收束' },
    'zh-TW': { name: '華語抒情大閉環', description: '經典七和弦完整副歌收束' },
    en: { name: 'Full Royal Cadence', description: 'Complete 7-chord lyrical resolution' },
    ja: { name: '王道フルカデンツ', description: '7コードで美しく着地するサビ進行' },
    ko: { name: '풀 발라드 대순환', description: '7코드로 완벽히 해결되는 후렴 진행' },
  },
  'maj-2516': {
    'zh-CN': { name: '五度圈顺畅循环', description: '爵士与都会流行核心' },
    'zh-TW': { name: '五度圈順暢循環', description: '爵士與都會流行核心' },
    en: { name: 'Jazz Turnaround', description: 'Jazz & city-pop harmonic core' },
    ja: { name: '循環 2-5-1-6', description: 'ジャズ＆シティポップの核となる進行' },
    ko: { name: '재즈 턴어라운드 2-5-1-6', description: '재즈와 시티팝의 핵심 순환' },
  },
  'maj-1345': {
    'zh-CN': { name: '清新叙事上行', description: '温暖明朗民谣主歌推进' },
    'zh-TW': { name: '清新敘事上行', description: '溫暖明朗民謠主歌推進' },
    en: { name: 'Bright Folk Rise', description: 'Warm acoustic storytelling verse' },
    ja: { name: '爽やかフォーク上行', description: '温かく明るいアコギAメロ進行' },
    ko: { name: '산뜻한 포크 상행', description: '따뜻하고 밝은 어쿠스틱 벌스 진행' },
  },
  'maj-1245': {
    'zh-CN': { name: '阳光轻快民谣', description: '青春感校园民谣常用循环' },
    'zh-TW': { name: '陽光輕快民謠', description: '青春感校園民謠常用循環' },
    en: { name: 'Sunny Acoustic Loop', description: 'Upbeat indie & folk chorus cycle' },
    ja: { name: '軽快アコースティック', description: '青春感あふれるフォーク定番循環' },
    ko: { name: '경쾌한 어쿠스틱 루프', description: '청량한 인디·포크 단골 순환' },
  },
  'maj-canon': {
    'zh-CN': { name: '8 小节完整卡农', description: '跨时代经典八小节走向' },
    'zh-TW': { name: '8 小節完整卡農', description: '跨時代經典八小節走向' },
    en: { name: 'Full 8-Bar Canon', description: 'Timeless 8-bar Pachelbel progression' },
    ja: { name: 'カノン進行（8小節）', description: '時代を超える名曲の8小節進行' },
    ko: { name: '8마디 풀 캐논 진행', description: '시대를 초월한 클래식 8마디 진행' },
  },
  'maj-1451': {
    'zh-CN': { name: '三和弦基石', description: '民谣/摇滚根基进行' },
    'zh-TW': { name: '三和弦基石', description: '民謠/搖滾根基進行' },
    en: { name: 'Three-Chord Foundation', description: 'Folk & rock fundamental cadence' },
    ja: { name: 'スリーコード基本形', description: 'フォーク／ロックの土台となる進行' },
    ko: { name: '3화음 기본 진행', description: '포크·록의 기초 화성 진행' },
  },
  'min-1637': {
    'zh-CN': { name: '小调史诗进行', description: '现代摇滚与影视配乐高频' },
    'zh-TW': { name: '小調史詩進行', description: '現代搖滾與影視配樂高頻' },
    en: { name: 'Minor Epic Loop', description: 'Modern rock & cinematic minor staple' },
    ja: { name: 'マイナー王道エピック', description: 'ロック・劇伴で頻出の力強い進行' },
    ko: { name: '마이너 에픽 진행', description: '모던 록·영화 음악 단골 진행' },
  },
  'min-andalusian': {
    'zh-CN': { name: '安达卢西亚下行', description: '西班牙弗拉门戈低音阶梯' },
    'zh-TW': { name: '安達盧西亞下行', description: '西班牙佛朗明哥低音階梯' },
    en: { name: 'Andalusian Cadence', description: 'Flamenco stepwise bass descent' },
    ja: { name: 'アンダルシア進行', description: 'フラメンコ由来の情熱的な下降進行' },
    ko: { name: '안달루시아 하행', description: '플라멩코 스타일 계단식 베이스 하행' },
  },
  'min-1451': {
    'zh-CN': { name: '和声小调终止', description: '浓烈属七导音解决感' },
    'zh-TW': { name: '和聲小調終止', description: '濃烈屬七導音解決感' },
    en: { name: 'Harmonic Minor Cadence', description: 'Strong V7 leading-tone resolution' },
    ja: { name: 'ハーモニックマイナー終止', description: 'V7の強い導音解決を感じる進行' },
    ko: { name: '화성단음계 종지', description: '강렬한 V7 이끎음 해결감' },
  },
  'min-1767': {
    'zh-CN': { name: '摇滚张力回环', description: '经典硬摇滚与古风推进' },
    'zh-TW': { name: '搖滾張力回環', description: '經典硬搖滾與古風推進' },
    en: { name: 'Rock Tension Cycle', description: 'Classic hard-rock driving loop' },
    ja: { name: 'ロック定番ループ', description: 'ハードロックや疾走感ある曲の定番' },
    ko: { name: '록 텐션 루프', description: '클래식 하드록의 추진력 있는 순환' },
  },
  'min-1473': {
    'zh-CN': { name: '小调五度推进', description: '忧郁流畅的下五度连锁' },
    'zh-TW': { name: '小調五度推進', description: '憂鬱流暢的下五度連鎖' },
    en: { name: 'Minor Fifths Flow', description: 'Melancholic falling-fifths chain' },
    ja: { name: 'マイナー5度圏進行', description: '哀愁漂う滑らかな5度下降連鎖' },
    ko: { name: '마이너 5도권 진행', description: '애잔하고 유려한 하행 5도 연쇄' },
  },
  'min-1645': {
    'zh-CN': { name: '深情伤感主歌', description: '极常见抒情小调核心循环' },
    'zh-TW': { name: '深情傷感主歌', description: '極常見抒情小調核心循環' },
    en: { name: 'Melancholic Verse', description: 'Expressive minor ballad core loop' },
    ja: { name: '哀愁バラードAメロ', description: '切ないマイナーバラードの定番循環' },
    ko: { name: '애절한 마이너 벌스', description: '서정적 단조 발라드 핵심 루프' },
  },
  'min-1376': {
    'zh-CN': { name: '英伦叙事民谣', description: '宽广深沉的英伦摇滚推进' },
    'zh-TW': { name: '英倫敘事民謠', description: '寬廣深沉的英倫搖滾推進' },
    en: { name: 'Britpop Narrative', description: 'Wide, moody British rock feel' },
    ja: { name: 'ブリットポップ進行', description: '広がりと深みのあるUKロック風進行' },
    ko: { name: '브릿팝 서사 진행', description: '웅장하고 깊은 브리티시 록 진행' },
  },
  'min-6715': {
    'zh-CN': { name: '燃系推进进行', description: '动漫与流行摇滚高燃副歌' },
    'zh-TW': { name: '燃系推進進行', description: '動漫與流行搖滾高燃副歌' },
    en: { name: 'Anthemic Drive', description: 'High-energy anime & pop-rock chorus' },
    ja: { name: 'アニソン系アゲ進行', description: '疾走感と熱量あふれるサビ定番' },
    ko: { name: '질주형 애니·록 진행', description: '박진감 넘치는 팝록·애니 후렴' },
  },
  'min-1415': {
    'zh-CN': { name: '小调蓝调基石', description: '简练有力的布鲁斯小调骨架' },
    'zh-TW': { name: '小調藍調基石', description: '簡練有力的藍調小調骨架' },
    en: { name: 'Minor Blues Core', description: 'Tight minor blues harmonic frame' },
    ja: { name: 'マイナーブルース基本', description: '引き締まったブルースの骨格進行' },
    ko: { name: '마이너 블루스 기본', description: '간결하고 힘 있는 블루스 골격' },
  },
  'min-251': {
    'zh-CN': { name: '小调爵士 2-5-1', description: '半减七衔接属七浓厚张力' },
    'zh-TW': { name: '小調爵士 2-5-1', description: '半減七銜接屬七濃厚張力' },
    en: { name: 'Minor Jazz ii°–V7–i', description: 'Rich half-diminished to V7 tension' },
    ja: { name: 'マイナー・ツーファイブ', description: 'ハーフディミニッシュからV7への緊張感' },
    ko: { name: '마이너 재즈 ii°-V7-i', description: '하프디미니시드와 V7의 짙은 긴장감' },
  },
};

export const BUILTIN_PLAYLIST_I18N: Record<
  string,
  Record<Locale, { name: string; description: string }>
> = {
  'builtin-gravity': {
    'zh-CN': {
      name: 'Gravity 主歌 (G大调)',
      description: 'G → C → Am7 → D7 高把位拇指反扣实战',
    },
    'zh-TW': {
      name: 'Gravity 主歌 (G大調)',
      description: 'G → C → Am7 → D7 高把位拇指反扣實戰',
    },
    en: {
      name: 'Gravity Verse (G Major)',
      description: 'G → C → Am7 → D7 upper-neck thumb-over practice',
    },
    ja: {
      name: 'Gravity Aメロ (Gメジャー)',
      description: 'G → C → Am7 → D7 ハイポジション親指シェイクハンド実践',
    },
    ko: {
      name: 'Gravity 벌스 (G장조)',
      description: 'G → C → Am7 → D7 하이 포지션 엄지 랩 실전',
    },
  },
  'builtin-bassline': {
    'zh-CN': {
      name: '经典低音下行 (C大调)',
      description: 'C → G/B → Am → Am/G → F → G 顺阶低音',
    },
    'zh-TW': {
      name: '經典低音下行 (C大調)',
      description: 'C → G/B → Am → Am/G → F → G 順階低音',
    },
    en: {
      name: 'Classic Bass Walkdown (C Major)',
      description: 'C → G/B → Am → Am/G → F → G stepwise bass line',
    },
    ja: {
      name: '定番ベースライン下降 (Cメジャー)',
      description: 'C → G/B → Am → Am/G → F → G 順次下降ライン',
    },
    ko: {
      name: '클래식 베이스 하행 (C장조)',
      description: 'C → G/B → Am → Am/G → F → G 순차 베이스라인',
    },
  },
};

export const PAIR_PRESET_I18N: Record<
  string,
  Record<Locale, { title: string; subtitle: string }>
> = {
  'd-dm-smart': {
    'zh-CN': { title: 'D ⇄ Dm 双锚零交叉', subtitle: '进阶 2-4-3 切 小指 2-4-1' },
    'zh-TW': { title: 'D ⇄ Dm 雙錨零交叉', subtitle: '進階 2-4-3 切 小指 2-4-1' },
    en: { title: 'D ⇄ Dm Dual Anchor', subtitle: '2-4-3 to pinky 2-4-1 (zero cross)' },
    ja: { title: 'D ⇄ Dm 2本軸指・交差ゼロ', subtitle: '発展 2-4-3 ⇄ 小指 2-4-1' },
    ko: { title: 'D ⇄ Dm 듀얼 앵커·무교차', subtitle: '고급 2-4-3 ⇄ 소지 2-4-1' },
  },
  'd-dm-cross': {
    'zh-CN': { title: 'D ⇄ Dm 常规反例', subtitle: '标准 1-3-2 切 2-3-1 (1/2指交叉)' },
    'zh-TW': { title: 'D ⇄ Dm 常規反例', subtitle: '標準 1-3-2 切 2-3-1 (1/2指交叉)' },
    en: { title: 'D ⇄ Dm Crossover Pitfall', subtitle: 'Std 1-3-2 to 2-3-1 (1/2 cross)' },
    ja: { title: 'D ⇄ Dm 交差する従来例', subtitle: '標準 1-3-2 ⇄ 2-3-1（1/2指交差）' },
    ko: { title: 'D ⇄ Dm 일반 교차 사례', subtitle: '표준 1-3-2 ⇄ 2-3-1 (1/2지 교차)' },
  },
  'e-slide': {
    'zh-CN': { title: 'C#m7 ⇄ Badd4 平行滑移', subtitle: 'E调开放三指同弦滑轨' },
    'zh-TW': { title: 'C#m7 ⇄ Badd4 平行滑移', subtitle: 'E調開放三指同弦滑軌' },
    en: { title: 'C#m7 ⇄ Badd4 Parallel Slide', subtitle: 'Key of E open 3-finger glide' },
    ja: { title: 'C#m7 ⇄ Badd4 平行スライド', subtitle: 'Eキー開放弦・3指同弦スライド' },
    ko: { title: 'C#m7 ⇄ Badd4 평행 슬라이드', subtitle: 'E키 개방형 3손가락 동일현 활주' },
  },
  'g-c-gravity': {
    'zh-CN': { title: 'G ⇄ C 拇指反扣高把位', subtitle: '3品 T 滑移至 8品 T' },
    'zh-TW': { title: 'G ⇄ C 拇指反扣高把位', subtitle: '3格 T 滑移至 8格 T' },
    en: { title: 'G ⇄ C Thumb-Over Slide', subtitle: '3fr T gliding up to 8fr T' },
    ja: { title: 'G ⇄ C 親指シェイクハンド', subtitle: '3F T から 8F T へ平行移動' },
    ko: { title: 'G ⇄ C 엄지 랩 하이포지션', subtitle: '3F T에서 8F T로 슬라이드' },
  },
  'c-gb-bass': {
    'zh-CN': { title: 'C ⇄ G/B 斜杠低音衔接', subtitle: '顺阶下行零顿挫' },
    'zh-TW': { title: 'C ⇄ G/B 斜線低音銜接', subtitle: '順階下行零頓挫' },
    en: { title: 'C ⇄ G/B Slash Bass Link', subtitle: 'Seamless stepwise bass drop' },
    ja: { title: 'C ⇄ G/B 分数ベース繋ぎ', subtitle: '途切れゼロの順次下降' },
    ko: { title: 'C ⇄ G/B 슬래시 베이스 연결', subtitle: '끊김 없는 순차 하행' },
  },
  'am-amg-anchor': {
    'zh-CN': { title: 'Am ⇄ Am/G 三指全锚定', subtitle: '仅落小指 4 按六弦低音' },
    'zh-TW': { title: 'Am ⇄ Am/G 三指全錨定', subtitle: '僅落小指 4 按六弦低音' },
    en: { title: 'Am ⇄ Am/G Triple Anchor', subtitle: 'Just add pinky 4 on 6th string' },
    ja: { title: 'Am ⇄ Am/G 3指フル固定', subtitle: '小指 4 を6弦に追加するだけ' },
    ko: { title: 'Am ⇄ Am/G 3손가락 풀 앵커', subtitle: '소지 4만 6번줄 저음에 추가' },
  },
  'g-dfs': {
    'zh-CN': { title: 'G ⇄ D/F# 拇指反扣下行', subtitle: 'G调经典低音过渡' },
    'zh-TW': { title: 'G ⇄ D/F# 拇指反扣下行', subtitle: 'G調經典低音過渡' },
    en: { title: 'G ⇄ D/F# Thumb Walkdown', subtitle: 'Classic Key of G bass transition' },
    ja: { title: 'G ⇄ D/F# 親指ベース下降', subtitle: 'Gキー定番の低音ブリッジ' },
    ko: { title: 'G ⇄ D/F# 엄지 베이스 하행', subtitle: 'G키 클래식 저음 전환' },
  },
  'a-d-anchor': {
    'zh-CN': { title: 'A (2-1-3) ⇄ D (1-3-2)', subtitle: '食指居中锚定不抬手' },
    'zh-TW': { title: 'A (2-1-3) ⇄ D (1-3-2)', subtitle: '食指居中錨定不抬手' },
    en: { title: 'A (2-1-3) ⇄ D (1-3-2)', subtitle: 'Index stays anchored in center' },
    ja: { title: 'A (2-1-3) ⇄ D (1-3-2)', subtitle: '人差し指を中央に固定したまま移行' },
    ko: { title: 'A (2-1-3) ⇄ D (1-3-2)', subtitle: '검지 중앙 고정으로 손 떼지 않고 전환' },
  },
};

export const RHYTHM_PATTERN_I18N: Record<
  string,
  Record<Locale, { name: string; subtitle?: string }>
> = {
  'quarter-strum': {
    'zh-CN': { name: '四分扫弦' },
    'zh-TW': { name: '四分刷弦' },
    en: { name: 'Quarter Strum' },
    ja: { name: '4分ストローク' },
    ko: { name: '4분 스트로크' },
  },
  'folk-universal': {
    'zh-CN': { name: '民谣万能扫弦' },
    'zh-TW': { name: '民謠萬能刷弦' },
    en: { name: 'Universal Folk' },
    ja: { name: '定番フォーク' },
    ko: { name: '만능 포크 스트로크' },
  },
  'pop-eighth': {
    'zh-CN': { name: '流行八分推拍' },
    'zh-TW': { name: '流行八分推拍' },
    en: { name: 'Pop 8th Drive' },
    ja: { name: '8ビート推進' },
    ko: { name: '팝 8비트 드라이브' },
  },
  'chuck-funk': {
    'zh-CN': { name: '切音律动扫弦' },
    'zh-TW': { name: '切音律動刷弦' },
    en: { name: 'Percussive Chuck' },
    ja: { name: 'カッティング律動' },
    ko: { name: '커팅 그루브' },
  },
  'ballad-push': {
    'zh-CN': { name: '抒情推进扫弦' },
    'zh-TW': { name: '抒情推進刷弦' },
    en: { name: 'Ballad Push' },
    ja: { name: 'バラード推進' },
    ko: { name: '발라드 푸시' },
  },
  'waltz-34-strum': {
    'zh-CN': { name: '华尔兹 3/4 扫弦' },
    'zh-TW': { name: '華爾滋 3/4 刷弦' },
    en: { name: 'Waltz 3/4 Strum' },
    ja: { name: 'ワルツ 3/4 ストローク' },
    ko: { name: '왈츠 3/4 스트로크' },
  },
  'strum-16-front8-back16': {
    'zh-CN': { name: '16分前八后十六' },
    'zh-TW': { name: '16分前八後十六' },
    en: { name: '16th (8th+16ths)' },
    ja: { name: '16ビート (8分+16分×2)' },
    ko: { name: '16비트 (8+16×2)' },
  },
  'strum-16-dotted-beat2': {
    'zh-CN': { name: '16分第2拍前附点' },
    'zh-TW': { name: '16分第2拍前附點' },
    en: { name: '16th Dotted Beat 2' },
    ja: { name: '16ビート (2拍付点)' },
    ko: { name: '16비트 (2박 점8분)' },
  },
  'classic-arp': {
    'zh-CN': { name: '经典分解 53231323', subtitle: '根-3-2-3-1-3-2-3' },
    'zh-TW': { name: '經典分解 53231323', subtitle: '根-3-2-3-1-3-2-3' },
    en: { name: 'Classic Arp 53231323', subtitle: 'B-3-2-3-1-3-2-3' },
    ja: { name: '定番アルペジオ', subtitle: 'B-3-2-3-1-3-2-3' },
    ko: { name: '클래식 아르페지오', subtitle: '근-3-2-3-1-3-2-3' },
  },
  'ballad-arp': {
    'zh-CN': { name: '抒情折返分解', subtitle: '根-3-2-1-2-3-2-3' },
    'zh-TW': { name: '抒情折返分解', subtitle: '根-3-2-1-2-3-2-3' },
    en: { name: 'Ballad Wave Arp', subtitle: 'B-3-2-1-2-3-2-3' },
    ja: { name: 'バラード往復アルペジオ', subtitle: 'B-3-2-1-2-3-2-3' },
    ko: { name: '발라드 왕복 아르페지오', subtitle: '근-3-2-1-2-3-2-3' },
  },
  'dyad-pinch-arp': {
    'zh-CN': { name: '柱式双音分解', subtitle: '根-3-(12)-3 ×2' },
    'zh-TW': { name: '柱式雙音分解', subtitle: '根-3-(12)-3 ×2' },
    en: { name: 'Pinch Dyad Arp', subtitle: 'B-3-(12)-3 ×2' },
    ja: { name: '2音同時つま弾き', subtitle: 'B-3-(12)-3 ×2' },
    ko: { name: '더블스톱 아르페지오', subtitle: '근-3-(12)-3 ×2' },
  },
  'flowing-asc-arp': {
    'zh-CN': { name: '流行流动分解', subtitle: '根-3-2-1-3-2-1-2' },
    'zh-TW': { name: '流行流動分解', subtitle: '根-3-2-1-3-2-1-2' },
    en: { name: 'Flowing Pop Arp', subtitle: 'B-3-2-1-3-2-1-2' },
    ja: { name: '流れるポップス', subtitle: 'B-3-2-1-3-2-1-2' },
    ko: { name: '플로잉 팝 아르페지오', subtitle: '근-3-2-1-3-2-1-2' },
  },
  'waltz-34-arp': {
    'zh-CN': { name: '华尔兹 3/4 分解', subtitle: '根-3-2-1-2-3' },
    'zh-TW': { name: '華爾滋 3/4 分解', subtitle: '根-3-2-1-2-3' },
    en: { name: 'Waltz 3/4 Arp', subtitle: 'B-3-2-1-2-3' },
    ja: { name: 'ワルツ 3/4 アルペジオ', subtitle: 'B-3-2-1-2-3' },
    ko: { name: '왈츠 3/4 아르페지오', subtitle: '근-3-2-1-2-3' },
  },
  'blues-68-arp': {
    'zh-CN': { name: '6/8 蓝调分解', subtitle: '根-4-3-2-1-2' },
    'zh-TW': { name: '6/8 藍調分解', subtitle: '根-4-3-2-1-2' },
    en: { name: '6/8 Blues Arp', subtitle: 'B-4-3-2-1-2' },
    ja: { name: '6/8 ブルースアルペジオ', subtitle: 'B-4-3-2-1-2' },
    ko: { name: '6/8 블루스 아르페지오', subtitle: '근-4-3-2-1-2' },
  },
  'arp-thumb-pinch': {
    'zh-CN': { name: '强拍抓弦分解', subtitle: '(根1)-3-2-3-1-3-2-3' },
    'zh-TW': { name: '強拍抓弦分解', subtitle: '(根1)-3-2-3-1-3-2-3' },
    en: { name: 'Beat-1 Pinch Arp', subtitle: '(B+1)-3-2-3-1-3-2-3' },
    ja: { name: '1拍目同時つま弾き', subtitle: '(B+1)-3-2-3-1-3-2-3' },
    ko: { name: '첫박 동시 뜯기', subtitle: '(근1)-3-2-3-1-3-2-3' },
  },
  'arp-16-folk': {
    'zh-CN': { name: '16分细密分解', subtitle: '根323 1323 ×2' },
    'zh-TW': { name: '16分細密分解', subtitle: '根323 1323 ×2' },
    en: { name: '16th Folk Arpeggio', subtitle: 'B323 1323 ×2' },
    ja: { name: '16分アルペジオ', subtitle: 'B323 1323 ×2' },
    ko: { name: '16비트 아르페지오', subtitle: '근323 1323 ×2' },
  },
};

export function translateRhythmStepLabel(label: string, locale: Locale): string {
  if (locale === 'zh-CN' || locale === 'zh-TW') return label;
  if (label === '根') {
    if (locale === 'en') return 'Bass';
    if (locale === 'ja') return 'B';
    return '근음';
  }
  const bassPlusMatch = label.match(/^根\+(.+)$/);
  if (bassPlusMatch) {
    const rest = bassPlusMatch[1];
    if (locale === 'en' || locale === 'ja') return `B+${rest}`;
    return `근+${rest}`;
  }
  const multiStrMatch = label.match(/^([\d+]+)弦$/);
  if (multiStrMatch) {
    const nums = multiStrMatch[1];
    if (locale === 'en') return `S${nums}`;
    if (locale === 'ja') return `${nums}弦`;
    return `${nums}현`;
  }
  const muteMatch = label.match(/^(.+)\(切\)$/);
  if (muteMatch) {
    const beat = muteMatch[1];
    if (locale === 'en') return `${beat}(x)`;
    if (locale === 'ja') return `${beat}(×)`;
    return `${beat}(컷)`;
  }
  return label;
}

export interface CagedShapeI18nEntry {
  name: string;
  startDegreeLabel: string;
  memoryCard: {
    rootAnchors: string;
    minorCenter: string;
    handStrength: string;
  };
}

export const CAGED_SHAPE_I18N: Record<CagedShapeId, Record<Locale, CagedShapeI18nEntry>> = {
  mi: {
    'zh-CN': {
      name: 'Mi 指型',
      startDegreeLabel: '六弦起始音 3',
      memoryCard: {
        rootAnchors: '5 弦无名指/小指（+3品）与 2 弦食指/中指（+1品）直接锁定大调主音 1(Do)',
        minorCenter: '关系小主音 6(La) 落在 5 弦食指（0品位）与 3 弦无名指（+2品），适合抒情起句',
        handStrength: '整体严格收在 4 品跨度内，无需跨把伸展，和 C 和弦轮廓几乎重合，扫弦加花最直观',
      },
    },
    'zh-TW': {
      name: 'Mi 指型',
      startDegreeLabel: '六弦起始音 3',
      memoryCard: {
        rootAnchors: '5 弦無名指/小指（+3格）與 2 弦食指/中指（+1格）直接鎖定大調主音 1(Do)',
        minorCenter: '關係小主音 6(La) 落在 5 弦食指（0格位）與 3 弦無名指（+2格），適合抒情起句',
        handStrength: '整體嚴格收在 4 格跨度內，無需跨把伸展，與 C 和弦輪廓幾乎重合，刷弦加花最直覺',
      },
    },
    en: {
      name: 'Mi Shape',
      startDegreeLabel: '6th string starts on 3',
      memoryCard: {
        rootAnchors: 'Ring/pinky on 5th string (+3fr) and index/middle on 2nd string (+1fr) lock directly onto Major Root 1(Do).',
        minorCenter: 'Relative minor 6(La) sits on 5th string (+0fr) and 3rd string (+2fr)—ideal for lyrical openings.',
        handStrength: 'Fits neatly inside a compact 4-fret span with zero stretches, overlapping the C chord shape for effortless fills.',
      },
    },
    ja: {
      name: 'Mi フォーム',
      startDegreeLabel: '6弦開始音 3',
      memoryCard: {
        rootAnchors: '5弦薬指/小指（+3F）と2弦人差し指/中指（+1F）がメジャー主音 1(Do) を直接ロックします。',
        minorCenter: '平行短調の主音 6(La) は5弦人差し指（+0F）と3弦薬指（+2F）にあり、叙情的な歌い出しに最適です。',
        handStrength: '4フレット幅に無理なく収まりストレッチ不要。Cコードの輪郭とほぼ重なるためオブリガートが直感的に入れられます。',
      },
    },
    ko: {
      name: 'Mi 폼',
      startDegreeLabel: '6번줄 시작음 3',
      memoryCard: {
        rootAnchors: '5번줄 약지/소지(+3F)와 2번줄 검지/중지(+1F)가 장조 으뜸음 1(Do)을 바로 잡아줍니다.',
        minorCenter: '나란한 단조 으뜸음 6(La)은 5번줄 검지(+0F)와 3번줄 약지(+2F)에 위치해 서정적 도입에 좋습니다.',
        handStrength: '4프렛 폭 안에 깔끔하게 모여 스트레칭이 필요 없고 C 코드 윤곽과 거의 겹쳐 필인 연주가 가장 직관적입니다.',
      },
    },
  },
  sol: {
    'zh-CN': {
      name: 'Sol 指型',
      startDegreeLabel: '六弦起始音 5',
      memoryCard: {
        rootAnchors: '5 弦食指（+1品）与 3 弦无名指/小指（+3品）构成八度主音锚点，对应 A 型横按',
        minorCenter: '6/1 弦（+3品）与 3 弦（0品位）为 6(La)，衔接 La 指型五声音阶极顺手',
        handStrength: '2/3/4 弦同品三音（+3品）天然支持双音滑弦与滚指，流行/放克推弦极佳',
      },
    },
    'zh-TW': {
      name: 'Sol 指型',
      startDegreeLabel: '六弦起始音 5',
      memoryCard: {
        rootAnchors: '5 弦食指（+1格）與 3 弦無名指/小指（+3格）構成八度主音錨點，對應 A 型封閉',
        minorCenter: '6/1 弦（+3格）與 3 弦（0格位）為 6(La)，銜接 La 指型五聲音階極順手',
        handStrength: '2/3/4 弦同格三音（+3格）天然支援雙音滑弦與滾指，流行/放克推弦極佳',
      },
    },
    en: {
      name: 'Sol Shape',
      startDegreeLabel: '6th string starts on 5',
      memoryCard: {
        rootAnchors: 'Index on 5th string (+1fr) and ring/pinky on 3rd string (+3fr) form an octave root anchor matching the A-shape barre.',
        minorCenter: 'Strings 6 & 1 (+3fr) plus 3rd string (+0fr) carry 6(La), linking smoothly into the La pentatonic box.',
        handStrength: 'Three aligned notes on strings 2–4 (+3fr) make double-stop slides, finger rolls, and pop/funk bends natural.',
      },
    },
    ja: {
      name: 'Sol フォーム',
      startDegreeLabel: '6弦開始音 5',
      memoryCard: {
        rootAnchors: '5弦人差し指（+1F）と3弦薬指/小指（+3F）がオクターブの主音アンカーを形成し、A型セーハに対応します。',
        minorCenter: '6・1弦（+3F）と3弦（+0F）が 6(La) となり、Laフォームのペンタトニックへ極めて滑らかに接続できます。',
        handStrength: '2・3・4弦の同フレット3音（+3F）がダブルストップのスライドやロール運指、ファンク系チョーキングに最適です。',
      },
    },
    ko: {
      name: 'Sol 폼',
      startDegreeLabel: '6번줄 시작음 5',
      memoryCard: {
        rootAnchors: '5번줄 검지(+1F)와 3번줄 약지/소지(+3F)가 옥타브 으뜸음 앵커를 이루며 A형 바레와 일치합니다.',
        minorCenter: '6·1번줄(+3F)과 3번줄(+0F)이 6(La)로, La 폼 펜타토닉 박스로 자연스럽게 연결됩니다.',
        handStrength: '2·3·4번줄 같은 프렛 3음(+3F) 구조가 더블스톱 슬라이드와 롤링, 팝·펑크 벤딩에 탁월합니다.',
      },
    },
  },
  la: {
    'zh-CN': {
      name: 'La 指型',
      startDegreeLabel: '6弦起始 6 · 五声一把位',
      memoryCard: {
        rootAnchors: '6/1 弦小指（+3品）与 3 弦食指（0品位）为大调主音 1(Do)，嵌套 G 型和弦轮廓',
        minorCenter: '6/1 弦食指与 4 弦无名指直接踩在 6(La) 上，即吉他手最熟知的小调五声第一把位',
        handStrength: '五声音阶每弦整齐两音（食指垂直一条线），蓝调推弦与即兴入门首选阵地',
      },
    },
    'zh-TW': {
      name: 'La 指型',
      startDegreeLabel: '6弦起始 6 · 五聲一把位',
      memoryCard: {
        rootAnchors: '6/1 弦小指（+3格）與 3 弦食指（0格位）為大調主音 1(Do)，嵌套 G 型和弦輪廓',
        minorCenter: '6/1 弦食指與 4 弦無名指直接踩在 6(La) 上，即吉他手最熟知的小調五聲第一把位',
        handStrength: '五聲音階每弦整齊兩音（食指垂直一條線），藍調推弦與即興入門首選陣地',
      },
    },
    en: {
      name: 'La Shape',
      startDegreeLabel: '6th string 6 · Pent. Box 1',
      memoryCard: {
        rootAnchors: 'Pinky on strings 6 & 1 (+3fr) and index on 3rd string (+0fr) anchor Major Root 1(Do) inside the G chord outline.',
        minorCenter: 'Index on strings 6 & 1 plus ring on 4th string land right on 6(La)—every guitarist’s go-to Minor Pentatonic Box 1.',
        handStrength: 'Clean 2-notes-per-string pentatonic geometry (index aligned vertically)—the #1 home base for blues bends and improv.',
      },
    },
    ja: {
      name: 'La フォーム',
      startDegreeLabel: '6弦開始 6 · ペンタ第1位置',
      memoryCard: {
        rootAnchors: '6・1弦小指（+3F）と3弦人差し指（+0F）がメジャー主音 1(Do) で、G型コードの輪郭に重なります。',
        minorCenter: '6・1弦人差し指と4弦薬指がそのまま 6(La) に乗り、ギタリスト定番のマイナーペンタ第1ポジションになります。',
        handStrength: 'ペンタトニックが各弦きれいに2音ずつ並び（人差し指が一直線）、ブルースのチョーキングと即興入門の最強拠点です。',
      },
    },
    ko: {
      name: 'La 폼',
      startDegreeLabel: '6번줄 6 · 펜타 1포지션',
      memoryCard: {
        rootAnchors: '6·1번줄 소지(+3F)와 3번줄 검지(+0F)가 장조 으뜸음 1(Do)이며 G형 코드 윤곽 안에 들어맞습니다.',
        minorCenter: '6·1번줄 검지와 4번줄 약지가 바로 6(La)에 놓여 기타리스트에게 가장 친숙한 마이너 펜타토닉 1번 박스입니다.',
        handStrength: '펜타토닉이 줄당 2음씩 깔끔하게 정렬되어(검지 수직 일직선) 블루스 벤딩과 즉흥 입문의 핵심 포지션입니다.',
      },
    },
  },
  si: {
    'zh-CN': {
      name: 'Si/Do 指型',
      startDegreeLabel: '六弦起始音 7/1',
      memoryCard: {
        rootAnchors: '6/1 弦中指（+1品）与 4 弦小指（+3品）锁定 1(Do)，完全套在 E 型大横按上',
        minorCenter: '4 弦食指（0品位）与 2 弦小指（+3品）为 6(La)，衔接 La 指型高音区',
        handStrength: '大调五声音阶最舒展的指型（BB King Box 所在区域），2 弦推弦与大调旋律感极强',
      },
    },
    'zh-TW': {
      name: 'Si/Do 指型',
      startDegreeLabel: '六弦起始音 7/1',
      memoryCard: {
        rootAnchors: '6/1 弦中指（+1格）與 4 弦小指（+3格）鎖定 1(Do)，完全套在 E 型大封閉上',
        minorCenter: '4 弦食指（0格位）與 2 弦小指（+3格）為 6(La)，銜接 La 指型高音區',
        handStrength: '大調五聲音階最舒展的指型（BB King Box 所在區域），2 弦推弦與大調旋律感極強',
      },
    },
    en: {
      name: 'Si/Do Shape',
      startDegreeLabel: '6th string starts on 7/1',
      memoryCard: {
        rootAnchors: 'Middle on strings 6 & 1 (+1fr) and pinky on 4th string (+3fr) lock 1(Do) directly onto the E-shape barre.',
        minorCenter: 'Index on 4th string (+0fr) and pinky on 2nd string (+3fr) mark 6(La), connecting to the upper La register.',
        handStrength: 'Most ergonomic Major Pentatonic layout (home of the B.B. King Box), ideal for expressive 2nd-string bends.',
      },
    },
    ja: {
      name: 'Si/Do フォーム',
      startDegreeLabel: '6弦開始音 7/1',
      memoryCard: {
        rootAnchors: '6・1弦中指（+1F）と4弦小指（+3F）が 1(Do) を固定し、E型バレーコードと完全に一致します。',
        minorCenter: '4弦人差し指（+0F）と2弦小指（+3F）が 6(La) で、Laフォームの高音域へ自然に繋がります。',
        handStrength: 'メジャーペンタが最も伸びやかに弾ける領域（B.B.キング・ボックス）で、2弦チョーキングが抜群に映えます。',
      },
    },
    ko: {
      name: 'Si/Do 폼',
      startDegreeLabel: '6번줄 시작음 7/1',
      memoryCard: {
        rootAnchors: '6·1번줄 중지(+1F)와 4번줄 소지(+3F)가 1(Do)을 고정하며 E형 대바레 코드와 완전히 포개집니다.',
        minorCenter: '4번줄 검지(+0F)와 2번줄 소지(+3F)가 6(La)로 La 폼의 고음역대와 매끄럽게 연결됩니다.',
        handStrength: '메이저 펜타토닉이 가장 편안한 구역(B.B. 킹 박스)으로 2번줄 벤딩과 밝은 멜로디 표현력이 뛰어납니다.',
      },
    },
  },
  re: {
    'zh-CN': {
      name: 'Re 指型',
      startDegreeLabel: '六弦起始音 2',
      memoryCard: {
        rootAnchors: '4 弦食指（0品位）与 2 弦小指（+3品）锁定主音 1(Do)，对应经典 D 型和弦三角形',
        minorCenter: '5 弦无名指（+2品）与 2 弦食指（0品位）落于 6(La)',
        handStrength: '高音区 D 型三和弦扫拨、双音滑奏及大调模进极易出彩，完美闭环衔接 Mi 指型',
      },
    },
    'zh-TW': {
      name: 'Re 指型',
      startDegreeLabel: '六弦起始音 2',
      memoryCard: {
        rootAnchors: '4 弦食指（0格位）與 2 弦小指（+3格）鎖定主音 1(Do)，對應經典 D 型和弦三角形',
        minorCenter: '5 弦無名指（+2格）與 2 弦食指（0格位）落於 6(La)',
        handStrength: '高音區 D 型三和弦掃撥、雙音滑奏及大調模進極易出彩，完美閉環銜接 Mi 指型',
      },
    },
    en: {
      name: 'Re Shape',
      startDegreeLabel: '6th string starts on 2',
      memoryCard: {
        rootAnchors: 'Index on 4th string (+0fr) and pinky on 2nd string (+3fr) pin Root 1(Do) around the classic D-chord triangle.',
        minorCenter: 'Ring on 5th string (+2fr) and index on 2nd string (+0fr) outline relative minor 6(La).',
        handStrength: 'Shines for upper-register D-triad sweeps, double-stop slides, and major sequences—completing the loop back to Mi.',
      },
    },
    ja: {
      name: 'Re フォーム',
      startDegreeLabel: '6弦開始音 2',
      memoryCard: {
        rootAnchors: '4弦人差し指（+0F）と2弦小指（+3F）が主音 1(Do) を押さえ、定番のD型トライアングルに対応します。',
        minorCenter: '5弦薬指（+2F）と2弦人差し指（+0F）が平行短調の主音 6(La) になります。',
        handStrength: '高音域でのD型トライアド分散、ダブルストップスライド、メジャーシーケンスが映え、Miフォームへ循環します。',
      },
    },
    ko: {
      name: 'Re 폼',
      startDegreeLabel: '6번줄 시작음 2',
      memoryCard: {
        rootAnchors: '4번줄 검지(+0F)와 2번줄 소지(+3F)가 으뜸음 1(Do)을 잡아주며 클래식 D형 삼각형 코드와 일치합니다.',
        minorCenter: '5번줄 약지(+2F)와 2번줄 검지(+0F)가 나란한 단조 으뜸음 6(La)에 놓입니다.',
        handStrength: '고음역대 D형 트라이어드 아르페지오, 더블스톱 슬라이드, 메이저 시퀀스에 강하며 Mi 폼으로 완벽히 순환됩니다.',
      },
    },
  },
};

export const PRACTICE_PHASE_I18N: Record<
  ScalePracticeModule,
  Record<Locale, { label: string; shortLabel: string; shortName: string }>
> = {
  scale: {
    'zh-CN': { label: '模块 1 · 基础音阶上下行', shortLabel: '4m 音阶', shortName: '音阶' },
    'zh-TW': { label: '模組 1 · 基礎音階上下行', shortLabel: '4m 音階', shortName: '音階' },
    en: { label: 'Module 1 · Scale Run', shortLabel: '4m Scale', shortName: 'Scale' },
    ja: { label: 'モジュール 1 · 基本音階上下行', shortLabel: '4m 音階', shortName: '音階' },
    ko: { label: '모듈 1 · 기본 스케일 상·하행', shortLabel: '4m 음계', shortName: '음계' },
  },
  thirds: {
    'zh-CN': { label: '模块 2 · 三度模进滚指', shortLabel: '4m 模进', shortName: '模进' },
    'zh-TW': { label: '模組 2 · 三度模進滾指', shortLabel: '4m 模進', shortName: '模進' },
    en: { label: 'Module 2 · Thirds & Rolls', shortLabel: '4m Thirds', shortName: 'Thirds' },
    ja: { label: 'モジュール 2 · 3度進行＆ロール', shortLabel: '4m 3度', shortName: '3度' },
    ko: { label: '모듈 2 · 3도 시퀀스·롤링', shortLabel: '4m 3도', shortName: '3도' },
  },
  blind: {
    'zh-CN': { label: '模块 3 · 移调盲找抽题', shortLabel: '4m 移调', shortName: '移调' },
    'zh-TW': { label: '模組 3 · 移調盲找抽題', shortLabel: '4m 移調', shortName: '移調' },
    en: { label: 'Module 3 · Blind Quiz', shortLabel: '4m Quiz', shortName: 'Quiz' },
    ja: { label: 'モジュール 3 · 移調ブラインド', shortLabel: '4m 移調', shortName: '移調' },
    ko: { label: '모듈 3 · 이조 블라인드', shortLabel: '4m 이조', shortName: '이조' },
  },
  improv: {
    'zh-CN': { label: '模块 4 · 垫音即兴示范', shortLabel: '3m 即兴', shortName: '即兴' },
    'zh-TW': { label: '模組 4 · 墊音即興示範', shortLabel: '3m 即興', shortName: '即興' },
    en: { label: 'Module 4 · Drone Improv', shortLabel: '3m Improv', shortName: 'Improv' },
    ja: { label: 'モジュール 4 · パッド即興', shortLabel: '3m 即興', shortName: '即興' },
    ko: { label: '모듈 4 · 드론 즉흥 연주', shortLabel: '3m 즉흥', shortName: '즉흥' },
  },
};
