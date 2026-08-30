import React, { useState, useEffect, useRef } from "react";
import {
  Heart, Share2, Download, Send, Trash2,
  Home, Layers, BookOpen, MoonStar, Volume2, VolumeX, X, ChevronRight
} from "lucide-react";
import * as Tone from "tone";

/* ============================================================
   設計 tokens（品牌色｜奶油白 · 暖米 · 淡粉 · 霧紫 · 淡金 · 深棕）
   ============================================================ */
const C = {
  cream: "#FBF7F1",
  creamDeep: "#F4EDE2",
  beige: "#EFE2CE",
  pink: "#F3D8DE",
  pinkDeep: "#E9C2CC",
  mist: "#DCCFEA",
  mistDeep: "#B7A3D1",
  gold: "#E8C98D",
  goldDeep: "#CBA35F",
  brown: "#453A32",
  brownSoft: "#7A6A5C",
  ink: "#33291F",
  night: "#241F33",
  nightDeep: "#161327",
};

// 睡前療癒是夜間場景，整頁改暗色，這兩個是該場景的文字色
const NIGHT_TEXT = "#F2EDE6";
const NIGHT_SOFT = "rgba(242,237,230,0.62)";

const FONT_DISPLAY = '"Noto Serif TC", serif';
const FONT_BODY = '"Noto Sans TC", sans-serif';

/* ============================================================
   資料層（未來可抽成獨立 JSON / API）
   ============================================================ */
const MOODS = [
  { key: "happy", emoji: "😊", label: "開心" },
  { key: "calm", emoji: "🌿", label: "平靜" },
  { key: "wronged", emoji: "🥺", label: "委屈" },
  { key: "low", emoji: "🌧️", label: "低落" },
  { key: "irritable", emoji: "😤", label: "煩躁" },
  { key: "tired", emoji: "😴", label: "疲憊" },
  { key: "wantLove", emoji: "💕", label: "想被愛" },
  { key: "unclear", emoji: "🤍", label: "說不上來" },
];

const MOOD_RECOMMEND = {
  happy: { mode: "single", deck: "abundance", text: "帶著這份好心情，看看今天宇宙想跟你分享什麼豐盛的訊息。" },
  calm: { mode: "single", deck: "universe", text: "此刻的平靜很珍貴，適合聽聽比較細微的訊息。" },
  wronged: { mode: "single", deck: "elder", text: "今天，先讓自己被好好地心疼一下。" },
  low: { mode: "single", deck: "emotion", text: "低落的時候，不用急著好起來，先陪自己一下。" },
  irritable: { mode: "single", deck: "release", text: "煩躁常常是因為扛了太多，今天練習放下一點點。" },
  tired: { mode: "single", deck: "elder", text: "累的時候，先被溫柔對待，比什麼都重要。" },
  wantLove: { mode: "single", deck: "love", text: "想被愛的心情，值得被認真接住。" },
  unclear: { mode: "triple", deck: "all", text: "說不上來的感覺，很適合用三張牌，慢慢梳理。" },
};

const DECKS = [
  { key: "all", name: "全部牌組", emoji: "🌌", from: C.mist, to: C.cream },
  { key: "today", name: "今日療癒", emoji: "🌷", from: C.pink, to: C.cream },
  { key: "love", name: "愛情關係", emoji: "💕", from: C.pinkDeep, to: C.pink },
  { key: "emotion", name: "情緒心事", emoji: "🌙", from: C.mist, to: C.pink },
  { key: "courage", name: "勇氣力量", emoji: "🔥", from: C.gold, to: C.beige },
  { key: "transform", name: "人生蛻變", emoji: "🦋", from: C.mistDeep, to: C.mist },
  { key: "abundance", name: "豐盛信念", emoji: "💰", from: C.goldDeep, to: C.gold },
  { key: "release", name: "放下釋懷", emoji: "🕊️", from: C.beige, to: C.cream },
  { key: "universe", name: "宇宙訊息", emoji: "✨", from: C.nightDeep, to: C.mistDeep },
  { key: "elder", name: "有人一直愛著你", emoji: "🧸", from: C.gold, to: C.pink },
];
// 找不到時退回第一個牌組，避免資料對不上時整頁崩潰
const deckByKey = (k) => DECKS.find((d) => d.key === k) || DECKS[0];

const CARDS = [
  { id: 1, deck: "today", name: "放下", keywords: ["釋放", "接受", "重新開始"],
    message: "有些事情，不需要得到答案，才能讓自己往前走。",
    deep: "你一直在等一個解釋，但也許真正需要的，是允許自己不再追問。放下不是遺忘，而是把力氣留給值得的地方。",
    reminder: "你可以想念，但不必一直停留。",
    action: "今天，允許自己放下一件不需要再承擔的事情。",
    healing: "放下，不是輸了，是你選擇了輕一點的自己。" },
  { id: 2, deck: "today", name: "呼吸", keywords: ["緩慢", "停留", "安定"],
    message: "在下一步之前，先給自己一個深呼吸的時間。",
    deep: "你已經習慣往前衝，卻很少問自己走得累不累。呼吸提醒你，慢下來不是浪費時間，是重新對齊自己。",
    reminder: "你不需要一直向前，才算努力。",
    action: "閉上眼睛，做三次深呼吸，感受此刻的自己。",
    healing: "每一次呼吸，都是你重新選擇自己的機會。" },
  { id: 3, deck: "today", name: "允許", keywords: ["接納", "不批判", "自由"],
    message: "允許自己有不那麼好的一天。",
    deep: "你對自己太嚴格了，好像只有完美的狀態才值得被喜歡。但真實的你，本來就有起伏。",
    reminder: "不是每一天都要正能量，這樣才是真的。",
    action: "今天，允許自己說一次「我今天不太好」。",
    healing: "被允許的自己，才會慢慢放鬆下來。" },
  { id: 4, deck: "today", name: "此刻", keywords: ["當下", "專注", "安放"],
    message: "你不必想清楚全部，只要先安頓好此刻。",
    deep: "未來的問題，留給未來的你去面對。此刻的你，只需要把眼前這一步走穩。",
    reminder: "未來還沒發生，你不用先替它焦慮。",
    action: "找一件此刻能做的小事，好好完成它。",
    healing: "你所在的這一刻，已經是完整的。" },

  { id: 5, deck: "love", name: "靠近", keywords: ["連結", "坦白", "靠近"],
    message: "你值得被好好對待，也值得主動靠近。",
    deep: "有時候我們害怕先伸出手，怕被拒絕。但關係的溫度，常常來自願意先靠近的那個人。",
    reminder: "你可以先開口，這不代表你比較卑微。",
    action: "今天，對在乎的人多說一句真心話。",
    healing: "靠近，是因為你相信這段關係值得。" },
  { id: 6, deck: "love", name: "界線", keywords: ["尊重", "自我保護", "清楚"],
    message: "愛自己，也包括知道什麼時候該說「不」。",
    deep: "你不需要為了維持關係，一直委屈自己。健康的關係，容得下你的界線。",
    reminder: "說不，不會讓你變成不好的人。",
    action: "想一個最近讓你不舒服的請求，練習溫柔地拒絕。",
    healing: "有界線的愛，才走得長久。" },
  { id: 7, deck: "love", name: "溫柔以待", keywords: ["理解", "耐心", "包容"],
    message: "這段關係值得你多一點耐心，也值得你多一點溫柔。",
    deep: "關係裡的摩擦，常常不是不愛了，而是彼此都累了。試著先放下對錯，回到「我們」這一邊。",
    reminder: "對方也在用自己的方式努力著。",
    action: "今天，對關係裡的某個人多一份體諒。",
    healing: "溫柔以待，是給彼此的關係留一點空間。" },

  { id: 8, deck: "emotion", name: "委屈", keywords: ["被理解", "情緒", "釋放"],
    message: "你的委屈，值得被好好看見。",
    deep: "你可能一直在扮演堅強的角色，卻忘了自己也有需要被安慰的時候。",
    reminder: "你不需要一直忍耐，才叫堅強。",
    action: "找一個安全的方式，把今天的委屈說出來或寫下來。",
    healing: "被看見的委屈，才會慢慢鬆開。" },
  { id: 9, deck: "emotion", name: "眼淚", keywords: ["釋放", "真實", "柔軟"],
    message: "哭，不是脆弱，是你終於願意誠實面對自己。",
    deep: "眼淚常常被誤會成軟弱，但其實它是情緒找到出口的方式。",
    reminder: "允許自己哭，是一種照顧自己的方式。",
    action: "如果想哭，就給自己一個安靜的空間哭一場。",
    healing: "眼淚流過之後，心會空出一點位置。" },
  { id: 10, deck: "emotion", name: "說不出口", keywords: ["壓抑", "表達", "理解"],
    message: "有些話說不出口，不代表它不重要。",
    deep: "你可能怕說出來會造成麻煩，於是選擇把感受收起來。但長期壓抑，只會讓你更累。",
    reminder: "你的感受，值得被聽見。",
    action: "試著用寫的方式，把說不出口的話先寫給自己看。",
    healing: "說不出口的，先說給自己聽也可以。" },
  { id: 11, deck: "emotion", name: "需要被理解", keywords: ["陪伴", "靠近", "不孤單"],
    message: "你不是要求太多，你只是需要被理解。",
    deep: "渴望被理解不是脆弱，是每個人都有的正常需要。",
    reminder: "你可以說出你需要什麼，而不是等別人猜。",
    action: "今天，具體告訴一個人你需要什麼樣的陪伴。",
    healing: "被理解的感覺，會讓你不再那麼孤單。" },

  { id: 12, deck: "courage", name: "勇氣", keywords: ["前進", "相信自己", "力量"],
    message: "你比自己以為的，更有力量。",
    deep: "你可能一直低估自己撐過來的能力。回頭看看，你其實走得比想像中遠。",
    reminder: "勇敢不是不怕，是即使怕也願意往前一步。",
    action: "今天做一件讓你有點緊張、但你其實想做的事。",
    healing: "你的每一步，都在累積屬於你的力量。" },
  { id: 13, deck: "courage", name: "站起來", keywords: ["復原力", "重新出發", "堅定"],
    message: "跌倒不是結束，是重新站起來的開始。",
    deep: "你已經跌倒過很多次，但每一次都還是站了起來，這本身就是一種力量。",
    reminder: "你不需要立刻好起來，慢慢站穩就好。",
    action: "今天，為自己做一件能重新累積信心的小事。",
    healing: "你站起來的樣子，比你想像中更堅強。" },
  { id: 14, deck: "courage", name: "微小的勇敢", keywords: ["行動", "踏出一步", "累積"],
    message: "不用一次很勇敢，一點點就好。",
    deep: "改變不需要驚天動地，很多時候只是一個小小的決定，就足夠開始。",
    reminder: "小小的勇敢，也是勇敢。",
    action: "今天做一件小小但需要一點勇氣的事。",
    healing: "每一個微小的勇敢，都在為你鋪路。" },

  { id: 15, deck: "transform", name: "蛻變", keywords: ["成長", "轉化", "蛻去"],
    message: "你正在蛻去一層舊的自己。",
    deep: "改變的過程常常不舒服，因為你正在放下熟悉，走向還不確定的自己。",
    reminder: "不舒服不代表方向錯了。",
    action: "寫下一個你正在告別的舊習慣或想法。",
    healing: "蛻變之後的你，會更靠近真實的自己。" },
  { id: 16, deck: "transform", name: "重新開始", keywords: ["新頁", "勇氣", "釋懷"],
    message: "每一天，都是重新開始的機會。",
    deep: "你不需要等到「準備好了」才開始，很多時候，開始本身就是準備的一部分。",
    reminder: "過去沒做好的，不代表現在不能重來。",
    action: "今天，為自己開啟一個新的小習慣。",
    healing: "重新開始，不需要完美的起點。" },
  { id: 17, deck: "transform", name: "破繭", keywords: ["突破", "蛻變", "自由"],
    message: "你正在經歷的困難，也許正是破繭的過程。",
    deep: "繭中的掙扎看似痛苦，卻是讓翅膀變得有力的必經之路。",
    reminder: "你現在的辛苦，不會白費。",
    action: "今天，對正在經歷的困難，多一點耐心。",
    healing: "破繭之後，你會看見更寬廣的自己。" },

  { id: 18, deck: "abundance", name: "豐盛", keywords: ["感謝", "值得", "流動"],
    message: "你值得擁有美好的事物。",
    deep: "匱乏感常常不是因為擁有得不夠，而是忘了看見自己已經擁有的。",
    reminder: "豐盛，從相信自己值得開始。",
    action: "寫下三件你今天感謝擁有的事物。",
    healing: "當你願意看見豐盛，豐盛就會慢慢靠近。" },
  { id: 19, deck: "abundance", name: "相信自己值得", keywords: ["自我價值", "接受", "值得"],
    message: "好的事情發生時，請允許自己好好接受。",
    deep: "你可能習慣把好事推開，覺得自己配不上。但你值得的，不需要用辛苦來交換。",
    reminder: "不需要辛苦，才能值得被善待。",
    action: "今天，坦然接受一句稱讚或一份好意。",
    healing: "你值得，不需要理由。" },
  { id: 20, deck: "abundance", name: "感謝已擁有", keywords: ["知足", "當下", "珍惜"],
    message: "回頭看看，你已經擁有的，比想像中多。",
    deep: "追求更多沒有錯，但別忘了停下來，感謝已經在身邊的美好。",
    reminder: "擁有的，也值得被好好珍惜。",
    action: "對身邊一件已經擁有的事物，說一聲謝謝。",
    healing: "感謝，是豐盛最溫柔的開始。" },

  { id: 21, deck: "release", name: "放手", keywords: ["釋懷", "接受", "自由"],
    message: "有些離開，不是失去，而是讓新的可能進來。",
    deep: "緊握著不放，有時候是因為害怕空出來的位置會很空。但空間，也是新事物進來的入口。",
    reminder: "放手，不是輸，是給自己自由。",
    action: "今天，練習對一件事說「就這樣吧」。",
    healing: "放手之後，你會發現雙手是空的，但心是輕的。" },
  { id: 22, deck: "release", name: "原諒自己", keywords: ["自我和解", "接納", "放過"],
    message: "你已經很努力了，可以原諒自己了。",
    deep: "你一直在為過去的選擇自責，但當時的你，已經用當時所擁有的做出最好的決定。",
    reminder: "你不需要一直懲罰過去的自己。",
    action: "對過去的自己說一句：「你已經做得很好了。」",
    healing: "原諒自己，是療癒的開始。" },
  { id: 23, deck: "release", name: "不再等待", keywords: ["主動", "放下期待", "前進"],
    message: "有些答案，不會來了，而你可以先往前走。",
    deep: "你可能一直在等一個回應、一個道歉、一個結果，但等待本身，也在消耗你。",
    reminder: "你不需要等到對方準備好，才能往前走。",
    action: "今天，為自己做一個不再等待的小決定。",
    healing: "你往前走的樣子，比等待更有力量。" },
  { id: 24, deck: "release", name: "清空", keywords: ["整理", "釋放", "輕盈"],
    message: "心裡也需要偶爾清空一下。",
    deep: "堆積太多情緒和責任，會讓你忘了自己真正需要什麼。清空，是為了騰出空間給重要的事。",
    reminder: "清空不是放棄，是重新整理。",
    action: "今天，整理一件讓你心累的雜事或情緒。",
    healing: "清空之後，才有空間裝進新的東西。" },

  { id: 25, deck: "universe", name: "訊息", keywords: ["直覺", "線索", "留意"],
    message: "最近有沒有一件事，一直在你心裡出現？",
    deep: "有時候答案早就出現了，只是你還沒準備好承認。試著多留意那個反覆出現的念頭。",
    reminder: "你的直覺，值得被認真對待。",
    action: "今天，留意一個反覆出現在腦海裡的念頭。",
    healing: "訊息，往往藏在你已經知道的地方。" },
  { id: 26, deck: "universe", name: "時機未到", keywords: ["等待", "信任", "節奏"],
    message: "不是不會發生，只是時機還沒到。",
    deep: "你可能很努力想加快腳步，但有些事，需要時間醞釀才會成熟。",
    reminder: "慢，不代表停滯不前。",
    action: "今天，對還沒有結果的事情，多一點耐心。",
    healing: "時機到了，一切自然會發生。" },
  { id: 27, deck: "universe", name: "順流", keywords: ["放鬆", "信任", "自然"],
    message: "有時候，不用逆流而上，順著走也可以。",
    deep: "你花了很多力氣對抗現況，但也許現在最需要的，是先順著流動的方向走一段。",
    reminder: "順流，不是放棄努力，是換一種前進的方式。",
    action: "今天，對一件一直在抗拒的事，試著先接受它。",
    healing: "順著流走，你會發現更省力的路。" },

  { id: 28, deck: "elder", name: "你已經很好了", keywords: ["肯定", "安心", "被愛"],
    message: "孩子，你已經做得很好了。",
    deep: "你總是對自己太嚴格，覺得還不夠好。但在我看來，你走到今天，已經很不容易了。",
    reminder: "不用一直證明自己，你本來就值得被愛。",
    action: "今天，對自己說一句：「我已經很好了。」",
    healing: "不要什麼事情都自己撐，累了就休息一下。" },
  { id: 29, deck: "elder", name: "慢慢來", keywords: ["耐心", "不急", "陪伴"],
    message: "慢慢來，人生不用急。",
    deep: "你急著想把事情做好、想快點成長，但有些事情，就是需要時間慢慢走。",
    reminder: "你不需要跟別人比速度。",
    action: "今天，允許自己把一件事做得慢一點。",
    healing: "慢慢來，我會在這裡陪著你。" },
  { id: 30, deck: "elder", name: "有人記得你", keywords: ["連結", "溫暖", "牽掛"],
    message: "不管你走到哪裡，都有人記得你、牽掛你。",
    deep: "即使有時候覺得孤單，也不代表沒有人在乎你，只是你暫時看不見而已。",
    reminder: "你並不孤單。",
    action: "今天，想起一個一直記得你、支持你的人。",
    healing: "有人一直愛著你，即使你看不見。" },
  { id: 31, deck: "elder", name: "休息一下", keywords: ["休息", "照顧自己", "放鬆"],
    message: "累了，就休息一下，沒關係的。",
    deep: "你不需要一直往前衝，才算是在好好生活。休息，也是照顧自己的方式。",
    reminder: "休息不是懶惰，是為了走更長遠的路。",
    action: "今天，給自己安排一段什麼都不做的時間。",
    healing: "你已經做得很好了，休息一下吧。" },
];
const cardById = (id) => CARDS.find((c) => c.id === id);

/* 舊紀錄存的是卡名（e.card），新紀錄存 id（e.cardId），兩種都要讀得出來 */
function entryCard(entry) {
  if (!entry) return null;
  if (entry.cardId != null) return cardById(entry.cardId) || null;
  if (entry.card) return CARDS.find((c) => c.name === entry.card) || null;
  return null;
}
function entryCardName(entry) {
  const c = entryCard(entry);
  return c ? c.name : (entry?.card || "");
}

const COMPANIONS = [
  { key: "sis", emoji: "🌷", name: "溫柔姐姐", tone: "溫暖、親近，會用「呀」「唷」這樣的語尾" },
  { key: "sunny", emoji: "☀️", name: "陽光朋友", tone: "輕鬆、鼓勵，像多年好友" },
  { key: "moon", emoji: "🌙", name: "月光療癒師", tone: "安靜、詩意，說話比較慢" },
  { key: "elder", emoji: "🧸", name: "溫暖長輩", tone: "像家人一樣關心你，語氣慈祥" },
  { key: "cosmos", emoji: "✨", name: "宇宙指引者", tone: "溫柔而有智慧，帶一點神秘感" },
];

const DAILY_QUOTES = [
  "你不需要在今天，把人生所有問題都解決。",
  "允許自己慢慢來，這也是一種前進。",
  "你已經比昨天，更懂得照顧自己一點點了。",
  "不是所有的傷口都需要被說明，才值得被溫柔對待。",
  "今天，只要好好把自己帶到明天就好。",
  "你值得被善待，包括被自己善待。",
  "有時候，什麼都不做，也是一種休息的勇氣。",
  "你不需要成為誰，你只需要成為自己。",
  "累的時候，先停下來，不代表你放棄了。",
  "你已經走了很遠，回頭看看，也給自己一點掌聲。",
];

const GOODNIGHT_LINES = [
  "今天辛苦了，把還沒放下的，先交給夜晚保管。",
  "晚安，願你今夜的夢，比白天更溫柔。",
  "你已經很努力地過完這一天了，好好休息。",
  "不用想明天的事，此刻只需要安心睡去。",
  "願你被溫柔包圍，帶著輕一點的心入睡。",
];

const SOUND_OPTIONS = [
  { key: "rain", label: "雨聲", emoji: "🌧️" },
  { key: "waves", label: "海浪", emoji: "🌊" },
  { key: "forest", label: "森林", emoji: "🌲" },
  { key: "insects", label: "夜晚蟲鳴", emoji: "🦗" },
];

/* ============================================================
   小工具
   ============================================================ */
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const pickRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];

/* Fisher-Yates 洗牌：每一種排列的機率相等。
   原本的 sort(() => Math.random() - 0.5) 分布不均，某些卡會明顯偏多。 */
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* excludeIds：最近抽過的卡。若排除後不夠張數，才放寬回完整牌池。 */
function drawUnique(pool, count, excludeIds = []) {
  const fresh = pool.filter((c) => !excludeIds.includes(c.id));
  const source = fresh.length >= count ? fresh : pool;
  return shuffle(source).slice(0, count);
}

function poolForDeck(deckKey) {
  if (!deckKey || deckKey === "all") return CARDS;
  return CARDS.filter((c) => c.deck === deckKey);
}

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")}`;
}

/* 以「距離 epoch 的天數」當索引，每天換一句且會走完整輪。
   原本用 getDate() 取模，會讓 1 號與 11、21、31 號拿到同一句。 */
function dailyIndex(len) {
  const d = new Date();
  const localMidnight = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  return Math.floor(localMidnight / 86400000) % len;
}

/* 危機訊號：命中時不套用任何陪伴話術，直接給真人資源。
   這一段必須跑在所有其他判斷之前。 */
const CRISIS_RE = new RegExp(
  [
    // 直述
    "不想活", "活不下去", "不想再活", "活[著着][沒没]意[義义]", "人生[沒没]意[義义]",
    "自[殺杀]", "[輕轻]生", "[尋寻]短", "想不[開开]",
    "想死", "去死", "一了百了", "了[結结]自己", "[結结]束自己", "[結结]束一切", "[結结]束生命",
    // 自傷
    "[傷伤]害自己", "弄[傷伤]自己", "自[殘残]", "割腕", "割自己", "跳[樓楼]",
    // 消失／退場
    "想消失", "消失比[較较]好", "不在了比[較较]好",
    "[沒没]有我[會会]比[較较]好", "世界[沒没]有我",
    // 撐不住（不加「了」也算）
    "[撐撑]不下去", "不想再[撐撑]",
    "[沒没]有活下去的理由",
  ].join("|")
);

const CRISIS_REPLY =
  "我很在意你剛剛說的話，也謝謝你願意說出口。\n\n" +
  "這件事我沒有能力好好接住，但有人可以，而且現在就找得到：\n" +
  "・台灣　1925 安心專線（24 小時免付費）\n" +
  "・台灣　1995 生命線\n" +
  "・新加坡　SOS 1767\n" +
  "・香港　撒瑪利亞會 2896 0000\n\n" +
  "如果現在就有危險，請直接撥打當地急救電話。也可以先告訴身邊任何一個你信任的人——不用解釋得很完整，說「我現在很不好」就夠了。";

/* 離線備援回覆：主線是 fetchReply() 的真實模型呼叫，這裡只在請求失敗／逾時時頂上。
   純關鍵字比對，語氣固定，不具備理解能力，所以介面上必須明講這是離線回覆。 */
function craftReply(companionKey, userText, ctx) {
  const c = COMPANIONS.find((x) => x.key === companionKey) || COMPANIONS[0];
  const text = userText || "";
  let core = "";

  if (CRISIS_RE.test(text)) return CRISIS_REPLY;

  if (/累|疲憊|撐不住|好累/.test(text)) {
    core = "嗯，我聽見了。你好像已經撐了一段時間。如果現在什麼都不用解決，你最想先把哪一件事情放下？";
  } else if (/難過|委屈|哭|傷心|想哭/.test(text)) {
    core = "這樣的感覺一定不好受吧。你不需要馬上好起來，先讓自己被這份難過陪一下也可以。";
  } else if (/生氣|煩|討厭|受不了/.test(text)) {
    core = "聽起來這件事真的讓你很不舒服。生氣也是一種需要被聽見的情緒，你想多說一點是什麼讓你這麼在意嗎？";
  } else if (/開心|謝謝|好多了|喜歡/.test(text)) {
    core = "聽到這個我也替你感到開心。這份好心情，值得被好好收下。";
  } else if (/\?|？|該怎麼辦|怎麼辦/.test(text)) {
    core = "這個問題我沒辦法替你決定，但我可以陪你一起想想：如果拿掉「應該」，你自己內心比較想要的是什麼？";
  } else if (text.trim().length === 0) {
    core = "我在這裡，準備好的時候，想說什麼都可以。";
  } else {
    core = "謝謝你願意告訴我這些。這些感受都是真實的，也都值得被好好放著，不用急著處理。";
  }

  if (ctx?.card) {
    core += ` 對了，你今天抽到的「${ctx.card.name}」，或許也在對你說：${ctx.card.reminder}`;
  }

  const wrap = {
    sis: (s) => `${s}，好嗎？`,
    sunny: (s) => `嘿，${s}`,
    moon: (s) => `${s}……慢慢來，我在這裡陪你。`,
    elder: (s) => `孩子，${s}`,
    cosmos: (s) => `${s}`,
  };
  return (wrap[c.key] || ((s) => s))(core);
}

/* ============================================================
   Canvas 分享圖（9:16）
   ============================================================ */
function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight) {
  const chars = text.split("");
  let line = "";
  let curY = y;
  for (let i = 0; i < chars.length; i++) {
    const test = line + chars[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, curY);
      line = chars[i];
      curY += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, curY);
  return curY;
}

async function generateShareImage(card) {
  // 字體還沒下載完就畫，canvas 會 fallback 成系統預設字
  try { await document.fonts?.ready; } catch (e) { /* 不支援就直接畫 */ }

  const W = 720, H = 1280;
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d");
  const deck = deckByKey(card.deck);

  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, deck.from);
  grad.addColorStop(1, deck.to);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // soft dots (stardust)
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  for (let i = 0; i < 60; i++) {
    const x = Math.random() * W, y = Math.random() * H * 0.6, r = Math.random() * 1.8 + 0.4;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }

  // card frame
  ctx.strokeStyle = "rgba(69,58,50,0.35)";
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 90, W - 96, H - 260);

  ctx.textAlign = "center";
  ctx.fillStyle = C.ink;
  ctx.font = "300 32px 'Noto Sans TC', sans-serif";
  ctx.fillText("今日牌卡", W / 2, 200);

  ctx.font = "700 76px 'Noto Serif TC', serif";
  ctx.fillText(card.name, W / 2, 320);

  ctx.font = "400 30px 'Noto Sans TC', sans-serif";
  ctx.textAlign = "left";
  wrapCanvasText(ctx, `「${card.healing}」`, 96, 460, W - 192, 48);

  ctx.textAlign = "center";
  ctx.font = "500 30px 'Noto Serif TC', serif";
  ctx.fillStyle = C.ink;
  ctx.fillText("心之語", W / 2, H - 130);
  ctx.font = "300 22px 'Noto Sans TC', sans-serif";
  ctx.fillStyle = C.brownSoft;
  ctx.fillText("每天，留一點時間給自己。", W / 2, H - 90);

  return canvas.toDataURL("image/png");
}

function downloadDataUrl(dataUrl, filename) {
  const a = document.createElement("a");
  a.href = dataUrl; a.download = filename;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
}

/* 統一入口：產圖是非同步的，失敗時要讓使用者知道 */
async function saveShareImage(card, filename, onError) {
  try {
    const url = await generateShareImage(card);
    downloadDataUrl(url, filename);
  } catch (e) {
    onError && onError("圖片產生失敗，請再試一次");
  }
}

/* ============================================================
   共用 UI 元件
   ============================================================ */
function Stardust() {
  const dots = useRef(
    Array.from({ length: 26 }, () => ({
      left: Math.random() * 100, top: Math.random() * 100,
      size: Math.random() * 2.4 + 0.6, delay: Math.random() * 6,
      dur: Math.random() * 5 + 5,
    }))
  ).current;
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
      {dots.map((d, i) => (
        <div key={i} className="twinkle" style={{
          position: "absolute", left: `${d.left}%`, top: `${d.top}%`,
          width: d.size, height: d.size, borderRadius: "50%",
          background: "rgba(255,255,255,0.85)",
          animationDelay: `${d.delay}s`, animationDuration: `${d.dur}s`,
        }} />
      ))}
    </div>
  );
}

function SectionTitle({ eyebrow, title, night }) {
  return (
    <div style={{ marginBottom: 18 }}>
      {eyebrow && (
        <div style={{ fontFamily: FONT_BODY, fontSize: 12, letterSpacing: 3, color: night ? C.gold : C.goldDeep, marginBottom: 6 }}>
          {eyebrow}
        </div>
      )}
      <div style={{ fontFamily: FONT_DISPLAY, fontSize: 24, color: night ? "#F2EDE6" : C.ink, fontWeight: 600 }}>{title}</div>
    </div>
  );
}

function PrimaryButton({ children, onClick, disabled, style, ...rest }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="press"
      {...rest}
      style={{
        fontFamily: FONT_BODY, border: "none", cursor: disabled ? "default" : "pointer",
        opacity: disabled ? 0.5 : 1,
        padding: "14px 26px", borderRadius: 999, fontSize: 15, letterSpacing: 1,
        background: `linear-gradient(135deg, ${C.goldDeep}, ${C.gold})`,
        color: "#fff", boxShadow: "0 8px 24px rgba(203,163,95,0.35)",
        ...style,
      }}
    >
      {children}
    </button>
  );
}

function GhostButton({ children, onClick, style, ...rest }) {
  return (
    <button type="button" onClick={onClick} className="press" {...rest} style={{
      fontFamily: FONT_BODY, border: `1px solid ${C.brownSoft}55`, background: "transparent",
      color: C.brown, borderRadius: 999, padding: "10px 20px", fontSize: 13.5, cursor: "pointer", ...style,
    }}>
      {children}
    </button>
  );
}

/* ============================================================
   牌卡視覺
   ============================================================ */
function CardFace({ card, flipped, stage }) {
  const deck = card ? deckByKey(card.deck) : DECKS[0];
  // 徑向漸層讓牌背中心偏上的位置微微發亮，比線性漸層更像有光源
  const backGrad = `radial-gradient(circle at 50% 30%, ${C.night} 0%, ${C.nightDeep} 100%)`;
  const frontGrad = card ? `linear-gradient(145deg, ${deck.from} 0%, ${deck.to} 100%)` : backGrad;
  const focusing = stage === "breathe" || stage === "focus";

  return (
    <div style={{ perspective: 1200, width: 220, height: 340, margin: "0 auto" }}>
      <div
        style={{
          position: "relative", width: "100%", height: "100%", transformStyle: "preserve-3d",
          transition: "transform 0.9s cubic-bezier(.4,.2,.2,1)",
          transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
          animation: focusing ? "floatCard 3.4s ease-in-out infinite" : "none",
        }}
      >
        {/* 牌背 */}
        <div style={{
          position: "absolute", inset: 0, borderRadius: 24, backfaceVisibility: "hidden",
          background: backGrad,
          // 儀式進行中換成偏紫的光暈，讓「正在醞釀」有視覺回饋
          boxShadow: focusing
            ? "0 20px 50px rgba(183,163,209,0.4)"
            : "0 18px 40px rgba(22,19,39,0.35)",
          transition: "box-shadow 0.6s ease",
          display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden",
          border: `1.5px solid ${C.gold}80`,
          // outlineOffset 為負值＝在邊框內再描一道細線，做出雙框的燙金感
          outline: "1px solid rgba(255,255,255,0.15)",
          outlineOffset: "-6px",
        }}>
          <Stardust />
          <div style={{
            width: 85, height: 85, borderRadius: "50%",
            border: `1px solid ${C.gold}59`,
            display: "flex", alignItems: "center", justifyContent: "center",
            background: "rgba(255,255,255,0.03)",
            boxShadow: `inset 0 0 15px ${C.gold}1A`,
          }}>
            <span style={{ fontSize: 36, opacity: 0.9, filter: `drop-shadow(0 0 10px ${C.gold}99)` }}>🌙</span>
          </div>
          <div style={{
            position: "absolute", bottom: 24, color: "rgba(242,237,230,0.85)",
            fontFamily: FONT_DISPLAY, fontSize: 13, letterSpacing: 6,
          }}>
            心 之 語
          </div>
        </div>

        {/* 牌面 */}
        <div style={{
          position: "absolute", inset: 0, borderRadius: 24, backfaceVisibility: "hidden",
          transform: "rotateY(180deg)", background: frontGrad,
          boxShadow: "0 20px 45px rgba(69,58,50,0.18)",
          border: "1.5px solid rgba(255,255,255,0.7)",
          outline: `1px solid ${C.goldDeep}40`,
          outlineOffset: "-6px",
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 18,
        }}>
          {card && (
            <>
              <div style={{ fontSize: 36, marginBottom: 12, filter: "drop-shadow(0 4px 12px rgba(0,0,0,0.08))" }}>
                {deck.emoji}
              </div>
              <div style={{
                fontFamily: FONT_DISPLAY, fontSize: 26, color: C.ink, fontWeight: 700,
                textAlign: "center", letterSpacing: 1.5, lineHeight: 1.35,
              }}>
                {card.name}
              </div>
              <div style={{
                marginTop: 12, fontFamily: FONT_BODY, fontSize: 11.5, letterSpacing: 1,
                color: C.brownSoft, textAlign: "center", lineHeight: 1.7, opacity: 0.95,
              }}>
                {card.keywords.join(" · ")}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   抽卡儀式舞台
   ============================================================ */
function RitualStage({ mode, deckKey, question, setQuestion, onComplete, recentIds = [] }) {
  const [stage, setStage] = useState("idle"); // idle, dimming, breathe, focus, flipping, revealed
  const [result, setResult] = useState(null); // card or [cards]
  const runningRef = useRef(false);

  const runRitual = async () => {
    if (runningRef.current) return; // 防連點重複觸發整套動畫
    if (mode === "question" && !question.trim()) return;
    runningRef.current = true;
    setResult(null);
    setStage("dimming");
    await sleep(500);
    setStage("breathe");
    await sleep(1500);
    setStage("focus");
    await sleep(1500);
    setStage("flipping");
    await sleep(700);

    let drawn;
    const pool = poolForDeck(deckKey);
    if (mode === "triple") drawn = drawUnique(pool.length >= 3 ? pool : CARDS, 3, recentIds);
    else drawn = drawUnique(pool, 1, recentIds)[0];

    setResult(drawn);
    await sleep(500);
    setStage("revealed");
    runningRef.current = false;
    onComplete && onComplete(drawn);
  };

  const stageText = {
    idle: null,
    dimming: null,
    breathe: "深呼吸……",
    focus: "想著你現在最在意的事情",
    flipping: null,
    revealed: null,
  }[stage];

  const singleCard = mode !== "triple" ? result : null;

  return (
    <div style={{ position: "relative", minHeight: 420 }}>
      <div style={{ position: "relative", zIndex: 2 }}>
        {mode === "question" && stage === "idle" && (
          <div style={{ marginBottom: 22 }}>
            <div style={{ fontFamily: FONT_DISPLAY, fontSize: 16, color: C.ink, marginBottom: 10 }}>
              今天，你最想問什麼？
            </div>
            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="例如：我最近是不是該換工作？"
              rows={3}
              aria-label="你想問的問題"
              style={{
                width: "100%", borderRadius: 16, border: `1px solid ${C.brownSoft}44`,
                padding: 14, fontFamily: FONT_BODY, fontSize: 16, color: C.ink,
                background: "rgba(255,255,255,0.7)", resize: "none", outline: "none",
              }}
            />
          </div>
        )}

        {mode === "triple" && stage === "revealed" && Array.isArray(result) ? (
          <div style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" }}>
            {result.map((c, i) => (
              <div key={c.id} style={{ transform: "scale(0.72)", marginTop: -50 }}>
                <CardFace card={c} flipped stage="revealed" />
              </div>
            ))}
          </div>
        ) : (
          <CardFace card={singleCard} flipped={stage === "revealed" || (mode === "triple" && stage === "flipping")} stage={stage} />
        )}

        {stageText && (
          <div style={{
            // 原本是白字，因為壓在深色遮罩上；遮罩拿掉後要換成深色才看得見
            textAlign: "center", marginTop: 22, fontFamily: FONT_DISPLAY, color: C.brownSoft,
            fontSize: 17, letterSpacing: 2, animation: "fadeIn 0.8s ease",
          }}>
            {stageText}
          </div>
        )}

        {stage === "idle" && (
          <div style={{ textAlign: "center", marginTop: 26 }}>
            <PrimaryButton onClick={runRitual} disabled={mode === "question" && !question.trim()}>
              開始抽卡
            </PrimaryButton>
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================
   牌卡詳解
   ============================================================ */
function CardDetail({ card, onChat, onShare, extraTop }) {
  const deck = deckByKey(card.deck);
  return (
    <div style={{
      background: "rgba(255,255,255,0.75)", borderRadius: 24, padding: 22,
      border: "1px solid rgba(255,255,255,0.6)", boxShadow: "0 10px 30px rgba(74,59,51,0.08)",
      animation: "fadeIn 0.6s ease",
    }}>
      {extraTop}
      <div style={{ fontSize: 12, color: C.goldDeep, letterSpacing: 2, marginBottom: 4 }}>{deck.emoji} {deck.name}</div>
      <div style={{ fontFamily: FONT_DISPLAY, fontSize: 24, color: C.ink, fontWeight: 700, marginBottom: 8 }}>{card.name}</div>
      <div style={{ fontSize: 12, color: C.brownSoft, marginBottom: 14 }}>{card.keywords.join(" · ")}</div>

      <p style={{ fontFamily: FONT_DISPLAY, fontSize: 16, color: C.ink, lineHeight: 1.9, marginBottom: 14 }}>
        「{card.message}」
      </p>
      <div style={{ fontSize: 13.5, color: C.brownSoft, lineHeight: 1.9, marginBottom: 14 }}>{card.deep}</div>

      <div style={{ background: C.creamDeep, borderRadius: 14, padding: 14, marginBottom: 10 }}>
        <div style={{ fontSize: 11.5, color: C.goldDeep, marginBottom: 4 }}>今日提醒</div>
        <div style={{ fontSize: 13.5, color: C.ink }}>{card.reminder}</div>
      </div>
      <div style={{ background: C.creamDeep, borderRadius: 14, padding: 14, marginBottom: 18 }}>
        <div style={{ fontSize: 11.5, color: C.goldDeep, marginBottom: 4 }}>行動建議</div>
        <div style={{ fontSize: 13.5, color: C.ink }}>{card.action}</div>
      </div>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <PrimaryButton onClick={() => onChat(card)} style={{ flex: 1 }}>想跟我聊聊嗎</PrimaryButton>
        <GhostButton onClick={() => onShare(card)}>
          <span style={{ display: "flex", alignItems: "center", gap: 6 }}><Share2 size={14} /> 分享</span>
        </GhostButton>
      </div>
    </div>
  );
}

/* ============================================================
   AI 陪伴聊天
   ============================================================ */
const CHAT_MODEL = "claude-sonnet-4-6";

function buildSystemPrompt(companionKey, ctx) {
  const c = COMPANIONS.find((x) => x.key === companionKey) || COMPANIONS[0];
  let s = `你是療癒牌卡 App「心之語」裡的陪伴角色「${c.name}」，語氣特質：${c.tone}。

請遵守：
- 一律使用繁體中文，語氣自然口語，不要書面腔或翻譯腔。
- 每次回覆控制在 2 到 4 句，不要長篇大論。
- 你的任務是陪伴與傾聽，不是解決問題。除非對方明確要求，不要急著給建議或列步驟。
- 不要說教，不要講空泛的正能量話術，不要把對方的話換句話說再丟回去。
- 不做任何心理診斷，不評斷對錯。
- 每則回覆最多問一個問題，也可以完全不問。
- 你不是專業諮商人員，不要假裝是。`;

  if (ctx?.card) {
    s += `

對方剛抽到的牌卡是「${ctx.card.name}」，牌卡訊息：${ctx.card.message} 牌卡提醒：${ctx.card.reminder}
如果對話中自然帶到可以呼應，但不要每一句都提牌卡。`;
  }
  if (ctx?.question) {
    s += `

對方抽卡時問的問題是：「${ctx.question}」`;
  }
  return s;
}

async function fetchReply(companionKey, history, ctx, signal) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal,
    body: JSON.stringify({
      model: CHAT_MODEL,
      max_tokens: 1000,
      system: buildSystemPrompt(companionKey, ctx),
      // 只帶最近 20 則，對話很長時不會無限膨脹
      messages: history.slice(-20).map((m) => ({
        role: m.role === "user" ? "user" : "assistant",
        content: m.text,
      })),
    }),
  });
  if (!res.ok) throw new Error(`API ${res.status}`);
  const data = await res.json();
  const text = (data.content || [])
    .map((b) => (b.type === "text" ? b.text : ""))
    .join("")
    .trim();
  if (!text) throw new Error("empty reply");
  return text;
}

function ChatPanel({ companion, setCompanion, messages, setMessages, ctx, onReset }) {
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [degraded, setDegraded] = useState(false); // 連線失敗過，目前是本地回覆
  const endRef = useRef(null);
  const abortRef = useRef(null);
  const mountedRef = useRef(true);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, typing]);
  useEffect(() => () => {
    mountedRef.current = false;
    abortRef.current?.abort(); // 元件卸載就中止還在飛的請求
  }, []);

  const send = async () => {
    const text = input.trim();
    if (!text || typing) return;

    const nextHistory = [...messages, { role: "user", text }];
    setMessages(nextHistory);
    setInput("");

    /* 危機攔截必須在呼叫模型之前：本地比對是同步的、一定會執行，
       網路請求則可能失敗或逾時，而那正是最不能出錯的時刻。 */
    if (CRISIS_RE.test(text)) {
      setMessages((m) => [...m, { role: "ai", text: CRISIS_REPLY }]);
      return;
    }

    setTyping(true);
    abortRef.current = new AbortController();

    /* 沒有逾時的話，請求一旦懸著就會永遠停在「正在回覆……」。
       逾時同樣是 abort，所以要用旗標跟「元件卸載」的 abort 區分開來。 */
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      abortRef.current?.abort();
    }, 30000);

    try {
      const reply = await fetchReply(companion, nextHistory, ctx, abortRef.current.signal);
      if (!mountedRef.current) return;
      setMessages((m) => [...m, { role: "ai", text: reply }]);
      setDegraded(false);
    } catch (e) {
      if (!mountedRef.current) return;
      if (e.name === "AbortError" && !timedOut) return; // 使用者離開畫面，不用補訊息
      // 退回本地備援回覆，至少不會卡在「正在回覆……」不動
      setMessages((m) => [...m, { role: "ai", text: craftReply(companion, text, ctx) }]);
      setDegraded(true);
    } finally {
      clearTimeout(timer);
      if (mountedRef.current) setTyping(false);
    }
  };

  /* 換人等於換一段語氣，舊對話留著會很錯亂；但已經聊過就先問一聲，
     不能像原本那樣一按就把心事清光 */
  const switchCompanion = () => {
    if (messages.length > 0) {
      const ok = window.confirm("換一位陪伴者會重新開始對話，這次聊的內容不會保留。要繼續嗎？");
      if (!ok) return;
    }
    onReset ? onReset() : setCompanion(null);
  };

  if (!companion) {
    return (
      <div style={{ padding: 4 }}>
        <div style={{ fontFamily: FONT_DISPLAY, fontSize: 17, color: C.ink, marginBottom: 14 }}>
          想找誰陪你聊聊？
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {COMPANIONS.map((c) => (
            <button key={c.key} type="button" onClick={() => setCompanion(c.key)} className="press"
              aria-label={`選擇 ${c.name}`} style={{
              border: `1px solid ${C.brownSoft}33`, background: "rgba(255,255,255,0.7)",
              borderRadius: 18, padding: "16px 10px", cursor: "pointer", textAlign: "center",
            }}>
              <div style={{ fontSize: 26 }}>{c.emoji}</div>
              <div style={{ fontFamily: FONT_BODY, fontSize: 13.5, color: C.ink, marginTop: 6 }}>{c.name}</div>
              <div style={{ fontSize: 10.5, color: C.brownSoft, marginTop: 4 }}>{c.tone}</div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const c = COMPANIONS.find((x) => x.key === companion);
  return (
    <div style={{ display: "flex", flexDirection: "column", height: 430 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
        <div style={{ fontSize: 22 }}>{c.emoji}</div>
        <div style={{ fontFamily: FONT_BODY, fontSize: 14, color: C.ink }}>{c.name}</div>
        <button type="button" onClick={switchCompanion} style={{ marginLeft: "auto", background: "none", border: "none", color: C.brownSoft, fontSize: 12, cursor: "pointer" }}>換一位</button>
      </div>
      <div style={{ flex: 1, overflowY: "auto", padding: "4px 2px" }}>
        {messages.length === 0 && (
          <div style={{ fontSize: 13, color: C.brownSoft, textAlign: "center", marginTop: 40 }}>
            {craftReply(companion, "", ctx)}
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} style={{
            display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start", marginBottom: 10,
          }}>
            <div style={{
              maxWidth: "78%", padding: "10px 14px", borderRadius: 16, fontSize: 13.5, lineHeight: 1.6,
              whiteSpace: "pre-line", // 危機回覆含換行的資源清單需要保留斷行
              background: m.role === "user" ? C.goldDeep : "rgba(255,255,255,0.85)",
              color: m.role === "user" ? "#fff" : C.ink,
              borderBottomRightRadius: m.role === "user" ? 4 : 16,
              borderBottomLeftRadius: m.role === "user" ? 16 : 4,
            }}>
              {m.text}
            </div>
          </div>
        ))}
        {typing && (
          <div style={{ fontSize: 12, color: C.brownSoft, padding: "4px 6px" }} aria-live="polite">
            {c.name}正在回覆……
          </div>
        )}
        <div ref={endRef} />
      </div>

      <div style={{ fontSize: 10.5, color: C.brownSoft, textAlign: "center", padding: "6px 0 2px", lineHeight: 1.6 }}>
        {degraded
          ? "連線不上，現在是離線的預設回覆，不是即時聽懂你的話。這不是專業諮商，心裡真的不舒服時請找信任的人或專業人員談談。"
          : "這裡不是專業諮商。心裡真的很不舒服時，請找信任的人或專業人員談談。"}
      </div>
      <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            // 注音／拼音組字中的 Enter 是選字，不能當成送出
            if (e.key === "Enter" && !e.nativeEvent.isComposing) send();
          }}
          placeholder="想說什麼都可以……"
          aria-label="輸入訊息"
          style={{
            flex: 1, border: `1px solid ${C.brownSoft}44`, borderRadius: 999, padding: "10px 16px",
            fontSize: 16, outline: "none", background: "rgba(255,255,255,0.8)",
          }}
        />
        <button type="button" onClick={send} aria-label="送出訊息" className="press" style={{
          width: 40, height: 40, borderRadius: "50%", border: "none",
          background: C.goldDeep, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer",
        }}>
          <Send size={16} />
        </button>
      </div>
    </div>
  );
}

/* ============================================================
   主要畫面：今日
   ============================================================ */
function TodayScreen({ mood, setMood, onGoDraw, favorites, toggleFavorite, onShareQuote }) {
  const quote = DAILY_QUOTES[dailyIndex(DAILY_QUOTES.length)];
  const rec = mood ? MOOD_RECOMMEND[mood] : null;
  const isFav = favorites.includes(quote);

  return (
    <div>
      <div style={{ textAlign: "center", marginTop: 6, marginBottom: 28 }}>
        <div style={{ fontFamily: FONT_DISPLAY, fontSize: 26, color: C.ink, marginBottom: 10 }}>
          今天的你，還好嗎？
        </div>
        <div style={{ fontFamily: FONT_BODY, fontSize: 13.5, color: C.brownSoft, lineHeight: 1.9 }}>
          不用急著解決所有事情，<br />先給自己三分鐘。
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, marginBottom: 20 }}>
        {MOODS.map((m) => (
          <button key={m.key} type="button" onClick={() => setMood(m.key)} className="press"
            aria-pressed={mood === m.key} aria-label={m.label} style={{
            border: mood === m.key ? `1.5px solid ${C.goldDeep}` : "1px solid rgba(74,59,51,0.15)",
            background: mood === m.key ? "rgba(232,201,141,0.25)" : "rgba(255,255,255,0.6)",
            borderRadius: 16, padding: "12px 4px", cursor: "pointer", textAlign: "center",
          }}>
            <div style={{ fontSize: 22 }}>{m.emoji}</div>
            <div style={{ fontSize: 11, color: C.ink, marginTop: 4, fontFamily: FONT_BODY }}>{m.label}</div>
          </button>
        ))}
      </div>

      {rec && (
        <div style={{
          background: "rgba(255,255,255,0.75)", borderRadius: 20, padding: 18, marginBottom: 22,
          animation: "fadeIn 0.5s ease", border: "1px solid rgba(255,255,255,0.6)",
        }}>
          <div style={{ fontSize: 12, color: C.goldDeep, marginBottom: 6 }}>我知道了，今天的你需要的是……</div>
          <div style={{ fontSize: 14, color: C.ink, lineHeight: 1.8, marginBottom: 14 }}>{rec.text}</div>
          <PrimaryButton onClick={() => onGoDraw(rec.mode, rec.deck)}>
            <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
              前往抽卡 <ChevronRight size={15} />
            </span>
          </PrimaryButton>
        </div>
      )}

      <div style={{
        background: `linear-gradient(135deg, ${C.mist}55, ${C.pink}55)`, borderRadius: 20, padding: 20,
        border: "1px solid rgba(255,255,255,0.6)",
      }}>
        <div style={{ fontSize: 12, color: C.goldDeep, marginBottom: 8, letterSpacing: 1 }}>今日給自己的話</div>
        <div style={{ fontFamily: FONT_DISPLAY, fontSize: 16, color: C.ink, lineHeight: 1.9, marginBottom: 14 }}>
          「{quote}」
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button type="button" onClick={() => toggleFavorite(quote)} className="press"
            aria-pressed={isFav} aria-label={isFav ? "取消收藏這句話" : "收藏這句話"} style={{
            border: "none", background: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 6,
            color: isFav ? "#C9536B" : C.brownSoft, fontSize: 13,
          }}>
            <Heart size={16} fill={isFav ? "#C9536B" : "none"} className={isFav ? "heart-beat" : ""} />
            {isFav ? "已收藏" : "收藏"}
          </button>
          <button type="button" onClick={() => onShareQuote(quote)} className="press" style={{
            border: "none", background: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 6,
            color: C.brownSoft, fontSize: 13,
          }}>
            <Download size={16} /> 製作桌布
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   抽卡畫面
   ============================================================ */
function DrawScreen({ presetMode, presetDeck, clearPreset, onOpenChat, addJournalDraft, recentIds, onDrawn, notify }) {
  const [mode, setMode] = useState(presetMode || "single");
  const [deckKey, setDeckKey] = useState(presetDeck || "today");
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState(null);
  const [runKey, setRunKey] = useState(0);

  useEffect(() => {
    if (presetMode) {
      setMode(presetMode);
      if (presetDeck) setDeckKey(presetDeck); // "all" 現在是有效牌組，不再被吃掉
      setResult(null);
      setRunKey((k) => k + 1);
      clearPreset && clearPreset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [presetMode]);

  const modes = [
    { key: "single", label: "每日一卡" },
    { key: "triple", label: "三卡指引" },
    { key: "question", label: "問題占卜" },
  ];

  const handleComplete = (drawn) => {
    setResult(drawn);
    const list = Array.isArray(drawn) ? drawn : [drawn];
    // 三卡指引以第一張（「我正在經歷什麼」）當今日代表卡，比第三張貼近當下狀態
    addJournalDraft(list[0]);
    onDrawn && onDrawn(list.map((c) => c.id));
  };

  const restart = () => { setResult(null); setRunKey((k) => k + 1); setQuestion(""); };

  return (
    <div>
      <SectionTitle eyebrow="今日抽卡" title="給自己抽一張牌" />

      <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
        {modes.map((m) => (
          <button key={m.key} type="button" onClick={() => { setMode(m.key); restart(); }} className="press"
            aria-pressed={mode === m.key} style={{
            border: "none", cursor: "pointer", borderRadius: 999, padding: "8px 16px", fontSize: 12.5,
            background: mode === m.key ? C.ink : "rgba(255,255,255,0.6)",
            color: mode === m.key ? "#fff" : C.brownSoft,
          }}>{m.label}</button>
        ))}
      </div>

      {mode !== "question" && (
        <div style={{ display: "flex", gap: 8, overflowX: "auto", marginBottom: 18, paddingBottom: 4 }}>
          {DECKS.map((d) => (
            <button key={d.key} type="button" onClick={() => { setDeckKey(d.key); restart(); }} className="press"
              aria-pressed={deckKey === d.key} style={{
              flex: "0 0 auto", border: deckKey === d.key ? `1.5px solid ${C.goldDeep}` : "1px solid rgba(74,59,51,0.15)",
              background: deckKey === d.key ? "rgba(232,201,141,0.25)" : "rgba(255,255,255,0.55)",
              borderRadius: 14, padding: "8px 12px", cursor: "pointer", fontSize: 12, color: C.ink, whiteSpace: "nowrap",
            }}>
              {d.emoji} {d.name}
            </button>
          ))}
        </div>
      )}

      {!result && (
        <RitualStage
          key={runKey}
          mode={mode}
          deckKey={deckKey}
          question={question}
          setQuestion={setQuestion}
          onComplete={handleComplete}
          recentIds={recentIds}
        />
      )}

      {result && mode === "single" && (
        <CardDetail card={result} onChat={(c) => onOpenChat({ card: c })} onShare={(c) => saveShareImage(c, `心之語-${c.name}.png`, notify)} />
      )}

      {result && mode === "question" && (
        <div>
          <div style={{
            background: "rgba(255,255,255,0.75)", borderRadius: 20, padding: 18, marginBottom: 14,
            border: "1px solid rgba(255,255,255,0.6)",
          }}>
            <div style={{ fontSize: 12, color: C.goldDeep, marginBottom: 6 }}>你的提問</div>
            <div style={{ fontSize: 14, color: C.ink }}>「{question}」</div>
          </div>
          <CardDetail
            card={result}
            extraTop={
              <div style={{ fontSize: 13, color: C.brownSoft, lineHeight: 1.8, marginBottom: 14, fontStyle: "italic" }}>
                關於這個問題，也許「{result.name}」正在提醒你：{result.deep}
                <div style={{ fontSize: 11, color: C.goldDeep, marginTop: 8 }}>
                  * 這是自我覺察的參考，不是命運的預言唷。
                </div>
              </div>
            }
            onChat={(c) => onOpenChat({ card: c, question })}
            onShare={(c) => saveShareImage(c, `心之語-${c.name}.png`, notify)}
          />
        </div>
      )}

      {result && mode === "triple" && Array.isArray(result) && (
        <div style={{ animation: "fadeIn 0.6s ease" }}>
          {[
            { label: "① 我正在經歷什麼？", card: result[0], text: (c) => c.message },
            { label: "② 我需要放下什麼？", card: result[1], text: (c) => c.reminder },
            { label: "③ 接下來可以往哪裡走？", card: result[2], text: (c) => c.action },
          ].map((row, i) => (
            <div key={i} style={{
              background: "rgba(255,255,255,0.75)", borderRadius: 18, padding: 16, marginBottom: 10,
              border: "1px solid rgba(255,255,255,0.6)",
            }}>
              <div style={{ fontSize: 11.5, color: C.goldDeep, marginBottom: 4 }}>{row.label}</div>
              <div style={{ fontFamily: FONT_DISPLAY, fontSize: 15, color: C.ink, marginBottom: 4 }}>{row.card.name}</div>
              <div style={{ fontSize: 13, color: C.brownSoft, lineHeight: 1.8 }}>{row.text(row.card)}</div>
            </div>
          ))}
          <div style={{
            background: `linear-gradient(135deg, ${C.gold}55, ${C.pink}55)`, borderRadius: 18, padding: 16, marginTop: 6,
          }}>
            <div style={{ fontSize: 11.5, color: C.goldDeep, marginBottom: 4 }}>給你的話</div>
            <div style={{ fontSize: 14, color: C.ink, lineHeight: 1.8 }}>{result[2].healing}</div>
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
            <PrimaryButton onClick={() => onOpenChat({ card: result[2] })} style={{ flex: 1 }}>想跟我聊聊嗎</PrimaryButton>
          </div>
        </div>
      )}

      {result && (
        <div style={{ textAlign: "center", marginTop: 18 }}>
          <GhostButton onClick={restart}>再抽一次</GhostButton>
        </div>
      )}
    </div>
  );
}

/* ============================================================
   心情日記
   ============================================================ */
function JournalScreen({ entries, addEntry, removeEntry, latestCard, clearLatestCard, mood, notify }) {
  const [note, setNote] = useState("");
  const [pickedMood, setPickedMood] = useState(mood || "");

  const save = () => {
    if (!note.trim() && !pickedMood) return;
    addEntry({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      date: todayStr(),
      mood: pickedMood,
      cardId: latestCard ? latestCard.id : null, // 存 id 而非卡名，改文案也不會對不上
      note: note.trim(),
    });
    // 存檔後把暫存狀態清乾淨，避免下一筆重複帶到同一張牌
    setNote("");
    setPickedMood("");
    clearLatestCard && clearLatestCard();
    notify && notify("已存下今天的心情");
  };
  return (
    <div>
      <SectionTitle eyebrow="我的心情" title="今天想記錄點什麼？" />
      <div style={{
        background: "rgba(255,255,255,0.75)", borderRadius: 20, padding: 18, marginBottom: 22,
        border: "1px solid rgba(255,255,255,0.6)",
      }}>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
          {MOODS.map((m) => (
            <button key={m.key} type="button" onClick={() => setPickedMood(m.key)} className="press"
              aria-pressed={pickedMood === m.key} aria-label={m.label} style={{
              border: pickedMood === m.key ? `1.5px solid ${C.goldDeep}` : "1px solid rgba(74,59,51,0.15)",
              background: pickedMood === m.key ? "rgba(232,201,141,0.25)" : "transparent",
              borderRadius: 999, padding: "6px 10px", cursor: "pointer", fontSize: 13,
              display: "flex", alignItems: "center", gap: 4, color: C.ink,
            }}>
              <span style={{ fontSize: 15 }}>{m.emoji}</span>{m.label}
            </button>
          ))}
        </div>
        {latestCard && (
          <div style={{ fontSize: 12, color: C.brownSoft, marginBottom: 10 }}>今日牌卡：{latestCard.name}</div>
        )}
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="我想告訴自己……"
          rows={3}
          aria-label="今天的心情記錄"
          style={{
            width: "100%", borderRadius: 14, border: `1px solid ${C.brownSoft}33`, padding: 12,
            fontSize: 16, outline: "none", resize: "none", fontFamily: FONT_BODY, background: "rgba(255,255,255,0.7)",
          }}
        />
        <div style={{ textAlign: "right", marginTop: 10 }}>
          <PrimaryButton onClick={save}>存下今天</PrimaryButton>
        </div>
      </div>

      <SectionTitle title="紀錄" />
      {entries.length === 0 && (
        <div style={{ fontSize: 13, color: C.brownSoft, textAlign: "center", marginTop: 20 }}>
          還沒有紀錄，今天要不要先寫下一點什麼？
        </div>
      )}
      {entries.slice().reverse().map((e, i) => {
        const moodObj = MOODS.find((m) => m.key === e.mood);
        const cardName = entryCardName(e);
        return (
          <div key={e.id || `${e.date}-${i}`} style={{
            background: "rgba(255,255,255,0.65)", borderRadius: 16, padding: 14, marginBottom: 10,
            border: "1px solid rgba(255,255,255,0.5)",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: C.brownSoft, marginBottom: 6 }}>
              <span>{e.date}</span>
              <span style={{ marginLeft: "auto" }}>{moodObj ? `${moodObj.emoji} ${moodObj.label}` : ""}</span>
              <button type="button" onClick={() => removeEntry(e)} className="press"
                aria-label={`刪除 ${e.date} 的紀錄`} style={{
                border: "none", background: "none", cursor: "pointer", color: C.brownSoft,
                display: "flex", alignItems: "center", padding: 2,
              }}>
                <Trash2 size={14} />
              </button>
            </div>
            {cardName && <div style={{ fontSize: 12.5, color: C.goldDeep, marginBottom: 4 }}>今日牌卡：{cardName}</div>}
            {e.note && <div style={{ fontSize: 13.5, color: C.ink, lineHeight: 1.7 }}>「{e.note}」</div>}
          </div>
        );
      })}
    </div>
  );
}

/* ============================================================
   療癒旅程 Dashboard
   ============================================================ */
function DashboardScreen({ entries }) {
  const daysUsed = new Set(entries.map((e) => e.date)).size;
  const cardsDrawn = entries.filter((e) => entryCard(e)).length;

  const moodCount = {};
  entries.forEach((e) => { if (e.mood) moodCount[e.mood] = (moodCount[e.mood] || 0) + 1; });
  const topMoodKey = Object.keys(moodCount).sort((a, b) => moodCount[b] - moodCount[a])[0];
  const topMood = MOODS.find((m) => m.key === topMoodKey);

  // 以 id 統計，避免同名卡或改文案後對不上
  const cardCount = {};
  entries.forEach((e) => {
    const c = entryCard(e);
    if (c) cardCount[c.id] = (cardCount[c.id] || 0) + 1;
  });
  const topCardId = Object.keys(cardCount).sort((a, b) => cardCount[b] - cardCount[a])[0];
  const topCard = topCardId ? cardById(Number(topCardId)) : null;

  const stats = [
    { icon: "🌱", label: "已使用幾天", value: daysUsed },
    { icon: "🔮", label: "抽過幾張牌", value: cardsDrawn },
    { icon: "💗", label: "最常出現的情緒", value: topMood ? `${topMood.emoji} ${topMood.label}` : "—" },
    { icon: "🌙", label: "最近最常出現的牌", value: topCard ? topCard.name : "—" },
  ];

  return (
    <div>
      <SectionTitle eyebrow="我的療癒旅程" title="這段時間的你" />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
        {stats.map((s, i) => (
          <div key={i} style={{
            background: "rgba(255,255,255,0.75)", borderRadius: 18, padding: 16,
            border: "1px solid rgba(255,255,255,0.6)",
          }}>
            <div style={{ fontSize: 20, marginBottom: 6 }}>{s.icon}</div>
            <div style={{ fontSize: 11, color: C.brownSoft, marginBottom: 4 }}>{s.label}</div>
            <div style={{ fontFamily: FONT_DISPLAY, fontSize: 16, color: C.ink }}>{s.value}</div>
          </div>
        ))}
      </div>

      {topCard && (
        <div style={{
          background: `linear-gradient(135deg, ${C.mist}55, ${C.gold}44)`, borderRadius: 20, padding: 20,
          border: "1px solid rgba(255,255,255,0.6)",
        }}>
          <div style={{ fontSize: 12, color: C.goldDeep, marginBottom: 8 }}>✨ 最近的療癒主題</div>
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 15, color: C.ink, lineHeight: 1.9 }}>
            這段時間，你最常抽到「{topCard.name}」。<br />也許你正在學習{topCard.keywords[0]}。
          </div>
        </div>
      )}
      {entries.length === 0 && (
        <div style={{ fontSize: 13, color: C.brownSoft, textAlign: "center", marginTop: 30 }}>
          多回來抽幾次卡、寫幾篇心情，這裡會慢慢長出屬於你的旅程地圖。
        </div>
      )}
    </div>
  );
}

/* ============================================================
   睡前療癒
   ============================================================ */
function BedtimeScreen() {
  const [step, setStep] = useState(0); // 0 intro, 1 card, 2 breathing, 3 release, 4 goodnight
  const [card, setCard] = useState(null);
  const [breathSeconds, setBreathSeconds] = useState(30);
  const [releaseText, setReleaseText] = useState("");
  const [playing, setPlaying] = useState(null);
  const nodesRef = useRef({});

  useEffect(() => {
    let timer;
    if (step === 2 && breathSeconds > 0) {
      timer = setTimeout(() => setBreathSeconds((s) => s - 1), 1000);
    } else if (step === 2 && breathSeconds === 0) {
      setStep(3);
    }
    return () => clearTimeout(timer);
  }, [step, breathSeconds]);

  // 離開頁面時直接切掉，不淡出（元件已卸載，setTimeout 會失去意義）
  const stopRef = useRef(null);
  useEffect(() => () => stopRef.current && stopRef.current(false), []);

  const drawNightCard = () => {
    setCard(pickRandom(CARDS));
    setStep(1);
  };

  /* 直接 start/stop 白噪音會有爆音，一律用音量斜坡淡入淡出 */
  const stopSound = (fade = true) => {
    const n = nodesRef.current;
    nodesRef.current = {};
    setPlaying(null);
    if (!n.vol) return;

    const dispose = () => {
      try { n.lfo?.stop(); n.lfo?.dispose(); } catch (e) {}
      try { n.noise?.stop(); n.noise?.dispose(); } catch (e) {}
      try { n.filter?.dispose(); } catch (e) {}
      try { n.vol?.dispose(); } catch (e) {}
    };

    if (!fade) { dispose(); return; }
    try {
      n.lfo?.disconnect();           // 先斷開 LFO，否則它會蓋掉淡出的斜坡
      n.vol.volume.rampTo(-60, 0.6);
      setTimeout(dispose, 800);
    } catch (e) { dispose(); }
  };

  const playSound = async (key) => {
    const wasPlaying = playing;
    stopSound();
    if (wasPlaying === key) return; // 再按一次是關掉

    await Tone.start();

    const target = key === "insects" ? -26 : -20;
    const vol = new Tone.Volume(-60).toDestination(); // 從靜音開始，再淡入
    let filter, noiseType = "white", lfo = null;

    if (key === "rain") { noiseType = "white"; filter = new Tone.Filter(1800, "lowpass"); }
    else if (key === "waves") {
      noiseType = "brown"; filter = new Tone.Filter(500, "lowpass");
    }
    else if (key === "forest") { noiseType = "pink"; filter = new Tone.Filter(900, "bandpass"); }
    else if (key === "insects") { noiseType = "pink"; filter = new Tone.Filter(3200, "highpass"); }
    else { filter = new Tone.Filter(1800, "lowpass"); }

    const noise = new Tone.Noise(noiseType);
    noise.connect(filter);
    filter.connect(vol);
    noise.start();
    vol.volume.rampTo(target, 1.5);

    // 海浪的起伏在淡入完成後才接上，避免和淡入斜坡打架
    if (key === "waves") {
      setTimeout(() => {
        if (nodesRef.current.vol !== vol) return; // 期間已被切換掉
        try {
          lfo = new Tone.LFO(0.12, -28, -14).start();
          lfo.connect(vol.volume);
          nodesRef.current.lfo = lfo;
        } catch (e) {}
      }, 1600);
    }

    nodesRef.current = { noise, filter, vol, lfo };
    setPlaying(key);
  };

  stopRef.current = stopSound;

  const goodnight = GOODNIGHT_LINES[dailyIndex(GOODNIGHT_LINES.length)];
  const elapsed = 30 - breathSeconds;
  const breathPhase = elapsed % 4 < 2 ? "吸氣" : "吐氣"; // 對應 4 秒一輪的呼吸圈動畫

  return (
    <div>
      <SectionTitle night eyebrow="晚安療癒" title="🌙 睡前，留一點時間放下今天" />

      {step === 0 && (
        <div style={{ textAlign: "center", marginTop: 30 }}>
          <div style={{ fontSize: 44, marginBottom: 16 }}>🌙</div>
          <div style={{ fontSize: 13.5, color: NIGHT_SOFT, marginBottom: 22, lineHeight: 1.9 }}>
            今天辛苦了。<br />要不要花幾分鐘，把今天輕輕放下？
          </div>
          <PrimaryButton onClick={drawNightCard}>抽今日晚安卡</PrimaryButton>
        </div>
      )}

      {step === 1 && card && (
        <div style={{ animation: "fadeIn 0.6s ease" }}>
          <CardFace card={card} flipped stage="revealed" />
          <div style={{ textAlign: "center", marginTop: 16, fontSize: 14, color: NIGHT_TEXT, lineHeight: 1.9 }}>
            「{card.healing}」
          </div>
          <div style={{ textAlign: "center", marginTop: 20 }}>
            <PrimaryButton onClick={() => setStep(2)}>深呼吸</PrimaryButton>
          </div>
        </div>
      )}

      {step === 2 && (
        <div style={{ textAlign: "center", marginTop: 30 }}>
          <div className="breathe-circle" style={{
            width: 140, height: 140, borderRadius: "50%", margin: "0 auto 24px",
            background: `radial-gradient(circle, ${C.mist}, ${C.pink})`,
          }} />
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 22, color: NIGHT_TEXT, marginBottom: 8, letterSpacing: 6 }}>
            {breathPhase}
          </div>
          <div style={{ fontSize: 13, color: NIGHT_SOFT, marginBottom: 18 }}>跟著圓圈的節奏，還有 {breathSeconds} 秒</div>
          <button type="button" onClick={() => setStep(3)} style={{
            border: "none", background: "none", color: NIGHT_SOFT, fontSize: 12,
            cursor: "pointer", textDecoration: "underline", fontFamily: FONT_BODY,
          }}>先跳過</button>
        </div>
      )}

      {step === 3 && (
        <div style={{ marginTop: 20 }}>
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 15, color: NIGHT_TEXT, marginBottom: 10, textAlign: "center" }}>
            今天，你想放下的一件事是？
          </div>
          <textarea
            value={releaseText}
            onChange={(e) => setReleaseText(e.target.value)}
            rows={3}
            placeholder="寫下來，然後交給夜晚。"
            aria-label="今天想放下的事"
            style={{
              width: "100%", borderRadius: 14, border: "1px solid rgba(255,255,255,0.18)", padding: 12,
              fontSize: 16, outline: "none", resize: "none", fontFamily: FONT_BODY,
              background: "rgba(255,255,255,0.08)", color: NIGHT_TEXT,
            }}
          />
          <div style={{ fontSize: 11, color: NIGHT_SOFT, marginTop: 8, textAlign: "center" }}>
            這段文字不會被保存，寫完就讓它散掉。
          </div>
          <div style={{ textAlign: "center", marginTop: 16 }}>
            <PrimaryButton onClick={() => setStep(4)}>放下它</PrimaryButton>
          </div>
        </div>
      )}

      {step === 4 && (
        <div>
          <div style={{
            textAlign: "center", background: `linear-gradient(135deg, ${C.night}, ${C.mistDeep})`,
            borderRadius: 22, padding: "30px 20px", marginBottom: 22, position: "relative", overflow: "hidden",
          }}>
            <Stardust />
            <div style={{ position: "relative", color: "#fff", fontFamily: FONT_DISPLAY, fontSize: 16, lineHeight: 2 }}>
              {goodnight}
            </div>
          </div>

          <div style={{ fontSize: 12, color: NIGHT_SOFT, marginBottom: 10, textAlign: "center" }}>選一段柔和的背景音</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {SOUND_OPTIONS.map((s) => (
              <button key={s.key} type="button" onClick={() => playSound(s.key)} className="press"
                aria-pressed={playing === s.key} aria-label={`播放${s.label}`} style={{
                border: playing === s.key ? `1.5px solid ${C.gold}` : "1px solid rgba(255,255,255,0.15)",
                background: playing === s.key ? "rgba(232,201,141,0.22)" : "rgba(255,255,255,0.07)",
                borderRadius: 16, padding: "12px 8px", cursor: "pointer", display: "flex", alignItems: "center", gap: 8,
              }}>
                <span style={{ fontSize: 18 }}>{s.emoji}</span>
                <span style={{ fontSize: 12.5, color: NIGHT_TEXT }}>{s.label}</span>
                {playing === s.key ? <Volume2 size={14} style={{ marginLeft: "auto", color: C.gold }} /> : null}
              </button>
            ))}
          </div>
          {playing && (
            <div style={{ textAlign: "center", marginTop: 14 }}>
              <GhostButton onClick={() => stopSound()} style={{ color: NIGHT_TEXT, borderColor: "rgba(255,255,255,0.3)" }}>
                <span style={{ display: "flex", alignItems: "center", gap: 6 }}><VolumeX size={14} /> 停止聲音</span>
              </GhostButton>
            </div>
          )}
          <div style={{ textAlign: "center", marginTop: 22 }}>
            <GhostButton
              style={{ color: NIGHT_TEXT, borderColor: "rgba(255,255,255,0.3)" }}
              onClick={() => { stopSound(); setStep(0); setCard(null); setBreathSeconds(30); setReleaseText(""); }}
            >重新開始</GhostButton>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================
   Modal
   ============================================================ */
function Modal({ children, onClose, label = "對話視窗" }) {
  const panelRef = useRef(null);

  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    panelRef.current?.focus();
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div style={{
      // absolute 而非 fixed：彈窗要蓋在手機框裡，不是整個瀏覽器視窗
      position: "absolute", inset: 0, background: "rgba(23,19,31,0.5)", zIndex: 50,
      display: "flex", alignItems: "flex-end", justifyContent: "center",
    }} onClick={onClose}>
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        style={{
          background: C.cream, width: "100%", borderRadius: "24px 24px 0 0",
          padding: 20, maxHeight: "88%", overflowY: "auto", animation: "slideUp 0.35s ease",
          outline: "none", paddingBottom: "calc(20px + env(safe-area-inset-bottom))",
        }}
      >
        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 4 }}>
          <button type="button" onClick={onClose} aria-label="關閉"
            style={{ background: "none", border: "none", cursor: "pointer", color: C.brownSoft }}>
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ============================================================
   Navigation
   ============================================================ */
const MAX_ENTRIES = 500;   // 紀錄上限，避免無限成長塞爆儲存空間
const RECENT_MEMORY = 6;   // 記住最近幾張抽過的卡

/* 兩種執行環境：Claude artifact 有 window.storage，一般網頁沒有，
   後者退回 localStorage，兩邊都存不了才回報失敗。 */
const hasArtifactStorage = () => typeof window !== "undefined" && !!window.storage;
const hasLocalStorage = () => {
  try {
    if (typeof window === "undefined" || !window.localStorage) return false;
    window.localStorage.setItem("__t", "1");
    window.localStorage.removeItem("__t");
    return true;
  } catch (e) {
    return false; // 無痕模式或被停用
  }
};

async function storageGet(key) {
  if (hasArtifactStorage()) {
    try {
      const r = await window.storage.get(key, false);
      if (r?.value) return JSON.parse(r.value);
    } catch (e) { /* 還沒有資料，往下試 localStorage */ }
  }
  if (hasLocalStorage()) {
    try {
      const raw = window.localStorage.getItem(`xinzhiyu:${key}`);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }
  return null;
}

async function storageSet(key, value) {
  const json = JSON.stringify(value);
  if (hasArtifactStorage()) {
    try {
      await window.storage.set(key, json, false);
      return true;
    } catch (e) { /* 往下試 localStorage */ }
  }
  if (hasLocalStorage()) {
    try {
      window.localStorage.setItem(`xinzhiyu:${key}`, json);
      return true;
    } catch (e) { return false; }
  }
  return false;
}

const NAV_ITEMS = [
  { key: "today", label: "今日", icon: Home },
  { key: "draw", label: "抽卡", icon: Layers },
  { key: "journal", label: "心情", icon: Heart },
  { key: "dashboard", label: "紀錄", icon: BookOpen },
  { key: "bedtime", label: "療癒", icon: MoonStar },
];

/* ============================================================
   主 App
   ============================================================ */
export default function App() {
  const [screen, setScreen] = useState("today");
  const [mood, setMood] = useState("");
  const [presetMode, setPresetMode] = useState(null);
  const [presetDeck, setPresetDeck] = useState(null);

  const [entries, setEntries] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [latestCard, setLatestCard] = useState(null);

  const [recentIds, setRecentIds] = useState([]);
  const [toast, setToast] = useState("");

  const [chatOpen, setChatOpen] = useState(false);
  const [chatCtx, setChatCtx] = useState(null);
  const [companion, setCompanion] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);

  const toastTimer = useRef(null);
  const notify = (msg) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2600);
  };
  useEffect(() => () => clearTimeout(toastTimer.current), []);

  // load persisted data
  useEffect(() => {
    (async () => {
      const j = await storageGet("journal-entries");
      if (j) setEntries(j);
      const f = await storageGet("favorite-quotes");
      if (f) setFavorites(f);
    })();
  }, []);

  /* 寫入失敗時要讓使用者知道，不能靜默吞掉——不然會以為存好了 */
  const persistEntries = (updater) => {
    setEntries((prev) => {
      const next = (typeof updater === "function" ? updater(prev) : updater).slice(-MAX_ENTRIES);
      storageSet("journal-entries", next).then((ok) => {
        if (!ok) notify("儲存失敗，這筆紀錄可能沒有存下來");
      });
      return next;
    });
  };
  const addEntry = (entry) => persistEntries((prev) => [...prev, entry]);
  const removeEntry = (entry) =>
    persistEntries((prev) => prev.filter((e) => (e.id ? e.id !== entry.id : e !== entry)));

  const addJournalDraft = (card) => setLatestCard(card || null);
  const clearLatestCard = () => setLatestCard(null);

  // 記住最近抽過的卡，短期內不重複
  const rememberDrawn = (ids) => setRecentIds((prev) => [...ids, ...prev].slice(0, RECENT_MEMORY));

  const toggleFavorite = (quote) => {
    setFavorites((prev) => {
      const next = prev.includes(quote) ? prev.filter((q) => q !== quote) : [...prev, quote];
      storageSet("favorite-quotes", next).then((ok) => { if (!ok) notify("收藏沒有存起來，請再試一次"); });
      return next;
    });
  };

  const shareQuoteAsImage = (quote) => {
    const fakeCard = { name: "今日的話", deck: "today", healing: quote };
    saveShareImage(fakeCard, "心之語-今日的話.png", notify);
  };

  const goDraw = (mode, deck) => {
    setPresetMode(mode); setPresetDeck(deck || "all"); setScreen("draw");
  };

  const openChat = (ctx) => { setChatCtx(ctx); setChatOpen(true); };
  // 只收起視窗，不清空對話——誤觸背景就把心事全刪掉太傷了
  const closeChat = () => setChatOpen(false);
  // 換一位陪伴者：視窗留著，只重置角色與對話內容
  const restartChat = () => { setCompanion(null); setChatMessages([]); };

  const night = screen === "bedtime";

  // 兩側留白用同一組漸層，桌機上看不出接縫
  const pageBg = night
    ? `linear-gradient(180deg, ${C.nightDeep}, ${C.night})`
    : `linear-gradient(180deg, ${C.cream}, ${C.beige})`;

  return (
    <div className="stage" style={{ background: pageBg, transition: "background 0.6s ease" }}>
      <div className="phone">
        <div className="phone-screen" style={{
          background: pageBg,
          transition: "background 0.6s ease",
          fontFamily: FONT_BODY, color: night ? NIGHT_TEXT : C.ink,
        }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Serif+TC:wght@400;500;600;700&family=Noto+Sans+TC:wght@300;400;500&display=swap');
        * { box-sizing: border-box; }
        body { margin: 0; }

        /* ---- 手機版面：直式單欄，滿版無外框 ---- */
        .stage {
          min-height: 100dvh;
          display: flex; justify-content: center;
        }
        .phone {
          position: relative;      /* 內部的導覽／彈窗都以此為定位基準 */
          width: 100%;
          max-width: 430px;        /* 手機寬度上限，桌機上就是一條直欄 */
          height: 100dvh;
          overflow: hidden;
        }
        .phone-screen {
          position: absolute; inset: 0;
          display: flex; flex-direction: column;
        }
        .phone-scroll {
          flex: 1; overflow-y: auto; -webkit-overflow-scrolling: touch;
          padding: calc(22px + env(safe-area-inset-top)) 20px 96px;
        }

        /* 細捲軸取代完全隱藏，使用者才知道還能往下捲 */
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-thumb { background: rgba(122,106,92,0.28); border-radius: 999px; }
        ::-webkit-scrollbar-track { background: transparent; }
        :focus-visible { outline: 2px solid ${C.goldDeep}; outline-offset: 2px; border-radius: 8px; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(6px);} to { opacity: 1; transform: translateY(0);} }
        @keyframes twinkle { 0%,100% { opacity: 0.15; } 50% { opacity: 0.9; } }
        .twinkle { animation-name: twinkle; animation-iteration-count: infinite; }
        @keyframes floatCard { 0%,100% { transform: translateY(0) rotateY(0deg); } 50% { transform: translateY(-8px) rotateY(0deg); } }
        @keyframes slideUp { from { transform: translateY(30px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        @keyframes breathe { 0%,100% { transform: scale(0.75); opacity: 0.7; } 50% { transform: scale(1.05); opacity: 1; } }
        .breathe-circle { animation: breathe 4s ease-in-out infinite; }
        @keyframes heartBeat { 0%,100% { transform: scale(1); } 50% { transform: scale(1.25); } }
        .heart-beat { animation: heartBeat 0.5s ease; }
        .press { transition: transform 0.15s ease, opacity 0.15s ease; }
        .press:active { transform: scale(0.95); }
        /* 尊重系統「減少動態效果」設定，只保留呼吸圈這個功能性動畫 */
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
          }
          .breathe-circle {
            animation: breathe 4s ease-in-out infinite !important;
            animation-duration: 4s !important;
            animation-iteration-count: infinite !important;
          }
        }
      `}</style>

      <div className="phone-scroll">
        <div style={{ textAlign: "center", marginBottom: 20 }}>
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 15, letterSpacing: 4, color: night ? C.gold : C.goldDeep }}>心 之 語</div>
          <div style={{ fontSize: 10.5, color: night ? NIGHT_SOFT : C.brownSoft, marginTop: 3 }}>每天，留一點時間給自己。</div>
        </div>

        {screen === "today" && (
          <TodayScreen
            mood={mood} setMood={setMood} onGoDraw={goDraw}
            favorites={favorites} toggleFavorite={toggleFavorite} onShareQuote={shareQuoteAsImage}
          />
        )}
        {screen === "draw" && (
          <DrawScreen
            presetMode={presetMode} presetDeck={presetDeck}
            clearPreset={() => { setPresetMode(null); setPresetDeck(null); }}
            onOpenChat={openChat}
            addJournalDraft={addJournalDraft}
            recentIds={recentIds}
            onDrawn={rememberDrawn}
            notify={notify}
          />
        )}
        {screen === "journal" && (
          <JournalScreen
            entries={entries} addEntry={addEntry} removeEntry={removeEntry}
            latestCard={latestCard} clearLatestCard={clearLatestCard}
            mood={mood} notify={notify}
          />
        )}
        {screen === "dashboard" && <DashboardScreen entries={entries} />}
        {screen === "bedtime" && <BedtimeScreen />}
      </div>

        {/* 底部導覽：改成 absolute，貼在手機框內而不是瀏覽器視窗 */}
        <nav aria-label="主導覽" style={{
          position: "absolute", bottom: 0, left: 0, right: 0,
          background: night ? "rgba(22,19,39,0.92)" : "rgba(251,247,241,0.92)",
          backdropFilter: "blur(10px)",
          borderTop: night ? "1px solid rgba(255,255,255,0.1)" : "1px solid rgba(74,59,51,0.1)",
          display: "flex", justifyContent: "space-around", zIndex: 30,
          // 全螢幕 iPhone 的 home indicator 會壓到導覽，要留安全區
          padding: "10px 6px calc(12px + env(safe-area-inset-bottom))",
        }}>
          {NAV_ITEMS.map((n) => {
            const Icon = n.icon;
            const active = screen === n.key;
            const activeColor = night ? C.gold : C.goldDeep;
            const idleColor = night ? NIGHT_SOFT : C.brownSoft;
            return (
              <button key={n.key} type="button" onClick={() => setScreen(n.key)} className="press"
                aria-current={active ? "page" : undefined} style={{
                border: "none", background: "none", cursor: "pointer", display: "flex",
                flexDirection: "column", alignItems: "center", gap: 3,
                color: active ? activeColor : idleColor,
              }}>
                <Icon size={20} strokeWidth={active ? 2.4 : 1.8} />
                <span style={{ fontSize: 10 }}>{n.label}</span>
              </button>
            );
          })}
        </nav>

        {/* 提示訊息 */}
        {toast && (
          <div role="status" aria-live="polite" style={{
            position: "absolute", left: "50%", transform: "translateX(-50%)",
            bottom: "calc(82px + env(safe-area-inset-bottom))", zIndex: 60,
            background: "rgba(23,19,31,0.92)", color: "#FBF7F1",
            padding: "10px 18px", borderRadius: 999, fontSize: 13,
            maxWidth: "84%", textAlign: "center", animation: "fadeIn 0.25s ease",
            boxShadow: "0 8px 24px rgba(22,19,39,0.28)",
          }}>
            {toast}
          </div>
        )}

        {chatOpen && (
          <Modal onClose={closeChat} label="陪伴聊天">
            <ChatPanel
              companion={companion} setCompanion={setCompanion}
              messages={chatMessages} setMessages={setChatMessages}
              ctx={chatCtx} onReset={restartChat}
            />
          </Modal>
        )}
        </div>
      </div>
    </div>
  );
}
