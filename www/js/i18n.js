const STRINGS = {
  en: {
    title: 'Emoji Detective', play: 'Play', animals: 'Animals', countries: 'Countries', fruits: 'Fruits', food: 'Food', sports: 'Sports', vehicles: 'Vehicles', cities: 'Cities', holidays: 'Holidays',
    language: 'Language', sound_on: 'Sound: on', sound_off: 'Sound: off',
    hint: 'Hint', next: 'Next', timer: 'Timer', timer_off: 'Off', seconds: 'sec', question: 'Question', level: 'Level', easy: 'Easy', medium: 'Medium', hard: 'Hard', correct: 'Well done!', wrong: 'Oops!',
    answer_was: 'The answer was', stars: 'Stars', best: 'Best', back: 'Back',
    session_done: 'Well played!', time_up: 'Time\'s up!', play_again: 'Play again', menu: 'Menu',
  },
  tr: {
    title: 'Emoji Dedektif', play: 'Oyna', animals: 'Hayvanlar', countries: 'Ülkeler', fruits: 'Meyveler', food: 'Yiyecekler', sports: 'Sporlar', vehicles: 'Taşıtlar', cities: 'Şehirler', holidays: 'Özel günler',
    language: 'Dil', sound_on: 'Ses: açık', sound_off: 'Ses: kapalı',
    hint: 'İpucu', next: 'Devam', timer: 'Süre', timer_off: 'Kapalı', seconds: 'sn', question: 'Soru', level: 'Seviye', easy: 'Kolay', medium: 'Orta', hard: 'Zor', correct: 'Aferin!', wrong: 'Olmadı!',
    answer_was: 'Doğru cevap', stars: 'Yıldız', best: 'En iyi', back: 'Geri',
    session_done: 'Tebrikler!', time_up: 'Süre doldu!', play_again: 'Tekrar oyna', menu: 'Menü',
  },
};

export const KEYS = Object.keys(STRINGS.en);

export function t(lang, key) {
  return STRINGS[lang]?.[key] ?? key;
}
