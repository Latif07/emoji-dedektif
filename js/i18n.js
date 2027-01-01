const STRINGS = {
  en: {
    title: 'Emoji Detective', play: 'Play', animals: 'Animals', countries: 'Countries', fruits: 'Fruits', food: 'Food', sports: 'Sports', vehicles: 'Vehicles', cities: 'Cities', holidays: 'Holidays',
    language: 'Language', sound_on: 'Sound: on', sound_off: 'Sound: off',
    hint: 'Hint', next: 'Next', timer: 'Timer', timer_off: 'Off', seconds: 'sec', question: 'Question', players: 'Players', player: 'Player', turn: 'Turn', wins: 'wins!', draw: "It's a draw!",
    daily: "Today's puzzle", daily_done: 'Done', review: 'Practise mistakes', review_done: 'Practice finished!',
    copy: 'Copy result', copied: 'Copied!', copy_failed: 'Could not copy', new_rank: 'New rank', to_next: 'to go',
    rank_rookie: 'Rookie', rank_apprentice: 'Apprentice', rank_detective: 'Detective', rank_master: 'Master Detective', rank_chief: 'Chief Detective',
    read_on: 'Read aloud: on', read_off: 'Read aloud: off', read_demo: 'I will read the choices to you.', listen: 'Listen', which: 'Which one is it?', no_voice: 'No voice for this language on this device',
    parents: 'For parents', gate: 'This page is for grown-ups. Answer to continue:',
    gate_wrong: 'Not quite. This page is for grown-ups; try the new question:',
    privacy: 'No ads, no accounts, no purchases. The game does not ask for or send personal information. Stars and scores are kept only on this device. Only a message you send with “Send feedback” reaches the developer, with app and device details (Google Firebase).',
    feedback: 'Send feedback',
    reset: 'Delete all progress', reset_sure: 'Tap again to delete everything', reset_done: 'Deleted', level: 'Level', easy: 'Easy', medium: 'Medium', hard: 'Hard', correct: 'Well done!', wrong: 'Oops!',
    answer_was: 'The answer was', stars: 'Stars', best: 'Best', back: 'Back',
    tagline: 'Read the clues, crack the case!', cases: 'Case files', evidence: 'Evidence', daily_hook: '5 clues, new every day', daily_tomorrow: 'New case tomorrow',
    day_streak: 'day streak', combo: 'in a row!', try_again: 'Keep looking!',
    session_done: 'Well played!', time_up: 'Time\'s up!', play_again: 'Play again', menu: 'Menu',
  },
  tr: {
    title: 'Emoji Dedektif', play: 'Oyna', animals: 'Hayvanlar', countries: 'Ülkeler', fruits: 'Meyveler', food: 'Yiyecekler', sports: 'Sporlar', vehicles: 'Taşıtlar', cities: 'Şehirler', holidays: 'Özel günler',
    language: 'Dil', sound_on: 'Ses: açık', sound_off: 'Ses: kapalı',
    hint: 'İpucu', next: 'Devam', timer: 'Süre', timer_off: 'Kapalı', seconds: 'sn', question: 'Soru', players: 'Oyuncu', player: 'Oyuncu', turn: 'Sıra', wins: 'kazandı!', draw: 'Berabere!',
    daily: 'Günün bulmacası', daily_done: 'Bitti', review: 'Yanlışları tekrar et', review_done: 'Tekrar bitti!',
    copy: 'Sonucu kopyala', copied: 'Kopyalandı!', copy_failed: 'Kopyalanamadı', new_rank: 'Yeni rütbe', to_next: 'kaldı',
    rank_rookie: 'Çaylak', rank_apprentice: 'Çırak', rank_detective: 'Dedektif', rank_master: 'Usta Dedektif', rank_chief: 'Baş Dedektif',
    read_on: 'Sesli okuma: açık', read_off: 'Sesli okuma: kapalı', read_demo: 'Şıkları sana ben okuyacağım.', listen: 'Dinle', which: 'Sence hangisi?', no_voice: 'Bu cihazda Türkçe ses yok',
    parents: 'Ebeveynler için', gate: 'Bu sayfa büyükler için. Devam etmek için cevaplayın:',
    gate_wrong: 'Yanlış cevap. Bu sayfa büyükler için; yeni soruyu cevaplayın:',
    privacy: 'Reklam, hesap ve satın alma yok. Oyun kişisel bilgi istemez ve göndermez. Yıldızlar ve skorlar yalnızca bu cihazda tutulur. Yalnız “Yorum yaz” ile yazdığınız mesaj, uygulama ve cihaz bilgisiyle geliştiriciye gider (Google Firebase).',
    feedback: 'Yorum yaz',
    reset: 'Tüm ilerlemeyi sil', reset_sure: 'Silmek için tekrar dokunun', reset_done: 'Silindi', level: 'Seviye', easy: 'Kolay', medium: 'Orta', hard: 'Zor', correct: 'Aferin!', wrong: 'Olmadı!',
    answer_was: 'Doğru cevap', stars: 'Yıldız', best: 'En iyi', back: 'Geri',
    tagline: 'İpuçlarını oku, dosyayı çöz!', cases: 'Dava dosyaları', evidence: 'Delil', daily_hook: '5 ipucu, her gün yeni', daily_tomorrow: 'Yarın yeni dosya',
    day_streak: 'gün seri', combo: 'üst üste!', try_again: 'İz sürmeye devam!',
    session_done: 'Tebrikler!', time_up: 'Süre doldu!', play_again: 'Tekrar oyna', menu: 'Menü',
  },
};

export const KEYS = Object.keys(STRINGS.en);

export function t(lang, key) {
  return STRINGS[lang]?.[key] ?? key;
}
