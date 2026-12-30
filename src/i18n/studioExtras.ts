import type { GuitarTone, Locale, TuningOffset, VoicingStrategy } from '../types';

export interface StudioExtraMessages {
  mixer: {
    buttonTitle: string;
    heading: string;
    master: string;
    guitar: string;
    click: string;
    pad: string;
    mute: string;
    unmute: string;
    reverb: string;
    toneHeading: string;
    tones: Record<GuitarTone, string>;
    tuningHeading: string;
    tunings: Record<TuningOffset, string>;
  };
  headerTools: {
    tunerBtn: string;
    tunerTitle: string;
    stageModeOn: string;
    stageModeOff: string;
    stageModeTitle: string;
    shortcutsTitle: string;
    statsTitle: string;
    todayMins: (mins: number) => string;
    wakeLockActive: string;
  };
  tuner: {
    title: string;
    subtitle: string;
    startMic: string;
    stopMic: string;
    listening: string;
    idleHint: string;
    inTune: string;
    tooFlat: string;
    tooSharp: string;
    centsUnit: string;
    a4Label: string;
    presetLabel: string;
    referenceHeading: string;
    referenceHint: string;
    micDenied: string;
    micUnsupported: string;
    close: string;
  };
  rhythmExtras: {
    countIn: string;
    countInTitle: string;
    countInBanner: (beat: number) => string;
    tapTempo: string;
    tapTempoTitle: string;
    swingLabel: string;
    swingStraight: string;
    swingLight: string;
    swingShuffle: string;
  };
  progressionExtras: {
    strategyLabel: string;
    strategies: Record<VoicingStrategy, string>;
    customChordBtn: string;
    shareBtn: string;
    shareCopied: string;
    printBtn: string;
    fullBar: string;
    halfBar: string;
    toggleDurationTitle: string;
    moveLeftTitle: string;
    moveRightTitle: string;
    duplicateTitle: string;
    clickStringHint: string;
  };
  customChord: {
    title: string;
    subtitle: string;
    clickHint: string;
    clearBtn: string;
    auditionBtn: string;
    detectedHeading: string;
    noChordDetected: string;
    customNameLabel: string;
    customNamePlaceholder: string;
    notesLabel: string;
    addToProgression: string;
    setAsPairTarget: string;
    saveOnly: string;
    savedListHeading: (count: number) => string;
    deleteBtn: string;
    close: string;
  };
  scalesExtras: {
    backingModeLabel: string;
    modeDrone: string;
    modeProgression: string;
    backingSourceSynced: string;
    backingSourcePop: string;
    backingSourceJazz: string;
    backingSourceBlues: string;
    backingSourceMinor: string;
    startBacking: string;
    stopBacking: string;
    nowPlayingChord: string;
    nextChord: string;
    activeChordToneLegend: string;
    micListenStart: string;
    micListenStop: string;
    micTargetPrompt: (note: string) => string;
    micMatched: string;
    micError: string;
  };
  stats: {
    title: string;
    subtitle: string;
    todayLabel: string;
    streakLabel: string;
    streakDays: (n: number) => string;
    totalLabel: string;
    heatmapHeading: string;
    less: string;
    more: string;
    bestBpmHeading: string;
    noBpmYet: string;
    backupHeading: string;
    exportJson: string;
    importJson: string;
    importSuccess: string;
    importError: string;
    close: string;
    minutesUnit: (m: number) => string;
  };
  shortcuts: {
    title: string;
    subtitle: string;
    items: { key: string; desc: string }[];
    close: string;
  };
  printSheet: {
    subtitle: string;
    concertKey: string;
    fingeredKey: string;
    capoNone: string;
    capoFret: (f: number) => string;
    tempoLabel: string;
    chordsSection: string;
    rhythmSection: string;
    progressionSection: string;
    generatedBy: string;
  };
}

export const STUDIO_EXTRA_MESSAGES: Record<Locale, StudioExtraMessages> = {
  'zh-CN': {
    mixer: {
      buttonTitle: '音色与混音台',
      heading: '音色与混音控制台',
      master: '总音量',
      guitar: '吉他音量',
      click: '节拍器',
      pad: '垫音 Pad',
      mute: '静音',
      unmute: '取消静音',
      reverb: '房间混响',
      toneHeading: '物理建模音色',
      tones: { steel: '钢弦民谣', nylon: '古典尼龙', clean: '清音电琴' },
      tuningHeading: '全局降弦移调',
      tunings: { 0: '标准 EADGBE', [-1]: '降半音 Eb', [-2]: '降全音 D' },
    },
    headerTools: {
      tunerBtn: '调音器',
      tunerTitle: '内置半音阶麦克风调音器 (T)',
      stageModeOn: '退出专注',
      stageModeOff: '谱架专注',
      stageModeTitle: '谱架专注模式：收起配置栏放大核心指板 (F)',
      shortcutsTitle: '键盘快捷键 (?)',
      statsTitle: '练琴档案与数据备份',
      todayMins: (m) => `${m}m`,
      wakeLockActive: '屏幕常亮已启用',
    },
    tuner: {
      title: '半音阶吉他调音器',
      subtitle: '实时 YIN 基频检测 · 支持 6 套常用调弦与点击试听参考音',
      startMic: '开启麦克风调音',
      stopMic: '停止监听',
      listening: '正在监听琴弦音高...',
      idleHint: '点击上方按钮开启麦克风，或直接点按下方琴弦听音调弦',
      inTune: '音准完美',
      tooFlat: '偏低 · 拧紧琴弦',
      tooSharp: '偏高 · 放松琴弦',
      centsUnit: '音分',
      a4Label: '标准音 A4',
      presetLabel: '调弦预设',
      referenceHeading: '6 弦参考音（点击试听）',
      referenceHint: '已自动忽略全局降弦偏移，发声为所选调弦的精确目标音高',
      micDenied: '无法访问麦克风，请在浏览器地址栏允许麦克风权限后重试。',
      micUnsupported: '当前浏览器或非 HTTPS 环境不支持麦克风输入，请使用下方参考音调弦。',
      close: '关闭',
    },
    rhythmExtras: {
      countIn: '4拍预备',
      countInTitle: '播放前先打 1 小节预备拍，方便双手就位 (C)',
      countInBanner: (b) => `预备拍 ${b} / 4`,
      tapTempo: 'Tap',
      tapTempoTitle: '随节奏连续点按自动测速',
      swingLabel: '律动',
      swingStraight: '平直',
      swingLight: '轻摇',
      swingShuffle: 'Shuffle',
    },
    progressionExtras: {
      strategyLabel: '优化策略',
      strategies: {
        smooth: '顺滑均衡',
        beginner: '新手避横按',
        voiceLeading: '旋律声部',
      },
      customChordBtn: '自定/反查和弦',
      shareBtn: '分享链接',
      shareCopied: '链接已复制',
      printBtn: '打印谱面',
      fullBar: '1小节',
      halfBar: '½小节',
      toggleDurationTitle: '切换整小节 / 半小节快换',
      moveLeftTitle: '左移',
      moveRightTitle: '右移',
      duplicateTitle: '复制此和弦',
      clickStringHint: '提示：点击指板任意琴弦可单独试听该弦发音',
    },
    customChord: {
      title: '交互式指板反查 & 自定义和弦',
      subtitle: '点击品格按弦，点击左侧琴弦标签切换空弦 (0) / 闷音 (×)',
      clickHint: '实时推导和弦命名、音程构成与推荐指法',
      clearBtn: '清空指板',
      auditionBtn: '扫弦试听',
      detectedHeading: '智能识别候选',
      noChordDetected: '请在指板上至少点亮 2 根琴弦以识别和弦',
      customNameLabel: '和弦名称',
      customNamePlaceholder: '如 Cadd9/G 或自定义命名',
      notesLabel: '组成音',
      addToProgression: '保存并加入和声链',
      setAsPairTarget: '保存并设为目标和弦',
      saveOnly: '仅保存到和弦库',
      savedListHeading: (n) => `已保存自定义和弦 (${n})`,
      deleteBtn: '删除',
      close: '关闭',
    },
    scalesExtras: {
      backingModeLabel: '伴奏模式',
      modeDrone: '静态垫音 Pad',
      modeProgression: '和声伴奏 · 内音追踪',
      backingSourceSynced: '同步「调式和声」当前走向',
      backingSourcePop: 'I – V – vi – IV（流行卡农）',
      backingSourceJazz: 'ii – V – I – vi（爵士/Neo-Soul）',
      backingSourceBlues: 'I – IV – V – IV（经典摇滚/蓝调）',
      backingSourceMinor: 'vi – IV – I – V（抒情小调）',
      startBacking: '启动和声伴奏',
      stopBacking: '停止伴奏',
      nowPlayingChord: '当前和弦',
      nextChord: '下一小节',
      activeChordToneLegend: '当前和弦内音（实时高亮）',
      micListenStart: '麦克风听音闯关',
      micListenStop: '停止听音',
      micTargetPrompt: (note) => `请弹奏目标音：${note}`,
      micMatched: '命中！',
      micError: '麦克风未授权，无法开启听音跟练',
    },
    stats: {
      title: '练琴档案与数据备份',
      subtitle: '本地自动记录有效跟练时长与各模块稳定速度里程碑',
      todayLabel: '今日已练',
      streakLabel: '连续打卡',
      streakDays: (n) => `${n} 天`,
      totalLabel: '累计时长',
      heatmapHeading: '近 12 周练琴热力图',
      less: '少',
      more: '多',
      bestBpmHeading: '各工作区最高稳定 BPM',
      noBpmYet: '暂无记录',
      backupHeading: '本地数据备份与迁移（歌单 / 自定义节奏 / 自定义和弦 / 练琴记录）',
      exportJson: '导出 JSON 备份',
      importJson: '导入 JSON 备份',
      importSuccess: '备份已恢复！页面数据已刷新。',
      importError: '备份文件格式无效，请检查后重试。',
      close: '关闭',
      minutesUnit: (m) => `${m} 分钟`,
    },
    shortcuts: {
      title: '全局键盘快捷键',
      subtitle: '抱琴练习时无需频繁移动鼠标，随时掌控播放与速度',
      items: [
        { key: 'Space', desc: '播放 / 暂停当前工作区伴奏或跟练' },
        { key: '← / →', desc: '切换上/下个和弦转换桥或蜘蛛爬步骤' },
        { key: '[ / ]', desc: '快速微调 BPM（-5 / +5）' },
        { key: 'M', desc: '开启 / 关闭节拍器' },
        { key: 'C', desc: '开启 / 关闭 4 拍预备拍（Count-in）' },
        { key: 'F', desc: '开启 / 退出谱架专注模式（Stage Mode）' },
        { key: 'T', desc: '打开 / 关闭半音阶调音器' },
        { key: '?', desc: '打开 / 关闭快捷键速查表' },
        { key: 'Esc', desc: '关闭当前弹窗或退出专注模式' },
      ],
      close: '知道了',
    },
    printSheet: {
      subtitle: '吉他和弦进行与节奏练习谱',
      concertKey: '实际音高调',
      fingeredKey: '选调指法',
      capoNone: '不夹变调夹',
      capoFret: (f) => `变调夹 ${f} 品`,
      tempoLabel: '速度',
      chordsSection: '本曲和弦指法图',
      rhythmSection: '参考节奏型',
      progressionSection: '和弦小节进行',
      generatedBy: '由 Guitar Studio 生成 · guitar.f0rb1t.com',
    },
  },
  'zh-TW': {
    mixer: {
      buttonTitle: '音色與混音台',
      heading: '音色與混音控制台',
      master: '總音量',
      guitar: '吉他音量',
      click: '節拍器',
      pad: '墊音 Pad',
      mute: '靜音',
      unmute: '取消靜音',
      reverb: '空間殘響',
      toneHeading: '物理建模音色',
      tones: { steel: '鋼弦民謠', nylon: '古典尼龍', clean: '清音電吉他' },
      tuningHeading: '全域降弦移調',
      tunings: { 0: '標準 EADGBE', [-1]: '降半音 Eb', [-2]: '降全音 D' },
    },
    headerTools: {
      tunerBtn: '調音器',
      tunerTitle: '內建半音階麥克風調音器 (T)',
      stageModeOn: '退出專注',
      stageModeOff: '譜架專注',
      stageModeTitle: '譜架專注模式：收合設定列並放大指板 (F)',
      shortcutsTitle: '鍵盤快捷鍵 (?)',
      statsTitle: '練琴檔案與資料備份',
      todayMins: (m) => `${m}m`,
      wakeLockActive: '螢幕常亮已啟用',
    },
    tuner: {
      title: '半音階吉他調音器',
      subtitle: '即時 YIN 基頻偵測 · 支援 6 套常用調弦與點擊試聽參考音',
      startMic: '開啟麥克風調音',
      stopMic: '停止監聽',
      listening: '正在監聽琴弦音高...',
      idleHint: '點擊上方按鈕開啟麥克風，或直接點按下方琴弦聽音調弦',
      inTune: '音準完美',
      tooFlat: '偏低 · 轉緊琴弦',
      tooSharp: '偏高 · 放鬆琴弦',
      centsUnit: '音分',
      a4Label: '標準音 A4',
      presetLabel: '調弦預設',
      referenceHeading: '6 弦參考音（點擊試聽）',
      referenceHint: '已自動忽略全域降弦偏移，發聲為所選調弦的精確目標音高',
      micDenied: '無法存取麥克風，請在瀏覽器允許麥克風權限後重試。',
      micUnsupported: '目前瀏覽器或非 HTTPS 環境不支援麥克風，請使用下方參考音。',
      close: '關閉',
    },
    rhythmExtras: {
      countIn: '4拍預備',
      countInTitle: '播放前先打 1 小節預備拍，方便雙手就位 (C)',
      countInBanner: (b) => `預備拍 ${b} / 4`,
      tapTempo: 'Tap',
      tapTempoTitle: '隨節奏連續點按自動測速',
      swingLabel: '律動',
      swingStraight: '平直',
      swingLight: '輕搖',
      swingShuffle: 'Shuffle',
    },
    progressionExtras: {
      strategyLabel: '最佳化策略',
      strategies: {
        smooth: '順滑均衡',
        beginner: '新手避封閉',
        voiceLeading: '旋律聲部',
      },
      customChordBtn: '自訂/反查和弦',
      shareBtn: '分享連結',
      shareCopied: '連結已複製',
      printBtn: '列印譜面',
      fullBar: '1小節',
      halfBar: '½小節',
      toggleDurationTitle: '切換整小節 / 半小節快換',
      moveLeftTitle: '左移',
      moveRightTitle: '右移',
      duplicateTitle: '複製此和弦',
      clickStringHint: '提示：點擊指板任意琴弦可單獨試聽發音',
    },
    customChord: {
      title: '互動指板反查 & 自訂和弦',
      subtitle: '點擊品格按弦，點擊左側琴弦標籤切換空弦 (0) / 悶音 (×)',
      clickHint: '即時推導和弦名稱、音程構成與建議指法',
      clearBtn: '清空指板',
      auditionBtn: '刷弦試聽',
      detectedHeading: '智慧辨識候選',
      noChordDetected: '請在指板上至少點亮 2 根琴弦以辨識和弦',
      customNameLabel: '和弦名稱',
      customNamePlaceholder: '如 Cadd9/G 或自訂命名',
      notesLabel: '組成音',
      addToProgression: '儲存並加入和聲鏈',
      setAsPairTarget: '儲存並設為目標和弦',
      saveOnly: '僅儲存至和弦庫',
      savedListHeading: (n) => `已儲存自訂和弦 (${n})`,
      deleteBtn: '刪除',
      close: '關閉',
    },
    scalesExtras: {
      backingModeLabel: '伴奏模式',
      modeDrone: '靜態墊音 Pad',
      modeProgression: '和聲伴奏 · 內音追蹤',
      backingSourceSynced: '同步「調式和聲」目前走向',
      backingSourcePop: 'I – V – vi – IV（流行卡農）',
      backingSourceJazz: 'ii – V – I – vi（爵士/Neo-Soul）',
      backingSourceBlues: 'I – IV – V – IV（經典搖滾/藍調）',
      backingSourceMinor: 'vi – IV – I – V（抒情小調）',
      startBacking: '啟動和聲伴奏',
      stopBacking: '停止伴奏',
      nowPlayingChord: '目前和弦',
      nextChord: '下一小節',
      activeChordToneLegend: '目前和弦內音（即時高亮）',
      micListenStart: '麥克風聽音闖關',
      micListenStop: '停止聽音',
      micTargetPrompt: (note) => `請彈奏目標音：${note}`,
      micMatched: '命中！',
      micError: '麥克風未授權，無法開啟聽音跟練',
    },
    stats: {
      title: '練琴檔案與資料備份',
      subtitle: '本機自動記錄有效跟練時長與各模組穩定速度里程碑',
      todayLabel: '今日已練',
      streakLabel: '連續打卡',
      streakDays: (n) => `${n} 天`,
      totalLabel: '累計時長',
      heatmapHeading: '近 12 週練琴熱力圖',
      less: '少',
      more: '多',
      bestBpmHeading: '各工作區最高穩定 BPM',
      noBpmYet: '尚無紀錄',
      backupHeading: '本機資料備份與還原（歌單 / 自訂節奏 / 自訂和弦 / 練琴紀錄）',
      exportJson: '匯出 JSON 備份',
      importJson: '匯入 JSON 備份',
      importSuccess: '備份已還原！頁面資料已重新整理。',
      importError: '備份檔案格式無效，請檢查後重試。',
      close: '關閉',
      minutesUnit: (m) => `${m} 分鐘`,
    },
    shortcuts: {
      title: '全域鍵盤快捷鍵',
      subtitle: '抱琴練習時無需頻繁移動滑鼠，隨時掌控播放與速度',
      items: [
        { key: 'Space', desc: '播放 / 暫停目前工作區伴奏或跟練' },
        { key: '← / →', desc: '切換上/下個和弦轉換橋或蜘蛛爬步驟' },
        { key: '[ / ]', desc: '快速微調 BPM（-5 / +5）' },
        { key: 'M', desc: '開啟 / 關閉節拍器' },
        { key: 'C', desc: '開啟 / 關閉 4 拍預備拍（Count-in）' },
        { key: 'F', desc: '開啟 / 退出譜架專注模式（Stage Mode）' },
        { key: 'T', desc: '開啟 / 關閉半音階調音器' },
        { key: '?', desc: '開啟 / 關閉快捷鍵速查表' },
        { key: 'Esc', desc: '關閉目前彈窗或退出專注模式' },
      ],
      close: '知道了',
    },
    printSheet: {
      subtitle: '吉他和弦進行與節奏練習譜',
      concertKey: '實際音高調',
      fingeredKey: '選調指法',
      capoNone: '不夾移調夾',
      capoFret: (f) => `移調夾 ${f} 格`,
      tempoLabel: '速度',
      chordsSection: '本曲和弦指法圖',
      rhythmSection: '參考節奏型',
      progressionSection: '和弦小節進行',
      generatedBy: '由 Guitar Studio 產生 · guitar.f0rb1t.com',
    },
  },
  en: {
    mixer: {
      buttonTitle: 'Tone & Studio Mixer',
      heading: 'Tone & Studio Mixer',
      master: 'Master',
      guitar: 'Guitar',
      click: 'Metronome',
      pad: 'Drone Pad',
      mute: 'Mute',
      unmute: 'Unmute',
      reverb: 'Room Reverb',
      toneHeading: 'Guitar Tone',
      tones: { steel: 'Steel Acoustic', nylon: 'Nylon Classical', clean: 'Clean Electric' },
      tuningHeading: 'Global Detune',
      tunings: { 0: 'Std EADGBE', [-1]: 'Eb (-1)', [-2]: 'D Std (-2)' },
    },
    headerTools: {
      tunerBtn: 'Tuner',
      tunerTitle: 'Built-in Chromatic Guitar Tuner (T)',
      stageModeOn: 'Exit Stage',
      stageModeOff: 'Stage Mode',
      stageModeTitle: 'Focus Stage Mode: hide setup panels for music-stand practice (F)',
      shortcutsTitle: 'Keyboard Shortcuts (?)',
      statsTitle: 'Practice Log & Backup',
      todayMins: (m) => `${m}m`,
      wakeLockActive: 'Screen Awake',
    },
    tuner: {
      title: 'Chromatic Guitar Tuner',
      subtitle: 'Real-time YIN pitch detection · 6 tuning presets & reference strings',
      startMic: 'Enable Mic Tuner',
      stopMic: 'Stop Listening',
      listening: 'Listening for guitar pitch...',
      idleHint: 'Enable your microphone above, or tap any string below to tune by ear',
      inTune: 'In Tune',
      tooFlat: 'Flat · Tune Up',
      tooSharp: 'Sharp · Tune Down',
      centsUnit: 'cents',
      a4Label: 'A4 Ref',
      presetLabel: 'Tuning Preset',
      referenceHeading: '6-String Reference Tones (Click to Pluck)',
      referenceHint: 'Plays exact target pitches for the selected tuning preset',
      micDenied: 'Microphone permission denied. Please allow mic access in your browser settings.',
      micUnsupported: 'Microphone input is unavailable in this browser/context. Use reference tones below.',
      close: 'Close',
    },
    rhythmExtras: {
      countIn: 'Count-in',
      countInTitle: 'Play a 4-beat count-in before bar 1 (C)',
      countInBanner: (b) => `Count-in ${b} / 4`,
      tapTempo: 'Tap',
      tapTempoTitle: 'Tap rhythmically to detect BPM',
      swingLabel: 'Swing',
      swingStraight: 'Straight',
      swingLight: 'Light',
      swingShuffle: 'Shuffle',
    },
    progressionExtras: {
      strategyLabel: 'Strategy',
      strategies: {
        smooth: 'Smooth Flow',
        beginner: 'No-Barre Easy',
        voiceLeading: 'Voice Leading',
      },
      customChordBtn: 'Chord Builder',
      shareBtn: 'Share Link',
      shareCopied: 'Link Copied',
      printBtn: 'Print Sheet',
      fullBar: '1 Bar',
      halfBar: '½ Bar',
      toggleDurationTitle: 'Toggle full bar / half-bar split chord',
      moveLeftTitle: 'Move Left',
      moveRightTitle: 'Move Right',
      duplicateTitle: 'Duplicate Chord',
      clickStringHint: 'Tip: click any string on the fretboard to pluck it individually',
    },
    customChord: {
      title: 'Interactive Chord Builder & Reverse Finder',
      subtitle: 'Click frets to place fingers; click string labels to cycle Open (0) / Mute (×)',
      clickHint: 'Live chord name recognition, intervals, and ergonomic fingering',
      clearBtn: 'Clear',
      auditionBtn: 'Strum',
      detectedHeading: 'Detected Matches',
      noChordDetected: 'Select at least 2 sounding strings to identify a chord',
      customNameLabel: 'Chord Name',
      customNamePlaceholder: 'e.g. Cadd9/G or custom label',
      notesLabel: 'Notes',
      addToProgression: 'Save & Add to Chain',
      setAsPairTarget: 'Save & Set Pair Target',
      saveOnly: 'Save to Library',
      savedListHeading: (n) => `Saved Custom Chords (${n})`,
      deleteBtn: 'Delete',
      close: 'Close',
    },
    scalesExtras: {
      backingModeLabel: 'Backing',
      modeDrone: 'Ambient Drone Pad',
      modeProgression: 'Live Progression · Chord Tones',
      backingSourceSynced: 'Synced Harmony Progression',
      backingSourcePop: 'I – V – vi – IV (Pop Axis)',
      backingSourceJazz: 'ii – V – I – vi (Jazz / Neo-Soul)',
      backingSourceBlues: 'I – IV – V – IV (Rock / Blues)',
      backingSourceMinor: 'vi – IV – I – V (Minor Ballad)',
      startBacking: 'Start Backing',
      stopBacking: 'Stop Backing',
      nowPlayingChord: 'Now',
      nextChord: 'Next',
      activeChordToneLegend: 'Active Chord Tones (Live Target)',
      micListenStart: 'Mic Wait-for-Note',
      micListenStop: 'Stop Mic',
      micTargetPrompt: (note) => `Play target note: ${note}`,
      micMatched: 'Hit!',
      micError: 'Mic access required for interactive note detection',
    },
    stats: {
      title: 'Practice Archive & Backup',
      subtitle: 'Automatically logs active practice minutes and peak BPM milestones locally',
      todayLabel: 'Today',
      streakLabel: 'Streak',
      streakDays: (n) => `${n}d`,
      totalLabel: 'Total',
      heatmapHeading: '12-Week Practice Heatmap',
      less: 'Less',
      more: 'More',
      bestBpmHeading: 'Peak Stable BPM by Workspace',
      noBpmYet: 'No record',
      backupHeading: 'Local Backup & Restore (Playlists / Custom Rhythms / Chords / Stats)',
      exportJson: 'Export JSON',
      importJson: 'Import JSON',
      importSuccess: 'Backup restored successfully!',
      importError: 'Invalid backup file format.',
      close: 'Close',
      minutesUnit: (m) => `${m} min`,
    },
    shortcuts: {
      title: 'Keyboard Shortcuts',
      subtitle: 'Control playback and tempo hands-free while holding your guitar',
      items: [
        { key: 'Space', desc: 'Play / Pause active workspace transport' },
        { key: '← / →', desc: 'Previous / Next chord bridge or Spider step' },
        { key: '[ / ]', desc: 'Adjust BPM (-5 / +5)' },
        { key: 'M', desc: 'Toggle Metronome' },
        { key: 'C', desc: 'Toggle 1-Bar Count-in' },
        { key: 'F', desc: 'Toggle Focus Stage Mode' },
        { key: 'T', desc: 'Open / Close Chromatic Tuner' },
        { key: '?', desc: 'Open / Close Keyboard Shortcuts' },
        { key: 'Esc', desc: 'Close modal or exit Stage Mode' },
      ],
      close: 'Got it',
    },
    printSheet: {
      subtitle: 'Guitar Chord Progression & Rhythm Lead Sheet',
      concertKey: 'Concert Key',
      fingeredKey: 'Fingered Key',
      capoNone: 'No Capo',
      capoFret: (f) => `Capo Fret ${f}`,
      tempoLabel: 'Tempo',
      chordsSection: 'Chord Voicings',
      rhythmSection: 'Rhythm Pattern',
      progressionSection: 'Chord Chart',
      generatedBy: 'Generated by Guitar Studio · guitar.f0rb1t.com',
    },
  },
  ja: {
    mixer: {
      buttonTitle: '音色・ミキサー設定',
      heading: '音色＆スタジオミキサー',
      master: 'マスター',
      guitar: 'ギター',
      click: 'メトロノーム',
      pad: 'パッド',
      mute: 'ミュート',
      unmute: 'ミュート解除',
      reverb: 'ルームリバーブ',
      toneHeading: '物理モデリング音色',
      tones: { steel: 'スチール弦', nylon: 'ナイロン弦', clean: 'クリーンエレキ' },
      tuningHeading: '全体チューニング',
      tunings: { 0: '標準 EADGBE', [-1]: '半音下げ Eb', [-2]: '全音下げ D' },
    },
    headerTools: {
      tunerBtn: 'チューナー',
      tunerTitle: '内蔵クロマチックチューナー (T)',
      stageModeOn: '集中解除',
      stageModeOff: '譜面台モード',
      stageModeTitle: '譜面台集中モード：設定を畳んで指板を大きく表示 (F)',
      shortcutsTitle: 'キーボードショートカット (?)',
      statsTitle: '練習記録＆バックアップ',
      todayMins: (m) => `${m}m`,
      wakeLockActive: '画面スリープ防止中',
    },
    tuner: {
      title: 'クロマチック・ギターチューナー',
      subtitle: 'YIN リアルタイム音程検出 · 6種チューニング＆基準音再生',
      startMic: 'マイクでチューニング開始',
      stopMic: '停止',
      listening: '弦の音を聴き取っています...',
      idleHint: 'マイクを有効にするか、下の各弦をクリックして基準音で調弦してください',
      inTune: 'ジャスト！',
      tooFlat: '低い · ペグを締める',
      tooSharp: '高い · ペグを緩める',
      centsUnit: 'セント',
      a4Label: '基準音 A4',
      presetLabel: 'チューニング',
      referenceHeading: '各弦の基準音（クリックで試聴）',
      referenceHint: '選択したチューニングの正確な基準ピッチで発音します',
      micDenied: 'マイク権限が拒否されました。ブラウザ設定で許可してください。',
      micUnsupported: 'この環境ではマイク入力を利用できません。下の基準音をご利用ください。',
      close: '閉じる',
    },
    rhythmExtras: {
      countIn: 'カウントイン',
      countInTitle: '再生前に4拍カウントインを鳴らす (C)',
      countInBanner: (b) => `カウント ${b} / 4`,
      tapTempo: 'Tap',
      tapTempoTitle: 'リズムに合わせてタップしてBPM測定',
      swingLabel: 'スウィング',
      swingStraight: 'イーブン',
      swingLight: '軽め',
      swingShuffle: 'シャッフル',
    },
    progressionExtras: {
      strategyLabel: '最適化方針',
      strategies: {
        smooth: 'スムーズ優先',
        beginner: 'バレー回避',
        voiceLeading: '声部連結',
      },
      customChordBtn: 'コード逆引き/作成',
      shareBtn: 'リンク共有',
      shareCopied: 'コピー完了',
      printBtn: '譜面印刷',
      fullBar: '1小節',
      halfBar: '½小節',
      toggleDurationTitle: '1小節 / 半小節（2拍）を切替',
      moveLeftTitle: '左へ移動',
      moveRightTitle: '右へ移動',
      duplicateTitle: '複製',
      clickStringHint: 'ヒント：指板の各弦をクリックすると単音試聴できます',
    },
    customChord: {
      title: 'コード逆引き＆カスタムコード作成',
      subtitle: 'フレットをクリックして押弦、左の弦名クリックで開放(0)/ミュート(×)切替',
      clickHint: 'コード名・構成音・運指をリアルタイム解析',
      clearBtn: 'クリア',
      auditionBtn: 'ストローク試聴',
      detectedHeading: 'コード候補',
      noChordDetected: '2本以上の弦を選択するとコード名を解析します',
      customNameLabel: 'コード名',
      customNamePlaceholder: '例: Cadd9/G',
      notesLabel: '構成音',
      addToProgression: '保存して進行に追加',
      setAsPairTarget: '保存して移行先に設定',
      saveOnly: 'ライブラリに保存',
      savedListHeading: (n) => `保存済みカスタムコード (${n})`,
      deleteBtn: '削除',
      close: '閉じる',
    },
    scalesExtras: {
      backingModeLabel: '伴奏モード',
      modeDrone: 'ドローンパッド',
      modeProgression: 'コード伴奏・構成音追跡',
      backingSourceSynced: '「ダイアトニック」の進行と同期',
      backingSourcePop: 'I – V – vi – IV（王道ポップ）',
      backingSourceJazz: 'ii – V – I – vi（ジャズ）',
      backingSourceBlues: 'I – IV – V – IV（ブルース/ロック）',
      backingSourceMinor: 'vi – IV – I – V（マイナーバラード）',
      startBacking: '伴奏スタート',
      stopBacking: '伴奏ストップ',
      nowPlayingChord: '現在',
      nextChord: '次の小節',
      activeChordToneLegend: '現在のコードトーン（リアルタイム強調）',
      micListenStart: 'マイク音程チェック',
      micListenStop: '聴音停止',
      micTargetPrompt: (note) => `目標音を弾いてください：${note}`,
      micMatched: '正解！',
      micError: 'マイク権限が必要です',
    },
    stats: {
      title: '練習ログ＆バックアップ',
      subtitle: '日々の練習時間と各ワークスペースの最高BPMをローカルに自動記録',
      todayLabel: '今日の練習',
      streakLabel: '連続日数',
      streakDays: (n) => `${n} 日`,
      totalLabel: '累計時間',
      heatmapHeading: '過去12週間の練習ヒートマップ',
      less: '少',
      more: '多',
      bestBpmHeading: 'ワークスペース別 最高BPM',
      noBpmYet: '記録なし',
      backupHeading: 'ローカルデータ一括バックアップ（プレイリスト / リズム / コード / 記録）',
      exportJson: 'JSON 書き出し',
      importJson: 'JSON 読み込み',
      importSuccess: 'バックアップを復元しました！',
      importError: '無効なバックアップファイルです。',
      close: '閉じる',
      minutesUnit: (m) => `${m} 分`,
    },
    shortcuts: {
      title: 'キーボードショートカット',
      subtitle: 'ギターを構えたままスムーズに操作できます',
      items: [
        { key: 'Space', desc: '再生 / 停止' },
        { key: '← / →', desc: '前後のコードブリッジ / スパイダー移動' },
        { key: '[ / ]', desc: 'BPM 微調整 (-5 / +5)' },
        { key: 'M', desc: 'メトロノーム ON/OFF' },
        { key: 'C', desc: '4拍カウントイン ON/OFF' },
        { key: 'F', desc: '譜面台集中モード切替' },
        { key: 'T', desc: 'チューナー開閉' },
        { key: '?', desc: 'ショートカット一覧' },
        { key: 'Esc', desc: 'モーダルを閉じる / 集中解除' },
      ],
      close: '閉じる',
    },
    printSheet: {
      subtitle: 'ギターコード進行＆リズム練習シート',
      concertKey: '実音キー',
      fingeredKey: 'プレイキー',
      capoNone: 'カポなし',
      capoFret: (f) => `カポ ${f} フレット`,
      tempoLabel: 'テンポ',
      chordsSection: '使用コードダイアグラム',
      rhythmSection: 'リズムパターン',
      progressionSection: 'コード進行チャート',
      generatedBy: 'Guitar Studio により生成 · guitar.f0rb1t.com',
    },
  },
  ko: {
    mixer: {
      buttonTitle: '음색 및 믹서',
      heading: '음색 & 스튜디오 믹서',
      master: '마스터',
      guitar: '기타',
      click: '메트로놈',
      pad: '패드',
      mute: '음소거',
      unmute: '음소거 해제',
      reverb: '룸 리버브',
      toneHeading: '물리 모델링 음색',
      tones: { steel: '스틸 어쿠스틱', nylon: '나일론 클래식', clean: '클린 일렉' },
      tuningHeading: '전체 튜닝 이동',
      tunings: { 0: '표준 EADGBE', [-1]: '반음 낮춤 Eb', [-2]: '온음 낮춤 D' },
    },
    headerTools: {
      tunerBtn: '튜너',
      tunerTitle: '내장 크로매틱 기타 튜너 (T)',
      stageModeOn: '집중 종료',
      stageModeOff: '악보대 모드',
      stageModeTitle: '악보대 집중 모드: 설정 패널을 접고 지판 확대 (F)',
      shortcutsTitle: '키보드 단축키 (?)',
      statsTitle: '연습 기록 & 백업',
      todayMins: (m) => `${m}m`,
      wakeLockActive: '화면 꺼짐 방지됨',
    },
    tuner: {
      title: '크로매틱 기타 튜너',
      subtitle: '실시간 YIN 피치 감지 · 6종 튜닝 프리셋 & 기준음 재생',
      startMic: '마이크 튜너 켜기',
      stopMic: '감지 중지',
      listening: '기타 현의 음정을 감지하는 중...',
      idleHint: '위 버튼으로 마이크를 켜거나 아래 줄을 눌러 기준음으로 조율하세요',
      inTune: '정확함',
      tooFlat: '낮음 · 줄 감기',
      tooSharp: '높음 · 줄 풀기',
      centsUnit: '센트',
      a4Label: '기준음 A4',
      presetLabel: '튜닝 프리셋',
      referenceHeading: '6현 기준음 (클릭하여 청음)',
      referenceHint: '선택한 튜닝 프리셋의 정확한 목표 음정으로 재생됩니다',
      micDenied: '마이크 권한이 거부되었습니다. 브라우저 설정에서 허용해 주세요.',
      micUnsupported: '현재 환경에서 마이크를 사용할 수 없습니다. 아래 기준음을 이용해 주세요.',
      close: '닫기',
    },
    rhythmExtras: {
      countIn: '4박 예비',
      countInTitle: '재생 전 1마디 카운트인 재생 (C)',
      countInBanner: (b) => `예비박 ${b} / 4`,
      tapTempo: 'Tap',
      tapTempoTitle: '박자에 맞춰 연속 탭하여 BPM 측정',
      swingLabel: '스윙',
      swingStraight: '정박',
      swingLight: '약스윙',
      swingShuffle: '셔플',
    },
    progressionExtras: {
      strategyLabel: '최적화 전략',
      strategies: {
        smooth: '부드러운 전환',
        beginner: '바레 회피',
        voiceLeading: '선율 성부',
      },
      customChordBtn: '코드 역검색/생성',
      shareBtn: '링크 공유',
      shareCopied: '링크 복사됨',
      printBtn: '악보 인쇄',
      fullBar: '1마디',
      halfBar: '½마디',
      toggleDurationTitle: '1마디 / 반마디(2박) 전환',
      moveLeftTitle: '왼쪽으로 이동',
      moveRightTitle: '오른쪽으로 이동',
      duplicateTitle: '코드 복제',
      clickStringHint: '팁: 지판의 각 줄을 클릭해 개별 음을 들어볼 수 있습니다',
    },
    customChord: {
      title: '인터랙티브 코드 역검색 & 커스텀 코드',
      subtitle: '프렛을 클릭해 운지하고 왼쪽 줄 라벨로 개방현(0)/뮤트(×) 전환',
      clickHint: '실시간 코드명 판별, 구성음 및 권장 운지 분석',
      clearBtn: '초기화',
      auditionBtn: '스트럼 청음',
      detectedHeading: '감지된 코드 후보',
      noChordDetected: '최소 2개 이상의 줄을 선택하면 코드를 분석합니다',
      customNameLabel: '코드 이름',
      customNamePlaceholder: '예: Cadd9/G',
      notesLabel: '구성음',
      addToProgression: '저장 후 진행에 추가',
      setAsPairTarget: '저장 후 목표 코드 설정',
      saveOnly: '라이브러리에 저장',
      savedListHeading: (n) => `저장된 커스텀 코드 (${n})`,
      deleteBtn: '삭제',
      close: '닫기',
    },
    scalesExtras: {
      backingModeLabel: '반주 모드',
      modeDrone: '드론 패드',
      modeProgression: '코드 반주 · 구성음 추적',
      backingSourceSynced: '「화성 진행」 현재 코드 동기화',
      backingSourcePop: 'I – V – vi – IV (팝 캐논)',
      backingSourceJazz: 'ii – V – I – vi (재즈/네오소울)',
      backingSourceBlues: 'I – IV – V – IV (록/블루스)',
      backingSourceMinor: 'vi – IV – I – V (마이너 발라드)',
      startBacking: '코드 반주 시작',
      stopBacking: '반주 정지',
      nowPlayingChord: '현재 코드',
      nextChord: '다음 마디',
      activeChordToneLegend: '현재 코드 톤 (실시간 강조)',
      micListenStart: '마이크 음정 체크',
      micListenStop: '감지 중지',
      micTargetPrompt: (note) => `목표 음을 연주하세요: ${note}`,
      micMatched: '정확!',
      micError: '마이크 권한이 필요합니다',
    },
    stats: {
      title: '연습 기록 & 데이터 백업',
      subtitle: '매일의 연습 시간과 워크스페이스별 최고 BPM을 로컬에 자동 저장합니다',
      todayLabel: '오늘 연습',
      streakLabel: '연속 기록',
      streakDays: (n) => `${n}일`,
      totalLabel: '누적 시간',
      heatmapHeading: '최근 12주 연습 히트맵',
      less: '적음',
      more: '많음',
      bestBpmHeading: '워크스페이스별 최고 BPM',
      noBpmYet: '기록 없음',
      backupHeading: '로컬 백업 및 복원 (플레이리스트 / 커스텀 리듬 / 코드 / 기록)',
      exportJson: 'JSON 내보내기',
      importJson: 'JSON 불러오기',
      importSuccess: '백업이 복원되었습니다!',
      importError: '올바르지 않은 백업 파일입니다.',
      close: '닫기',
      minutesUnit: (m) => `${m}분`,
    },
    shortcuts: {
      title: '키보드 단축키',
      subtitle: '기타를 잡은 상태에서도 손쉽게 재생과 템포를 제어하세요',
      items: [
        { key: 'Space', desc: '재생 / 일시정지' },
        { key: '← / →', desc: '이전 / 다음 코드 브릿지 또는 스파이더 단계' },
        { key: '[ / ]', desc: 'BPM 조절 (-5 / +5)' },
        { key: 'M', desc: '메트로놈 켜기 / 끄기' },
        { key: 'C', desc: '4박 예비박 켜기 / 끄기' },
        { key: 'F', desc: '악보대 집중 모드 전환' },
        { key: 'T', desc: '크로매틱 튜너 열기 / 닫기' },
        { key: '?', desc: '단축키 안내 열기 / 닫기' },
        { key: 'Esc', desc: '팝업 닫기 / 집중 모드 종료' },
      ],
      close: '확인',
    },
    printSheet: {
      subtitle: '기타 코드 진행 & 리듬 연습 악보',
      concertKey: '실음 키',
      fingeredKey: '운지 키',
      capoNone: '카포 없음',
      capoFret: (f) => `카포 ${f}프렛`,
      tempoLabel: '템포',
      chordsSection: '사용 코드 다이어그램',
      rhythmSection: '리듬 패턴',
      progressionSection: '코드 진행 차트',
      generatedBy: 'Guitar Studio 생성 · guitar.f0rb1t.com',
    },
  },
};
