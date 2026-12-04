// 行程資料。修改「預設行程」（days 的 slots 或 variant）時，請把 planVersion 加 1，
// 已經存過自訂行程的人會看到「原始行程已更新」提示。
const TRIP = {
  planVersion: 5,

  hotels: [
    { dates: '12/13–12/16', name: '神戶波特匹亞飯店', map: 'Kobe Portopia Hotel' },
    { dates: '12/16–12/18', name: 'THE 皇家花園 CANVAS 京都二條', map: 'The Royal Park Canvas Kyoto Nijo' },
    { dates: '12/18–12/21', name: 'WELLO HOTEL SHINSEKAI', map: 'WELLO HOTEL SHINSEKAI Osaka' },
  ],

  // hotel：當晚住宿（hotels 的索引），null 表示當天回台灣
  days: [
    { date: '2026-12-13', md: '12/13', dow: '日', hotel: 0, title: '神戶・抵達日本', slots: [
      '旅伴：姬路城、城下町', '另一位旅伴：抵達關西機場，前往神戶', '晚上：飯店會合'] },
    { date: '2026-12-14', md: '12/14', dow: '一', hotel: 0, title: 'IEEE AIoT 第一天', slots: [
      '上午｜兩人參加 IEEE AIoT', '下午｜兩人參加 IEEE AIoT', '晚上｜兩人參加 Reception（時間待定）', '活動後｜飯店附近散步（選配）'] },
    { date: '2026-12-15', md: '12/15', dow: '二', hotel: 0, title: 'IEEE AIoT 第二天', slots: [
      '上午｜兩人參加 IEEE AIoT', '下午｜兩人參加 IEEE AIoT', '晚上｜兩人參加 Banquet（時間待定）', '活動後｜神戶夜間散步（選配，視時間及交通）'] },
    { date: '2026-12-16', md: '12/16', dow: '三', hotel: 1, title: '神戶 → 京都', slots: [
      '07:30｜退房、寄放行李', '上午｜兩人參加 IEEE AIoT 第三天', '14:00｜預計前往京都，依議程調整', '16:00｜飯店入住',
      '17:00｜AEON MALL KYOTO 聖誕市集（待確認）', '18:30｜京都車站聖誕樹、大階梯、京都塔', '20:00｜河原町、先斗町晚餐'] },
    { date: '2026-12-17', md: '12/17', dow: '四', hotel: 1, title: '貴船・下鴨・鴨川', slots: [
      '07:45｜飯店出發', '08:30｜出町柳站搭叡山電車', '09:30｜貴船神社本宮、水占卜', '10:30｜結社、奧宮', '11:30｜午餐',
      '12:30｜返回出町柳', '13:30｜下鴨神社、河合神社、糺之森', '15:30｜鴨川三角洲、豆大福', '17:00｜平安女學院燈飾（選配）',
      '18:30｜河原町、祇園、GOOD NATURE STATION'] },
    { date: '2026-12-18', md: '12/18', dow: '五', hotel: 2, title: '金閣・銀閣 → 大阪', slots: [
      '08:00｜退房、寄放行李', '09:00｜金閣寺', '10:15｜巴士前往銀閣寺', '11:15｜銀閣寺、參道午餐', '13:30｜哲學之道、咖啡廳',
      '15:30｜回飯店取行李', '16:00｜阪急電車前往大阪', '18:30｜天王寺聖誕市集（待確認）', '20:30｜新世界、通天閣、串炸'] },
    { date: '2026-12-19', md: '12/19', dow: '六', hotel: 2, title: '奈良・限定夜間活動', slots: [] },
    { date: '2026-12-20', md: '12/20', dow: '日', hotel: 2, title: '大阪城市探索', slots: [] },
    { date: '2026-12-21', md: '12/21', dow: '一', hotel: null, title: '最後採買・回台灣', slots: [
      '09:00｜退房、寄放行李', '09:30｜黑門市場、難波採買', '11:00｜拉麵午餐（視航班時間）', '待定｜取行李、南海電鐵前往關西機場'] },
  ],

  // 12/19、12/20 依「夜間方案」與「大阪白天景點」產生；其他天回傳 null
  variant(i, night, city) {
    const nara = ['08:00｜出發', '09:00｜奈良公園、東大寺', '11:30｜午餐', '12:30｜春日大社', '14:00｜浮見堂、奈良町', '16:30｜返回大阪'];
    const morning = ['08:30｜出發', '09:30｜' + city, '12:00｜午餐'];
    const evening = ['14:30｜阪急梅田聖誕市集', '15:30｜Grand Green Osaka', '16:30｜空中庭園（選配）', '17:30｜梅田藍天大廈聖誕市集',
      '19:00｜中之島光雕、光之市集', '20:00｜御堂筋燈飾、晚餐'];
    const day = this.days[i];
    if (i === 6) {
      if (night === 'fireworks') return { title: '大阪・神戶煙火之夜', slots: [...morning, '14:00｜前往神戶', '17:30｜無人機、煙火（待確認）', '19:00｜市集、返回大阪'] };
      return { title: day.title, slots: [...nara, night === 'lantern' ? '18:00｜難波宮跡公園天燈（待確認）' : '18:00｜道頓堀、心齋橋', '20:00｜晚餐'] };
    }
    if (i === 7) {
      if (night === 'fireworks') return { title: '奈良・大阪聖誕夜', slots: [...nara, '18:00｜梅田聖誕市集', '19:30｜中之島、御堂筋'] };
      return { title: day.title, slots: [...morning, '13:30｜中崎町咖啡廳（選配）', ...evening] };
    }
    return null;
  },

  events: [
    ['京都 AEON MALL 聖誕市集', '12/16', 'AEON Mall KYOTO'],
    ['京都車站聖誕燈飾', '12/16', 'Kyoto Station'],
    ['平安女學院燈飾', '12/17', 'Heian Jogakuin Kyoto'],
    ['GOOD NATURE STATION', '12/17', 'GOOD NATURE STATION Kyoto'],
    ['天王寺 Tenshiba 聖誕市集', '12/18', 'Tenshiba Osaka'],
    ['大阪天燈活動（候選 19:00）', '12/19', 'Naniwanomiyaato Park'],
    ['神戶煙火與無人機（候選 17:30）', '12/19', 'Meriken Park Kobe'],
    ['阪急梅田聖誕市集', '12/20', 'Hankyu Umeda'],
    ['梅田藍天大廈聖誕市集', '12/20', 'Umeda Sky Building'],
    ['中之島光雕與市集', '12/20', 'Osaka Central Public Hall'],
    ['御堂筋燈飾', '12/20', 'Midosuji Osaka'],
  ],

  routes: [
    ['關西機場 → 神戶', '依航班時間選擇機場巴士或鐵路'],
    ['神戶 → 京都', 'Port Liner 至三宮，轉 JR 新快速至京都站，再轉 JR 嵯峨野線至二條站'],
    ['京都 → 貴船', '二條站搭地鐵東西線至三條京阪，轉京阪電車至出町柳 → 叡山電車貴船口 → 巴士'],
    ['金閣寺 → 銀閣寺', '市巴士 204 號方向與班次出發前確認'],
    ['京都 → 大阪', '二條站搭地鐵東西線至烏丸御池，轉烏丸線至四條／阪急烏丸，再經淡路至惠美須町（確認直通班次）'],
    ['大阪 → 奈良', '近鐵大阪難波 → 近鐵奈良'],
    ['大阪 → 關西機場', '新今宮 → 南海電鐵 → 關西機場'],
  ],

  // id 固定不變，勾選狀態以 id 儲存；新增項目請給新的 id，不要重複使用舊 id
  tasks: [
    { id: 'flight', text: '確認航班與機場交通' },
    { id: 'aiot', text: '確認 IEEE AIoT 議程、Reception、Banquet' },
    { id: 'hotel', text: '確認飯店訂房及寄放行李' },
    { id: 'kyoto-events', text: '確認京都聖誕活動' },
    { id: 'kibune', text: '確認貴船天氣及交通' },
    { id: 'night', text: '確認大阪天燈／神戶煙火' },
    { id: 'aquarium', text: '確認海遊館門票（如適用）' },
    { id: 'packing', text: '準備護照、保暖衣物、相機及充電器' },
    { id: 'return', text: '確認回程交通及拉麵店營業時間' },
  ],
};
