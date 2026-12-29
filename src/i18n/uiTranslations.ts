import type { AnnotationMode, Locale, ThemePreference, WorkspaceTab } from '../types';

export interface LocaleOption {
  id: Locale;
  nativeName: string;
  shortLabel: string;
  htmlLang: string;
}

export const LOCALE_OPTIONS: LocaleOption[] = [
  { id: 'zh-CN', nativeName: '简体中文', shortLabel: '简中', htmlLang: 'zh-CN' },
  { id: 'zh-TW', nativeName: '繁體中文', shortLabel: '繁中', htmlLang: 'zh-TW' },
  { id: 'en', nativeName: 'English', shortLabel: 'EN', htmlLang: 'en' },
  { id: 'ja', nativeName: '日本語', shortLabel: '日本語', htmlLang: 'ja' },
  { id: 'ko', nativeName: '한국어', shortLabel: '한국어', htmlLang: 'ko' },
];

export interface UiMessages {
  docTitle: string;
  footer: string;
  header: {
    brandSubtitle: string;
    navAria: string;
    tabs: Record<WorkspaceTab, { label: string; shortLabel: string }>;
    capoBadge: (fret: number) => string;
    languageAria: string;
    languageTitle: string;
    themeAria: string;
    themes: Record<ThemePreference, string>;
  };
  annotation: {
    aria: string;
    modes: Record<AnnotationMode, { label: string; hint: string }>;
  };
  capo: {
    title: string;
    concertKey: string;
    playAs: string;
    fingeredKeyShape: (keyId: string) => string;
    capoAtFret: (fret: number) => string;
    noCapo: string;
    decreaseAria: string;
    increaseAria: string;
    resetTitle: string;
    reset: string;
    collapse: string;
    expand24: string;
    hardKeyShortcuts: string;
    all24Keys: string;
    majorGroup: string;
    minorGroup: string;
    playKeyLabel: (shortName: string) => string;
    noCapoShort: string;
    capoFretShort: (fret: number) => string;
    topPick: string;
    ergonomicScore: (score: number) => string;
  };
  progression: {
    diatonicMatrixTitle: (keyName: string) => string;
    chordRoot: string;
    diatonicHint: string;
    queueFullTitle: string;
    addChordTitle: (chordName: string) => string;
    templatesTitle: string;
    templatesCount: (count: number) => string;
    chainTitle: string;
    currentAvg: string;
    aiOptimal: string;
    alreadyOptimal: string;
    applyOptimal: string;
    resetStandard: string;
    playlistsBtn: (count: number) => string;
    slotStart: string;
    slotEnd: string;
    auditionVoicingTitle: string;
    minTwoChordsTitle: string;
    removeSlotTitle: string;
    concertShort: (name: string) => string;
    selectVoicingAria: (chordName: string) => string;
    onlyStandardVoicing: string;
    wrapBridgeTitle: (from: string, to: string) => string;
    bridgeTitle: (from: string, to: string) => string;
    wrapBridge: string;
    transitionBridge: string;
    anchorBadge: (count: number) => string;
    slideBadge: (count: number) => string;
    crossOverBadge: string;
    fullChangeBadge: string;
    pastePlaceholder: string;
    pasteSubmit: string;
    pasteEmpty: string;
    pasteUnrecognized: (list: string) => string;
    pasteSuccessSkipped: (count: number, list: string) => string;
    pasteSuccess: (count: number) => string;
    localPlaylistsTitle: string;
    playlistNamePlaceholder: string;
    saveCurrentPlaylist: string;
    builtInBadge: string;
    deletePlaylistTitle: string;
    playlistMeta: (keyId: string, capo: number, bpm: number, chain: string) => string;
  };
  pair: {
    title: string;
    subtitle: string;
    fromChord: string;
    toChord: string;
    audition: string;
    selectFromChordAria: string;
    selectFromVoicingAria: string;
    selectToChordAria: string;
    selectToVoicingAria: string;
    concertInline: (name: string) => string;
    swapTitle: string;
    presetsHeading: string;
  };
  fretboard: {
    highPosition: (fret: number) => string;
    prepChange: string;
    auditionChord: (name: string) => string;
    svgAria: (from: string, to: string) => string;
    capoNut: (fret: number) => string;
    fretWithConcert: (fret: number, concert: number) => string;
    fretOnly: (fret: number) => string;
    playOnce: string;
    playSequenceOnce: string;
    stopSequence: string;
    slowMo: string;
    scrubberAria: string;
    legendAnchor: string;
    legendSlide: string;
    legendJump: string;
    legendThumb: string;
  };
  breakdown: {
    title: string;
    metricAnchor: string;
    metricSlide: string;
    metricDistance: string;
    perFingerHeading: string;
    posLift: string;
    posBarre: (fret: number) => string;
    posStringFret: (stringNum: number, fret: number) => string;
    miniCompareHeading: string;
    chordRoot: string;
    chordTone: string;
    fromRole: string;
    toRole: string;
    tonesAndTipsHeading: string;
    fromPrefix: string;
    toPrefix: string;
    defaultFromTip: string;
    defaultToTip: string;
  };
  rhythm: {
    modeProgression: string;
    modePair: string;
    title: (modeLabel: string) => string;
    timeSignature: (sig: string) => string;
    pickingRuleAria: string;
    ruleEconomyShort: string;
    ruleAlternateShort: string;
    metronomeTitle: string;
    metronome: string;
    stopLoop: string;
    startLoop: string;
    strumGroup: string;
    strumNotationAria: string;
    strumNotationTab: string;
    strumNotationHand: string;
    strumLegendTab: string;
    strumLegendHand: string;
    pluckLegend: string;
    pluckGroup: string;
    currentRulePrefix: string;
    ruleEconomyFull: string;
    ruleAlternateFull: string;
    prepWarning: string;
    completedLoops: (count: number) => string;
    tempo: string;
    bpmAria: string;
    speedTrainer: string;
    startBpm: string;
    targetBpm: string;
    everyPrefix: string;
    loopsUnit: string;
    incrementPrefix: string;
  };
  scales: {
    title: (keyLabel: string) => string;
    scaleMajor: string;
    scalePentatonic: string;
    scaleBlues: string;
    viewBox: string;
    viewFull: string;
    cagedShapeTag: (letter: string) => string;
    keys12Hint: string;
    fretCoverage: (min: number, max: number) => string;
    chordOutlineToggle: string;
    highlightTriadToggle: string;
    strumPositionChord: string;
    svgAria: (keyLabel: string, shapeName: string) => string;
    openString: string;
    fretLabel: (fret: number) => string;
    legendRoot: string;
    legendMinorRoot: string;
    legendChordTones: string;
    legendBlueNote: string;
    clickToPlayHint: string;
    modulesHeading: string;
    mod1Title: (mins: number) => string;
    mod1Desc: (steps: number) => string;
    mod1Stop: string;
    mod1Start: string;
    mod2Title: (mins: number) => string;
    mod2Desc: string;
    mod2Stop: string;
    mod2Start: string;
    mod3Title: (mins: number) => string;
    mod3Desc: string;
    mod3Roll: string;
    mod3Reveal: string;
    mod3QuizLabel: string;
    mod3Revealed: (min: number, max: number) => string;
    mod3Hint: (startDegreeLabel: string) => string;
    mod4Title: (mins: number) => string;
    mod4Desc: (majorName: string, relativeMinorName: string) => string;
    mod4StopDrone: string;
    mod4StartDrone: string;
    mod4StopLick: string;
    mod4StartLick: string;
    pickingMonitorHeading: string;
    padActive: string;
    downstroke: string;
    upstroke: string;
    waitingHint: string;
    stringFretTag: (stringNum: number, fret: number, tag: string) => string;
    fingerRollAlert: string;
    speed: string;
    scaleBpmAria: string;
    quarterNote: string;
    eighthNote: string;
    metronomeOnly: string;
    timerHeading: (totalMins: number) => string;
    totalProgress: (pct: number) => string;
    timerTotalRemaining: (timeStr: string) => string;
    timerPresetCustom: string;
    timerCustomHint: string;
    timerAutoAdvance: string;
    timerCompleted: string;
    timerSkipped: string;
    pause: string;
    startTimer: string;
    resumeTimer: string;
    restartTimer: string;
    addOneMinTitle: string;
    resetTimerTitle: string;
    memoryCardTitle: (shapeName: string) => string;
    memoryCardCaged: (letter: string) => string;
    rootAnchorsLabel: string;
    minorCenterLabel: string;
    handStrengthLabel: string;
  };
}

export const UI_MESSAGES: Record<Locale, UiMessages> = {
  'zh-CN': {
    docTitle: '吉他和弦转换与五大指型实验室 · Guitar Transition & CAGED Studio',
    footer: 'Guitar Transition & CAGED Studio',
    header: {
      brandSubtitle: '和弦转换运动学与五大 CAGED 指型实验室',
      navAria: '主工作区导航',
      tabs: {
        progression: { label: '调式走向编排', shortLabel: '走向编排' },
        pair: { label: '双和弦精析', shortLabel: '双和弦' },
        scales: { label: '五大指型音阶', shortLabel: '指型音阶' },
      },
      capoBadge: (fret) => `CAPO ${fret}品`,
      languageAria: '语言切换',
      languageTitle: '切换界面语言',
      themeAria: '外观主题切换',
      themes: {
        system: '跟随系统主题',
        light: '白天模式',
        dark: '夜晚模式',
      },
    },
    annotation: {
      aria: '指板标注模式切换',
      modes: {
        finger: { label: '指法 1234', hint: '指法 1234（含大拇指 T）' },
        note: { label: '音名 CDEF', hint: '音名 CDEF（随 Capo 显示实音）' },
        solfege: { label: '简谱 1234', hint: '简谱 1234（按当前调首调简谱）' },
        interval: { label: '音程 R35', hint: '音程 R35（相对和弦根音或音阶主音）' },
      },
    },
    capo: {
      title: 'Capo 智能换调推荐器',
      concertKey: '实音原调',
      playAs: '按',
      fingeredKeyShape: (keyId) => `${keyId} 调指法`,
      capoAtFret: (fret) => `变调夹 ${fret} 品`,
      noCapo: '空品无变调夹',
      decreaseAria: '降低变调夹品位',
      increaseAria: '升高变调夹品位',
      resetTitle: '归零变调夹',
      reset: '归零',
      collapse: '收起推荐',
      expand24: '24 调换算',
      hardKeyShortcuts: '热门难按调一键换算：',
      all24Keys: '全部 24 大小调：',
      majorGroup: '12 个自然大调',
      minorGroup: '12 个自然小调',
      playKeyLabel: (shortName) => `按 ${shortName} 调`,
      noCapoShort: '不夹 Capo',
      capoFretShort: (fret) => `夹 ${fret} 品`,
      topPick: '首推',
      ergonomicScore: (score) => `顺手度 ${score}`,
    },
    progression: {
      diatonicMatrixTitle: (keyName) => `调式顺阶和弦矩阵 · ${keyName}`,
      chordRoot: '和弦根音',
      diatonicHint: '点击卡片试听，右上角 + 追加到下方走向队列（上限 8 个）',
      queueFullTitle: '走向队列已达 8 个上限',
      addChordTitle: (name) => `将 ${name} 追加到走向队列`,
      templatesTitle: '调内经典走向模板（点击自动移调生成）：',
      templatesCount: (count) => `共 ${count} 套经典套路`,
      chainTitle: '连环和弦走向与 AI 全局最优指法',
      currentAvg: '当前均分',
      aiOptimal: 'AI 最优',
      alreadyOptimal: '已达 AI 最优',
      applyOptimal: '应用 AI 最优',
      resetStandard: '恢复标准指法',
      playlistsBtn: (count) => `练习歌单 (${count})`,
      slotStart: '起',
      slotEnd: '止',
      auditionVoicingTitle: '试听当前指法',
      minTwoChordsTitle: '至少保留 2 个和弦',
      removeSlotTitle: '从走向中移除',
      concertShort: (name) => `实${name}`,
      selectVoicingAria: (name) => `选择 ${name} 的指法变体`,
      onlyStandardVoicing: '唯一标准指法',
      wrapBridgeTitle: (from, to) => `点击精析回环过渡：${from} → ${to}`,
      bridgeTitle: (from, to) => `点击精析该段过渡：${from} → ${to}`,
      wrapBridge: '回环 ↺',
      transitionBridge: '转换桥梁',
      anchorBadge: (count) => `${count}锚点`,
      slideBadge: (count) => `${count}滑移`,
      crossOverBadge: '有交叉',
      fullChangeBadge: '全换指',
      pastePlaceholder: '快捷粘贴和弦走向，例如：C G/B Am Am/G F G 或 G C Am7 D7',
      pasteSubmit: '解析并 AI 编排',
      pasteEmpty: '请输入和弦走向，例如：C G/B Am Am/G F G',
      pasteUnrecognized: (list) => `未识别到有效和弦：${list}`,
      pasteSuccessSkipped: (count, list) =>
        `已解析 ${count} 个和弦并应用 AI 最优指法（跳过未收录：${list}）`,
      pasteSuccess: (count) => `已解析 ${count} 个和弦并自动锁定 AI 全局最优连环指法`,
      localPlaylistsTitle: '本地练习歌单（自动保存至浏览器）',
      playlistNamePlaceholder: '给当前走向命名收藏...',
      saveCurrentPlaylist: '收藏当前',
      builtInBadge: '内置实战',
      deletePlaylistTitle: '删除歌单',
      playlistMeta: (keyId, capo, bpm, chain) =>
        `${keyId}调 · Capo ${capo} · ${bpm} BPM · ${chain}`,
    },
    pair: {
      title: '双和弦指法变体深度对比',
      subtitle: '自由组合任意两个和弦及其进阶变体，对比锚点与滑移省力差异',
      fromChord: '起始和弦',
      toChord: '目标和弦',
      audition: '试听',
      selectFromChordAria: '选择起始和弦',
      selectFromVoicingAria: '选择起始和弦指法变体',
      selectToChordAria: '选择目标和弦',
      selectToVoicingAria: '选择目标和弦指法变体',
      concertInline: (name) => `实音 ${name} ·`,
      swapTitle: '互换起始与目标和弦',
      presetsHeading: '经典实战指法对比案例：',
    },
    fretboard: {
      highPosition: (fret) => `高把位 ${fret}品起`,
      prepChange: '准备换指!',
      auditionChord: (name) => `试听 ${name}`,
      svgAria: (from, to) => `动态吉他指板：${from} 到 ${to} 转换轨迹`,
      capoNut: (fret) => `CAPO ${fret}品`,
      fretWithConcert: (f, c) => `${f}品(实${c})`,
      fretOnly: (f) => `${f}品`,
      playOnce: '单次演示',
      playSequenceOnce: '整段演示',
      stopSequence: '停止演示',
      slowMo: '0.5x 慢镜',
      scrubberAria: '手动逐帧拖动换指进度',
      legendAnchor: '锚点保留',
      legendSlide: '同弦滑移',
      legendJump: '跨弦换位',
      legendThumb: '拇指 T',
    },
    breakdown: {
      title: '运动学省力拆解',
      metricAnchor: '锚点指',
      metricSlide: '同弦滑移',
      metricDistance: '总位移',
      perFingerHeading: '逐指动作轨迹（1 / 2 / 3 / 4 / T）',
      posLift: '抬空',
      posBarre: (fret) => `${fret}品横按`,
      posStringFret: (s, f) => `${s}弦${f}品`,
      miniCompareHeading: '起止和弦速查对照（点击试听）',
      chordRoot: '和弦根音',
      chordTone: '构成音',
      fromRole: '起始和弦',
      toRole: '目标和弦',
      tonesAndTipsHeading: '和弦组成音与指法要点',
      fromPrefix: '起',
      toPrefix: '止',
      defaultFromTip: '保持指尖垂直指板，避免误碰相邻空弦。',
      defaultToTip: '落指前在空中预先成形，优先让低音根音精准落位。',
    },
    rhythm: {
      modeProgression: '全走向循环跟练',
      modePair: '双和弦循环跟练',
      title: (modeLabel) => `右手节奏型与变速爬坡 · ${modeLabel}`,
      timeSignature: (sig) => `${sig} 拍`,
      pickingRuleAria: '拨弦规则切换',
      ruleEconomyShort: '顺势拨弦',
      ruleAlternateShort: '严格交替',
      metronomeTitle: '节拍器声效开关',
      metronome: '节拍器',
      stopLoop: '停止跟练',
      startLoop: '开始循环跟练',
      strumGroup: '常用扫弦节奏（6 种）',
      strumNotationAria: '扫弦箭头方向视角切换',
      strumNotationTab: '六线谱 (↑下扫)',
      strumNotationHand: '手势 (↓下扫)',
      strumLegendTab: '↑ 下扫 (6→1) · ↓ 上扫 (1→6)',
      strumLegendHand: '↓ 下扫 (6→1) · ↑ 上扫 (1→6)',
      pluckLegend: '↓ 下拨 · ↑ 上拨',
      pluckGroup: '常用分解节奏（6 种）',
      currentRulePrefix: '当前规则：',
      ruleEconomyFull: '顺势拨弦 (Economy)',
      ruleAlternateFull: '严格交替拨弦 (Alternate)',
      prepWarning: '准备换指!',
      completedLoops: (count) => `已完成 ${count} 轮循环`,
      tempo: '当前速度',
      bpmAria: '当前 BPM 速度',
      speedTrainer: '变速爬坡',
      startBpm: '起始',
      targetBpm: '目标',
      everyPrefix: '每',
      loopsUnit: '轮',
      incrementPrefix: '递增 +',
    },
    scales: {
      title: (keyLabel) => `五大 CAGED 指型音阶交互实验室 · ${keyLabel}`,
      scaleMajor: '自然大调 (7音)',
      scalePentatonic: '五声音阶 (5音)',
      scaleBlues: '布鲁斯 (+b3/b5)',
      viewBox: '单指型特写',
      viewFull: '全指板 0-15品',
      cagedShapeTag: (letter) => `${letter}型`,
      keys12Hint: '12 大调实时移调（点击自动重算把位，斜杠后为关系自然小调）：',
      fretCoverage: (min, max) => `当前覆盖 ${min}–${max} 品`,
      chordOutlineToggle: 'CAGED 和弦轮廓虚线圈',
      highlightTriadToggle: '高亮 1·3·5 和弦内音',
      strumPositionChord: '扫响当前把位主和弦',
      svgAria: (keyLabel, shapeName) => `${keyLabel} ${shapeName} 交互音阶指板`,
      openString: '空弦',
      fretLabel: (f) => `${f}品`,
      legendRoot: '主音 1(Do)',
      legendMinorRoot: '关系小主 6(La)',
      legendChordTones: '和弦内音 3·5',
      legendBlueNote: '蓝调音 b3/b5',
      clickToPlayHint: '点击指板任意音符即可发声听辨',
      modulesHeading: '4 大结构化日常练习模块',
      mod1Title: (mins) =>
        mins > 0 ? `模块 1 · 基础音阶上下行（${mins} 分钟）` : '模块 1 · 基础音阶上下行',
      mod1Desc: (steps) =>
        `从六弦最低音逐音上行至一弦最高音再原路折返，保持一指一品与严格交替拨弦（↓ ↑），共 ${steps} 步音符。`,
      mod1Stop: '停止演示',
      mod1Start: '开始音阶上下行',
      mod2Title: (mins) =>
        mins > 0 ? `模块 2 · 三度模进与同品滚指训练（${mins} 分钟）` : '模块 2 · 三度模进与同品滚指训练',
      mod2Desc:
        '自动生成 1-3, 2-4, 3-5... 折返三度模进序列。当连续两音落在相邻弦同一品格时，指板与右侧大屏将自动点亮「⚡ 同品滚指 (Finger Rolling)」预警，训练指腹滚动消音技巧。',
      mod2Stop: '停止模进',
      mod2Start: '启动三度模进',
      mod3Title: (mins) =>
        mins > 0 ? `模块 3 · 全指板移调盲找抽题器（${mins} 分钟）` : '模块 3 · 全指板移调盲找抽题器',
      mod3Desc:
        '抽取随机「调式 + 指型」，先在真琴上独立找到六弦起始音与主音 1(Do) 定位，再点击揭晓核对。',
      mod3Roll: '随机抽题',
      mod3Reveal: '揭晓定位',
      mod3QuizLabel: '当前盲找考题',
      mod3Revealed: (min, max) => `已揭晓并同步至上方指板：${min}–${max} 品区域`,
      mod3Hint: (label) => `请先在吉他指板上盲找 ${label} 位置...`,
      mod4Title: (mins) =>
        mins > 0 ? `模块 4 · 环境垫音即兴 & 五声乐句示范（${mins} 分钟）` : '模块 4 · 环境垫音即兴 & 五声乐句示范',
      mod4Desc: (major, minor) =>
        `开启当前 ${major} 大调（${minor} 小调）柔和持续和声垫音 Pad，自由围绕红/琥珀主音即兴，或播放内置五声音阶乐句听辨乐感。`,
      mod4StopDrone: '关闭环境垫音 Pad',
      mod4StartDrone: '开启环境垫音 Pad',
      mod4StopLick: '停止五声示范',
      mod4StartLick: '五声乐句示范',
      pickingMonitorHeading: '实时交替拨弦大屏',
      padActive: 'Pad 发声中',
      downstroke: '下拨 Downstroke',
      upstroke: '上拨 Upstroke',
      waitingHint: '等待开始演示或点击音符',
      stringFretTag: (s, f, tag) => `${s}弦 ${f}品 · ${tag}`,
      fingerRollAlert: '同品滚指 (Finger Rolling) · 指腹平滑滚动切换相邻弦',
      speed: '速度',
      scaleBpmAria: '音阶练习 BPM',
      quarterNote: '四分音符',
      eighthNote: '八分音符',
      metronomeOnly: '仅节拍器',
      timerHeading: (totalMins) => `${totalMins} 分钟练琴倒计时`,
      totalProgress: (pct) => `总进度 ${pct}%`,
      timerTotalRemaining: (timeStr) => `总剩余 ${timeStr}`,
      timerPresetCustom: '自定义',
      timerCustomHint: '各模块分钟数（设为 0 可跳过该项）',
      timerAutoAdvance: '阶段结束自动切下一项',
      timerCompleted: '全部训练已完成',
      timerSkipped: '跳过',
      pause: '暂停',
      startTimer: '开始计时',
      resumeTimer: '继续计时',
      restartTimer: '再来一轮',
      addOneMinTitle: '为当前阶段加时 1 分钟',
      resetTimerTitle: '重置当前练琴倒计时',
      memoryCardTitle: (shapeName) => `${shapeName} 核心记忆卡`,
      memoryCardCaged: (letter) => `CAGED · ${letter} 指型`,
      rootAnchorsLabel: '主音锚点：',
      minorCenterLabel: '关系小调重心：',
      handStrengthLabel: '手型优势：',
    },
  },

  'zh-TW': {
    docTitle: '吉他和弦轉換與五大指型實驗室 · Guitar Transition & CAGED Studio',
    footer: 'Guitar Transition & CAGED Studio',
    header: {
      brandSubtitle: '和弦轉換運動學與五大 CAGED 指型實驗室',
      navAria: '主工作區導覽',
      tabs: {
        progression: { label: '調式走向編排', shortLabel: '走向編排' },
        pair: { label: '雙和弦精析', shortLabel: '雙和弦' },
        scales: { label: '五大指型音階', shortLabel: '指型音階' },
      },
      capoBadge: (fret) => `CAPO ${fret}格`,
      languageAria: '語言切換',
      languageTitle: '切換介面語言',
      themeAria: '外觀主題切換',
      themes: {
        system: '跟隨系統主題',
        light: '日間模式',
        dark: '夜間模式',
      },
    },
    annotation: {
      aria: '指板標註模式切換',
      modes: {
        finger: { label: '指法 1234', hint: '指法 1234（含大拇指 T）' },
        note: { label: '音名 CDEF', hint: '音名 CDEF（隨 Capo 顯示實音）' },
        solfege: { label: '簡譜 1234', hint: '簡譜 1234（依目前調性首調簡譜）' },
        interval: { label: '音程 R35', hint: '音程 R35（相對和弦根音或音階主音）' },
      },
    },
    capo: {
      title: 'Capo 智慧移調推薦器',
      concertKey: '實音原調',
      playAs: '按',
      fingeredKeyShape: (keyId) => `${keyId} 調指法`,
      capoAtFret: (fret) => `移調夾 ${fret} 格`,
      noCapo: '空格無移調夾',
      decreaseAria: '降低移調夾格數',
      increaseAria: '升高移調夾格數',
      resetTitle: '歸零移調夾',
      reset: '歸零',
      collapse: '收合推薦',
      expand24: '24 調換算',
      hardKeyShortcuts: '熱門難按調一鍵換算：',
      all24Keys: '全部 24 大小調：',
      majorGroup: '12 個自然大調',
      minorGroup: '12 個自然小調',
      playKeyLabel: (shortName) => `按 ${shortName} 調`,
      noCapoShort: '不夾 Capo',
      capoFretShort: (fret) => `夾 ${fret} 格`,
      topPick: '首推',
      ergonomicScore: (score) => `順手度 ${score}`,
    },
    progression: {
      diatonicMatrixTitle: (keyName) => `調式順階和弦矩陣 · ${keyName}`,
      chordRoot: '和弦根音',
      diatonicHint: '點擊卡片試聽，右上角 + 加入下方走向佇列（上限 8 個）',
      queueFullTitle: '走向佇列已達 8 個上限',
      addChordTitle: (name) => `將 ${name} 加入走向佇列`,
      templatesTitle: '調內經典走向範本（點擊自動移調產生）：',
      templatesCount: (count) => `共 ${count} 套經典進行`,
      chainTitle: '連環和弦走向與 AI 全域最佳指法',
      currentAvg: '目前均分',
      aiOptimal: 'AI 最佳',
      alreadyOptimal: '已達 AI 最佳',
      applyOptimal: '套用 AI 最佳',
      resetStandard: '還原標準指法',
      playlistsBtn: (count) => `練習歌單 (${count})`,
      slotStart: '起',
      slotEnd: '止',
      auditionVoicingTitle: '試聽目前指法',
      minTwoChordsTitle: '至少保留 2 個和弦',
      removeSlotTitle: '從走向中移除',
      concertShort: (name) => `實${name}`,
      selectVoicingAria: (name) => `選擇 ${name} 的指法變體`,
      onlyStandardVoicing: '唯一標準指法',
      wrapBridgeTitle: (from, to) => `點擊精析循環過渡：${from} → ${to}`,
      bridgeTitle: (from, to) => `點擊精析此段過渡：${from} → ${to}`,
      wrapBridge: '循環 ↺',
      transitionBridge: '轉換橋樑',
      anchorBadge: (count) => `${count}錨點`,
      slideBadge: (count) => `${count}滑移`,
      crossOverBadge: '有交叉',
      fullChangeBadge: '全換指',
      pastePlaceholder: '快速貼上和弦走向，例如：C G/B Am Am/G F G 或 G C Am7 D7',
      pasteSubmit: '解析並 AI 編排',
      pasteEmpty: '請輸入和弦走向，例如：C G/B Am Am/G F G',
      pasteUnrecognized: (list) => `未辨識到有效和弦：${list}`,
      pasteSuccessSkipped: (count, list) =>
        `已解析 ${count} 個和弦並套用 AI 最佳指法（略過未收錄：${list}）`,
      pasteSuccess: (count) => `已解析 ${count} 個和弦並自動鎖定 AI 全域最佳連環指法`,
      localPlaylistsTitle: '本機練習歌單（自動儲存至瀏覽器）',
      playlistNamePlaceholder: '為目前走向命名收藏...',
      saveCurrentPlaylist: '收藏目前',
      builtInBadge: '內建實戰',
      deletePlaylistTitle: '刪除歌單',
      playlistMeta: (keyId, capo, bpm, chain) =>
        `${keyId}調 · Capo ${capo} · ${bpm} BPM · ${chain}`,
    },
    pair: {
      title: '雙和弦指法變體深度對比',
      subtitle: '自由組合任意兩個和弦與進階變體，比較錨點與滑移省力差異',
      fromChord: '起始和弦',
      toChord: '目標和弦',
      audition: '試聽',
      selectFromChordAria: '選擇起始和弦',
      selectFromVoicingAria: '選擇起始和弦指法變體',
      selectToChordAria: '選擇目標和弦',
      selectToVoicingAria: '選擇目標和弦指法變體',
      concertInline: (name) => `實音 ${name} ·`,
      swapTitle: '互換起始與目標和弦',
      presetsHeading: '經典實戰指法對比案例：',
    },
    fretboard: {
      highPosition: (fret) => `高把位 ${fret}格起`,
      prepChange: '準備換指!',
      auditionChord: (name) => `試聽 ${name}`,
      svgAria: (from, to) => `動態吉他指板：${from} 到 ${to} 轉換軌跡`,
      capoNut: (fret) => `CAPO ${fret}格`,
      fretWithConcert: (f, c) => `${f}格(實${c})`,
      fretOnly: (f) => `${f}格`,
      playOnce: '單次示範',
      playSequenceOnce: '整段示範',
      stopSequence: '停止示範',
      slowMo: '0.5x 慢鏡',
      scrubberAria: '手動逐格拖曳換指進度',
      legendAnchor: '錨點保留',
      legendSlide: '同弦滑移',
      legendJump: '跨弦換位',
      legendThumb: '拇指 T',
    },
    breakdown: {
      title: '運動學省力拆解',
      metricAnchor: '錨點指',
      metricSlide: '同弦滑移',
      metricDistance: '總位移',
      perFingerHeading: '逐指動作軌跡（1 / 2 / 3 / 4 / T）',
      posLift: '抬空',
      posBarre: (fret) => `${fret}格封閉`,
      posStringFret: (s, f) => `${s}弦${f}格`,
      miniCompareHeading: '起止和弦速查對照（點擊試聽）',
      chordRoot: '和弦根音',
      chordTone: '構成音',
      fromRole: '起始和弦',
      toRole: '目標和弦',
      tonesAndTipsHeading: '和弦組成音與指法要點',
      fromPrefix: '起',
      toPrefix: '止',
      defaultFromTip: '保持指尖垂直指板，避免誤觸相鄰空弦。',
      defaultToTip: '落指前於空中預先成形，優先讓低音根音精準落位。',
    },
    rhythm: {
      modeProgression: '全走向循環跟練',
      modePair: '雙和弦循環跟練',
      title: (modeLabel) => `右手節奏型與變速爬坡 · ${modeLabel}`,
      timeSignature: (sig) => `${sig} 拍`,
      pickingRuleAria: '撥弦規則切換',
      ruleEconomyShort: '順勢撥弦',
      ruleAlternateShort: '嚴格交替',
      metronomeTitle: '節拍器音效開關',
      metronome: '節拍器',
      stopLoop: '停止跟練',
      startLoop: '開始循環跟練',
      strumGroup: '常用刷弦節奏（6 種）',
      strumNotationAria: '刷弦箭頭方向視角切換',
      strumNotationTab: '六線譜 (↑下刷)',
      strumNotationHand: '手勢 (↓下刷)',
      strumLegendTab: '↑ 下刷 (6→1) · ↓ 上刷 (1→6)',
      strumLegendHand: '↓ 下刷 (6→1) · ↑ 上刷 (1→6)',
      pluckLegend: '↓ 下撥 · ↑ 上撥',
      pluckGroup: '常用分解節奏（6 種）',
      currentRulePrefix: '目前規則：',
      ruleEconomyFull: '順勢撥弦 (Economy)',
      ruleAlternateFull: '嚴格交替撥弦 (Alternate)',
      prepWarning: '準備換指!',
      completedLoops: (count) => `已完成 ${count} 輪循環`,
      tempo: '目前速度',
      bpmAria: '目前 BPM 速度',
      speedTrainer: '變速爬坡',
      startBpm: '起始',
      targetBpm: '目標',
      everyPrefix: '每',
      loopsUnit: '輪',
      incrementPrefix: '遞增 +',
    },
    scales: {
      title: (keyLabel) => `五大 CAGED 指型音階互動實驗室 · ${keyLabel}`,
      scaleMajor: '自然大調 (7音)',
      scalePentatonic: '五聲音階 (5音)',
      scaleBlues: '藍調 (+b3/b5)',
      viewBox: '單指型特寫',
      viewFull: '全指板 0-15格',
      cagedShapeTag: (letter) => `${letter}型`,
      keys12Hint: '12 大調即時移調（點擊自動重算把位，斜線後為關係自然小調）：',
      fretCoverage: (min, max) => `目前涵蓋 ${min}–${max} 格`,
      chordOutlineToggle: 'CAGED 和弦輪廓虛線圈',
      highlightTriadToggle: '標亮 1·3·5 和弦內音',
      strumPositionChord: '刷響目前把位主和弦',
      svgAria: (keyLabel, shapeName) => `${keyLabel} ${shapeName} 互動音階指板`,
      openString: '空弦',
      fretLabel: (f) => `${f}格`,
      legendRoot: '主音 1(Do)',
      legendMinorRoot: '關係小主 6(La)',
      legendChordTones: '和弦內音 3·5',
      legendBlueNote: '藍調音 b3/b5',
      clickToPlayHint: '點擊指板任意音符即可發聲聽辨',
      modulesHeading: '4 大結構化日常練習模組',
      mod1Title: (mins) =>
        mins > 0 ? `模組 1 · 基礎音階上下行（${mins} 分鐘）` : '模組 1 · 基礎音階上下行',
      mod1Desc: (steps) =>
        `從六弦最低音逐音上行至一弦最高音再原路折返，保持一指一格與嚴格交替撥弦（↓ ↑），共 ${steps} 步音符。`,
      mod1Stop: '停止示範',
      mod1Start: '開始音階上下行',
      mod2Title: (mins) =>
        mins > 0 ? `模組 2 · 三度模進與同格滾指訓練（${mins} 分鐘）` : '模組 2 · 三度模進與同格滾指訓練',
      mod2Desc:
        '自動產生 1-3, 2-4, 3-5... 折返三度模進序列。當連續兩音落在相鄰弦同一格時，指板與右側大屏將自動點亮「⚡ 同格滾指 (Finger Rolling)」預警，訓練指腹滾動消音技巧。',
      mod2Stop: '停止模進',
      mod2Start: '啟動三度模進',
      mod3Title: (mins) =>
        mins > 0 ? `模組 3 · 全指板移調盲找抽題器（${mins} 分鐘）` : '模組 3 · 全指板移調盲找抽題器',
      mod3Desc:
        '隨機抽取「調式 + 指型」，先在實琴上獨立找到六弦起始音與主音 1(Do) 定位，再點擊揭曉核對。',
      mod3Roll: '隨機抽題',
      mod3Reveal: '揭曉定位',
      mod3QuizLabel: '目前盲找考題',
      mod3Revealed: (min, max) => `已揭曉並同步至上方指板：${min}–${max} 格區域`,
      mod3Hint: (label) => `請先在吉他指板上盲找 ${label} 位置...`,
      mod4Title: (mins) =>
        mins > 0 ? `模組 4 · 環境墊音即興 & 五聲樂句示範（${mins} 分鐘）` : '模組 4 · 環境墊音即興 & 五聲樂句示範',
      mod4Desc: (major, minor) =>
        `開啟目前 ${major} 大調（${minor} 小調）柔和持續和聲墊音 Pad，自由圍繞紅/琥珀主音即興，或播放內建五聲音階樂句聽辨樂感。`,
      mod4StopDrone: '關閉環境墊音 Pad',
      mod4StartDrone: '開啟環境墊音 Pad',
      mod4StopLick: '停止五聲示範',
      mod4StartLick: '五聲樂句示範',
      pickingMonitorHeading: '即時交替撥弦大屏',
      padActive: 'Pad 發聲中',
      downstroke: '下撥 Downstroke',
      upstroke: '上撥 Upstroke',
      waitingHint: '等待開始示範或點擊音符',
      stringFretTag: (s, f, tag) => `${s}弦 ${f}格 · ${tag}`,
      fingerRollAlert: '同格滾指 (Finger Rolling) · 指腹平滑滾動切換相鄰弦',
      speed: '速度',
      scaleBpmAria: '音階練習 BPM',
      quarterNote: '四分音符',
      eighthNote: '八分音符',
      metronomeOnly: '僅節拍器',
      timerHeading: (totalMins) => `${totalMins} 分鐘練琴倒數計時`,
      totalProgress: (pct) => `總進度 ${pct}%`,
      timerTotalRemaining: (timeStr) => `總剩餘 ${timeStr}`,
      timerPresetCustom: '自訂',
      timerCustomHint: '各模組分鐘數（設為 0 可略過該項）',
      timerAutoAdvance: '階段結束自動切下一項',
      timerCompleted: '全部訓練已完成',
      timerSkipped: '略過',
      pause: '暫停',
      startTimer: '開始計時',
      resumeTimer: '繼續計時',
      restartTimer: '再來一輪',
      addOneMinTitle: '為目前階段加時 1 分鐘',
      resetTimerTitle: '重設目前練琴倒數計時',
      memoryCardTitle: (shapeName) => `${shapeName} 核心記憶卡`,
      memoryCardCaged: (letter) => `CAGED · ${letter} 指型`,
      rootAnchorsLabel: '主音錨點：',
      minorCenterLabel: '關係小調重心：',
      handStrengthLabel: '手型優勢：',
    },
  },

  en: {
    docTitle: 'Guitar Studio · Chord Kinematics & CAGED Scale Lab',
    footer: 'Guitar Transition & CAGED Studio',
    header: {
      brandSubtitle: 'Chord Transition Kinematics & CAGED Scale Lab',
      navAria: 'Main workspace navigation',
      tabs: {
        progression: { label: 'Progressions', shortLabel: 'Chords' },
        pair: { label: 'Pair Analysis', shortLabel: 'Pair' },
        scales: { label: 'CAGED Scales', shortLabel: 'Scales' },
      },
      capoBadge: (fret) => `CAPO ${fret}`,
      languageAria: 'Language selector',
      languageTitle: 'Switch interface language',
      themeAria: 'Appearance theme',
      themes: {
        system: 'Match system theme',
        light: 'Light mode',
        dark: 'Dark mode',
      },
    },
    annotation: {
      aria: 'Fretboard annotation mode',
      modes: {
        finger: { label: 'Fingers 1234', hint: 'Finger numbers 1234 (with Thumb T)' },
        note: { label: 'Notes CDEF', hint: 'Pitch names CDEF (concert pitch with Capo)' },
        solfege: { label: 'Degrees 1234', hint: 'Movable-Do scale degrees in current key' },
        interval: { label: 'Intervals R35', hint: 'Intervals relative to chord root or tonic' },
      },
    },
    capo: {
      title: 'Smart Capo Transposer',
      concertKey: 'Concert Key',
      playAs: 'Play',
      fingeredKeyShape: (keyId) => `${keyId} shapes`,
      capoAtFret: (fret) => `Capo fret ${fret}`,
      noCapo: 'No Capo',
      decreaseAria: 'Decrease capo fret',
      increaseAria: 'Increase capo fret',
      resetTitle: 'Reset capo to 0',
      reset: 'Reset',
      collapse: 'Hide Plans',
      expand24: '24-Key Transposer',
      hardKeyShortcuts: 'Quick hard-key transpositions:',
      all24Keys: 'All 24 Major / Minor Keys:',
      majorGroup: '12 Major Keys',
      minorGroup: '12 Natural Minor Keys',
      playKeyLabel: (shortName) => `Play ${shortName}`,
      noCapoShort: 'No Capo',
      capoFretShort: (fret) => `Capo ${fret}`,
      topPick: 'Top Pick',
      ergonomicScore: (score) => `Ease ${score}`,
    },
    progression: {
      diatonicMatrixTitle: (keyName) => `Diatonic Chord Matrix · ${keyName}`,
      chordRoot: 'Chord Root',
      diatonicHint: 'Click a card to audition, or + to append to the progression (max 8)',
      queueFullTitle: 'Progression queue reached the 8-chord limit',
      addChordTitle: (name) => `Add ${name} to progression`,
      templatesTitle: 'Classic Progression Templates (auto-transposed):',
      templatesCount: (count) => `${count} templates`,
      chainTitle: 'Chord Progression & AI Global Optimal Voicings',
      currentAvg: 'Current Avg',
      aiOptimal: 'AI Optimal',
      alreadyOptimal: 'AI Optimal Applied',
      applyOptimal: 'Apply AI Optimal',
      resetStandard: 'Reset Standard',
      playlistsBtn: (count) => `Playlists (${count})`,
      slotStart: 'From',
      slotEnd: 'To',
      auditionVoicingTitle: 'Audition voicing',
      minTwoChordsTitle: 'Keep at least 2 chords',
      removeSlotTitle: 'Remove from progression',
      concertShort: (name) => `→${name}`,
      selectVoicingAria: (name) => `Choose voicing variant for ${name}`,
      onlyStandardVoicing: 'Standard voicing only',
      wrapBridgeTitle: (from, to) => `Inspect loop-back transition: ${from} → ${to}`,
      bridgeTitle: (from, to) => `Inspect transition: ${from} → ${to}`,
      wrapBridge: 'Loop ↺',
      transitionBridge: 'Bridge',
      anchorBadge: (count) => `${count} Anchor`,
      slideBadge: (count) => `${count} Slide`,
      crossOverBadge: 'Cross',
      fullChangeBadge: 'Full Lift',
      pastePlaceholder: 'Paste a chord progression, e.g. C G/B Am Am/G F G or G C Am7 D7',
      pasteSubmit: 'Parse & Optimize',
      pasteEmpty: 'Enter a chord progression, e.g. C G/B Am Am/G F G',
      pasteUnrecognized: (list) => `No recognized chords found: ${list}`,
      pasteSuccessSkipped: (count, list) =>
        `Parsed ${count} chords with AI optimal voicings (skipped: ${list})`,
      pasteSuccess: (count) =>
        `Parsed ${count} chords and applied AI globally optimal loop voicings`,
      localPlaylistsTitle: 'Local Practice Playlists (saved in browser)',
      playlistNamePlaceholder: 'Name this progression to save...',
      saveCurrentPlaylist: 'Save Current',
      builtInBadge: 'Built-in',
      deletePlaylistTitle: 'Delete playlist',
      playlistMeta: (keyId, capo, bpm, chain) =>
        `Key ${keyId} · Capo ${capo} · ${bpm} BPM · ${chain}`,
    },
    pair: {
      title: 'Two-Chord Voicing Kinematics Comparison',
      subtitle:
        'Pair any two chords and voicing variants to compare anchors, slides, and hand economy',
      fromChord: 'From Chord',
      toChord: 'To Chord',
      audition: 'Play',
      selectFromChordAria: 'Select starting chord',
      selectFromVoicingAria: 'Select starting chord voicing',
      selectToChordAria: 'Select target chord',
      selectToVoicingAria: 'Select target chord voicing',
      concertInline: (name) => `Sounding ${name} ·`,
      swapTitle: 'Swap starting and target chords',
      presetsHeading: 'Curated Practical Comparison Presets:',
    },
    fretboard: {
      highPosition: (fret) => `Pos ${fret}fr+`,
      prepChange: 'Prepare Change!',
      auditionChord: (name) => `Play ${name}`,
      svgAria: (from, to) => `Dynamic guitar fretboard: ${from} to ${to} trajectory`,
      capoNut: (fret) => `CAPO ${fret}`,
      fretWithConcert: (f, c) => `F${f} (${c})`,
      fretOnly: (f) => `${f}fr`,
      playOnce: 'Demo Once',
      playSequenceOnce: 'Demo Sequence',
      stopSequence: 'Stop Demo',
      slowMo: '0.5x Slow',
      scrubberAria: 'Scrub transition frame manually',
      legendAnchor: 'Anchor',
      legendSlide: 'Same-String Slide',
      legendJump: 'String Shift',
      legendThumb: 'Thumb T',
    },
    breakdown: {
      title: 'Kinematic Effort Breakdown',
      metricAnchor: 'Anchors',
      metricSlide: 'Slides',
      metricDistance: 'Distance',
      perFingerHeading: 'Per-Finger Trajectory (1 / 2 / 3 / 4 / T)',
      posLift: 'Lift',
      posBarre: (fret) => `Barre ${fret}fr`,
      posStringFret: (s, f) => `S${s}·F${f}`,
      miniCompareHeading: 'Start / Target Chord Reference (click to play)',
      chordRoot: 'Root',
      chordTone: 'Chord Tone',
      fromRole: 'From',
      toRole: 'To',
      tonesAndTipsHeading: 'Chord Tones & Voicing Tips',
      fromPrefix: 'From',
      toPrefix: 'To',
      defaultFromTip: 'Keep fingertips arched perpendicular to the fretboard to keep open strings ringing cleanly.',
      defaultToTip: 'Pre-shape the target chord in mid-air and land the bass root note first.',
    },
    rhythm: {
      modeProgression: 'Full Progression Loop',
      modePair: 'Two-Chord Loop',
      title: (modeLabel) => `Right-Hand Rhythm & Speed Ramp · ${modeLabel}`,
      timeSignature: (sig) => `${sig} Time`,
      pickingRuleAria: 'Picking rule switch',
      ruleEconomyShort: 'Economy',
      ruleAlternateShort: 'Alternate',
      metronomeTitle: 'Toggle metronome click',
      metronome: 'Click',
      stopLoop: 'Stop Loop',
      startLoop: 'Start Loop',
      strumGroup: 'Strumming Patterns (6)',
      strumNotationAria: 'Strum arrow notation view',
      strumNotationTab: 'TAB (↑ Down)',
      strumNotationHand: 'Hand (↓ Down)',
      strumLegendTab: '↑ Down (6→1) · ↓ Up (1→6)',
      strumLegendHand: '↓ Down (6→1) · ↑ Up (1→6)',
      pluckLegend: '↓ Downpick · ↑ Uppick',
      pluckGroup: 'Arpeggio / Plucking Patterns (6)',
      currentRulePrefix: 'Rule: ',
      ruleEconomyFull: 'Economy Picking',
      ruleAlternateFull: 'Strict Alternate Picking',
      prepWarning: 'Prepare Change!',
      completedLoops: (count) => `${count} loops completed`,
      tempo: 'Tempo',
      bpmAria: 'Current BPM tempo',
      speedTrainer: 'Speed Ramp',
      startBpm: 'Start',
      targetBpm: 'Target',
      everyPrefix: 'Every',
      loopsUnit: 'loops',
      incrementPrefix: '+',
    },
    scales: {
      title: (keyLabel) => `CAGED 5-Shape Interactive Scale Lab · ${keyLabel}`,
      scaleMajor: 'Major (7-Note)',
      scalePentatonic: 'Pentatonic (5)',
      scaleBlues: 'Blues (+b3/b5)',
      viewBox: 'Single Shape',
      viewFull: 'Full Neck 0–15',
      cagedShapeTag: (letter) => `${letter} Shape`,
      keys12Hint: '12 Major Keys live transpose (relative natural minor after slash):',
      fretCoverage: (min, max) => `Frets ${min}–${max}`,
      chordOutlineToggle: 'CAGED Chord Outline',
      highlightTriadToggle: 'Highlight 1·3·5 Triad',
      strumPositionChord: 'Strum Position Chord',
      svgAria: (keyLabel, shapeName) => `${keyLabel} ${shapeName} interactive scale fretboard`,
      openString: 'Open',
      fretLabel: (f) => `${f}fr`,
      legendRoot: 'Root 1(Do)',
      legendMinorRoot: 'Rel. Minor 6(La)',
      legendChordTones: 'Chord Tones 3·5',
      legendBlueNote: 'Blue Note b3/b5',
      clickToPlayHint: 'Click any note on the fretboard to audition',
      modulesHeading: '4 Structured Daily Practice Modules',
      mod1Title: (mins) =>
        mins > 0 ? `Module 1 · Scale Run Up & Down (${mins} min)` : 'Module 1 · Scale Run Up & Down',
      mod1Desc: (steps) =>
        `Ascend from the lowest note on string 6 to string 1 and return, keeping one-finger-per-fret and strict alternate picking (↓ ↑), ${steps} notes total.`,
      mod1Stop: 'Stop Demo',
      mod1Start: 'Start Scale Run',
      mod2Title: (mins) =>
        mins > 0 ? `Module 2 · Diatonic Thirds & Finger Rolling (${mins} min)` : 'Module 2 · Diatonic Thirds & Finger Rolling',
      mod2Desc:
        'Generates 1-3, 2-4, 3-5... ascending & descending thirds. When consecutive notes fall on the same fret of adjacent strings, the Finger Rolling alert lights up.',
      mod2Stop: 'Stop Thirds',
      mod2Start: 'Start Thirds',
      mod3Title: (mins) =>
        mins > 0 ? `Module 3 · Blind Fretboard Transposition Quiz (${mins} min)` : 'Module 3 · Blind Fretboard Transposition Quiz',
      mod3Desc:
        'Roll a random Key + CAGED Shape, locate the 6th-string start note and Root 1(Do) on your guitar first, then reveal to check.',
      mod3Roll: 'Roll Prompt',
      mod3Reveal: 'Reveal Position',
      mod3QuizLabel: 'Current Blind Prompt',
      mod3Revealed: (min, max) => `Revealed & synced above: Frets ${min}–${max}`,
      mod3Hint: (label) => `Find ${label} on your guitar first...`,
      mod4Title: (mins) =>
        mins > 0 ? `Module 4 · Drone Pad Improv & Pentatonic Lick (${mins} min)` : 'Module 4 · Drone Pad Improv & Pentatonic Lick',
      mod4Desc: (major, minor) =>
        `Turn on the warm ${major} Major (${minor} Minor) ambient drone pad to improvise around the red/amber roots, or play the built-in pentatonic phrase.`,
      mod4StopDrone: 'Stop Drone Pad',
      mod4StartDrone: 'Start Drone Pad',
      mod4StopLick: 'Stop Lick Demo',
      mod4StartLick: 'Pentatonic Lick',
      pickingMonitorHeading: 'Live Alternate Picking Monitor',
      padActive: 'Pad Active',
      downstroke: 'Downstroke',
      upstroke: 'Upstroke',
      waitingHint: 'Start a demo or click any note',
      stringFretTag: (s, f, tag) => `S${s} Fret ${f} · ${tag}`,
      fingerRollAlert: 'Finger Rolling · Smoothly roll finger pad across adjacent strings',
      speed: 'Tempo',
      scaleBpmAria: 'Scale practice BPM',
      quarterNote: 'Quarter',
      eighthNote: 'Eighth',
      metronomeOnly: 'Click Only',
      timerHeading: (totalMins) => `${totalMins}-Min Practice Timer`,
      totalProgress: (pct) => `Progress ${pct}%`,
      timerTotalRemaining: (timeStr) => `Total left ${timeStr}`,
      timerPresetCustom: 'Custom',
      timerCustomHint: 'Minutes per module (set 0 to skip)',
      timerAutoAdvance: 'Auto-advance next phase',
      timerCompleted: 'All phases complete',
      timerSkipped: 'Skip',
      pause: 'Pause',
      startTimer: 'Start Timer',
      resumeTimer: 'Resume',
      restartTimer: 'Restart',
      addOneMinTitle: 'Add 1 minute to current phase',
      resetTimerTitle: 'Reset practice timer',
      memoryCardTitle: (shapeName) => `${shapeName} Memory Card`,
      memoryCardCaged: (letter) => `CAGED · ${letter} Shape`,
      rootAnchorsLabel: 'Root Anchors: ',
      minorCenterLabel: 'Relative Minor Center: ',
      handStrengthLabel: 'Ergonomic Edge: ',
    },
  },

  ja: {
    docTitle: 'ギターコード移行運動学＆CAGEDスケールラボ · Guitar Studio',
    footer: 'Guitar Transition & CAGED Studio',
    header: {
      brandSubtitle: 'コード移行運動学＆5大 CAGED スケールラボ',
      navAria: 'メインワークスペースナビゲーション',
      tabs: {
        progression: { label: 'コード進行編曲', shortLabel: '進行編曲' },
        pair: { label: '2コード精析', shortLabel: '2コード' },
        scales: { label: 'CAGED音階', shortLabel: '音階' },
      },
      capoBadge: (fret) => `CAPO ${fret}F`,
      languageAria: '言語切替',
      languageTitle: '表示言語を切り替え',
      themeAria: '外観テーマ切替',
      themes: {
        system: 'システムに合わせる',
        light: 'ライトモード',
        dark: 'ダークモード',
      },
    },
    annotation: {
      aria: '指板表記モード切替',
      modes: {
        finger: { label: '運指 1234', hint: '運指番号 1234（親指 T を含む）' },
        note: { label: '音名 CDEF', hint: '音名 CDEF（カポに応じた実音表示）' },
        solfege: { label: '度数 1234', hint: '移動ド簡譜 1234（現在のキー基準）' },
        interval: { label: '音程 R35', hint: '音程 R35（コードルート・主音基準）' },
      },
    },
    capo: {
      title: 'カポ最適移調レコメンダー',
      concertKey: '実音キー',
      playAs: 'フォーム',
      fingeredKeyShape: (keyId) => `${keyId} キー運指`,
      capoAtFret: (fret) => `カポ ${fret} フレット`,
      noCapo: 'カポなし',
      decreaseAria: 'カポ位置を下げる',
      increaseAria: 'カポ位置を上げる',
      resetTitle: 'カポを 0 に戻す',
      reset: 'リセット',
      collapse: '候補を閉じる',
      expand24: '24キー換算',
      hardKeyShortcuts: '難関キーをワンタップ換算：',
      all24Keys: '全 24 メジャー／マイナー：',
      majorGroup: '12 メジャーキー',
      minorGroup: '12 ナチュラルマイナー',
      playKeyLabel: (shortName) => `${shortName} フォーム`,
      noCapoShort: 'カポなし',
      capoFretShort: (fret) => `カポ ${fret}F`,
      topPick: 'おすすめ',
      ergonomicScore: (score) => `弾きやすさ ${score}`,
    },
    progression: {
      diatonicMatrixTitle: (keyName) => `ダイアトニックコード一覧 · ${keyName}`,
      chordRoot: 'ルート音',
      diatonicHint: 'カードをクリックで試聴、右上の + で進行に追加（最大 8 個）',
      queueFullTitle: 'コード進行は最大 8 個までです',
      addChordTitle: (name) => `${name} をコード進行に追加`,
      templatesTitle: '定番コード進行テンプレート（自動移調）：',
      templatesCount: (count) => `全 ${count} パターン`,
      chainTitle: 'コード進行チェーン＆AI 全体最適ボイシング',
      currentAvg: '現在平均',
      aiOptimal: 'AI 最適',
      alreadyOptimal: 'AI 最適適用済',
      applyOptimal: 'AI 最適を適用',
      resetStandard: '標準運指に戻す',
      playlistsBtn: (count) => `練習リスト (${count})`,
      slotStart: '始',
      slotEnd: '終',
      auditionVoicingTitle: '現在のフォームを試聴',
      minTwoChordsTitle: '最低 2 コード必要です',
      removeSlotTitle: '進行から削除',
      concertShort: (name) => `実${name}`,
      selectVoicingAria: (name) => `${name} のボイシングを選択`,
      onlyStandardVoicing: '標準フォームのみ',
      wrapBridgeTitle: (from, to) => `ループ復帰を分析：${from} → ${to}`,
      bridgeTitle: (from, to) => `コード移行を分析：${from} → ${to}`,
      wrapBridge: 'ループ ↺',
      transitionBridge: '移行分析',
      anchorBadge: (count) => `${count}軸指`,
      slideBadge: (count) => `${count}スライド`,
      crossOverBadge: '交差あり',
      fullChangeBadge: '全移動',
      pastePlaceholder: 'コード進行を貼り付け（例：C G/B Am Am/G F G や G C Am7 D7）',
      pasteSubmit: '解析してAI最適化',
      pasteEmpty: 'コード進行を入力してください（例：C G/B Am Am/G F G）',
      pasteUnrecognized: (list) => `有効なコードを認識できませんでした：${list}`,
      pasteSuccessSkipped: (count, list) =>
        `${count} コードを解析し AI 最適運指を適用（未収録をスキップ：${list}）`,
      pasteSuccess: (count) =>
        `${count} コードを解析し AI 全体最適ループ運指を適用しました`,
      localPlaylistsTitle: 'ローカル練習リスト（ブラウザに自動保存）',
      playlistNamePlaceholder: '現在の進行に名前を付けて保存...',
      saveCurrentPlaylist: '現在を保存',
      builtInBadge: '内蔵プリセット',
      deletePlaylistTitle: 'リストを削除',
      playlistMeta: (keyId, capo, bpm, chain) =>
        `${keyId}キー · Capo ${capo} · ${bpm} BPM · ${chain}`,
    },
    pair: {
      title: '2コード・ボイシング運動学比較',
      subtitle: '任意の2コードと押さえ方を組み合わせ、軸指やスライドの省力差を可視化',
      fromChord: '開始コード',
      toChord: '移行先コード',
      audition: '試聴',
      selectFromChordAria: '開始コードを選択',
      selectFromVoicingAria: '開始コードのフォームを選択',
      selectToChordAria: '移行先コードを選択',
      selectToVoicingAria: '移行先コードのフォームを選択',
      concertInline: (name) => `実音 ${name} ·`,
      swapTitle: '開始と移行先を入れ替え',
      presetsHeading: '実践ボイシング比較プリセット：',
    },
    fretboard: {
      highPosition: (fret) => `ハイポジション ${fret}F〜`,
      prepChange: 'チェンジ準備!',
      auditionChord: (name) => `${name} を試聴`,
      svgAria: (from, to) => `動的ギター指板：${from} から ${to} への移行軌跡`,
      capoNut: (fret) => `CAPO ${fret}F`,
      fretWithConcert: (f, c) => `${f}F(実${c})`,
      fretOnly: (f) => `${f}F`,
      playOnce: '1回デモ',
      playSequenceOnce: '全体デモ',
      stopSequence: 'デモ停止',
      slowMo: '0.5倍スロー',
      scrubberAria: '移行フレームを手動でスクラブ',
      legendAnchor: '軸指キープ',
      legendSlide: '同弦スライド',
      legendJump: '弦移動',
      legendThumb: '親指 T',
    },
    breakdown: {
      title: '運指の運動学・省力分析',
      metricAnchor: '軸指',
      metricSlide: 'スライド',
      metricDistance: '総移動量',
      perFingerHeading: '指ごとの軌跡（1 / 2 / 3 / 4 / T）',
      posLift: '離す',
      posBarre: (fret) => `${fret}Fセーハ`,
      posStringFret: (s, f) => `${s}弦${f}F`,
      miniCompareHeading: '開始／移行先コード図（クリックで試聴）',
      chordRoot: 'ルート音',
      chordTone: '構成音',
      fromRole: '開始',
      toRole: '移行先',
      tonesAndTipsHeading: '構成音とフォームのポイント',
      fromPrefix: '始',
      toPrefix: '終',
      defaultFromTip: '指先を指板に対して垂直に立て、隣の開放弦に触れないよう意識しましょう。',
      defaultToTip: '押さえる前に空中でフォームを作り、低音ルートから確実に着地させます。',
    },
    rhythm: {
      modeProgression: '進行ループ練習',
      modePair: '2コードループ練習',
      title: (modeLabel) => `右手リズム＆自動テンポアップ · ${modeLabel}`,
      timeSignature: (sig) => `${sig} 拍子`,
      pickingRuleAria: 'ピッキング規則切替',
      ruleEconomyShort: 'エコノミー',
      ruleAlternateShort: 'オルタネイト',
      metronomeTitle: 'メトロノーム音のオン／オフ',
      metronome: 'メトロノーム',
      stopLoop: '停止',
      startLoop: 'ループ開始',
      strumGroup: '定番ストローク（6種）',
      strumNotationAria: 'ストローク矢印表記切替',
      strumNotationTab: 'TAB譜 (↑ダウン)',
      strumNotationHand: '手振り (↓ダウン)',
      strumLegendTab: '↑ ダウン (6→1) · ↓ アップ (1→6)',
      strumLegendHand: '↓ ダウン (6→1) · ↑ アップ (1→6)',
      pluckLegend: '↓ ダウンピッキング · ↑ アップピッキング',
      pluckGroup: '定番アルペジオ（6種）',
      currentRulePrefix: '現在の規則：',
      ruleEconomyFull: 'エコノミーピッキング (Economy)',
      ruleAlternateFull: '厳格オルタネイト (Alternate)',
      prepWarning: 'チェンジ準備!',
      completedLoops: (count) => `${count} ループ完了`,
      tempo: '現在のテンポ',
      bpmAria: '現在の BPM テンポ',
      speedTrainer: '自動加速',
      startBpm: '開始',
      targetBpm: '目標',
      everyPrefix: '毎',
      loopsUnit: '周',
      incrementPrefix: '加算 +',
    },
    scales: {
      title: (keyLabel) => `5大 CAGED スケール・インタラクティブラボ · ${keyLabel}`,
      scaleMajor: 'メジャースケール (7音)',
      scalePentatonic: 'ペンタトニック (5音)',
      scaleBlues: 'ブルース (+b3/b5)',
      viewBox: '単一フォーム拡大',
      viewFull: '全指板 0–15F',
      cagedShapeTag: (letter) => `${letter}型`,
      keys12Hint: '12メジャーキー即時移調（スラッシュ後は平行調ナチュラルマイナー）：',
      fretCoverage: (min, max) => `カバー範囲 ${min}–${max}F`,
      chordOutlineToggle: 'CAGED コードトーン枠線',
      highlightTriadToggle: '1·3·5 トライアド強調',
      strumPositionChord: '現在ポジションの主和音を鳴らす',
      svgAria: (keyLabel, shapeName) => `${keyLabel} ${shapeName} インタラクティブ音階指板`,
      openString: '開放',
      fretLabel: (f) => `${f}F`,
      legendRoot: '主音 1(Do)',
      legendMinorRoot: '平行短調主音 6(La)',
      legendChordTones: 'コードトーン 3·5',
      legendBlueNote: 'ブルーノート b3/b5',
      clickToPlayHint: '指板上の任意の音符をクリックして試聴できます',
      modulesHeading: '4つの構造化デイリー練習モジュール',
      mod1Title: (mins) =>
        mins > 0 ? `モジュール 1 · 基本スケール上下行（${mins}分）` : 'モジュール 1 · 基本スケール上下行',
      mod1Desc: (steps) =>
        `6弦の最低音から1弦の最高音まで上行して折り返します。1フレット1指と厳格オルタネイト（↓ ↑）を維持、全 ${steps} 音。`,
      mod1Stop: 'デモ停止',
      mod1Start: 'スケール上下行を開始',
      mod2Title: (mins) =>
        mins > 0 ? `モジュール 2 · 3度シーケンス＆ジョイント運指（${mins}分）` : 'モジュール 2 · 3度シーケンス＆ジョイント運指',
      mod2Desc:
        '1-3, 2-4, 3-5... の3度進行を自動生成。隣接弦の同フレット連続時に「⚡ 同フレット・フィンガーロール」警告が点灯し、指の腹で転がす消音技術を鍛えます。',
      mod2Stop: 'シーケンス停止',
      mod2Start: '3度シーケンス開始',
      mod3Title: (mins) =>
        mins > 0 ? `モジュール 3 · 全指板ブラインド移調クイズ（${mins}分）` : 'モジュール 3 · 全指板ブラインド移調クイズ',
      mod3Desc:
        'ランダムな「キー＋フォーム」を出題。まず実機で6弦開始音と主音 1(Do) を自力で見つけ、答え合わせしましょう。',
      mod3Roll: 'ランダム出題',
      mod3Reveal: 'ポジション表示',
      mod3QuizLabel: '現在のブラインド課題',
      mod3Revealed: (min, max) => `解答を表示し上部指板と同期：${min}–${max}F 周辺`,
      mod3Hint: (label) => `まずギター指板上で「${label}」を探してみましょう...`,
      mod4Title: (mins) =>
        mins > 0 ? `モジュール 4 · ドローンパッド即興＆ペンタフレーズ（${mins}分）` : 'モジュール 4 · ドローンパッド即興＆ペンタフレーズ',
      mod4Desc: (major, minor) =>
        `${major} メジャー（${minor} マイナー）の持続和音パッドを鳴らし、赤／琥珀の主音を軸に自由にアドリブするか、内蔵ペンタフレーズを聴いて歌い回しを掴みましょう。`,
      mod4StopDrone: 'ドローンパッド停止',
      mod4StartDrone: 'ドローンパッド再生',
      mod4StopLick: 'フレーズ停止',
      mod4StartLick: 'ペンタフレーズ試聴',
      pickingMonitorHeading: 'リアルタイム・オルタネイト表示',
      padActive: 'Pad 再生中',
      downstroke: 'ダウンピッキング Down',
      upstroke: 'アップピッキング Up',
      waitingHint: 'デモ開始または音符クリック待機中',
      stringFretTag: (s, f, tag) => `${s}弦 ${f}F · ${tag}`,
      fingerRollAlert: '同フレット・フィンガーロール · 指の腹を転がして隣接弦へ移行',
      speed: '速度',
      scaleBpmAria: 'スケール練習 BPM',
      quarterNote: '4分音符',
      eighthNote: '8分音符',
      metronomeOnly: 'クリックのみ',
      timerHeading: (totalMins) => `${totalMins}分練習タイマー`,
      totalProgress: (pct) => `全体進捗 ${pct}%`,
      timerTotalRemaining: (timeStr) => `合計残り ${timeStr}`,
      timerPresetCustom: 'カスタム',
      timerCustomHint: '各モジュールの分数（0分でスキップ）',
      timerAutoAdvance: '終了時に次フェーズへ自動移行',
      timerCompleted: '全メニュー完了',
      timerSkipped: 'スキップ',
      pause: '一時停止',
      startTimer: '計測開始',
      resumeTimer: '再開',
      restartTimer: 'もう1周',
      addOneMinTitle: '現在のフェーズを1分延長',
      resetTimerTitle: '練習タイマーをリセット',
      memoryCardTitle: (shapeName) => `${shapeName} コア記憶カード`,
      memoryCardCaged: (letter) => `CAGED · ${letter} フォーム`,
      rootAnchorsLabel: '主音アンカー：',
      minorCenterLabel: '平行短調の中心：',
      handStrengthLabel: 'フォームの強み：',
    },
  },

  ko: {
    docTitle: '기타 코드 전환 운동학 & CAGED 스케일 랩 · Guitar Studio',
    footer: 'Guitar Transition & CAGED Studio',
    header: {
      brandSubtitle: '코드 전환 운동학 & 5대 CAGED 스케일 랩',
      navAria: '메인 워크스페이스 탐색',
      tabs: {
        progression: { label: '코드 진행 편곡', shortLabel: '코드 진행' },
        pair: { label: '듀얼 코드 분석', shortLabel: '듀얼 코드' },
        scales: { label: 'CAGED 스케일', shortLabel: '스케일' },
      },
      capoBadge: (fret) => `CAPO ${fret}프렛`,
      languageAria: '언어 선택',
      languageTitle: '인터페이스 언어 전환',
      themeAria: '테마 전환',
      themes: {
        system: '시스템 테마 따르기',
        light: '라이트 모드',
        dark: '다크 모드',
      },
    },
    annotation: {
      aria: '지판 표기 모드 전환',
      modes: {
        finger: { label: '운지 1234', hint: '손가락 번호 1234 (엄지 T 포함)' },
        note: { label: '음명 CDEF', hint: '음명 CDEF (카포 반영 실음 표시)' },
        solfege: { label: '계명 1234', hint: '이동도법 계명 1234 (현재 조 기준)' },
        interval: { label: '음정 R35', hint: '음정 R35 (코드 근음 또는 으뜸음 기준)' },
      },
    },
    capo: {
      title: '스마트 카포 이조 추천기',
      concertKey: '실음 원키',
      playAs: '운지',
      fingeredKeyShape: (keyId) => `${keyId} 키 운지`,
      capoAtFret: (fret) => `카포 ${fret}프렛`,
      noCapo: '카포 없음',
      decreaseAria: '카포 프렛 낮추기',
      increaseAria: '카포 프렛 높이기',
      resetTitle: '카포 초기화',
      reset: '초기화',
      collapse: '추천 접기',
      expand24: '24키 변환',
      hardKeyShortcuts: '어려운 키 원클릭 변환:',
      all24Keys: '전체 24 장·단조:',
      majorGroup: '12 장조 (Major)',
      minorGroup: '12 자연단조 (Minor)',
      playKeyLabel: (shortName) => `${shortName} 키 폼`,
      noCapoShort: '카포 없음',
      capoFretShort: (fret) => `${fret}프렛 카포`,
      topPick: '추천',
      ergonomicScore: (score) => `편의도 ${score}`,
    },
    progression: {
      diatonicMatrixTitle: (keyName) => `다이아토닉 코드 매트릭스 · ${keyName}`,
      chordRoot: '코드 근음',
      diatonicHint: '카드를 클릭해 시연하고, 우측 상단 +로 진행에 추가하세요 (최대 8개)',
      queueFullTitle: '코드 진행은 최대 8개까지 추가할 수 있습니다',
      addChordTitle: (name) => `${name} 코드를 진행에 추가`,
      templatesTitle: '클래식 코드 진행 템플릿 (자동 이조):',
      templatesCount: (count) => `총 ${count}개 패턴`,
      chainTitle: '코드 진행 체인 & AI 전역 최적 보이싱',
      currentAvg: '현재 평균',
      aiOptimal: 'AI 최적',
      alreadyOptimal: 'AI 최적 적용됨',
      applyOptimal: 'AI 최적 적용',
      resetStandard: '표준 운지 복원',
      playlistsBtn: (count) => `연습 목록 (${count})`,
      slotStart: '시작',
      slotEnd: '목표',
      auditionVoicingTitle: '현재 보이싱 들어보기',
      minTwoChordsTitle: '최소 2개 코드는 유지해야 합니다',
      removeSlotTitle: '진행에서 제거',
      concertShort: (name) => `실${name}`,
      selectVoicingAria: (name) => `${name} 보이싱 선택`,
      onlyStandardVoicing: '표준 운지 단일',
      wrapBridgeTitle: (from, to) => `루프 연결 분석: ${from} → ${to}`,
      bridgeTitle: (from, to) => `전환 구간 분석: ${from} → ${to}`,
      wrapBridge: '루프 ↺',
      transitionBridge: '전환 분석',
      anchorBadge: (count) => `앵커 ${count}`,
      slideBadge: (count) => `슬라이드 ${count}`,
      crossOverBadge: '교차 주의',
      fullChangeBadge: '전체 이동',
      pastePlaceholder: '코드 진행 붙여넣기 (예: C G/B Am Am/G F G 또는 G C Am7 D7)',
      pasteSubmit: '분석 및 AI 편곡',
      pasteEmpty: '코드 진행을 입력하세요 (예: C G/B Am Am/G F G)',
      pasteUnrecognized: (list) => `인식된 코드가 없습니다: ${list}`,
      pasteSuccessSkipped: (count, list) =>
        `${count}개 코드 분석 및 AI 최적 운지 적용 (미지원 제외: ${list})`,
      pasteSuccess: (count) =>
        `${count}개 코드 분석 및 AI 전역 최적 루프 운지를 적용했습니다`,
      localPlaylistsTitle: '로컬 연습 목록 (브라우저 자동 저장)',
      playlistNamePlaceholder: '현재 코드 진행 이름 입력...',
      saveCurrentPlaylist: '현재 저장',
      builtInBadge: '기본 제공',
      deletePlaylistTitle: '목록 삭제',
      playlistMeta: (keyId, capo, bpm, chain) =>
        `${keyId}키 · Capo ${capo} · ${bpm} BPM · ${chain}`,
    },
    pair: {
      title: '듀얼 코드 보이싱 심층 비교',
      subtitle: '원하는 두 코드와 보이싱을 조합해 앵커 손가락과 슬라이드 효율을 비교하세요',
      fromChord: '시작 코드',
      toChord: '목표 코드',
      audition: '시연',
      selectFromChordAria: '시작 코드 선택',
      selectFromVoicingAria: '시작 코드 보이싱 선택',
      selectToChordAria: '목표 코드 선택',
      selectToVoicingAria: '목표 코드 보이싱 선택',
      concertInline: (name) => `실음 ${name} ·`,
      swapTitle: '시작 코드와 목표 코드 맞바꾸기',
      presetsHeading: '실전 보이싱 비교 프리셋:',
    },
    fretboard: {
      highPosition: (fret) => `하이 포지션 ${fret}F~`,
      prepChange: '코드 전환 준비!',
      auditionChord: (name) => `${name} 듣기`,
      svgAria: (from, to) => `동적 기타 지판: ${from}에서 ${to}로 전환 궤적`,
      capoNut: (fret) => `CAPO ${fret}F`,
      fretWithConcert: (f, c) => `${f}F(실${c})`,
      fretOnly: (f) => `${f}F`,
      playOnce: '1회 시연',
      playSequenceOnce: '전체 시연',
      stopSequence: '시연 중지',
      slowMo: '0.5x 슬로모션',
      scrubberAria: '전환 프레임 수동 조절',
      legendAnchor: '앵커 유지',
      legendSlide: '동일현 슬라이드',
      legendJump: '현 이동',
      legendThumb: '엄지 T',
    },
    breakdown: {
      title: '운동학 효율 분석',
      metricAnchor: '앵커 손가락',
      metricSlide: '슬라이드',
      metricDistance: '총 이동량',
      perFingerHeading: '손가락별 이동 궤적 (1 / 2 / 3 / 4 / T)',
      posLift: '뗌',
      posBarre: (fret) => `${fret}F 바레`,
      posStringFret: (s, f) => `${s}번줄 ${f}F`,
      miniCompareHeading: '시작 / 목표 코드표 비교 (클릭 시 시연)',
      chordRoot: '근음',
      chordTone: '구성음',
      fromRole: '시작',
      toRole: '목표',
      tonesAndTipsHeading: '코드 구성음 & 운지 핵심 팁',
      fromPrefix: '시작',
      toPrefix: '목표',
      defaultFromTip: '손가락 끝을 지판에 수직으로 세워 인접 개방현이 울림을 방해받지 않게 하세요.',
      defaultToTip: '누르기 전 공중에서 미리 폼을 잡고 저음 근음부터 정확히 착지하세요.',
    },
    rhythm: {
      modeProgression: '전체 진행 루프',
      modePair: '듀얼 코드 루프',
      title: (modeLabel) => `오른손 리듬 & 자동 가속 트레이너 · ${modeLabel}`,
      timeSignature: (sig) => `${sig} 박자`,
      pickingRuleAria: '피킹 규칙 전환',
      ruleEconomyShort: '이코노미',
      ruleAlternateShort: '얼터네이트',
      metronomeTitle: '메트로놈 소리 켜기/끄기',
      metronome: '메트로놈',
      stopLoop: '연습 중지',
      startLoop: '루프 연습 시작',
      strumGroup: '필수 스트로크 패턴 (6종)',
      strumNotationAria: '스트로크 화살표 표기 전환',
      strumNotationTab: '타브악보 (↑다운)',
      strumNotationHand: '손동작 (↓다운)',
      strumLegendTab: '↑ 다운 (6→1) · ↓ 업 (1→6)',
      strumLegendHand: '↓ 다운 (6→1) · ↑ 업 (1→6)',
      pluckLegend: '↓ 다운피킹 · ↑ 업피킹',
      pluckGroup: '필수 아르페지오 패턴 (6종)',
      currentRulePrefix: '현재 규칙: ',
      ruleEconomyFull: '이코노미 피킹 (Economy)',
      ruleAlternateFull: '엄격 얼터네이트 피킹 (Alternate)',
      prepWarning: '코드 전환 준비!',
      completedLoops: (count) => `${count}회 루프 완료`,
      tempo: '현재 템포',
      bpmAria: '현재 BPM 속도',
      speedTrainer: '자동 가속',
      startBpm: '시작',
      targetBpm: '목표',
      everyPrefix: '매',
      loopsUnit: '회',
      incrementPrefix: '증가 +',
    },
    scales: {
      title: (keyLabel) => `5대 CAGED 스케일 인터랙티브 랩 · ${keyLabel}`,
      scaleMajor: '메이저 (7음)',
      scalePentatonic: '펜타토닉 (5음)',
      scaleBlues: '블루스 (+b3/b5)',
      viewBox: '단일 폼 확대',
      viewFull: '전체 지판 0–15F',
      cagedShapeTag: (letter) => `${letter}형`,
      keys12Hint: '12 장조 실시간 이조 (슬래시 뒤는 나란한 자연단조):',
      fretCoverage: (min, max) => `현재 범위 ${min}–${max}프렛`,
      chordOutlineToggle: 'CAGED 코드 윤곽 점선',
      highlightTriadToggle: '1·3·5 코드톤 강조',
      strumPositionChord: '현재 포지션 주화음 스트럼',
      svgAria: (keyLabel, shapeName) => `${keyLabel} ${shapeName} 인터랙티브 스케일 지판`,
      openString: '개방',
      fretLabel: (f) => `${f}F`,
      legendRoot: '으뜸음 1(Do)',
      legendMinorRoot: '나란한 단조 6(La)',
      legendChordTones: '코드톤 3·5',
      legendBlueNote: '블루노트 b3/b5',
      clickToPlayHint: '지판의 아무 음이나 클릭해 소리를 확인하세요',
      modulesHeading: '4가지 구조화 일일 연습 모듈',
      mod1Title: (mins) =>
        mins > 0 ? `모듈 1 · 기본 스케일 상·하행 (${mins}분)` : '모듈 1 · 기본 스케일 상·하행',
      mod1Desc: (steps) =>
        `6번줄 최저음부터 1번줄 최고음까지 순차 상행 후 하행합니다. 1프렛 1손가락과 엄격 얼터네이트 피킹(↓ ↑) 유지, 총 ${steps}음.`,
      mod1Stop: '시연 중지',
      mod1Start: '스케일 상·하행 시작',
      mod2Title: (mins) =>
        mins > 0 ? `모듈 2 · 3도 시퀀스 & 핑거 롤링 훈련 (${mins}분)` : '모듈 2 · 3도 시퀀스 & 핑거 롤링 훈련',
      mod2Desc:
        '1-3, 2-4, 3-5... 3도 음정 시퀀스를 자동 생성합니다. 인접 현 같은 프렛이 연속될 때 「⚡ 동일 프렛 핑거 롤링」 경고가 점등되어 손가락 관절 롤링 뮤트를 훈련합니다.',
      mod2Stop: '시퀀스 중지',
      mod2Start: '3도 시퀀스 시작',
      mod3Title: (mins) =>
        mins > 0 ? `모듈 3 · 전체 지판 블라인드 이조 퀴즈 (${mins}분)` : '모듈 3 · 전체 지판 블라인드 이조 퀴즈',
      mod3Desc:
        '무작위 「조성 + 폼」을 출제합니다. 먼저 실제 기타에서 6번줄 시작음과 으뜸음 1(Do)을 찾은 뒤 정답을 확인하세요.',
      mod3Roll: '무작위 출제',
      mod3Reveal: '위치 공개',
      mod3QuizLabel: '현재 블라인드 문제',
      mod3Revealed: (min, max) => `정답 공개 및 지판 동기화: ${min}–${max}프렛 구간`,
      mod3Hint: (label) => `먼저 기타 지판에서 "${label}" 위치를 찾아보세요...`,
      mod4Title: (mins) =>
        mins > 0 ? `모듈 4 · 드론 패드 즉흥 & 펜타토닉 프레이즈 (${mins}분)` : '모듈 4 · 드론 패드 즉흥 & 펜타토닉 프레이즈',
      mod4Desc: (major, minor) =>
        `${major} 장조 (${minor} 단조) 지속 화성 드론 패드를 켜고 빨강/호박색 으뜸음을 중심으로 즉흥 연주하거나 내장 펜타토닉 프레이즈를 감상하세요.`,
      mod4StopDrone: '드론 패드 끄기',
      mod4StartDrone: '드론 패드 켜기',
      mod4StopLick: '프레이즈 중지',
      mod4StartLick: '펜타토닉 프레이즈',
      pickingMonitorHeading: '실시간 얼터네이트 피킹 모니터',
      padActive: 'Pad 재생 중',
      downstroke: '다운 피킹 Downstroke',
      upstroke: '업 피킹 Upstroke',
      waitingHint: '시연을 시작하거나 음표를 클릭하세요',
      stringFretTag: (s, f, tag) => `${s}번줄 ${f}F · ${tag}`,
      fingerRollAlert: '동일 프렛 핑거 롤링 · 손가락 끝마디를 굴려 인접 현으로 이동',
      speed: '속도',
      scaleBpmAria: '스케일 연습 BPM',
      quarterNote: '4분음표',
      eighthNote: '8분음표',
      metronomeOnly: '메트로놈만',
      timerHeading: (totalMins) => `${totalMins}분 연습 타이머`,
      totalProgress: (pct) => `전체 진행 ${pct}%`,
      timerTotalRemaining: (timeStr) => `전체 남은 시간 ${timeStr}`,
      timerPresetCustom: '사용자',
      timerCustomHint: '모듈별 시간 설정 (0분은 건너뜀)',
      timerAutoAdvance: '종료 시 다음 단계 자동 전환',
      timerCompleted: '전체 연습 완료',
      timerSkipped: '건너뜀',
      pause: '일시정지',
      startTimer: '타이머 시작',
      resumeTimer: '계속하기',
      restartTimer: '다시 시작',
      addOneMinTitle: '현재 단계 1분 추가',
      resetTimerTitle: '연습 타이머 초기화',
      memoryCardTitle: (shapeName) => `${shapeName} 핵심 암기 카드`,
      memoryCardCaged: (letter) => `CAGED · ${letter} 폼`,
      rootAnchorsLabel: '으뜸음 앵커: ',
      minorCenterLabel: '나란한 단조 중심: ',
      handStrengthLabel: '폼의 강점: ',
    },
  },
};
