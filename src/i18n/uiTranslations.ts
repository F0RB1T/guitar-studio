import type { AnnotationMode, Locale, SpiderFinger, ThemePreference, WorkspaceTab } from '../types';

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
    queueFullTitle: (max: number) => string;
    addChordTitle: (chordName: string) => string;
    templatesTitle: string;
    templatesCount: (count: number) => string;
    chainTitle: string;
    slotCountBadge: (count: number) => string;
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
    pasteSuccessTruncated: (count: number, max: number) => string;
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
    strumGroup: (count: number) => string;
    openLabShortcut: string;
    strumLegendTab: string;
    pluckLegend: string;
    pluckGroup: (count: number) => string;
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
  rhythmLab: {
    title: string;
    subtitleHint: string;
    labModeSingle: string;
    labModeCompare: string;
    singlePickerHeading: string;
    filterCustom: (count: number) => string;
    gridBadge16: (sig: string) => string;
    gridBadge8: (sig: string) => string;
    gridBadgeCompound: (sig: string) => string;
    customDiffBadge: (count: number) => string;
    modeOnlyA: string;
    modeOnlyB: string;
    modeAlternateAB: string;
    loopFocusBeat: (beat: number) => string;
    focusBeatAria: (beat: number) => string;
    presetsHeading: string;
    filterAll: (count: number) => string;
    filterStrum: (count: number) => string;
    filterPluck: (count: number) => string;
    filterHybrid: (count: number) => string;
    livePlayingPrefix: string;
    liveChordPrefix: string;
    liveStepPrefix: string;
    trackALabel: string;
    trackBLabel: string;
    legendRealHit: string;
    legendGhostSwing: string;
    idleHintStrum: string;
    idleHintPluck: string;
    ghostFallbackCallout: string;
    tabRuleLabel: string;
    tabRuleDesc: string;
    zoneStatusPrefix: string;
    zoneLayeredDesc: string;
    zoneFullDesc: string;
    playBtn: string;
    pauseBtn: string;
    resetTitle: string;
    bpmLabel: string;
    bpmSlow: string;
    bpmNormal: string;
    bpmFast: string;
    quickChordAria: string;
    chordProgLabel: string;
    chordSourceTemplate: string;
    chordSourceQueue: string;
    chordSourcePair: string;
    queueSelectAria: string;
    queueOptgroupLive: string;
    queueOptgroupPlaylists: (count: number) => string;
    queueLiveOption: (count: number, chain: string) => string;
    queuePlaylistOption: (name: string, count: number, chain: string) => string;
    queueCountBadge: (count: number) => string;
    queueLinkedHint: (isPlaylist: boolean) => string;
    pairSwapBtn: string;
    pairLinkedHint: string;
    keySelectAria: string;
    singleChordHoldOption: (chordName: string) => string;
    capoSyncToggle: (fret: number) => string;
    stringZoneLabel: string;
    zoneLayeredBtn: string;
    zoneFullBtn: string;
    metroOn: string;
    metroOff: string;
    subdivOn: string;
    subdivOff: string;
    dualTrackTitle: (steps: number) => string;
    singleTrackTitle: (steps: number) => string;
    clickToAudition: string;
    diffLegend: (count: number) => string;
    swapTracks: string;
    selectPatternAria: string;
    selectTrackAAria: string;
    selectTrackBAria: string;
    optgroupStrum: string;
    optgroupPluck: string;
    hitsPerBar: (count: number, isStrum: boolean) => string;
    cellDown: string;
    cellUp: string;
    cellMute: string;
    cellGhostDown: string;
    cellGhostUp: string;
    mnemonicTitle: string;
    singleMnemonicTitle: string;
    mnemonicLegendStrum: string;
    mnemonicLegendPluck: string;
    editedBadge: string;
    optgroupCustom: string;
    catStrumShort: string;
    catPluckShort: string;
    copyAToB: string;
    copyBToA: string;
    clearTrack: string;
    revertTrack: string;
    saveNamePlaceholder: string;
    confirmSave: string;
    saveCustomBtn: string;
    deleteCustomTitle: string;
    modeAuditionBtn: string;
    modeEditBtn: string;
    editModeShortHint: string;
    editGuideStrum: string;
    editGuidePluck: string;
    canvasDown: string;
    canvasUp: string;
    customSuffix: string;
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
  spider: {
    title: string;
    subtitle: (fingerName: string, totalTime: string) => string;
    legendSolid: string;
    legendLightTouch: string;
    legendCrossString: string;
    legendThumbCenter: string;
    legendLiftLow: string;
    targetFingerLabel: string;
    fingerShort: Record<SpiderFinger, string>;
    fingerFull: Record<SpiderFinger, string>;
    fretPositionLabel: string;
    fretRange: (from: number, to: number) => string;
    durationLabel: string;
    durationCustom: string;
    durationCustomHint: string;
    durationSkipped: string;
    autoChainOn: (totalTime: string) => string;
    autoChainOff: string;
    stage1Name: string;
    stage2Name: (pairLabel: string) => string;
    stage3Name: (fingerShort: string) => string;
    stage1Tip: (fingerFull: string) => string;
    stage2Tip: (anchorsText: string, pairLabel: string) => string;
    stage3Tip: (anchorsText: string, fingerFull: string) => string;
    permutationLabel: string;
    scissorPairLabel: string;
    thumbPivot: string;
    stringFretNote: (stringLabel: string, fret: number, noteLabel: string) => string;
    stepPrefix: string;
    pickHintOn: string;
    pickHintOff: string;
    pickDown: string;
    pickUp: string;
    completedBanner: (totalTime: string) => string;
    playBtn: string;
    pauseBtn: string;
    resumeBtn: string;
    restartBtn: string;
    prevStepTitle: string;
    nextStepTitle: string;
    resetTitle: string;
    extend30sTitle: string;
    bpmLabel: string;
    bpmSlow: string;
    bpmNormal: string;
    bpmFast: string;
    bpmAria: string;
    guitarOn: string;
    guitarOff: string;
    metroOn: string;
    metroOff: string;
    tabTitle: (steps: number) => string;
    tabAria: string;
    clickNodeHint: string;
    svgAria: string;
  };
}

export const UI_MESSAGES: Record<Locale, UiMessages> = {
  'zh-CN': {
    docTitle: 'Guitar Studio · 和声转换、节奏律动、左手爬格与 CAGED 音阶实验室',
    footer: 'Guitar Studio · 和声转换 · 节奏律动 · 左手爬格 · CAGED 音阶实验室',
    header: {
      brandSubtitle: '和声 · 律动 · 爬格 · CAGED 实验室',
      navAria: '主工作区导航',
      tabs: {
        progression: { label: '调式和声', shortLabel: '和声' },
        pair: { label: '和弦转换', shortLabel: '转换' },
        'rhythm-lab': { label: '节奏律动', shortLabel: '律动' },
        spider: { label: '左手爬格', shortLabel: '爬格' },
        scales: { label: 'CAGED 音阶', shortLabel: '音阶' },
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
      diatonicHint: '点击卡片试听，右上角 + 追加到下方走向队列',
      queueFullTitle: (max) => `防误操作保护：单条走向最多保留 ${max} 个和弦`,
      addChordTitle: (name) => `将 ${name} 追加到走向队列`,
      templatesTitle: '调内经典走向模板（点击自动移调生成）：',
      templatesCount: (count) => `共 ${count} 套经典套路`,
      chainTitle: '连环和弦走向与 AI 全局最优指法',
      slotCountBadge: (count) => `共 ${count} 个和弦`,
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
      pasteSuccessTruncated: (count, max) =>
        `触发防误操作保护（单次上限 ${max}）：已安全截取前 ${count} 个和弦并应用 AI 最优指法`,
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
      strumGroup: (count) => `常用扫弦节奏（${count} 种）`,
      openLabShortcut: '节奏律动',
      strumLegendTab: '↑ 下扫 (6→1) · ↓ 上扫 (1→6)',
      pluckLegend: '↓ 下拨 · ↑ 上拨',
      pluckGroup: (count) => `常用分解节奏（${count} 种）`,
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
    rhythmLab: {
      title: '右手节奏实验室',
      subtitleHint: '点击任意拍点可单步试听，按空格播放/暂停',
      labModeSingle: '单轨练习',
      labModeCompare: 'A/B 对比',
      singlePickerHeading: '手动选择右手节奏型',
      filterCustom: (count) => `自定义 (${count})`,
      gridBadge16: (sig) => `${sig} 拍 · 16 分律动`,
      gridBadge8: (sig) => `${sig} 拍 · 8 分律动`,
      gridBadgeCompound: (sig) => `${sig} 拍 · 6 步摇曳`,
      customDiffBadge: (count) => (count === 0 ? '两条轨道完全一致' : `检测到 ${count} 处拍点差异`),
      modeOnlyA: '仅播 A 轨',
      modeOnlyB: '仅播 B 轨',
      modeAlternateAB: 'A/B 自动交替',
      loopFocusBeat: (beat) => `循环第 ${beat} 拍`,
      focusBeatAria: (beat) => `将重点对比拍设为第 ${beat} 拍`,
      presetsHeading: '经典节奏对比课题',
      filterAll: (count) => `全部 (${count})`,
      filterStrum: (count) => `扫弦 (${count})`,
      filterPluck: (count) => `分解 (${count})`,
      filterHybrid: (count) => `分解⇄扫弦 (${count})`,
      livePlayingPrefix: '当前演奏：',
      liveChordPrefix: '和弦：',
      liveStepPrefix: '拍点：',
      trackALabel: 'A 轨',
      trackBLabel: 'B 轨',
      legendRealHit: '实扫 / 拨弦',
      legendGhostSwing: '空扫 (虚挥)',
      idleHintStrum: '💡 右手按均匀律动持续上下摆动；决定听感差异的往往是关键拍点“碰弦”还是“空挥”。',
      idleHintPluck: '💡 分解指法分工：P (拇指) 负责 6/5/4 弦根音，i (食指) 3 弦，m (中指) 2 弦，a (无名指) 1 弦。',
      ghostFallbackCallout: '关键空扫拍点：右手保持恒定方向继续空挥，不要碰弦！',
      tabRuleLabel: '六线谱标准箭头：',
      tabRuleDesc: '下方为 6 弦、上方为 1 弦，因此 ↑ = 实际下扫 (6→1)，↓ = 实际上扫 (1→6)。',
      zoneStatusPrefix: '当前弦区：',
      zoneLayeredDesc: '分层弦区（重拍全弦，其余高音 1~4 弦）',
      zoneFullDesc: '全弦均扫（下扫全长覆盖）',
      playBtn: '开始播放',
      pauseBtn: '暂停播放',
      resetTitle: '回到第 1 拍',
      bpmLabel: '速度 (BPM)',
      bpmSlow: '60 慢速拆解',
      bpmNormal: '85 民谣常规',
      bpmFast: '110 流行推进',
      quickChordAria: '快速选择固定和弦',
      chordProgLabel: '和弦进行 · 调内经典走向模板',
      chordSourceTemplate: '调内走向',
      chordSourceQueue: '自定/歌单',
      chordSourcePair: '和弦转换',
      queueSelectAria: '选择自定义和弦走向或练习歌单',
      queueOptgroupLive: '调式和声 · 临时自定义走向',
      queueOptgroupPlaylists: (count) => `练习歌单 (${count})`,
      queueLiveOption: (count, chain) => `当前走向队列 (${count}和弦: ${chain})`,
      queuePlaylistOption: (name, count, chain) => `${name} (${count}和弦: ${chain})`,
      queueCountBadge: (count) => `${count} 和弦`,
      queueLinkedHint: (isPlaylist) =>
        isPlaylist ? '联动练习歌单 · 保留收藏指型' : '联动调式和声 · 保留当前指型',
      pairSwapBtn: '互换',
      pairLinkedHint: '联动和弦转换 · 每小节交替',
      keySelectAria: '切换调式（联动调式和声）',
      singleChordHoldOption: (chordName) => `单和弦固定 (${chordName}) — 选择模板切换进行`,
      capoSyncToggle: (fret) => `联动全局变调夹（Capo ${fret} 品）`,
      stringZoneLabel: '弦区层次（扫弦模式生效）',
      zoneLayeredBtn: '分层弦区',
      zoneFullBtn: '全弦均扫',
      metroOn: '节拍器：开',
      metroOff: '节拍器：关',
      subdivOn: '细分滴答：开',
      subdivOff: '细分滴答：关',
      dualTrackTitle: (steps) => `双轨同步六线谱 (TAB) 与 ${steps} 步节奏网格`,
      singleTrackTitle: (steps) => `六线谱 (TAB) 与 ${steps} 步节奏网格`,
      clickToAudition: '（点击任意格子或谱面拍点可单步试听）',
      diffLegend: (count) => (count > 0 ? `红框标出 ${count} 处 A/B 差异点` : 'A/B 轨道当前一致'),
      swapTracks: '互换 A/B',
      selectPatternAria: '选择右手节奏型',
      selectTrackAAria: '选择 A 轨节奏型',
      selectTrackBAria: '选择 B 轨节奏型',
      optgroupStrum: '扫弦节奏型',
      optgroupPluck: '分解节奏型',
      hitsPerBar: (count, isStrum) => (isStrum ? `每小节 ${count} 下实扫` : `每小节 ${count} 音分解`),
      cellDown: '下',
      cellUp: '上',
      cellMute: '切',
      cellGhostDown: '空下',
      cellGhostUp: '空上',
      mnemonicTitle: '右手节奏口诀实时对照（边唱边弹，点击口诀可试听）',
      singleMnemonicTitle: '右手节奏口诀（边唱边弹，点击口诀可试听）',
      mnemonicLegendStrum: '咚 = 重下扫 · 哒 = 轻下扫 · 擦 = 上扫 · 切 = 闷音 · — = 延音空挥',
      mnemonicLegendPluck: '根 = 根音(P) · 3 = i指 · 2 = m指 · 1 = a指 · + = 同时抓弦',
      editedBadge: '已编辑',
      optgroupCustom: '我的自定义节奏',
      catStrumShort: '扫弦',
      catPluckShort: '分解',
      copyAToB: '复制 → B',
      copyBToA: '复制 → A',
      clearTrack: '清空',
      revertTrack: '还原',
      saveNamePlaceholder: '输入节奏名称…',
      confirmSave: '保存',
      saveCustomBtn: '存为自定义',
      deleteCustomTitle: '删除此自定义节奏',
      modeAuditionBtn: '点按试听',
      modeEditBtn: '手动编辑',
      editModeShortHint: '（编辑模式：点击格子或六线谱直接修改并实时试听）',
      editGuideStrum: '✏️ 扫弦编辑：点击任意拍点循环切换「空挥 / ↑下扫 / ↓上扫 / ×切音」；按住 Shift+点击 切换重音 (>)，右键清空为休止；改完可点「存为自定义」永久保存。',
      editGuidePluck: '✏️ 分解编辑：直接点击六线谱上的任意弦线（1~6 弦）即可开关单音或多弦抓弦；点击下方拍点快速循环常用弦序，右键清空。',
      canvasDown: '下',
      canvasUp: '上',
      customSuffix: ' (自定义)',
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
    spider: {
      title: '轻搭版保留指 · 左手蜘蛛爬跟练',
      subtitle: (fingerName, totalTime) =>
        `当前强化目标：${fingerName} · 定制三阶段连播（共 ${totalTime}）`,
      legendSolid: '实按发声',
      legendLightTouch: '泄力轻搭',
      legendCrossString: '单指跨弦',
      legendThumbCenter: '拇指居中',
      legendLiftLow: '抬指 ≤ 1cm',
      targetFingerLabel: '强化手指：',
      fingerShort: { 1: '食指', 2: '中指', 3: '无名指', 4: '小指' },
      fingerFull: { 1: '1 指（食指）', 2: '2 指（中指）', 3: '3 指（无名指）', 4: '4 指（小指）' },
      fretPositionLabel: '把位：',
      fretRange: (from, to) => `${from}–${to} 品`,
      durationLabel: '练习时长：',
      durationCustom: '自定义',
      durationCustomHint: '自定义各阶段时长（可设为跳过，单步 ±15 秒或 ±1 分钟）',
      durationSkipped: '跳过',
      autoChainOn: (totalTime) => `连播 ${totalTime}`,
      autoChainOff: '单阶段循环',
      stage1Name: '① 四指虚留',
      stage2Name: (pairLabel) => `② ${pairLabel} 剪刀`,
      stage3Name: (fingerShort) => `③ ${fingerShort}单爬`,
      stage1Tip: (fingerFull) =>
        `每步仅移动 1 根手指，其余 3 指泄力轻搭原弦不压死；重点盯住 ${fingerFull} 垂直落弦与放松。`,
      stage2Tip: (anchorsText, pairLabel) =>
        `${anchorsText} 指轻搭 3 弦作稳定锚点，仅 ${pairLabel} 指做上下剪刀式交替跨弦，打破肌腱联动。`,
      stage3Tip: (anchorsText, fingerFull) =>
        `${anchorsText} 指全部轻搭 3 弦保持放松不动，专注训练 ${fingerFull} 跨 1–6 弦独立发力。`,
      permutationLabel: '指序：',
      scissorPairLabel: '剪刀组：',
      thumbPivot: '拇指支点',
      stringFretNote: (stringLabel, fret, noteLabel) => `${stringLabel}弦 · ${fret}品 · ${noteLabel}`,
      stepPrefix: '步进：',
      pickHintOn: '交替拨弦：开',
      pickHintOff: '交替拨弦：关',
      pickDown: '下拨',
      pickUp: '上拨',
      completedBanner: (totalTime) => `本轮 ${totalTime} 蜘蛛爬跟练完成！点击「再来一轮」或切换把位继续巩固`,
      playBtn: '开始播放',
      pauseBtn: '暂停播放',
      resumeBtn: '继续播放',
      restartBtn: '再来一轮',
      prevStepTitle: '上一步 (←)',
      nextStepTitle: '下一步 (→)',
      resetTitle: '重置进度与计时',
      extend30sTitle: '为当前阶段加时 30 秒',
      bpmLabel: '速度 (BPM)',
      bpmSlow: '50 慢速拆解',
      bpmNormal: '60 常规跟练',
      bpmFast: '90 流畅提速',
      bpmAria: '蜘蛛爬速度 BPM',
      guitarOn: '吉他音：开',
      guitarOff: '吉他音：关',
      metroOn: '节拍器：开',
      metroOff: '节拍器：关',
      tabTitle: (steps) => `同步蜘蛛爬六线谱 · 共 ${steps} 步`,
      tabAria: '同步蜘蛛爬六线谱',
      clickNodeHint: '点击指板圆点或下方六线谱可单步试听 · 空格播放/暂停',
      svgAria: '轻搭版保留指交互式蜘蛛爬指板',
    },
  },

  'zh-TW': {
    docTitle: 'Guitar Studio · 和聲轉換、節奏律動、左手爬格與 CAGED 音階實驗室',
    footer: 'Guitar Studio · 和聲轉換 · 節奏律動 · 左手爬格 · CAGED 音階實驗室',
    header: {
      brandSubtitle: '和聲 · 律動 · 爬格 · CAGED 實驗室',
      navAria: '主工作區導覽',
      tabs: {
        progression: { label: '調式和聲', shortLabel: '和聲' },
        pair: { label: '和弦轉換', shortLabel: '轉換' },
        'rhythm-lab': { label: '節奏律動', shortLabel: '律動' },
        spider: { label: '左手爬格', shortLabel: '爬格' },
        scales: { label: 'CAGED 音階', shortLabel: '音階' },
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
      diatonicHint: '點擊卡片試聽，右上角 + 加入下方走向佇列',
      queueFullTitle: (max) => `防誤操作保護：單條走向最多保留 ${max} 個和弦`,
      addChordTitle: (name) => `將 ${name} 加入走向佇列`,
      templatesTitle: '調內經典走向範本（點擊自動移調產生）：',
      templatesCount: (count) => `共 ${count} 套經典進行`,
      chainTitle: '連環和弦走向與 AI 全域最佳指法',
      slotCountBadge: (count) => `共 ${count} 個和弦`,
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
      pasteSuccessTruncated: (count, max) =>
        `觸發防誤操作保護（單次上限 ${max}）：已安全截取前 ${count} 個和弦並套用 AI 最佳指法`,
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
      strumGroup: (count) => `常用刷弦節奏（${count} 種）`,
      openLabShortcut: '節奏律動',
      strumLegendTab: '↑ 下刷 (6→1) · ↓ 上刷 (1→6)',
      pluckLegend: '↓ 下撥 · ↑ 上撥',
      pluckGroup: (count) => `常用分解節奏（${count} 種）`,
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
    rhythmLab: {
      title: '右手節奏實驗室',
      subtitleHint: '點擊任意拍點可單步試聽，按空白鍵播放/暫停',
      labModeSingle: '單軌練習',
      labModeCompare: 'A/B 對比',
      singlePickerHeading: '手動選擇右手節奏型',
      filterCustom: (count) => `自訂 (${count})`,
      gridBadge16: (sig) => `${sig} 拍 · 16 分律動`,
      gridBadge8: (sig) => `${sig} 拍 · 8 分律動`,
      gridBadgeCompound: (sig) => `${sig} 拍 · 6 步搖曳`,
      customDiffBadge: (count) => (count === 0 ? '兩條軌道完全一致' : `偵測到 ${count} 處拍點差異`),
      modeOnlyA: '僅播 A 軌',
      modeOnlyB: '僅播 B 軌',
      modeAlternateAB: 'A/B 自動交替',
      loopFocusBeat: (beat) => `循環第 ${beat} 拍`,
      focusBeatAria: (beat) => `將重點對比拍設為第 ${beat} 拍`,
      presetsHeading: '經典節奏對比課題',
      filterAll: (count) => `全部 (${count})`,
      filterStrum: (count) => `刷弦 (${count})`,
      filterPluck: (count) => `分解 (${count})`,
      filterHybrid: (count) => `分解⇄刷弦 (${count})`,
      livePlayingPrefix: '目前演奏：',
      liveChordPrefix: '和弦：',
      liveStepPrefix: '拍點：',
      trackALabel: 'A 軌',
      trackBLabel: 'B 軌',
      legendRealHit: '實刷 / 撥弦',
      legendGhostSwing: '空刷 (虛揮)',
      idleHintStrum: '💡 右手按均勻律動持續上下擺動；決定聽感差異的往往是關鍵拍點「碰弦」或「空揮」。',
      idleHintPluck: '💡 分解指法分工：P (拇指) 負責 6/5/4 弦根音，i (食指) 3 弦，m (中指) 2 弦，a (無名指) 1 弦。',
      ghostFallbackCallout: '關鍵空刷拍點：右手保持恆定方向繼續空揮，不要碰弦！',
      tabRuleLabel: '六線譜標準箭頭：',
      tabRuleDesc: '下方為 6 弦、上方為 1 弦，因此 ↑ = 實際下刷 (6→1)，↓ = 實際上刷 (1→6)。',
      zoneStatusPrefix: '目前弦區：',
      zoneLayeredDesc: '分層弦區（重拍全弦，其餘高音 1~4 弦）',
      zoneFullDesc: '全弦均刷（下刷全長覆蓋）',
      playBtn: '開始播放',
      pauseBtn: '暫停播放',
      resetTitle: '回到第 1 拍',
      bpmLabel: '速度 (BPM)',
      bpmSlow: '60 慢速拆解',
      bpmNormal: '85 民謠常規',
      bpmFast: '110 流行推進',
      quickChordAria: '快速選擇固定和弦',
      chordProgLabel: '和弦進行 · 調內經典走向模板',
      chordSourceTemplate: '調內走向',
      chordSourceQueue: '自訂/歌單',
      chordSourcePair: '和弦轉換',
      queueSelectAria: '選擇自訂和弦走向或練習歌單',
      queueOptgroupLive: '調式和聲 · 臨時自訂走向',
      queueOptgroupPlaylists: (count) => `練習歌單 (${count})`,
      queueLiveOption: (count, chain) => `目前走向佇列 (${count}和弦: ${chain})`,
      queuePlaylistOption: (name, count, chain) => `${name} (${count}和弦: ${chain})`,
      queueCountBadge: (count) => `${count} 和弦`,
      queueLinkedHint: (isPlaylist) =>
        isPlaylist ? '連動練習歌單 · 保留收藏指型' : '連動調式和聲 · 保留目前指型',
      pairSwapBtn: '互換',
      pairLinkedHint: '連動和弦轉換 · 每小節交替',
      keySelectAria: '切換調式（連動調式和聲）',
      singleChordHoldOption: (chordName) => `單和弦固定 (${chordName}) — 選擇模板切換進行`,
      capoSyncToggle: (fret) => `連動全域移調夾（Capo ${fret} 格）`,
      stringZoneLabel: '弦區層次（刷弦模式生效）',
      zoneLayeredBtn: '分層弦區',
      zoneFullBtn: '全弦均刷',
      metroOn: '節拍器：開',
      metroOff: '節拍器：關',
      subdivOn: '細分滴答：開',
      subdivOff: '細分滴答：關',
      dualTrackTitle: (steps) => `雙軌同步六線譜 (TAB) 與 ${steps} 步節奏網格`,
      singleTrackTitle: (steps) => `六線譜 (TAB) 與 ${steps} 步節奏網格`,
      clickToAudition: '（點擊任意格子或譜面拍點可單步試聽）',
      diffLegend: (count) => (count > 0 ? `紅框標出 ${count} 處 A/B 差異點` : 'A/B 軌道目前一致'),
      swapTracks: '互換 A/B',
      selectPatternAria: '選擇右手節奏型',
      selectTrackAAria: '選擇 A 軌節奏型',
      selectTrackBAria: '選擇 B 軌節奏型',
      optgroupStrum: '刷弦節奏型',
      optgroupPluck: '分解節奏型',
      hitsPerBar: (count, isStrum) => (isStrum ? `每小節 ${count} 下實刷` : `每小節 ${count} 音分解`),
      cellDown: '下',
      cellUp: '上',
      cellMute: '切',
      cellGhostDown: '空下',
      cellGhostUp: '空上',
      mnemonicTitle: '右手節奏口訣即時對照（邊唱邊彈，點擊口訣可試聽）',
      singleMnemonicTitle: '右手節奏口訣（邊唱邊彈，點擊口訣可試聽）',
      mnemonicLegendStrum: '咚 = 重下刷 · 噠 = 輕下刷 · 擦 = 上刷 · 切 = 悶音 · — = 延音空揮',
      mnemonicLegendPluck: '根 = 根音(P) · 3 = i指 · 2 = m指 · 1 = a指 · + = 同時抓弦',
      editedBadge: '已編輯',
      optgroupCustom: '我的自訂節奏',
      catStrumShort: '刷弦',
      catPluckShort: '分解',
      copyAToB: '複製 → B',
      copyBToA: '複製 → A',
      clearTrack: '清空',
      revertTrack: '還原',
      saveNamePlaceholder: '輸入節奏名稱…',
      confirmSave: '儲存',
      saveCustomBtn: '存為自訂',
      deleteCustomTitle: '刪除此自訂節奏',
      modeAuditionBtn: '點按試聽',
      modeEditBtn: '手動編輯',
      editModeShortHint: '（編輯模式：點擊格子或六線譜直接修改並即時試聽）',
      editGuideStrum: '✏️ 刷弦編輯：點擊任意拍點循環切換「空揮 / ↑下刷 / ↓上刷 / ×切音」；按住 Shift+點擊 切換重音 (>)，右鍵清空為休止；改完可點「存為自訂」永久儲存。',
      editGuidePluck: '✏️ 分解編輯：直接點擊六線譜上的任意弦線（1~6 弦）即可開關單音或多弦抓弦；點擊下方拍點快速循環常用弦序，右鍵清空。',
      canvasDown: '下',
      canvasUp: '上',
      customSuffix: ' (自訂)',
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
    spider: {
      title: '輕搭版保留指 · 左手蜘蛛爬跟練',
      subtitle: (fingerName, totalTime) =>
        `目前強化目標：${fingerName} · 客製三階段連播（共 ${totalTime}）`,
      legendSolid: '實按發聲',
      legendLightTouch: '洩力輕搭',
      legendCrossString: '單指跨弦',
      legendThumbCenter: '拇指居中',
      legendLiftLow: '抬指 ≤ 1cm',
      targetFingerLabel: '強化手指：',
      fingerShort: { 1: '食指', 2: '中指', 3: '無名指', 4: '小指' },
      fingerFull: { 1: '1 指（食指）', 2: '2 指（中指）', 3: '3 指（無名指）', 4: '4 指（小指）' },
      fretPositionLabel: '把位：',
      fretRange: (from, to) => `${from}–${to} 格`,
      durationLabel: '練習時長：',
      durationCustom: '自訂',
      durationCustomHint: '自訂各階段時長（可設為略過，單步 ±15 秒或 ±1 分鐘）',
      durationSkipped: '略過',
      autoChainOn: (totalTime) => `連播 ${totalTime}`,
      autoChainOff: '單階段循環',
      stage1Name: '① 四指虛留',
      stage2Name: (pairLabel) => `② ${pairLabel} 剪刀`,
      stage3Name: (fingerShort) => `③ ${fingerShort}單爬`,
      stage1Tip: (fingerFull) =>
        `每步僅移動 1 根手指，其餘 3 指洩力輕搭原弦不壓死；重點觀察 ${fingerFull} 垂直落弦與放鬆。`,
      stage2Tip: (anchorsText, pairLabel) =>
        `${anchorsText} 指輕搭 3 弦作穩定錨點，僅 ${pairLabel} 指做上下剪刀式交替跨弦，打破肌腱連動。`,
      stage3Tip: (anchorsText, fingerFull) =>
        `${anchorsText} 指全部輕搭 3 弦保持放鬆不動，專注訓練 ${fingerFull} 跨 1–6 弦獨立發力。`,
      permutationLabel: '指序：',
      scissorPairLabel: '剪刀組：',
      thumbPivot: '拇指支點',
      stringFretNote: (stringLabel, fret, noteLabel) => `${stringLabel}弦 · ${fret}格 · ${noteLabel}`,
      stepPrefix: '步進：',
      pickHintOn: '交替撥弦：開',
      pickHintOff: '交替撥弦：關',
      pickDown: '下撥',
      pickUp: '上撥',
      completedBanner: (totalTime) => `本輪 ${totalTime} 蜘蛛爬跟練完成！點擊「再來一輪」或切換把位繼續鞏固`,
      playBtn: '開始播放',
      pauseBtn: '暫停播放',
      resumeBtn: '繼續播放',
      restartBtn: '再來一輪',
      prevStepTitle: '上一步 (←)',
      nextStepTitle: '下一步 (→)',
      resetTitle: '重設進度與計時',
      extend30sTitle: '為目前階段加時 30 秒',
      bpmLabel: '速度 (BPM)',
      bpmSlow: '50 慢速拆解',
      bpmNormal: '60 常規跟練',
      bpmFast: '90 流暢提速',
      bpmAria: '蜘蛛爬速度 BPM',
      guitarOn: '吉他音：開',
      guitarOff: '吉他音：關',
      metroOn: '節拍器：開',
      metroOff: '節拍器：關',
      tabTitle: (steps) => `同步蜘蛛爬六線譜 · 共 ${steps} 步`,
      tabAria: '同步蜘蛛爬六線譜',
      clickNodeHint: '點擊指板圓點或下方六線譜可單步試聽 · 空白鍵播放/暫停',
      svgAria: '輕搭版保留指互動式蜘蛛爬指板',
    },
  },

  en: {
    docTitle: 'Guitar Studio · Harmony, Transitions, Rhythm, Spider Gym & CAGED',
    footer: 'Guitar Studio · Harmony · Transitions · Rhythm Lab · Spider Gym · CAGED',
    header: {
      brandSubtitle: 'Harmony · Rhythm · Spider · CAGED',
      navAria: 'Main workspace navigation',
      tabs: {
        progression: { label: 'Diatonic Harmony', shortLabel: 'Harmony' },
        pair: { label: 'Chord Transitions', shortLabel: 'Transitions' },
        'rhythm-lab': { label: 'Rhythm & Groove', shortLabel: 'Groove' },
        spider: { label: 'Spider Gym', shortLabel: 'Spider' },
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
      diatonicHint: 'Click a card to audition, or + to append to the progression queue',
      queueFullTitle: (max) => `Safety guard: progression queue supports up to ${max} chords`,
      addChordTitle: (name) => `Add ${name} to progression`,
      templatesTitle: 'Classic Progression Templates (auto-transposed):',
      templatesCount: (count) => `${count} templates`,
      chainTitle: 'Chord Progression & AI Global Optimal Voicings',
      slotCountBadge: (count) => `${count} chords`,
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
      pasteSuccessTruncated: (count, max) =>
        `Safety guard triggered (max ${max}): kept the first ${count} chords with AI optimal voicings`,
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
      strumGroup: (count) => `Strumming Patterns (${count})`,
      openLabShortcut: 'Rhythm & Groove',
      strumLegendTab: '↑ Down (6→1) · ↓ Up (1→6)',
      pluckLegend: '↓ Downpick · ↑ Uppick',
      pluckGroup: (count) => `Arpeggio / Plucking Patterns (${count})`,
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
    rhythmLab: {
      title: 'Right-Hand Rhythm Lab',
      subtitleHint: 'Click any step to audition individually · Press Space to Play / Pause',
      labModeSingle: 'Single Pattern',
      labModeCompare: 'A/B Compare',
      singlePickerHeading: 'Select Right-Hand Pattern',
      filterCustom: (count) => `Custom (${count})`,
      gridBadge16: (sig) => `${sig} · 16th Groove`,
      gridBadge8: (sig) => `${sig} · 8th Groove`,
      gridBadgeCompound: (sig) => `${sig} · 6-Step Sway`,
      customDiffBadge: (count) => (count === 0 ? 'Tracks A & B are identical' : `${count} step differences detected`),
      modeOnlyA: 'Track A Only',
      modeOnlyB: 'Track B Only',
      modeAlternateAB: 'A/B Alternate',
      loopFocusBeat: (beat) => `Loop Beat ${beat}`,
      focusBeatAria: (beat) => `Focus comparison on Beat ${beat}`,
      presetsHeading: 'Rhythm Comparison Studies',
      filterAll: (count) => `All (${count})`,
      filterStrum: (count) => `Strum (${count})`,
      filterPluck: (count) => `Arpeggio (${count})`,
      filterHybrid: (count) => `Pluck⇄Strum (${count})`,
      livePlayingPrefix: 'Playing: ',
      liveChordPrefix: 'Chord: ',
      liveStepPrefix: 'Step: ',
      trackALabel: 'Track A',
      trackBLabel: 'Track B',
      legendRealHit: 'Struck / Plucked',
      legendGhostSwing: 'Ghost Swing',
      idleHintStrum: '💡 Keep your right hand swinging like a steady pendulum—groove differences come from choosing which swings touch the strings.',
      idleHintPluck: '💡 Fingerstyle PIMA mapping: P (Thumb) = Bass 6/5/4, i = 3rd, m = 2nd, a = 1st string.',
      ghostFallbackCallout: 'Key ghost swing: keep swinging through the air without touching the strings!',
      tabRuleLabel: 'Standard TAB Arrows: ',
      tabRuleDesc: 'Bottom line = 6th string, top = 1st string; ↑ = Down strum (6→1), ↓ = Up strum (1→6).',
      zoneStatusPrefix: 'String Zone: ',
      zoneLayeredDesc: 'Layered (Full bass on accents, strings 1–4 on offbeats)',
      zoneFullDesc: 'Full Sweep (All active strings on downstrokes)',
      playBtn: 'Play',
      pauseBtn: 'Pause',
      resetTitle: 'Reset to Beat 1',
      bpmLabel: 'Tempo (BPM)',
      bpmSlow: '60 Slow',
      bpmNormal: '85 Folk',
      bpmFast: '110 Pop',
      quickChordAria: 'Quick-select single chord',
      chordProgLabel: 'Chord Progression · Diatonic Templates',
      chordSourceTemplate: 'Diatonic',
      chordSourceQueue: 'Custom',
      chordSourcePair: 'Pair',
      queueSelectAria: 'Select live custom progression or saved playlist',
      queueOptgroupLive: 'Diatonic Harmony · Live Queue',
      queueOptgroupPlaylists: (count) => `Practice Playlists (${count})`,
      queueLiveOption: (count, chain) => `Current Queue (${count}: ${chain})`,
      queuePlaylistOption: (name, count, chain) => `${name} (${count}: ${chain})`,
      queueCountBadge: (count) => `${count} chords`,
      queueLinkedHint: (isPlaylist) =>
        isPlaylist ? 'Synced playlist · saved voicings' : 'Synced live queue · active voicings',
      pairSwapBtn: 'Swap',
      pairLinkedHint: 'Synced w/ Transitions · 1 bar each',
      keySelectAria: 'Switch key (synced with Diatonic Harmony)',
      singleChordHoldOption: (chordName) => `Single Chord (${chordName}) — pick a template`,
      capoSyncToggle: (fret) => `Apply Global Capo (Fret ${fret})`,
      stringZoneLabel: 'String Zone Dynamics (Strumming)',
      zoneLayeredBtn: 'Layered Zone',
      zoneFullBtn: 'Full Sweep',
      metroOn: 'Click: On',
      metroOff: 'Click: Off',
      subdivOn: 'Subdiv Tick: On',
      subdivOff: 'Subdiv Tick: Off',
      dualTrackTitle: (steps) => `Dual-Track Synced TAB & ${steps}-Step Grid`,
      singleTrackTitle: (steps) => `Synced TAB & ${steps}-Step Grid`,
      clickToAudition: '(click any step or TAB column to audition)',
      diffLegend: (count) => (count > 0 ? `${count} A/B differences highlighted` : 'A/B tracks match'),
      swapTracks: 'Swap A/B',
      selectPatternAria: 'Select right-hand rhythm pattern',
      selectTrackAAria: 'Select Track A rhythm pattern',
      selectTrackBAria: 'Select Track B rhythm pattern',
      optgroupStrum: 'Strumming Patterns',
      optgroupPluck: 'Arpeggio / Plucking Patterns',
      hitsPerBar: (count, isStrum) => (isStrum ? `${count} strums / bar` : `${count} plucks / bar`),
      cellDown: 'D',
      cellUp: 'U',
      cellMute: 'x',
      cellGhostDown: 'Air↓',
      cellGhostUp: 'Air↑',
      mnemonicTitle: 'Live Right-Hand Rhythm Vocalization (click any syllable to audition)',
      singleMnemonicTitle: 'Right-Hand Rhythm Vocalization (click any syllable to audition)',
      mnemonicLegendStrum: 'BOOM = Accent Down · da = Down · ka = Up · chk = Mute · — = Ghost Sustain',
      mnemonicLegendPluck: 'B = Bass(P) · 3 = i · 2 = m · 1 = a · + = Pinch',
      editedBadge: 'Edited',
      optgroupCustom: 'My Custom Rhythms',
      catStrumShort: 'Strum',
      catPluckShort: 'Arpeggio',
      copyAToB: 'Copy → B',
      copyBToA: 'Copy → A',
      clearTrack: 'Clear',
      revertTrack: 'Revert',
      saveNamePlaceholder: 'Pattern name…',
      confirmSave: 'Save',
      saveCustomBtn: 'Save Custom',
      deleteCustomTitle: 'Delete custom rhythm',
      modeAuditionBtn: 'Audition',
      modeEditBtn: 'Edit Pattern',
      editModeShortHint: '(Edit mode: click steps or TAB lines to customize live)',
      editGuideStrum: '✏️ Strum Edit: Click any step to cycle Air / ↑Down / ↓Up / ×Chuck. Shift+Click toggles accent (>); Right-click clears to rest. Save custom patterns anytime.',
      editGuidePluck: '✏️ Arpeggio Edit: Click directly on any TAB string line (1–6) to toggle single notes or multi-string pinches; click step buttons to cycle presets; Right-click clears.',
      canvasDown: 'D',
      canvasUp: 'U',
      customSuffix: ' (Custom)',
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
    spider: {
      title: 'Light-Touch Anchor · Spider Walk Gym',
      subtitle: (fingerName, totalTime) =>
        `Focus Target: ${fingerName} · 3-Stage Guided Routine (${totalTime} total)`,
      legendSolid: 'Active Press',
      legendLightTouch: 'Light-Touch Rest',
      legendCrossString: 'Single-Finger Cross',
      legendThumbCenter: 'Thumb Centered',
      legendLiftLow: 'Lift ≤ 1 cm',
      targetFingerLabel: 'Focus Finger:',
      fingerShort: { 1: 'Index', 2: 'Middle', 3: 'Ring', 4: 'Pinky' },
      fingerFull: { 1: 'Finger 1 (Index)', 2: 'Finger 2 (Middle)', 3: 'Finger 3 (Ring)', 4: 'Finger 4 (Pinky)' },
      fretPositionLabel: 'Position:',
      fretRange: (from, to) => `Frets ${from}–${to}`,
      durationLabel: 'Duration:',
      durationCustom: 'Custom',
      durationCustomHint: 'Customize each stage duration (set 0 to skip, ±15s or ±1m)',
      durationSkipped: 'Skip',
      autoChainOn: (totalTime) => `Auto-Chain ${totalTime}`,
      autoChainOff: 'Loop Stage',
      stage1Name: '① 4-Finger Anchor',
      stage2Name: (pairLabel) => `② ${pairLabel} Scissor`,
      stage3Name: (fingerShort) => `③ ${fingerShort} Solo`,
      stage1Tip: (fingerFull) =>
        `Move strictly ONE finger per beat while the other 3 rest lightly without pressing down; focus on keeping ${fingerFull} relaxed and close to the strings.`,
      stage2Tip: (anchorsText, pairLabel) =>
        `Rest fingers ${anchorsText} lightly on the 3rd string as relaxed anchors while fingers ${pairLabel} alternate in crossing scissor motions.`,
      stage3Tip: (anchorsText, fingerFull) =>
        `Keep fingers ${anchorsText} lightly resting on the 3rd string without tension; isolate ${fingerFull} cleanly across strings 1–6.`,
      permutationLabel: 'Order:',
      scissorPairLabel: 'Scissor Pair:',
      thumbPivot: 'Thumb Pivot',
      stringFretNote: (stringLabel, fret, noteLabel) => `${stringLabel} · F${fret} · ${noteLabel}`,
      stepPrefix: 'Step: ',
      pickHintOn: 'Alt Pick: On',
      pickHintOff: 'Alt Pick: Off',
      pickDown: 'Down',
      pickUp: 'Up',
      completedBanner: (totalTime) => `Completed ${totalTime} spider gym session! Click Restart or shift fret position to continue.`,
      playBtn: 'Play',
      pauseBtn: 'Pause',
      resumeBtn: 'Resume',
      restartBtn: 'Restart',
      prevStepTitle: 'Previous Step (←)',
      nextStepTitle: 'Next Step (→)',
      resetTitle: 'Reset Progress & Timer',
      extend30sTitle: 'Add 30s to Current Stage',
      bpmLabel: 'Tempo (BPM)',
      bpmSlow: '50 Slow',
      bpmNormal: '60 Steady',
      bpmFast: '90 Fluent',
      bpmAria: 'Spider walk tempo BPM',
      guitarOn: 'Guitar: On',
      guitarOff: 'Guitar: Off',
      metroOn: 'Click: On',
      metroOff: 'Click: Off',
      tabTitle: (steps) => `Synchronized Spider TAB · ${steps} Steps`,
      tabAria: 'Synchronized Spider Walk TAB',
      clickNodeHint: 'Click fretboard dots or TAB steps to audition · Space to Play/Pause',
      svgAria: 'Interactive light-touch anchor spider walk fretboard',
    },
  },

  ja: {
    docTitle: 'Guitar Studio · 和声・コード移行・リズム・運指トレ・CAGED 音階',
    footer: 'Guitar Studio · 和声・コード移行・リズムラボ・運指トレ・CAGED 音階',
    header: {
      brandSubtitle: '和声 · リズム · 運指 · CAGED',
      navAria: 'メインワークスペースナビゲーション',
      tabs: {
        progression: { label: 'ダイアトニック和声', shortLabel: '和声' },
        pair: { label: 'コード移行', shortLabel: '移行' },
        'rhythm-lab': { label: 'リズム＆グルーヴ', shortLabel: 'リズム' },
        spider: { label: '運指トレ', shortLabel: '運指' },
        scales: { label: 'CAGED スケール', shortLabel: '音階' },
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
      diatonicHint: 'カードをクリックで試聴、右上の + で進行に追加',
      queueFullTitle: (max) => `誤操作防止：1つの進行は最大 ${max} コードまでです`,
      addChordTitle: (name) => `${name} をコード進行に追加`,
      templatesTitle: '定番コード進行テンプレート（自動移調）：',
      templatesCount: (count) => `全 ${count} パターン`,
      chainTitle: 'コード進行チェーン＆AI 全体最適ボイシング',
      slotCountBadge: (count) => `全 ${count} コード`,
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
      pasteSuccessTruncated: (count, max) =>
        `誤操作防止（上限 ${max}）：先頭 ${count} コードのみ解析し AI 最適運指を適用しました`,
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
      strumGroup: (count) => `定番ストローク（${count}種）`,
      openLabShortcut: 'リズム＆グルーヴ',
      strumLegendTab: '↑ ダウン (6→1) · ↓ アップ (1→6)',
      pluckLegend: '↓ ダウンピッキング · ↑ アップピッキング',
      pluckGroup: (count) => `定番アルペジオ（${count}種）`,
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
    rhythmLab: {
      title: '右手リズムラボ',
      subtitleHint: '各ステップをクリックで単音試聴 · スペースキーで再生/停止',
      labModeSingle: '単一パターン',
      labModeCompare: 'A/B 比較',
      singlePickerHeading: '右手リズムパターンを選択',
      filterCustom: (count) => `カスタム (${count})`,
      gridBadge16: (sig) => `${sig} · 16分グルーヴ`,
      gridBadge8: (sig) => `${sig} · 8分グルーヴ`,
      gridBadgeCompound: (sig) => `${sig} · 6ステップ揺れ`,
      customDiffBadge: (count) => (count === 0 ? 'A/B トラックは同一です' : `${count} 箇所の差分を検出`),
      modeOnlyA: 'A のみ再生',
      modeOnlyB: 'B のみ再生',
      modeAlternateAB: 'A/B 自動交互',
      loopFocusBeat: (beat) => `${beat} 拍目ループ`,
      focusBeatAria: (beat) => `${beat} 拍目を比較ポイントに設定`,
      presetsHeading: '定番リズム比較プリセット',
      filterAll: (count) => `すべて (${count})`,
      filterStrum: (count) => `ストローク (${count})`,
      filterPluck: (count) => `アルペジオ (${count})`,
      filterHybrid: (count) => `アルペジオ⇄ストローク (${count})`,
      livePlayingPrefix: '演奏中：',
      liveChordPrefix: 'コード：',
      liveStepPrefix: 'ステップ：',
      trackALabel: 'A トラック',
      trackBLabel: 'B トラック',
      legendRealHit: '実ストローク / 弾弦',
      legendGhostSwing: '空振り',
      idleHintStrum: '💡 右手は一定の振り子運動を維持し、弦に当てるか空振りするかでノリの違いを生みます。',
      idleHintPluck: '💡 指弾き担当：P(親指)=6/5/4弦ルート、i(人差し指)=3弦、m(中指)=2弦、a(薬指)=1弦。',
      ghostFallbackCallout: '重要空振りポイント：右手を止めず弦に触れずに空振りしましょう！',
      tabRuleLabel: 'TAB譜標準矢印：',
      tabRuleDesc: '下が6弦・上が1弦のため、↑ = 実際のダウン (6→1)、↓ = 実際のアップ (1→6)。',
      zoneStatusPrefix: '弾弦ゾーン：',
      zoneLayeredDesc: 'レイヤー弾き分け（強拍は全弦、その他は高音1〜4弦）',
      zoneFullDesc: '全弦ストローク（ダウンは全弦カバー）',
      playBtn: '再生開始',
      pauseBtn: '一時停止',
      resetTitle: '1拍目へ戻す',
      bpmLabel: 'テンポ (BPM)',
      bpmSlow: '60 ゆっくり確認',
      bpmNormal: '85 フォーク定番',
      bpmFast: '110 ポップ推進',
      quickChordAria: '単一コードをクイック選択',
      chordProgLabel: 'コード進行 · ダイアトニック定番テンプレート',
      chordSourceTemplate: 'ダイアトニック',
      chordSourceQueue: 'カスタム',
      chordSourcePair: 'コード移行',
      queueSelectAria: 'カスタム進行または練習リストを選択',
      queueOptgroupLive: 'ダイアトニック · 現在のカスタム進行',
      queueOptgroupPlaylists: (count) => `練習リスト (${count})`,
      queueLiveOption: (count, chain) => `現在の進行キュー (${count}コード: ${chain})`,
      queuePlaylistOption: (name, count, chain) => `${name} (${count}コード: ${chain})`,
      queueCountBadge: (count) => `${count} コード`,
      queueLinkedHint: (isPlaylist) =>
        isPlaylist ? '練習リストと連動 · 保存運指を使用' : '進行キューと連動 · 現在の運指を使用',
      pairSwapBtn: '入替',
      pairLinkedHint: 'コード移行と連動 · 1小節交互',
      keySelectAria: 'キー切替（ダイアトニック和声と連動）',
      singleChordHoldOption: (chordName) => `単一コード固定 (${chordName}) — テンプレートを選択`,
      capoSyncToggle: (fret) => `グローバルカポを適用（Capo ${fret}F）`,
      stringZoneLabel: '弦ゾーンの強弱（ストローク時）',
      zoneLayeredBtn: 'レイヤー分け',
      zoneFullBtn: '全弦均一',
      metroOn: 'クリック：ON',
      metroOff: 'クリック：OFF',
      subdivOn: '細分チクタク：ON',
      subdivOff: '細分チクタク：OFF',
      dualTrackTitle: (steps) => `デュアル同期 TAB ＆ ${steps} ステップグリッド`,
      singleTrackTitle: (steps) => `同期 TAB ＆ ${steps} ステップグリッド`,
      clickToAudition: '（各マスやTAB列をクリックで試聴）',
      diffLegend: (count) => (count > 0 ? `赤枠は ${count} 箇所の A/B 差分` : 'A/B トラックは同一'),
      swapTracks: 'A/B 入替',
      selectPatternAria: '右手リズムパターンを選択',
      selectTrackAAria: 'Aトラックのリズムを選択',
      selectTrackBAria: 'Bトラックのリズムを選択',
      optgroupStrum: 'ストロークパターン',
      optgroupPluck: 'アルペジオパターン',
      hitsPerBar: (count, isStrum) => (isStrum ? `1小節 ${count} 回ストローク` : `1小節 ${count} 音アルペジオ`),
      cellDown: 'ダ',
      cellUp: 'ア',
      cellMute: '切',
      cellGhostDown: '空↓',
      cellGhostUp: '空↑',
      mnemonicTitle: '右手リズム口唱ガイド（クリックで試聴）',
      singleMnemonicTitle: '右手リズム口唱ガイド（クリックで試聴）',
      mnemonicLegendStrum: 'ドン=強ダウン · ジャ=ダウン · カ=アップ · チャ=カット · —=空振り延音',
      mnemonicLegendPluck: 'B=ルート(P) · 3=i · 2=m · 1=a · +=同時弾き',
      editedBadge: '編集済',
      optgroupCustom: 'カスタムリズム',
      catStrumShort: 'ストローク',
      catPluckShort: 'アルペジオ',
      copyAToB: 'Bへコピー',
      copyBToA: 'Aへコピー',
      clearTrack: 'クリア',
      revertTrack: '元に戻す',
      saveNamePlaceholder: 'リズム名を入力…',
      confirmSave: '保存',
      saveCustomBtn: 'カスタム保存',
      deleteCustomTitle: 'このカスタムリズムを削除',
      modeAuditionBtn: 'クリック試聴',
      modeEditBtn: '手動編集',
      editModeShortHint: '（編集モード：マスやTAB弦をクリックして即編集・試聴）',
      editGuideStrum: '✏️ ストローク編集：クリックで「空振り / ↑ダウン / ↓アップ / ×カット」を切替。Shift+クリックでアクセント(>)、右クリックで休符化。',
      editGuidePluck: '✏️ アルペジオ編集：TAB譜の弦(1〜6弦)を直接クリックして単音・同時弾きを切替。下のマスクリックで定番順切替、右クリックで消去。',
      canvasDown: 'ダ',
      canvasUp: 'ア',
      customSuffix: ' (カスタム)',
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
    spider: {
      title: '軽タッチ保留指 · スパイダー運指トレ',
      subtitle: (fingerName, totalTime) =>
        `重点強化：${fingerName} · 3段階ガイド連動（計 ${totalTime}）`,
      legendSolid: 'しっかり押弦',
      legendLightTouch: '脱力・軽タッチ',
      legendCrossString: '単指クロッシング',
      legendThumbCenter: '親指センター',
      legendLiftLow: '指上げ ≤ 1cm',
      targetFingerLabel: '強化指：',
      fingerShort: { 1: '人差し指', 2: '中指', 3: '薬指', 4: '小指' },
      fingerFull: { 1: '1指（人差し指）', 2: '2指（中指）', 3: '3指（薬指）', 4: '4指（小指）' },
      fretPositionLabel: 'ポジション：',
      fretRange: (from, to) => `${from}–${to}F`,
      durationLabel: '練習時間：',
      durationCustom: 'カスタム',
      durationCustomHint: '各ステージ時間を調整（0でスキップ、±15秒 / ±1分）',
      durationSkipped: 'スキップ',
      autoChainOn: (totalTime) => `連続 ${totalTime}`,
      autoChainOff: '単体ループ',
      stage1Name: '① 4指脱力保留',
      stage2Name: (pairLabel) => `② ${pairLabel} シザー`,
      stage3Name: (fingerShort) => `③ ${fingerShort}単独`,
      stage1Tip: (fingerFull) =>
        `1拍ごとに1本だけ動かし、他の3本は力を抜いて弦に軽く添えます。${fingerFull}の独立した着地を意識しましょう。`,
      stage2Tip: (anchorsText, pairLabel) =>
        `${anchorsText}指を3弦に軽く添えて固定し、${pairLabel}指だけでハサミのように弦を交差移動します。`,
      stage3Tip: (anchorsText, fingerFull) =>
        `${anchorsText}指をすべて3弦に脱力して置き、${fingerFull}だけで1〜6弦を独立して往復します。`,
      permutationLabel: '運指順：',
      scissorPairLabel: 'シザー組：',
      thumbPivot: '親指支点',
      stringFretNote: (stringLabel, fret, noteLabel) => `${stringLabel}弦 · ${fret}F · ${noteLabel}`,
      stepPrefix: 'ステップ：',
      pickHintOn: 'オルタネイト：オン',
      pickHintOff: 'オルタネイト：オフ',
      pickDown: 'ダウン',
      pickUp: 'アップ',
      completedBanner: (totalTime) => `${totalTime} のスパイダー運指トレーニング完了！「もう1周」または別ポジションへ進みましょう`,
      playBtn: '再生開始',
      pauseBtn: '一時停止',
      resumeBtn: '再開',
      restartBtn: 'もう1周',
      prevStepTitle: '前のステップ (←)',
      nextStepTitle: '次のステップ (→)',
      resetTitle: '進捗とタイマーをリセット',
      extend30sTitle: '現在のステージを30秒延長',
      bpmLabel: 'テンポ (BPM)',
      bpmSlow: '50 ゆっくり',
      bpmNormal: '60 標準',
      bpmFast: '90 スピード',
      bpmAria: 'スパイダー運指テンポ BPM',
      guitarOn: 'ギター音：オン',
      guitarOff: 'ギター音：オフ',
      metroOn: 'クリック：オン',
      metroOff: 'クリック：オフ',
      tabTitle: (steps) => `同期スパイダー TAB · 全 ${steps} ステップ`,
      tabAria: '同期スパイダー運指 TAB',
      clickNodeHint: '指板ドット・TAB クリックで単音確認 · Space で再生/停止',
      svgAria: '軽タッチ保留指インタラクティブ指板',
    },
  },

  ko: {
    docTitle: 'Guitar Studio · 화성 · 코드 전환 · 리듬 · 핑거 짐 · CAGED 스케일',
    footer: 'Guitar Studio · 화성 · 코드 전환 · 리듬 랩 · 핑거 짐 · CAGED 스케일',
    header: {
      brandSubtitle: '화성 · 리듬 · 운지 · CAGED',
      navAria: '메인 워크스페이스 탐색',
      tabs: {
        progression: { label: '다이어토닉 화성', shortLabel: '화성' },
        pair: { label: '코드 전환', shortLabel: '전환' },
        'rhythm-lab': { label: '리듬 & 그루브', shortLabel: '리듬' },
        spider: { label: '핑거 짐', shortLabel: '운지' },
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
      diatonicHint: '카드를 클릭해 시연하고, 우측 상단 +로 진행에 추가하세요',
      queueFullTitle: (max) => `오작동 방지: 하나의 진행은 최대 ${max}개 코드까지 지원합니다`,
      addChordTitle: (name) => `${name} 코드를 진행에 추가`,
      templatesTitle: '클래식 코드 진행 템플릿 (자동 이조):',
      templatesCount: (count) => `총 ${count}개 패턴`,
      chainTitle: '코드 진행 체인 & AI 전역 최적 보이싱',
      slotCountBadge: (count) => `총 ${count}개 코드`,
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
      pasteSuccessTruncated: (count, max) =>
        `오작동 방지(최대 ${max}개): 앞의 ${count}개 코드만 분석해 AI 최적 운지를 적용했습니다`,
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
      strumGroup: (count) => `필수 스트로크 패턴 (${count}종)`,
      openLabShortcut: '리듬 & 그루브',
      strumLegendTab: '↑ 다운 (6→1) · ↓ 업 (1→6)',
      pluckLegend: '↓ 다운피킹 · ↑ 업피킹',
      pluckGroup: (count) => `필수 아르페지오 패턴 (${count}종)`,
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
    rhythmLab: {
      title: '오른손 리듬 랩',
      subtitleHint: '각 칸을 클릭해 단음 청취 · 스페이스바로 재생/일시정지',
      labModeSingle: '단일 패턴',
      labModeCompare: 'A/B 비교',
      singlePickerHeading: '오른손 리듬 패턴 선택',
      filterCustom: (count) => `커스텀 (${count})`,
      gridBadge16: (sig) => `${sig} · 16분 그루브`,
      gridBadge8: (sig) => `${sig} · 8분 그루브`,
      gridBadgeCompound: (sig) => `${sig} · 6스텝 스웨이`,
      customDiffBadge: (count) => (count === 0 ? 'A/B 트랙이 동일합니다' : `${count}곳의 박자 차이 감지`),
      modeOnlyA: 'A만 재생',
      modeOnlyB: 'B만 재생',
      modeAlternateAB: 'A/B 자동 교대',
      loopFocusBeat: (beat) => `${beat}박 반복`,
      focusBeatAria: (beat) => `${beat}박을 핵심 비교 박으로 설정`,
      presetsHeading: '내장 리듬 비교 과제',
      filterAll: (count) => `전체 (${count})`,
      filterStrum: (count) => `스트로크 (${count})`,
      filterPluck: (count) => `아르페지오 (${count})`,
      filterHybrid: (count) => `아르페지오⇄스트로크 (${count})`,
      livePlayingPrefix: '현재 연주: ',
      liveChordPrefix: '코드: ',
      liveStepPrefix: '스텝: ',
      trackALabel: 'A 트랙',
      trackBLabel: 'B 트랙',
      legendRealHit: '실연주 / 뜯기',
      legendGhostSwing: '허공 스윙',
      idleHintStrum: '💡 오른손은 일정한 진자 운동을 유지하며, 줄을 칠지 허공 스윙할지가 그루브 차이를 만듭니다.',
      idleHintPluck: '💡 핑거스타일 PIMA: P(엄지)=6/5/4번줄 근음, i=3번줄, m=2번줄, a=1번줄.',
      ghostFallbackCallout: '핵심 허공 스윙: 오른손 방향을 멈추지 말고 줄을 치지 않은 채 지나가세요!',
      tabRuleLabel: '표준 타브 화살표: ',
      tabRuleDesc: '아래가 6번줄·위가 1번줄이므로 ↑ = 실제 다운 (6→1), ↓ = 실제 업 (1→6).',
      zoneStatusPrefix: '현 구역: ',
      zoneLayeredDesc: '레이어드 (강박 전현, 나머지 고음 1~4번줄)',
      zoneFullDesc: '전현 균일 스트로크',
      playBtn: '재생 시작',
      pauseBtn: '일시정지',
      resetTitle: '1박으로 초기화',
      bpmLabel: '템포 (BPM)',
      bpmSlow: '60 느리게',
      bpmNormal: '85 포크 기본',
      bpmFast: '110 팝 추진',
      quickChordAria: '단일 코드 빠르게 선택',
      chordProgLabel: '코드 진행 · 조별 클래식 템플릿',
      chordSourceTemplate: '다이어토닉',
      chordSourceQueue: '커스텀',
      chordSourcePair: '코드 전환',
      queueSelectAria: '커스텀 진행 또는 연습 목록 선택',
      queueOptgroupLive: '다이어토닉 · 현재 커스텀 진행',
      queueOptgroupPlaylists: (count) => `연습 목록 (${count})`,
      queueLiveOption: (count, chain) => `현재 진행 큐 (${count}코드: ${chain})`,
      queuePlaylistOption: (name, count, chain) => `${name} (${count}코드: ${chain})`,
      queueCountBadge: (count) => `${count} 코드`,
      queueLinkedHint: (isPlaylist) =>
        isPlaylist ? '연습 목록 연동 · 저장 운지 유지' : '현재 진행 연동 · 선택 운지 유지',
      pairSwapBtn: '바꾸기',
      pairLinkedHint: '코드 전환 연동 · 1마디 교대',
      keySelectAria: '키 전환 (다이어토닉 화성 연동)',
      singleChordHoldOption: (chordName) => `단일 코드 고정 (${chordName}) — 템플릿 선택`,
      capoSyncToggle: (fret) => `전역 카포 적용 (Capo ${fret}프렛)`,
      stringZoneLabel: '현 구역 다이내믹 (스트로크)',
      zoneLayeredBtn: '레이어드',
      zoneFullBtn: '전현 균일',
      metroOn: '메트로놈: ON',
      metroOff: '메트로놈: OFF',
      subdivOn: '세분 틱: ON',
      subdivOff: '세분 틱: OFF',
      dualTrackTitle: (steps) => `듀얼 동기화 TAB & ${steps}스텝 리듬 그리드`,
      singleTrackTitle: (steps) => `동기화 TAB & ${steps}스텝 리듬 그리드`,
      clickToAudition: '(칸이나 타브 열을 클릭해 개별 청취)',
      diffLegend: (count) => (count > 0 ? `빨간 테두리 ${count}곳 A/B 차이` : 'A/B 트랙 동일'),
      swapTracks: 'A/B 맞바꾸기',
      selectPatternAria: '오른손 리듬 패턴 선택',
      selectTrackAAria: 'A 트랙 리듬 선택',
      selectTrackBAria: 'B 트랙 리듬 선택',
      optgroupStrum: '스트로크 패턴',
      optgroupPluck: '아르페지오 패턴',
      hitsPerBar: (count, isStrum) => (isStrum ? `마디당 ${count}회 스트로크` : `마디당 ${count}음 아르페지오`),
      cellDown: '다운',
      cellUp: '업',
      cellMute: '컷',
      cellGhostDown: '헛↓',
      cellGhostUp: '헛↑',
      mnemonicTitle: '오른손 리듬 구음 실시간 대조 (클릭해 청취)',
      singleMnemonicTitle: '오른손 리듬 구음 가이드 (클릭해 청취)',
      mnemonicLegendStrum: '쿵=강다운 · 따=다운 · 짜=업 · 착=뮤트 · —=허공 연장',
      mnemonicLegendPluck: '근=근음(P) · 3=i · 2=m · 1=a · +=동시 뜯기',
      editedBadge: '편집됨',
      optgroupCustom: '내 커스텀 리듬',
      catStrumShort: '스트로크',
      catPluckShort: '아르페지오',
      copyAToB: 'B로 복사',
      copyBToA: 'A로 복사',
      clearTrack: '비우기',
      revertTrack: '되돌리기',
      saveNamePlaceholder: '리듬 이름 입력…',
      confirmSave: '저장',
      saveCustomBtn: '커스텀 저장',
      deleteCustomTitle: '이 커스텀 리듬 삭제',
      modeAuditionBtn: '클릭 청취',
      modeEditBtn: '직접 편집',
      editModeShortHint: '(편집 모드: 칸이나 타브 줄을 클릭해 실시간 편집)',
      editGuideStrum: '✏️ 스트로크 편집: 클릭으로 허공 / ↑다운 / ↓업 / ×커팅 순환. Shift+클릭 강세(>), 우클릭 비우기.',
      editGuidePluck: '✏️ 아르페지오 편집: 타브 줄(1~6번줄)을 직접 클릭해 단음·동시 뜯기 토글, 아래 칸 클릭으로 순환, 우클릭 비우기.',
      canvasDown: 'D',
      canvasUp: 'U',
      customSuffix: ' (커스텀)',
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
    spider: {
      title: '라이트 터치 앵커 · 스파이더 운지 트레이너',
      subtitle: (fingerName, totalTime) =>
        `집중 강화: ${fingerName} · 3단계 연속 루틴 (총 ${totalTime})`,
      legendSolid: '확실히 누름',
      legendLightTouch: '힘 빼고 가볍게 댐',
      legendCrossString: '단일 손가락 이동',
      legendThumbCenter: '엄지 중앙 지지',
      legendLiftLow: '손가락 들기 ≤ 1cm',
      targetFingerLabel: '강화 손가락:',
      fingerShort: { 1: '검지', 2: '중지', 3: '약지', 4: '새끼' },
      fingerFull: { 1: '1번(검지)', 2: '2번(중지)', 3: '3번(약지)', 4: '4번(새끼손가락)' },
      fretPositionLabel: '포지션:',
      fretRange: (from, to) => `${from}–${to}프렛`,
      durationLabel: '연습 시간:',
      durationCustom: '사용자 지정',
      durationCustomHint: '단계별 시간 설정 (0은 건너뛰기, ±15초 / ±1분)',
      durationSkipped: '건너뜀',
      autoChainOn: (totalTime) => `연속 ${totalTime}`,
      autoChainOff: '현재 단계 반복',
      stage1Name: '① 4손가락 앵커',
      stage2Name: (pairLabel) => `② ${pairLabel} 가위`,
      stage3Name: (fingerShort) => `③ ${fingerShort} 단독`,
      stage1Tip: (fingerFull) =>
        `박자마다 정확히 1개 손가락만 이동하고 나머지 3개는 힘을 빼고 줄에 가볍게 댑니다. ${fingerFull}의 수직 착지에 집중하세요.`,
      stage2Tip: (anchorsText, pairLabel) =>
        `${anchorsText}번 손가락을 3번 줄에 가볍게 고정하고 ${pairLabel}번 손가락만 교차 이동하여 힘줄 연동을 풀어줍니다.`,
      stage3Tip: (anchorsText, fingerFull) =>
        `${anchorsText}번 손가락을 모두 3번 줄에 편안히 올려두고 ${fingerFull}만으로 1–6번 줄을 독립적으로 왕복합니다.`,
      permutationLabel: '순서:',
      scissorPairLabel: '가위 조합:',
      thumbPivot: '엄지 지지점',
      stringFretNote: (stringLabel, fret, noteLabel) => `${stringLabel}줄 · ${fret}F · ${noteLabel}`,
      stepPrefix: '스텝: ',
      pickHintOn: '얼터네이트: 켜짐',
      pickHintOff: '얼터네이트: 꺼짐',
      pickDown: '다운',
      pickUp: '업',
      completedBanner: (totalTime) => `${totalTime} 스파이더 운지 루틴 완료! 다시 시작하거나 다른 포지션으로 이어가세요.`,
      playBtn: '재생 시작',
      pauseBtn: '일시정지',
      resumeBtn: '계속',
      restartBtn: '다시 시작',
      prevStepTitle: '이전 스텝 (←)',
      nextStepTitle: '다음 스텝 (→)',
      resetTitle: '진행 및 타이머 초기화',
      extend30sTitle: '현재 단계 30초 연장',
      bpmLabel: '템포 (BPM)',
      bpmSlow: '50 천천히',
      bpmNormal: '60 표준',
      bpmFast: '90 빠르게',
      bpmAria: '스파이더 운지 속도 BPM',
      guitarOn: '기타음: 켜짐',
      guitarOff: '기타음: 꺼짐',
      metroOn: '메트로놈: 켜짐',
      metroOff: '메트로놈: 꺼짐',
      tabTitle: (steps) => `동기화 스파이더 TAB · 총 ${steps}스텝`,
      tabAria: '동기화 스파이더 TAB',
      clickNodeHint: '지판 점 또는 TAB 클릭으로 단음 확인 · Space 재생/일시정지',
      svgAria: '라이트 터치 앵커 스파이더 인터랙티브 지판',
    },
  },
};
