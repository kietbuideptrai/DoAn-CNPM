import { useCallback } from "react";
import type { Language } from "../../../shared/types";
import { useLanguage } from "@/context/LanguageContext";

const keys = [
  "home", "artifacts", "scanQr", "favorites", "profile", "artifactDetails", "englishLanguage", "vietnameseLanguage",
  "loadingApp", "startupPrompt", "welcomeGreeting", "confirmLanguage", "homeIntro", "translatePhrase", "translationDemoDescription", "translationHistory",
  "translationHistoryDescription", "searchArtifacts", "artifactSearchPlaceholder", "artifactCount", "loadingArtifacts", "cannotLoadArtifacts", "artifactLoadError", "retry",
  "map", "mapIntro", "mapEntrances", "mapFacilities", "loadingMap", "cannotLoadMap", "mapLoadError", "mapArtifactsByZone",
  "mapNoArtifacts", "mapOtherZones", "mapUnplaced", "mapZoneLabel", "mapPinLabel", "mapOpenArtifact", "noMatchingArtifact", "noArtifactInLanguage",
  "noSearchResults", "noPublishedArtifacts", "openArtifactHint", "viewNarration", "artifactImage", "imageLoadError", "cameraChecking", "cameraPermissionTitle",
  "cameraPermissionAsk", "cameraPermissionDenied", "cameraPermissionRequestError", "openSettingsError", "cameraPermission", "openSettings", "scanInstruction", "invalidQr",
  "scanAgain", "validQrHint", "favoriteEmptyTitle", "favoriteEmptyMessage", "loadingFavorites", "noFavoriteInLanguage", "favoritesNoTranslation", "language",
  "artifactLanguageDescription", "theme", "themeDescription", "light", "dark", "learningTools", "translationDemoShort", "savedTranslationsDescription",
  "viewedHistory", "noViewedArtifacts", "viewedArtifactsDescription", "loadingHistory", "noHistoryInLanguage", "historyNoTranslation", "openNarrationHint", "storageError",
  "loadingNarration", "artifactNotFound", "artifactNotFoundMessage", "noNarrationLanguage", "noTranslationMessage", "unavailable", "narrationLanguage", "removeFavorite",
  "addFavorite", "favorited", "addFavoriteShort", "voiceUnavailable", "checkVoice", "checkingVoice", "listenNarration", "listen",
  "resume", "pause", "stop", "speechStopError", "speechPlayError", "speechStartError", "speechPauseError", "speechResumeError",
  "speechLocaleUnavailable", "speechNoContent", "translateDescription", "translateFrom", "translateTo", "swapLanguages", "phraseToTranslate", "exampleHello",
  "exampleXinChao", "processing", "translate", "translatedResult", "enterPhrase", "phraseMissing", "translationSaved", "translationNotSaved",
  "clearHistory", "clearHistoryConfirm", "cancel", "delete", "loadingTranslations", "historyLoadError", "historyDeleteError", "clearHistoryData",
  "noTranslations", "noTranslationsDescription",
] as const;

export type TranslationKey = (typeof keys)[number];

const values: Record<Language, string[]> = {
  vi: [
    "Trang chủ", "Hiện vật", "Quét QR", "Yêu thích", "Cá nhân", "Chi tiết hiện vật",
    "Tiếng Anh", "Tiếng Việt", "Đang khởi động ứng dụng...", "Chọn ngôn ngữ để bắt đầu", "Chào mừng bạn đến với hành trình khám phá lịch sử!", "OK",
    "Khám phá hiện vật và nghe những câu chuyện lịch sử.", "Dịch cụm từ", "Thử các cụm từ tiếng Anh và tiếng Việt thông dụng.", "Lịch sử bản dịch", "Xem các cụm từ đã dịch trên thiết bị này.", "Tìm hiện vật theo tên",
    "Nhập tên hiện vật...", "{count} hiện vật", "Đang tải hiện vật...", "Không thể tải hiện vật", "Không thể tải dữ liệu hiện vật. Vui lòng thử lại.", "Thử lại",
    "Bản đồ", "Sơ đồ 3 tầng với 13 khu vực; chọn tầng rồi chạm vào ghim để xem hiện vật.", "Lối vào và lối ra", "Tiện ích", "Đang tải bản đồ...", "Không thể tải bản đồ",
    "Không thể tải dữ liệu bản đồ. Vui lòng thử lại.", "Hiện vật theo khu vực", "Chưa có hiện vật nào được đặt trên sơ đồ.", "Các khu vực khác", "Hiện vật chưa có vị trí trên sơ đồ", "Khu vực: {name}",
    "Ghim {number}: {title} tại {zone}", "Xem chi tiết: {title}", "Không tìm thấy hiện vật phù hợp", "Chưa có hiện vật bằng ngôn ngữ này", "Không có kết quả cho “{query}”. Hãy thử từ khóa khác.", "Hiện chưa có hiện vật được xuất bản bằng ngôn ngữ này.",
    "Mở thuyết minh chi tiết hiện vật", "Xem thuyết minh  →", "Ảnh hiện vật {name}", "Không tải được ảnh hiện vật", "Đang kiểm tra quyền camera…", "Cần quyền truy cập camera",
    "Cho phép camera để quét mã QR trên hiện vật.", "Quyền camera đã bị từ chối. Hãy bật quyền trong cài đặt thiết bị để quét mã QR.", "Không thể yêu cầu quyền camera. Hãy thử lại hoặc kiểm tra cài đặt thiết bị.", "Không thể mở cài đặt thiết bị. Hãy bật quyền camera trong phần cài đặt ứng dụng.", "Cho phép camera", "Mở cài đặt",
    "Hướng camera vào mã QR của hiện vật.", "Mã QR không hợp lệ. Hãy quét mã QR có đường dẫn đến /artifacts/:slug.", "Quét lại", "Mã QR hợp lệ sẽ mở trang hiện vật.", "Chưa có hiện vật yêu thích", "Hiện vật bạn yêu thích sẽ xuất hiện tại đây.",
    "Đang tải hiện vật yêu thích...", "Chưa có hiện vật trong ngôn ngữ này", "Các hiện vật yêu thích chưa có bản dịch bằng ngôn ngữ đang chọn.", "Ngôn ngữ", "Chọn ngôn ngữ dùng cho nội dung hiện vật.", "Màu giao diện",
    "Chọn giao diện sáng hoặc tối cho ứng dụng.", "Sáng", "Tối", "Công cụ học tập", "Bản demo Anh–Việt với các cụm từ thông dụng.", "Xem hoặc xóa các bản dịch đã lưu.",
    "Lịch sử đã xem", "Chưa có hiện vật đã xem", "Các hiện vật bạn đã mở sẽ xuất hiện tại đây.", "Đang tải lịch sử...", "Không có lịch sử bằng ngôn ngữ này", "Các hiện vật trong lịch sử chưa có bản dịch bằng ngôn ngữ đang chọn.",
    "Mở lại thuyết minh hiện vật", "Không thể đọc hoặc lưu lựa chọn trên thiết bị. Vui lòng thử lại.", "Đang tải thuyết minh...", "Không tìm thấy hiện vật", "Không có hiện vật với mã “{slug}”.", "Chưa có thuyết minh bằng {language}",
    "Ngôn ngữ này chưa có bản dịch. Nội dung hiện có: {languages}.", "Chưa có", "Ngôn ngữ thuyết minh", "Bỏ khỏi danh sách yêu thích", "Thêm vào danh sách yêu thích", "♥  Đã yêu thích",
    "♡  Thêm yêu thích", "Chưa tìm thấy giọng đọc {language} trên thiết bị. Hãy cài giọng đọc trong cài đặt hệ thống rồi thử lại.", "Kiểm tra lại giọng đọc", "Đang kiểm tra giọng đọc...", "Nghe thuyết minh bằng {language}", "▶  Nghe thuyết minh",
    "▶  Tiếp tục", "Ⅱ  Tạm dừng", "Dừng", "Không thể dừng thuyết minh trên thiết bị này.", "Không thể phát thuyết minh trên thiết bị này.", "Không thể bắt đầu phát thuyết minh trên thiết bị này.",
    "Không thể tạm dừng thuyết minh trên thiết bị này.", "Không thể tiếp tục thuyết minh trên thiết bị này.", "Thiết bị không có giọng đọc {locale}.", "Không có nội dung để đọc.", "Bản demo dịch một số cụm từ tiếng Anh và tiếng Việt; chưa kết nối dịch máy.", "Dịch từ",
    "Dịch sang", "Đổi ngôn ngữ dịch", "Cụm từ cần dịch", "Ví dụ: hello", "Ví dụ: xin chào", "Đang xử lý...",
    "Dịch", "Bản dịch", "Hãy nhập cụm từ bạn muốn dịch.", "Cụm từ chưa có trong từ điển mẫu. Hiện chỉ hỗ trợ một số cụm tiếng Anh và tiếng Việt thông dụng.", "Đã lưu bản dịch vào lịch sử.", "Bản dịch hiển thị nhưng chưa lưu được vào lịch sử.",
    "Xóa lịch sử", "Bạn có chắc muốn xóa toàn bộ lịch sử bản dịch?", "Hủy", "Xóa", "Đang tải lịch sử...", "Không thể tải lịch sử bản dịch. Hãy thử lại.",
    "Không thể xóa lịch sử bản dịch. Hãy thử lại.", "Xóa dữ liệu lịch sử", "Chưa có bản dịch", "Các cụm từ đã dịch sẽ được lưu tại đây trên thiết bị."
  ],
  en: [
    "Home", "Artifacts", "Scan QR", "Favorites", "Profile", "Artifact details",
    "English", "Vietnamese", "Starting app...", "Choose a language to get started", "Welcome to your journey through history!", "OK",
    "Explore artifacts and listen to their stories.", "Phrase translator", "Try common English and Vietnamese phrases.", "Translation history", "View phrases translated on this device.", "Search artifacts by name",
    "Enter an artifact name...", "{count} artifacts", "Loading artifacts...", "Unable to load artifacts", "Unable to load artifact data. Please try again.", "Retry",
    "Map", "Three-floor map with 13 zones; choose a floor and tap a pin to view an artifact.", "Entrances and exits", "Facilities", "Loading map...", "Unable to load map",
    "Unable to load map data. Please try again.", "Artifacts by zone", "No artifacts have been placed on the map yet.", "Other areas", "Artifacts without a map position", "Zone: {name}",
    "Pin {number}: {title} in {zone}", "View details: {title}", "No matching artifacts found", "No artifacts in this language yet", "No results for “{query}”. Try another search term.", "No artifacts have been published in this language yet.",
    "Open the detailed artifact narration", "View narration  →", "Artifact image: {name}", "Unable to load artifact image", "Checking camera permission…", "Camera access required",
    "Allow camera access to scan artifact QR codes.", "Camera access was denied. Enable it in device settings to scan QR codes.", "Unable to request camera access. Try again or check device settings.", "Unable to open device settings. Enable camera access in the app settings.", "Allow camera", "Open settings",
    "Point the camera at an artifact QR code.", "Invalid QR code. Scan a QR code linking to /artifacts/:slug.", "Scan again", "A valid QR code will open the artifact page.", "No favorite artifacts yet", "Artifacts you favorite will appear here.",
    "Loading favorite artifacts...", "No artifacts in this language", "Your favorite artifacts are not translated into the selected language.", "Language", "Choose the language for artifact content.", "Appearance",
    "Choose a light or dark appearance for the app.", "Light", "Dark", "Learning tools", "English–Vietnamese demo with common phrases.", "View or delete saved translations.",
    "Recently viewed", "No viewed artifacts yet", "Artifacts you open will appear here.", "Loading history...", "No history in this language", "Previously viewed artifacts are not translated into the selected language.",
    "Reopen artifact narration", "Unable to read or save your device preferences. Please try again.", "Loading narration...", "Artifact not found", "No artifact found with ID “{slug}”.", "No narration in {language}",
    "This language has no translation. Available content: {languages}.", "Unavailable", "Narration language", "Remove from favorites", "Add to favorites", "♥  Favorited",
    "♡  Add to favorites", "No {language} voice was found on this device. Install a voice in system settings and try again.", "Check voices again", "Checking voice...", "Listen to narration in {language}", "▶  Listen to narration",
    "▶  Resume", "Ⅱ  Pause", "Stop", "Unable to stop narration on this device.", "Unable to play narration on this device.", "Unable to start narration on this device.",
    "Unable to pause narration on this device.", "Unable to resume narration on this device.", "This device has no {locale} voice.", "There is no content to read.", "This demo translates some English and Vietnamese phrases; machine translation is not connected.", "Translate from",
    "Translate to", "Swap translation languages", "Phrase to translate", "Example: hello", "Example: xin chào", "Processing...",
    "Translate", "Translation", "Enter a phrase to translate.", "This phrase is not in the demo dictionary. Only some common English and Vietnamese phrases are supported.", "Translation saved to history.", "The translation is shown but could not be saved to history.",
    "Clear history", "Are you sure you want to delete all translation history?", "Cancel", "Delete", "Loading history...", "Unable to load translation history. Please try again.",
    "Unable to delete translation history. Please try again.", "Clear history data", "No translations yet", "Translated phrases are saved here on this device."
  ],
  zh: [
    "首页", "文物", "扫描二维码", "收藏", "个人中心", "文物详情",
    "英语", "越南语", "正在启动应用...", "请选择语言以开始", "欢迎开启历史探索之旅！", "确定",
    "探索文物，聆听历史故事。", "短语翻译", "尝试常见的英语和越南语短语。", "翻译历史", "查看此设备上翻译过的短语。", "按名称搜索文物",
    "输入文物名称...", "{count} 件文物", "正在加载文物...", "无法加载文物", "无法加载文物数据，请重试。", "重试",
    "地图", "三层平面图，共 13 个区域；选择楼层并点击图钉查看文物。", "出入口", "设施", "正在加载地图...", "无法加载地图",
    "无法加载地图数据，请重试。", "按区域查看文物", "尚无文物放置在平面图上。", "其他区域", "尚未在平面图上定位的文物", "区域：{name}",
    "图钉 {number}：{zone} 的 {title}", "查看详情：{title}", "未找到匹配的文物", "此语言暂无文物", "没有找到“{query}”的结果，请尝试其他关键词。", "此语言暂未发布文物。",
    "打开文物详细讲解", "查看讲解  →", "文物图片：{name}", "无法加载文物图片", "正在检查相机权限…", "需要相机权限",
    "允许使用相机扫描文物二维码。", "相机权限已被拒绝。请在设备设置中开启权限以扫描二维码。", "无法请求相机权限，请重试或检查设备设置。", "无法打开设备设置。请在应用设置中开启相机权限。", "允许使用相机", "打开设置",
    "将相机对准文物二维码。", "二维码无效。请扫描链接到 /artifacts/:slug 的二维码。", "重新扫描", "有效的二维码将打开文物页面。", "暂无收藏文物", "收藏的文物会显示在这里。",
    "正在加载收藏文物...", "此语言暂无文物", "收藏的文物没有所选语言的译文。", "语言", "选择文物内容的显示语言。", "界面主题",
    "选择浅色或深色界面。", "浅色", "深色", "学习工具", "常用短语的英语–越南语演示。", "查看或删除已保存的翻译。",
    "浏览记录", "暂无浏览记录", "打开过的文物会显示在这里。", "正在加载记录...", "此语言没有浏览记录", "浏览记录中的文物没有所选语言的译文。",
    "重新打开文物讲解", "无法读取或保存设备设置，请重试。", "正在加载讲解...", "未找到文物", "未找到编号为“{slug}”的文物。", "暂无{language}讲解",
    "此语言暂无译文。现有内容：{languages}。", "暂无", "讲解语言", "从收藏中移除", "添加到收藏", "♥  已收藏",
    "♡  添加收藏", "此设备未找到{language}语音。请在系统设置中安装语音后重试。", "重新检查语音", "正在检查语音...", "聆听{language}讲解", "▶  聆听讲解",
    "▶  继续", "Ⅱ  暂停", "停止", "无法在此设备上停止讲解。", "无法在此设备上播放讲解。", "无法在此设备上开始播放讲解。",
    "无法在此设备上暂停讲解。", "无法在此设备上继续讲解。", "此设备没有{locale}语音。", "没有可朗读的内容。", "此演示可翻译部分英语和越南语短语；尚未连接机器翻译。", "源语言",
    "目标语言", "交换翻译语言", "要翻译的短语", "例如：hello", "例如：xin chào", "处理中...",
    "翻译", "译文", "请输入要翻译的短语。", "示例词典中没有此短语。目前仅支持部分常见英语和越南语短语。", "翻译已保存到历史记录。", "已显示译文，但无法保存到历史记录。",
    "清除历史记录", "确定要删除所有翻译历史记录吗？", "取消", "删除", "正在加载历史记录...", "无法加载翻译历史记录，请重试。",
    "无法删除翻译历史记录，请重试。", "清除历史数据", "暂无翻译", "翻译过的短语将保存在此设备上。"
  ],
  ja: [
    "ホーム", "展示物", "QRコードをスキャン", "お気に入り", "マイページ", "展示物の詳細",
    "英語", "ベトナム語", "アプリを起動中...", "開始する言語を選択してください", "歴史をめぐる旅へようこそ！", "OK",
    "展示物を見て、歴史の物語を聞きましょう。", "フレーズ翻訳", "英語とベトナム語のよく使うフレーズを試せます。", "翻訳履歴", "この端末で翻訳したフレーズを確認します。", "展示物を名前で検索",
    "展示物の名前を入力...", "{count} 件の展示物", "展示物を読み込み中...", "展示物を読み込めません", "展示物データを読み込めません。もう一度お試しください。", "再試行",
    "地図", "3フロア・13エリアの平面図です。フロアを選び、ピンをタップすると展示物を表示します。", "出入口", "設備", "地図を読み込み中...", "地図を読み込めません",
    "地図データを読み込めません。もう一度お試しください。", "エリア別の展示物", "平面図に配置された展示物はまだありません。", "その他のエリア", "平面図に位置が設定されていない展示物", "エリア：{name}",
    "ピン {number}：{zone} の {title}", "詳細を見る：{title}", "一致する展示物が見つかりません", "この言語の展示物はまだありません", "「{query}」の検索結果はありません。別のキーワードをお試しください。", "この言語で公開されている展示物はまだありません。",
    "展示物の詳しい解説を開く", "解説を見る  →", "展示物の画像：{name}", "展示物の画像を読み込めません", "カメラの権限を確認中…", "カメラへのアクセスが必要です",
    "展示物のQRコードをスキャンするにはカメラを許可してください。", "カメラの使用が拒否されました。QRコードをスキャンするには端末の設定で許可してください。", "カメラの権限をリクエストできません。再試行するか端末の設定を確認してください。", "端末の設定を開けません。アプリ設定でカメラを許可してください。", "カメラを許可", "設定を開く",
    "カメラを展示物のQRコードに向けてください。", "QRコードが無効です。/artifacts/:slug へのリンクを含むQRコードをスキャンしてください。", "再スキャン", "有効なQRコードを読み取ると展示物のページが開きます。", "お気に入りの展示物はありません", "お気に入りに追加した展示物がここに表示されます。",
    "お気に入りを読み込み中...", "この言語の展示物はありません", "お気に入りの展示物は選択した言語に翻訳されていません。", "言語", "展示物の内容に使用する言語を選択します。", "テーマカラー",
    "アプリのライトまたはダークテーマを選択します。", "ライト", "ダーク", "学習ツール", "よく使うフレーズの英語–ベトナム語デモ。", "保存した翻訳を確認または削除します。",
    "閲覧履歴", "閲覧した展示物はありません", "開いた展示物がここに表示されます。", "履歴を読み込み中...", "この言語の履歴はありません", "閲覧履歴の展示物は選択した言語に翻訳されていません。",
    "展示物の解説を再度開く", "端末の設定を読み取る、または保存できません。もう一度お試しください。", "解説を読み込み中...", "展示物が見つかりません", "ID「{slug}」の展示物は見つかりません。", "{language}の解説はありません",
    "この言語の翻訳はありません。利用可能な内容：{languages}。", "未対応", "解説の言語", "お気に入りから削除", "お気に入りに追加", "♥  お気に入り済み",
    "♡  お気に入りに追加", "この端末に{language}の音声がありません。システム設定で音声をインストールして再試行してください。", "音声を再確認", "音声を確認中...", "{language}の解説を聞く", "▶  解説を聞く",
    "▶  再開", "Ⅱ  一時停止", "停止", "この端末で解説を停止できません。", "この端末で解説を再生できません。", "この端末で解説の再生を開始できません。",
    "この端末で解説を一時停止できません。", "この端末で解説を再開できません。", "この端末に{locale}の音声がありません。", "読み上げる内容がありません。", "英語とベトナム語の一部のフレーズを翻訳するデモです。機械翻訳には接続されていません。", "翻訳元",
    "翻訳先", "翻訳言語を入れ替え", "翻訳するフレーズ", "例：hello", "例：xin chào", "処理中...",
    "翻訳", "翻訳結果", "翻訳するフレーズを入力してください。", "このフレーズはデモ辞書にありません。現在は一般的な英語とベトナム語の一部のみ対応しています。", "翻訳を履歴に保存しました。", "翻訳を表示しましたが、履歴に保存できませんでした。",
    "履歴を削除", "翻訳履歴をすべて削除してもよろしいですか？", "キャンセル", "削除", "履歴を読み込み中...", "翻訳履歴を読み込めません。もう一度お試しください。",
    "翻訳履歴を削除できません。もう一度お試しください。", "履歴データを削除", "翻訳履歴はありません", "翻訳したフレーズはこの端末に保存されます。"
  ],
  ko: [
    "홈", "전시품", "QR 스캔", "즐겨찾기", "내 정보", "전시품 상세 정보",
    "영어", "베트남어", "앱을 시작하는 중...", "시작할 언어를 선택하세요", "역사 탐험의 여정에 오신 것을 환영합니다!", "확인",
    "전시품을 둘러보고 역사 이야기를 들어보세요.", "구문 번역", "자주 사용하는 영어 및 베트남어 구문을 확인하세요.", "번역 기록", "이 기기에서 번역한 구문을 확인합니다.", "이름으로 전시품 검색",
    "전시품 이름 입력...", "전시품 {count}개", "전시품을 불러오는 중...", "전시품을 불러올 수 없습니다", "전시품 데이터를 불러올 수 없습니다. 다시 시도해 주세요.", "다시 시도",
    "지도", "3개 층, 13개 구역으로 구성된 평면도입니다. 층을 선택하고 핀을 누르면 전시품을 볼 수 있습니다.", "출입구", "편의시설", "지도를 불러오는 중...", "지도를 불러올 수 없습니다",
    "지도 데이터를 불러올 수 없습니다. 다시 시도해 주세요.", "구역별 전시품", "평면도에 배치된 전시품이 없습니다.", "기타 구역", "평면도에 위치가 지정되지 않은 전시품", "구역: {name}",
    "핀 {number}: {zone}의 {title}", "상세 정보 보기: {title}", "일치하는 전시품을 찾을 수 없습니다", "이 언어의 전시품이 아직 없습니다", "“{query}” 검색 결과가 없습니다. 다른 검색어를 입력해 보세요.", "이 언어로 게시된 전시품이 아직 없습니다.",
    "전시품 상세 해설 열기", "해설 보기  →", "전시품 이미지: {name}", "전시품 이미지를 불러올 수 없습니다", "카메라 권한 확인 중…", "카메라 권한 필요",
    "전시품 QR 코드를 스캔하려면 카메라를 허용해 주세요.", "카메라 권한이 거부되었습니다. QR 코드를 스캔하려면 기기 설정에서 권한을 허용하세요.", "카메라 권한을 요청할 수 없습니다. 다시 시도하거나 기기 설정을 확인하세요.", "기기 설정을 열 수 없습니다. 앱 설정에서 카메라 권한을 허용하세요.", "카메라 허용", "설정 열기",
    "카메라를 전시품 QR 코드에 비춰 주세요.", "유효하지 않은 QR 코드입니다. /artifacts/:slug로 연결되는 QR 코드를 스캔하세요.", "다시 스캔", "유효한 QR 코드를 스캔하면 전시품 페이지가 열립니다.", "즐겨찾기한 전시품이 없습니다", "즐겨찾기한 전시품이 여기에 표시됩니다.",
    "즐겨찾기 전시품을 불러오는 중...", "이 언어의 전시품이 없습니다", "즐겨찾기한 전시품은 선택한 언어로 번역되지 않았습니다.", "언어", "전시품 콘텐츠에 사용할 언어를 선택하세요.", "화면 테마",
    "앱의 밝은 테마 또는 어두운 테마를 선택하세요.", "밝게", "어둡게", "학습 도구", "자주 쓰는 구문의 영어–베트남어 데모입니다.", "저장된 번역을 확인하거나 삭제합니다.",
    "최근 본 항목", "본 전시품이 없습니다", "열어 본 전시품이 여기에 표시됩니다.", "기록을 불러오는 중...", "이 언어의 기록이 없습니다", "최근 본 전시품은 선택한 언어로 번역되지 않았습니다.",
    "전시품 해설 다시 열기", "기기 설정을 읽거나 저장할 수 없습니다. 다시 시도해 주세요.", "해설을 불러오는 중...", "전시품을 찾을 수 없습니다", "ID가 “{slug}”인 전시품이 없습니다.", "{language} 해설이 없습니다",
    "이 언어의 번역이 없습니다. 제공되는 콘텐츠: {languages}.", "없음", "해설 언어", "즐겨찾기에서 삭제", "즐겨찾기에 추가", "♥  즐겨찾기됨",
    "♡  즐겨찾기 추가", "이 기기에서 {language} 음성을 찾을 수 없습니다. 시스템 설정에서 음성을 설치한 후 다시 시도하세요.", "음성 다시 확인", "음성 확인 중...", "{language} 해설 듣기", "▶  해설 듣기",
    "▶  계속", "Ⅱ  일시정지", "중지", "이 기기에서 해설을 중지할 수 없습니다.", "이 기기에서 해설을 재생할 수 없습니다.", "이 기기에서 해설 재생을 시작할 수 없습니다.",
    "이 기기에서 해설을 일시정지할 수 없습니다.", "이 기기에서 해설을 계속할 수 없습니다.", "이 기기에 {locale} 음성이 없습니다.", "읽을 콘텐츠가 없습니다.", "일부 영어 및 베트남어 구문을 번역하는 데모입니다. 기계 번역은 연결되지 않았습니다.", "번역 원문",
    "번역 대상", "번역 언어 바꾸기", "번역할 구문", "예: hello", "예: xin chào", "처리 중...",
    "번역", "번역 결과", "번역할 구문을 입력하세요.", "데모 사전에 없는 구문입니다. 현재 일부 일반적인 영어 및 베트남어 구문만 지원합니다.", "번역을 기록에 저장했습니다.", "번역은 표시되었지만 기록에 저장하지 못했습니다.",
    "기록 삭제", "번역 기록을 모두 삭제하시겠습니까?", "취소", "삭제", "기록을 불러오는 중...", "번역 기록을 불러올 수 없습니다. 다시 시도해 주세요.",
    "번역 기록을 삭제할 수 없습니다. 다시 시도해 주세요.", "기록 데이터 삭제", "번역 기록이 없습니다", "번역한 구문이 이 기기에 저장됩니다."
  ],
};

const languages: Language[] = ["vi", "en", "zh", "ja", "ko"];

const translations = Object.fromEntries(
  languages.map((language) => [
    language,
    Object.fromEntries(keys.map((key, index) => [key, values[language][index]])),
  ]),
) as Record<Language, Record<TranslationKey, string>>;

export function useTranslation() {
  const { language } = useLanguage();
  const t = useCallback(
    (
      key: TranslationKey,
      params?: Record<string, string | number>,
    ): string => {
      const template = translations[language][key];
      return template.replace(/\{(\w+)\}/g, (match, name: string) =>
        params?.[name] === undefined ? match : String(params[name]),
      );
    },
    [language],
  );

  return { t };
}
