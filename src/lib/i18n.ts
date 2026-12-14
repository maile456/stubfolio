import type { Locale, TicketCategory } from '../types/ticket';

export interface Dictionary {
  brandCn: string;
  brandEn: string;
  tagline: string;
  views: {
    flatlay: string;
    grid: string;
    poster: string;
  };
  categories: Record<TicketCategory | 'all', string>;
  actions: {
    newTicket: string;
    exportPoster: string;
    exportSingleFramed: string;
    exportSingleTransparent: string;
    tearStub: string;
    restoreStub: string;
    flipToBack: string;
    flipToFront: string;
    edit: string;
    duplicate: string;
    delete: string;
    save: string;
    cancel: string;
    dataBackup: string;
    exportJson: string;
    importJson: string;
    restoreDemo: string;
    clearAll: string;
    uploadPhoto: string;
    removePhoto: string;
    close: string;
  };
  stats: {
    total: string;
    admitted: string;
    cities: string;
    avgRating: string;
  };
  searchPlaceholder: string;
  sortNewest: string;
  sortOldest: string;
  sortRating: string;
  emptyTitle: string;
  emptyDesc: string;
  emptyAction: string;
  flatlayHint: string;
  inspector: {
    backTitle: string;
    companionLabel: string;
    ratingLabel: string;
    noteLabel: string;
    notePlaceholder: string;
    saveNote: string;
    tornBadge: string;
    untornBadge: string;
    hint3d: string;
  };
  editor: {
    createTitle: string;
    editTitle: string;
    presetsTitle: string;
    categoryLabel: string;
    paperToneLabel: string;
    titleLabel: string;
    subtitleLabel: string;
    venueLabel: string;
    cityLabel: string;
    dateLabel: string;
    timeLabel: string;
    seatLabel: string;
    badgeLabel: string;
    priceLabel: string;
    serialLabel: string;
    originCodeLabel: string;
    originNameLabel: string;
    destCodeLabel: string;
    destNameLabel: string;
    carrierLabel: string;
    stampLabel: string;
    companionLabel: string;
    ratingLabel: string;
    noteLabel: string;
    photoLabel: string;
    photoHint: string;
    tornToggle: string;
    titleRequired: string;
  };
  poster: {
    studioTitle: string;
    studioSubtitle: string;
    ratioLabel: string;
    layoutLabel: string;
    layoutFlatlay: string;
    layoutGrid: string;
    layoutFilmstrip: string;
    backdropLabel: string;
    titleLabel: string;
    subtitleLabel: string;
    signatureLabel: string;
    showStatsLabel: string;
    selectTicketsLabel: string;
    selectAll: string;
    downloadBtn: string;
    downloading: string;
    ratioHint: Record<'3:4' | '9:16' | '1:1', string>;
    previewNote: string;
  };
  dataModal: {
    title: string;
    desc: string;
    localNotice: string;
    exportDesc: string;
    importDesc: string;
    restoreDesc: string;
    clearDesc: string;
    confirmClear: string;
  };
  toasts: {
    created: string;
    updated: string;
    duplicated: string;
    deleted: string;
    torn: string;
    restoredStub: string;
    noteSaved: string;
    exportedPng: string;
    exportedPoster: string;
    exportedJson: string;
    importedJson: (count: number) => string;
    importFailed: string;
    demoRestored: string;
    cleared: string;
    photoFailed: string;
  };
  stamps: string[];
  ticketMeta: {
    admitOne: string;
    date: string;
    time: string;
    seat: string;
    venue: string;
    gateOrCar: string;
    fare: string;
    serial: string;
    stubLabel: string;
    depart: string;
    arrive: string;
    flightNo: string;
    trainNo: string;
    clickToFlip: string;
  };
  footerNotice: string;
}

export const I18N: Record<Locale, Dictionary> = {
  zh: {
    brandCn: '票迹',
    brandEn: 'Stubfolio',
    tagline: '把每一次入场与出发，印成带体温的纸质票根',
    views: {
      flatlay: '手账桌布',
      grid: '典藏票夹',
      poster: '年度海报墙',
    },
    categories: {
      all: '全部票根',
      cinema: '电影',
      concert: '演出',
      exhibition: '展览',
      flight: '航旅',
      transit: '铁道',
    },
    actions: {
      newTicket: '印制票根',
      exportPoster: '导出超清海报 PNG',
      exportSingleFramed: '导出票根卡 PNG',
      exportSingleTransparent: '导出透明贴纸 PNG',
      tearStub: '检票撕副券',
      restoreStub: '复原副券',
      flipToBack: '翻面写记忆',
      flipToFront: '翻回票面',
      edit: '编辑票面',
      duplicate: '复制一张',
      delete: '移出票夹',
      save: '印制并收入票夹',
      cancel: '取消',
      dataBackup: '备份',
      exportJson: '导出 JSON 备份',
      importJson: '导入 JSON 恢复',
      restoreDemo: '恢复 2026 示例票夹',
      clearAll: '清空全部票根',
      uploadPhoto: '上传剧照 / 现场图',
      removePhoto: '移除配图',
      close: '关闭',
    },
    stats: {
      total: '珍藏票根',
      admitted: '已检票盖章',
      cities: '抵达城市',
      avgRating: '平均心动',
    },
    searchPlaceholder: '搜索片名、演出、场馆、城市或背面手账…',
    sortNewest: '按日期最新',
    sortOldest: '按日期最早',
    sortRating: '按评分最高',
    emptyTitle: '票夹里暂时空空如也',
    emptyDesc: '印制你的第一张电影、演出或旅行票根，或者一键载入 2026 精选示例。',
    emptyAction: '载入精选示例',
    flatlayHint: '点击任意票根可 3D 检票撕副券、翻面写记忆或导出高清 PNG',
    inspector: {
      backTitle: '票背记忆 · KEEPSAKE NOTE',
      companionLabel: '同行人',
      ratingLabel: '心动指数',
      noteLabel: '散场 / 抵达后的那句感想',
      notePlaceholder: '写下那一刻的天气、光线、歌单或想记住的人…',
      saveNote: '保存背面手账',
      tornBadge: '已检票撕券',
      untornBadge: '未检票 · 可体验撕票',
      hint3d: '移动鼠标感受纸面微倾光泽 · 点击下方按钮可真实检票撕副券',
    },
    editor: {
      createTitle: '制票工坊 · 印制新票根',
      editTitle: '编辑票根版面',
      presetsTitle: '一秒套用场景模板',
      categoryLabel: '票种版式',
      paperToneLabel: '特种纸色系',
      titleLabel: '主标题（片名 / 演出 / 展览 / 目的地）',
      subtitleLabel: '英文副标或补充说明',
      venueLabel: '场馆 / 影院 / 航司 / 线路',
      cityLabel: '城市',
      dateLabel: '日期',
      timeLabel: '时间',
      seatLabel: '座位 / 展厅 / 车厢',
      badgeLabel: '制式 / 票档角标',
      priceLabel: '票价（选填）',
      serialLabel: '流水票号（自动生成条形码）',
      originCodeLabel: '出发代码（如 PVG / 东京）',
      originNameLabel: '出发地名',
      destCodeLabel: '到达代码（如 KIX / 镰仓）',
      destNameLabel: '到达地名',
      carrierLabel: '航班号 / 车次',
      stampLabel: '检票印章文案',
      companionLabel: '和谁一起',
      ratingLabel: '心动评分',
      noteLabel: '票背手账感想',
      photoLabel: '票面配图（本地压缩存储，不上传云端）',
      photoHint: '支持剧照、现场抓拍或车窗风景，自动裁切进胶片框',
      tornToggle: '印制后直接呈「已检票撕开」状态',
      titleRequired: '请填写票面主标题',
    },
    poster: {
      studioTitle: '年度票根海报墙工坊',
      studioSubtitle: '纯浏览器 Canvas 2x 矢量级渲染 · 零水印直出小红书高赞配图',
      ratioLabel: '画布比例',
      layoutLabel: '排版风格',
      layoutFlatlay: '散落手账墙',
      layoutGrid: '典藏画廊矩阵',
      layoutFilmstrip: '电影胶片长卷',
      backdropLabel: '桌面纸张材质',
      titleLabel: '海报主标题',
      subtitleLabel: '副标题 / 年份寄语',
      signatureLabel: '底部落款签名',
      showStatsLabel: '显示年度足迹数据条',
      selectTicketsLabel: '入画票根（点击勾选）',
      selectAll: '全选',
      downloadBtn: '导出 2x 超清 PNG（无水印）',
      downloading: '正在渲染超清画布…',
      ratioHint: {
        '3:4': '3:4 小红书爆款封面 (1200×1600)',
        '9:16': '9:16 手机壁纸 / 快拍 (1080×1920)',
        '1:1': '1:1 方形黑胶海报 (1200×1200)',
      },
      previewNote: '实时所见即所得 · 导出画质为 2x 视网膜清晰度，纯本地生成不经过任何服务器',
    },
    dataModal: {
      title: '本地票夹数据与隐私',
      desc: '你的所有票根、照片与手账感想 100% 存储在当前浏览器的 localStorage，零登录、无追踪、永不收费。',
      localNotice: '纯离线本地存储 · 随时导出 JSON 随身带走',
      exportDesc: '将全部票根打包为标准 JSON 文件，方便换设备导入。',
      importDesc: '选择之前导出的 JSON 备份文件，安全恢复全部票根。',
      restoreDesc: '一键重新载入 8 张精选 2026 电影/演出/展览/旅行示例票根。',
      clearDesc: '清空当前票夹中的所有记录（建议先导出备份）。',
      confirmClear: '再次点击确认清空',
    },
    toasts: {
      created: '新票根已印制并收入票夹',
      updated: '票面修改已保存',
      duplicated: '已复制一张相同票根',
      deleted: '已从票夹移出',
      torn: '咔嚓！已检票撕开副券并加盖印章',
      restoredStub: '已复原完整票根',
      noteSaved: '背面手账记忆已保存',
      exportedPng: '高清票根 PNG 已下载',
      exportedPoster: '超清年度票根海报 PNG 已下载',
      exportedJson: 'JSON 备份文件已导出',
      importedJson: (count) => `成功导入 ${count} 张票根`,
      importFailed: 'JSON 格式无效，请检查备份文件',
      demoRestored: '已载入 2026 精选示例票夹',
      cleared: '票夹已清空',
      photoFailed: '图片处理失败，请换一张 JPG/PNG 重试',
    },
    stamps: [
      '已检票 ADMITTED',
      '2026 珍藏',
      '二刷神作',
      '现场超稳',
      '独自出发',
      '心动满分',
    ],
    ticketMeta: {
      admitOne: 'ADMIT ONE',
      date: 'DATE',
      time: 'TIME',
      seat: 'SEAT',
      venue: 'VENUE',
      gateOrCar: 'GATE / CAR',
      fare: 'FARE',
      serial: 'NO.',
      stubLabel: 'KEEP STUB',
      depart: 'DEPART',
      arrive: 'ARRIVE',
      flightNo: 'FLIGHT',
      trainNo: 'TRAIN',
      clickToFlip: '点击检票 / 翻面',
    },
    footerNotice: '票迹 Stubfolio · 100% 本地存储 · 零登录免费开源 · MIT License',
  },
  en: {
    brandCn: 'Stubfolio',
    brandEn: '票迹',
    tagline: 'Press every screening, concert, gallery & flight into tactile paper stubs.',
    views: {
      flatlay: 'Flatlay Desk',
      grid: 'Folio Grid',
      poster: 'Poster Wall',
    },
    categories: {
      all: 'All Stubs',
      cinema: 'Cinema',
      concert: 'Concert',
      exhibition: 'Museum',
      flight: 'Flight',
      transit: 'Rail',
    },
    actions: {
      newTicket: 'Press Ticket',
      exportPoster: 'Export HD Poster PNG',
      exportSingleFramed: 'Export Framed PNG',
      exportSingleTransparent: 'Export Sticker PNG',
      tearStub: 'Punch & Tear Stub',
      restoreStub: 'Restore Stub',
      flipToBack: 'Flip for Note',
      flipToFront: 'Flip to Front',
      edit: 'Edit Ticket',
      duplicate: 'Duplicate',
      delete: 'Delete',
      save: 'Press & Save Stub',
      cancel: 'Cancel',
      dataBackup: 'Backup',
      exportJson: 'Export JSON Backup',
      importJson: 'Import JSON Backup',
      restoreDemo: 'Restore 2026 Curated Set',
      clearAll: 'Clear Collection',
      uploadPhoto: 'Upload Still / Photo',
      removePhoto: 'Remove Photo',
      close: 'Close',
    },
    stats: {
      total: 'Collected Stubs',
      admitted: 'Punched',
      cities: 'Cities Visited',
      avgRating: 'Avg Rating',
    },
    searchPlaceholder: 'Search title, venue, city, or memory note…',
    sortNewest: 'Newest First',
    sortOldest: 'Oldest First',
    sortRating: 'Highest Rated',
    emptyTitle: 'Your stub folio is empty',
    emptyDesc: 'Press your first cinema, concert, gallery, or boarding pass — or restore our 2026 showcase set.',
    emptyAction: 'Load Showcase Set',
    flatlayHint: 'Click any stub to tear & stamp it, flip for notes, or export HD PNG',
    inspector: {
      backTitle: 'KEEPSAKE NOTE · BACKSIDE',
      companionLabel: 'Companion',
      ratingLabel: 'Rating',
      noteLabel: 'Memory written on the back',
      notePlaceholder: 'Capture the weather, lighting, encore song, or someone you want to remember…',
      saveNote: 'Save Backside Note',
      tornBadge: 'Admitted & Torn',
      untornBadge: 'Unpunched · Ready to Tear',
      hint3d: 'Move pointer for tactile paper tilt · Tear stub to stamp admission mark',
    },
    editor: {
      createTitle: 'Ticket Press · New Stub',
      editTitle: 'Edit Ticket Stub',
      presetsTitle: 'Quick Archetype Presets',
      categoryLabel: 'Ticket Archetype',
      paperToneLabel: 'Archival Paper Stock',
      titleLabel: 'Main Title',
      subtitleLabel: 'Subtitle / Secondary Line',
      venueLabel: 'Venue / Cinema / Airline / Line',
      cityLabel: 'City',
      dateLabel: 'Date',
      timeLabel: 'Time',
      seatLabel: 'Seat / Hall / Coach',
      badgeLabel: 'Format / Tier Badge',
      priceLabel: 'Fare / Price (Optional)',
      serialLabel: 'Serial No. (Encodes Barcode)',
      originCodeLabel: 'Origin Code (e.g. PVG)',
      originNameLabel: 'Origin City / Station',
      destCodeLabel: 'Destination Code (e.g. KIX)',
      destNameLabel: 'Destination City / Station',
      carrierLabel: 'Flight / Train No.',
      stampLabel: 'Rubber Stamp Text',
      companionLabel: 'With Whom',
      ratingLabel: 'Rating',
      noteLabel: 'Backside Keepsake Note',
      photoLabel: 'Cover Still / Photo (Local Only)',
      photoHint: 'Compressed locally into your browser — never uploaded to any server',
      tornToggle: 'Start as already punched & torn',
      titleRequired: 'Please enter a ticket title',
    },
    poster: {
      studioTitle: 'Annual Ticket Wall Studio',
      studioSubtitle: 'Pure HTML5 Canvas 2x crisp rendering · Zero watermark PNG export',
      ratioLabel: 'Aspect Ratio',
      layoutLabel: 'Editorial Layout',
      layoutFlatlay: 'Flatlay Collage',
      layoutGrid: 'Archival Grid',
      layoutFilmstrip: 'Film Strip Reel',
      backdropLabel: 'Desk Material',
      titleLabel: 'Poster Headline',
      subtitleLabel: 'Subtitle / Year Motto',
      signatureLabel: 'Footer Signature',
      showStatsLabel: 'Include Annual Stats Bar',
      selectTicketsLabel: 'Included Stubs',
      selectAll: 'Select All',
      downloadBtn: 'Download 2x HD PNG (No Watermark)',
      downloading: 'Rendering HD Canvas…',
      ratioHint: {
        '3:4': '3:4 Editorial Portrait (1200×1600)',
        '9:16': '9:16 Phone Wallpaper / Story (1080×1920)',
        '1:1': '1:1 Vinyl Square (1200×1200)',
      },
      previewNote: 'Live WYSIWYG canvas · Exported locally at 2x resolution with zero watermarks',
    },
    dataModal: {
      title: 'Local Folio Data & Privacy',
      desc: 'Every stub, photo, and backside memory stays 100% inside your browser localStorage. Zero login, zero tracking, forever free.',
      localNotice: '100% Offline Local Storage · Portable JSON',
      exportDesc: 'Download your entire ticket collection as a portable JSON archive.',
      importDesc: 'Restore stubs from a previously exported Stubfolio JSON file.',
      restoreDesc: 'Reload the curated 2026 showcase set of 8 tactile ticket stubs.',
      clearDesc: 'Remove every stub from this browser (export a backup first).',
      confirmClear: 'Click again to confirm clear',
    },
    toasts: {
      created: 'Ticket pressed and added to your folio',
      updated: 'Ticket stub updated',
      duplicated: 'Ticket duplicated',
      deleted: 'Ticket removed',
      torn: 'Stub punched, torn & stamped!',
      restoredStub: 'Ticket stub restored intact',
      noteSaved: 'Backside keepsake note saved',
      exportedPng: 'HD ticket PNG downloaded',
      exportedPoster: 'HD annual poster PNG downloaded',
      exportedJson: 'JSON archive exported',
      importedJson: (count) => `Imported ${count} ticket stubs`,
      importFailed: 'Invalid JSON backup file',
      demoRestored: 'Restored 2026 curated showcase set',
      cleared: 'Collection cleared',
      photoFailed: 'Could not process image. Try a JPG or PNG file.',
    },
    stamps: [
      'ADMITTED',
      'BEST OF 2026',
      'ENCORE',
      'UNFORGETTABLE',
      'SOLO TRIP',
      '5-STAR NIGHT',
    ],
    ticketMeta: {
      admitOne: 'ADMIT ONE',
      date: 'DATE',
      time: 'TIME',
      seat: 'SEAT',
      venue: 'VENUE',
      gateOrCar: 'GATE / CAR',
      fare: 'FARE',
      serial: 'NO.',
      stubLabel: 'KEEP STUB',
      depart: 'DEPART',
      arrive: 'ARRIVE',
      flightNo: 'FLIGHT',
      trainNo: 'TRAIN',
      clickToFlip: 'Inspect / Flip',
    },
    footerNotice: 'Stubfolio · 100% Local-First · Zero Login · Open Source MIT',
  },
};
