// English + Turkish UI strings. t('key', { name }) → text in the active language.
let lang = 'en';
export const getLang = () => lang;
export const setLangValue = (l) => { lang = l === 'tr' ? 'tr' : 'en'; };

const en = {
  brand: 'Velvet',
  tagline: 'Late-night conversations with people who want to talk to you.',
  // age gate
  gate_title: 'Adults only',
  gate_body: 'Velvet contains flirty, sensual roleplay with fictional adult characters. You must be 18 or older to enter.',
  gate_enter: "I'm 18 or older — enter",
  gate_leave: "I'm under 18",
  gate_legal: 'By entering you accept the {terms}, {privacy} and {age}.',
  // tabs
  tab_discover: 'Discover', tab_chats: 'Chats', tab_create: 'Create', tab_me: 'Me',
  // discover
  filter_all: 'All', filter_women: 'Women', filter_men: 'Men', filter_anime: 'Anime',
  online_now: 'Online now', featured: "Tonight's pick", everyone: 'Everyone',
  message: 'Message', view_profile: 'View profile', years: '{age}',
  // character
  about: 'About', personality: 'Personality', into: 'Into', start_chat: 'Start chatting',
  continue_chat: 'Continue chatting', online: 'Online', not_found: 'This profile is no longer available.',
  back: 'Back', lives_in: 'Lives in {city}',
  // chat
  typing: 'typing…', type_message: 'Message {name}…', send_photo: 'Ask for a photo',
  photo_request: 'Send me a photo? 📸', photo_wait: '{name} is taking a photo…',
  listen: 'Listen', chat_error: "Message didn't go through. Try again.",
  photo_error: "The photo didn't come through. Try again in a minute.",
  voice_error: 'Voice is unavailable right now.', left_messages: '{n} messages left today',
  not_configured: 'Replies are offline right now. Please try again later.',
  // chats
  chats_title: 'Chats', chats_empty: 'No conversations yet', chats_empty_body: 'Say hi to someone on Discover — they reply in seconds.',
  go_discover: 'Discover people', you: 'You', photo: 'Photo',
  // create
  create_title: 'Create your own', create_sub: 'Design someone who is exactly your type. Adults only (21+).',
  name: 'Name', name_ph: 'Give them a name', age: 'Age', gender: 'Gender', woman: 'Woman', man: 'Man',
  style: 'Style', realistic: 'Realistic', anime: 'Anime', look: 'Look', hair: 'Hair', eyes: 'Eyes', body: 'Body',
  vibe: 'Vibe (up to 3)', relationship: 'Who are they to you?', story: 'Their story (optional)',
  story_ph: 'Where you met, what they want, what makes them tick…', create_btn: 'Bring them to life',
  creating: 'Creating…', create_error: 'Could not create the character. Try again.',
  ethnicity: 'Origin',
  // me
  me_title: 'You', usage: "Today's usage", usage_note: 'Velvet is free. To keep it free for everyone, each visitor gets a daily budget. It refills {when}.',
  refills_in: 'in {h}h {m}m', messages: 'Messages', images: 'Photos', voice: 'Voice', characters: 'Created characters',
  language: 'Language', legal: 'Legal', terms: 'Terms of Service', privacy: 'Privacy Policy', age_policy: '18+ Policy',
  delete_data: 'Delete my data', delete_confirm: 'Tap again to permanently delete your chats and characters.',
  deleted: 'Your data was deleted.', contact: 'Contact', version: 'Guest session · no sign-up needed',
  // limits
  limit_title: "You've reached today's limit",
  limit_messages: 'You used all {limit} messages for this period.',
  limit_images: 'You used all {limit} photos for this period.',
  limit_voice: 'You used all {limit} voice replies for this period.',
  limit_characters: 'You can create {limit} characters per period.',
  limit_body: 'Velvet is free, but every reply costs us real AI credits — so everyone gets a fair daily budget. It refills automatically {when}.',
  ok: 'Got it',
  // errors
  offline: "Can't reach Velvet right now. Check your connection.", retry: 'Retry', loading: 'Loading…',
  // legal
  updated: 'Last updated: {date}',
};

const tr = {
  brand: 'Velvet',
  tagline: 'Seninle konuşmak isteyen insanlarla gece sohbetleri.',
  gate_title: 'Yalnızca yetişkinler',
  gate_body: 'Velvet, kurgusal yetişkin karakterlerle flörtöz ve tutkulu rol yapma içerir. Girmek için 18 yaşında veya daha büyük olmalısın.',
  gate_enter: '18 yaşından büyüğüm — gir',
  gate_leave: '18 yaşından küçüğüm',
  gate_legal: 'Girerek {terms}, {privacy} ve {age} metinlerini kabul edersin.',
  tab_discover: 'Keşfet', tab_chats: 'Sohbetler', tab_create: 'Oluştur', tab_me: 'Ben',
  filter_all: 'Hepsi', filter_women: 'Kadınlar', filter_men: 'Erkekler', filter_anime: 'Anime',
  online_now: 'Şu an çevrimiçi', featured: 'Bu gecenin seçimi', everyone: 'Herkes',
  message: 'Mesaj at', view_profile: 'Profili gör', years: '{age}',
  about: 'Hakkında', personality: 'Kişilik', into: 'Sevdikleri', start_chat: 'Sohbete başla',
  continue_chat: 'Sohbete devam et', online: 'Çevrimiçi', not_found: 'Bu profil artık mevcut değil.',
  back: 'Geri', lives_in: '{city}',
  typing: 'yazıyor…', type_message: '{name} adlı kişiye yaz…', send_photo: 'Fotoğraf iste',
  photo_request: 'Bana bir fotoğraf atar mısın? 📸', photo_wait: '{name} fotoğraf çekiyor…',
  listen: 'Dinle', chat_error: 'Mesaj gönderilemedi. Tekrar dene.',
  photo_error: 'Fotoğraf gelmedi. Bir dakika sonra tekrar dene.',
  voice_error: 'Ses şu an kullanılamıyor.', left_messages: 'Bugün {n} mesaj hakkın kaldı',
  not_configured: 'Yanıtlar şu an kapalı. Lütfen daha sonra tekrar dene.',
  chats_title: 'Sohbetler', chats_empty: 'Henüz sohbet yok', chats_empty_body: 'Keşfet\'te birine selam ver — saniyeler içinde cevap verir.',
  go_discover: 'İnsanları keşfet', you: 'Sen', photo: 'Fotoğraf',
  create_title: 'Kendi karakterini yarat', create_sub: 'Tam senin tipin olan birini tasarla. Yalnızca yetişkinler (21+).',
  name: 'İsim', name_ph: 'Bir isim ver', age: 'Yaş', gender: 'Cinsiyet', woman: 'Kadın', man: 'Erkek',
  style: 'Tarz', realistic: 'Gerçekçi', anime: 'Anime', look: 'Görünüm', hair: 'Saç', eyes: 'Gözler', body: 'Vücut',
  vibe: 'Enerji (en fazla 3)', relationship: 'Senin için kim?', story: 'Hikâyesi (isteğe bağlı)',
  story_ph: 'Nerede tanıştınız, ne istiyor, onu ne heyecanlandırıyor…', create_btn: 'Hayat ver',
  creating: 'Oluşturuluyor…', create_error: 'Karakter oluşturulamadı. Tekrar dene.',
  ethnicity: 'Köken',
  me_title: 'Sen', usage: 'Bugünkü kullanım', usage_note: 'Velvet ücretsiz. Herkes için ücretsiz kalması adına her ziyaretçinin günlük bir hakkı var. Hakların {when} yenilenir.',
  refills_in: '{h} sa {m} dk sonra', messages: 'Mesajlar', images: 'Fotoğraflar', voice: 'Ses', characters: 'Oluşturulan karakterler',
  language: 'Dil', legal: 'Yasal', terms: 'Kullanım Şartları', privacy: 'Gizlilik Politikası', age_policy: '18+ Politikası',
  delete_data: 'Verilerimi sil', delete_confirm: 'Sohbetlerini ve karakterlerini kalıcı olarak silmek için tekrar dokun.',
  deleted: 'Verilerin silindi.', contact: 'İletişim', version: 'Misafir oturumu · kayıt gerekmez',
  limit_title: 'Bugünkü sınırına ulaştın',
  limit_messages: 'Bu dönemdeki {limit} mesaj hakkının tamamını kullandın.',
  limit_images: 'Bu dönemdeki {limit} fotoğraf hakkının tamamını kullandın.',
  limit_voice: 'Bu dönemdeki {limit} sesli yanıt hakkının tamamını kullandın.',
  limit_characters: 'Her dönemde en fazla {limit} karakter oluşturabilirsin.',
  limit_body: 'Velvet ücretsiz ama her yanıt bize gerçek yapay zekâ kredisine mal oluyor — bu yüzden herkese adil bir günlük hak veriyoruz. Hakların {when} kendiliğinden yenilenir.',
  ok: 'Anladım',
  offline: 'Velvet\'e şu an ulaşılamıyor. Bağlantını kontrol et.', retry: 'Tekrar dene', loading: 'Yükleniyor…',
  updated: 'Son güncelleme: {date}',
};

// Values that come from the character data (traits, interests…)
const trValues = {
  Confident: 'Özgüvenli', Flirty: 'Flörtöz', Passionate: 'Tutkulu', Elegant: 'Zarif', Mysterious: 'Gizemli',
  Seductive: 'Baştan çıkarıcı', Rebellious: 'Asi', Bold: 'Cesur', Playful: 'Oyunbaz', Energetic: 'Enerjik',
  Competitive: 'Rekabetçi', Teasing: 'Kışkırtıcı', Artistic: 'Sanatçı ruhlu', Romantic: 'Romantik', Dominant: 'Baskın',
  Witty: 'Hazırcevap', Sarcastic: 'İğneleyici', Luxurious: 'Lüks düşkünü', Charming: 'Çekici', Sweet: 'Tatlı',
  Jealous: 'Kıskanç', Mature: 'Olgun', Caring: 'Şefkatli', Loyal: 'Sadık', Adventurous: 'Maceracı', Calm: 'Sakin',
  Protective: 'Koruyucu', Shy: 'Utangaç', Submissive: 'Uysal', Mischievous: 'Yaramaz', Clingy: 'Yapışkan',
  Dancing: 'Dans', Beaches: 'Plajlar', 'Late nights': 'Geç saatler', 'Fine wine': 'Şarap', Opera: 'Opera', Travel: 'Seyahat',
  Tattoos: 'Dövmeler', Motorcycles: 'Motosikletler', 'Rock music': 'Rock müzik', Gym: 'Spor salonu', Surfing: 'Sörf',
  Smoothies: 'Smoothie', Photography: 'Fotoğrafçılık', Cinema: 'Sinema', 'Wine bars': 'Şarap barları', Debates: 'Tartışmalar',
  Jazz: 'Caz', 'Bosphorus dinners': 'Boğaz akşamları', Techno: 'Tekno', Cocktails: 'Kokteyller', Vinyl: 'Plaklar',
  Yachts: 'Yatlar', Design: 'Tasarım', 'Desert nights': 'Çöl geceleri', 'K-pop': 'K-pop', Skincare: 'Cilt bakımı',
  'Night markets': 'Gece pazarları', Flamenco: 'Flamenko', Cooking: 'Yemek', Guitar: 'Gitar', 'City lights': 'Şehir ışıkları',
  Whisky: 'Viski', Motorbikes: 'Motorlar', Code: 'Kod', Arcades: 'Atari salonları', Synthwave: 'Synthwave',
  Football: 'Futbol', 'Vespa rides': 'Vespa turları', Sailing: 'Yelken', Diving: 'Dalış', Bonfires: 'Kamp ateşi',
  Architecture: 'Mimari', Boxing: 'Boks',
  // creator options
  Blonde: 'Sarı', Brunette: 'Kumral', Black: 'Siyah', Red: 'Kızıl', Silver: 'Gümüş', Pink: 'Pembe',
  Brown: 'Kahverengi', Blue: 'Mavi', Green: 'Yeşil', Hazel: 'Ela', Grey: 'Gri',
  Slim: 'İnce', Athletic: 'Atletik', Curvy: 'Kıvrımlı', Petite: 'Minyon', Muscular: 'Kaslı',
  Caucasian: 'Avrupalı', Latina: 'Latin', Asian: 'Asyalı', African: 'Afrikalı', Arab: 'Arap', Turkish: 'Türk', Mixed: 'Melez',
  Girlfriend: 'Sevgili', Crush: 'Hoşlandığın kişi', Neighbor: 'Komşu', Coworker: 'İş arkadaşı', Boss: 'Patron',
  'Ex': 'Eski sevgili', 'Online match': 'İnternetten eşleşme', 'Best friend': 'En yakın arkadaş', Stranger: 'Yabancı',
};


Object.assign(en, {
  blocked: 'That request is not allowed. Characters are always adults and never real people.', report: 'Report', reported: 'Reported — thank you.',
  waking: 'Waking the server up… the first launch can take up to a minute.',
  free: '100% FREE', hero_badge: 'All features unlocked', hero_title: 'Your Perfect', hero_title2: 'AI Companion', hero_cta: 'Start chatting free',
  cast_title: 'Velvet Cake AI Characters', cast_sub: 'Each one is unique, responsive and ready to talk.', badge_new: 'NEW', badge_live: 'LIVE', lv: 'Lv.{n}', chat_now: 'Chat now',
  banner_title: 'Create your perfect AI companion', banner_sub: 'Choose the look, the personality and the story.', banner_cta: 'Create your AI — FREE',
  stat_chats: 'Chats', stat_photos: 'Photos', stat_level: 'Level', filter_new: 'New',
  tab_live: 'Live',
  explore: 'Explore', stories: 'Stories', watch_story: 'Message', story_now: 'now',
  tile_live: 'Live Action', tile_live_sub: 'Interactive scenes',
  tile_roleplay: 'Roleplay', tile_roleplay_sub: '12 scenarios',
  tile_roulette: 'Roulette', tile_roulette_sub: 'Random match',
  tile_generate: 'Photo studio', tile_generate_sub: 'Create photos',
  live_title: 'Live Action', live_sub: 'Pick someone, pick a scene — they do it for you.',
  live_pick: 'Choose who', live_scenes: 'What should she do?', live_scenes_m: 'What should he do?',
  live_locked: 'Level {n}', live_need: 'Reach level {n} to unlock this scene. Chat more to earn XP.',
  live_preparing: '{name} is getting ready…', live_next: 'How do you react?', live_error: 'The scene could not be created. Try again.',
  choice_go: 'Go with her', choice_challenge: 'Challenge her', choice_tease: 'Tease back', choice_kiss: 'Kiss her',
  choice_go_m: 'Go with him', choice_challenge_m: 'Challenge him', choice_kiss_m: 'Kiss him',
  follow_go: 'I follow you without hesitation… what did you plan for me?',
  follow_challenge: '*crosses arms and smirks* Make me. What if I don\'t want to?',
  follow_tease: '*leans in and whispers* Oh really? You think you can handle me?',
  follow_kiss: '*pulls you close and kisses you slowly*',
  roleplay_title: 'Roleplay', roleplay_sub: 'Pick a scenario, pick your partner and step into the story.',
  roleplay_pick: 'Who joins you?',
  roulette_title: 'Roulette', roulette_sub: 'Spin and meet someone new. Who will it be tonight?', spin: 'Spin', spin_again: 'Spin again', chat_with: 'Chat with {name}',
  gen_title: 'Photo studio', gen_sub: 'Choose a character, describe the scene, get a photo.', gen_who: 'Who', gen_scene: 'Scene', gen_ph: 'Outfit, place, mood…',
  gen_btn: 'Create photo', gen_working: 'Creating… (20–40 s)', gen_error: 'The photo could not be created. Try again.', gen_none: 'Your photos appear here.',
  gallery: 'Gallery', gallery_empty: 'No photos yet. Ask for one in a chat or use the photo studio.', favorites: 'Favorites',
  level: 'Level {n}', xp: '{n} XP', next_level: '{n} XP to level {l}',
  quick_photo: 'Photo', quick_scene: 'Scene', quick_voice: 'Voice', quick_roleplay: 'Roleplay',
  roleplay_prefill: '*leans in close* Let\'s play a little game… ',
  my_gallery: 'My gallery',
});
Object.assign(tr, {
  blocked: 'Bu isteğe izin verilmiyor. Karakterler her zaman yetişkindir ve asla gerçek kişiler değildir.', report: 'Bildir', reported: 'Bildirildi — teşekkürler.',
  waking: 'Sunucu uyanıyor… ilk açılış bir dakika kadar sürebilir.',
  free: '%100 ÜCRETSİZ', hero_badge: 'Tüm özellikler açık', hero_title: 'Sana Özel', hero_title2: 'Yapay Zekâ Partneri', hero_cta: 'Ücretsiz sohbete başla',
  cast_title: 'Velvet Cake AI Karakterleri', cast_sub: 'Her biri kendine özgü, duyarlı ve konuşmaya hazır.', badge_new: 'YENİ', badge_live: 'CANLI', lv: 'Sv.{n}', chat_now: 'Sohbet et',
  banner_title: 'Hayalindeki yapay zekâ partnerini yarat', banner_sub: 'Görünümünü, kişiliğini ve hikâyesini sen seç.', banner_cta: 'Yapay zekânı oluştur — ÜCRETSİZ',
  stat_chats: 'Sohbet', stat_photos: 'Fotoğraf', stat_level: 'Seviye', filter_new: 'Yeni',
  tab_live: 'Canlı',
  explore: 'Keşfet', stories: 'Hikâyeler', watch_story: 'Mesaj at', story_now: 'şimdi',
  tile_live: 'Canlı Aksiyon', tile_live_sub: 'Etkileşimli sahneler',
  tile_roleplay: 'Rol Yapma', tile_roleplay_sub: '12 senaryo',
  tile_roulette: 'Rulet', tile_roulette_sub: 'Rastgele eşleşme',
  tile_generate: 'Fotoğraf stüdyosu', tile_generate_sub: 'Fotoğraf üret',
  live_title: 'Canlı Aksiyon', live_sub: 'Birini seç, bir sahne seç — senin için yapsın.',
  live_pick: 'Kimi seçiyorsun', live_scenes: 'Ne yapsın?', live_scenes_m: 'Ne yapsın?',
  live_locked: 'Seviye {n}', live_need: 'Bu sahneyi açmak için {n}. seviyeye ulaş. XP kazanmak için daha çok sohbet et.',
  live_preparing: '{name} hazırlanıyor…', live_next: 'Nasıl karşılık veriyorsun?', live_error: 'Sahne oluşturulamadı. Tekrar dene.',
  choice_go: 'Onunla git', choice_challenge: 'Meydan oku', choice_tease: 'Sen de kızdır', choice_kiss: 'Onu öp',
  choice_go_m: 'Onunla git', choice_challenge_m: 'Meydan oku', choice_kiss_m: 'Onu öp',
  follow_go: 'Tereddüt etmeden peşinden geliyorum… benim için ne planladın?',
  follow_challenge: '*kollarımı kavuşturup sırıtıyorum* Zorla o zaman. Ya istemezsem?',
  follow_tease: '*yaklaşıp fısıldıyorum* Öyle mi? Benimle başa çıkabileceğini mi sanıyorsun?',
  follow_kiss: '*seni kendime çekip yavaşça öpüyorum*',
  roleplay_title: 'Rol Yapma', roleplay_sub: 'Bir senaryo seç, partnerini seç ve hikâyeye gir.',
  roleplay_pick: 'Kim katılsın?',
  roulette_title: 'Rulet', roulette_sub: 'Çevir ve yeni biriyle tanış. Bu gece kim olacak?', spin: 'Çevir', spin_again: 'Tekrar çevir', chat_with: '{name} ile sohbet et',
  gen_title: 'Fotoğraf stüdyosu', gen_sub: 'Bir karakter seç, sahneyi anlat, fotoğrafını al.', gen_who: 'Kim', gen_scene: 'Sahne', gen_ph: 'Kıyafet, mekân, hava…',
  gen_btn: 'Fotoğraf üret', gen_working: 'Üretiliyor… (20–40 sn)', gen_error: 'Fotoğraf üretilemedi. Tekrar dene.', gen_none: 'Fotoğrafların burada görünür.',
  gallery: 'Galeri', gallery_empty: 'Henüz fotoğraf yok. Bir sohbette iste ya da fotoğraf stüdyosunu kullan.', favorites: 'Favoriler',
  level: 'Seviye {n}', xp: '{n} XP', next_level: '{l}. seviyeye {n} XP',
  quick_photo: 'Fotoğraf', quick_scene: 'Sahne', quick_voice: 'Ses', quick_roleplay: 'Rol yap',
  roleplay_prefill: '*yaklaşarak* Seninle küçük bir oyun oynayalım… ',
  my_gallery: 'Galerim',
});

// Live Action scenes: label keys + the English prompt used for the photo
export const SCENES = [
  { id: 'flower', level: 1, en: 'Put a flower in your hair', tr: 'Saçına bir çiçek tak', prompt: 'putting a flower in the hair, soft sunset light, dreamy smile', mPrompt: 'holding a single red rose, soft sunset light, charming smile', mEn: 'Bring me a rose', mTr: 'Bana bir gül getir' },
  { id: 'coffee', level: 1, en: 'Bring me morning coffee', tr: 'Bana sabah kahvesi getir', prompt: 'bringing coffee in the morning, wearing an oversized shirt, sunlit bedroom' },
  { id: 'kiss', level: 2, en: 'Blow me a kiss', tr: 'Bana bir öpücük gönder', prompt: 'blowing a kiss to the camera, playful flirty smile, soft lighting' },
  { id: 'selfie', level: 2, en: 'Take a mirror selfie', tr: 'Aynada selfie çek', prompt: 'taking a mirror selfie, playful pose, bedroom' },
  { id: 'wink', level: 3, en: 'Wink at me', tr: 'Bana göz kırp', prompt: 'winking at the camera, close-up, sultry smile' },
  { id: 'dress', level: 3, en: 'Get ready for our date', tr: 'Buluşmamız için hazırlan', prompt: 'getting ready for a date in a little black dress, applying lipstick, vanity mirror', mPrompt: 'getting ready for a date, buttoning a black shirt, mirror, warm light' },
  { id: 'pose', level: 4, en: 'Strike a pose', tr: 'Poz ver', prompt: 'striking a model pose, glamour shot, studio lighting' },
  { id: 'dance', level: 5, en: 'Dance for me', tr: 'Benim için dans et', prompt: 'dancing sensually, motion blur, club lighting' },
  { id: 'lingerie', level: 5, en: 'Show me your lingerie', tr: 'İç çamaşırını göster', prompt: 'wearing elegant black lace lingerie, boudoir setting, alluring pose', mPrompt: 'shirtless in black boxer briefs, boudoir setting, confident pose', mEn: 'Show me what\'s under the shirt', mTr: 'Gömleğinin altını göster' },
  { id: 'bath', level: 6, en: 'Take a bubble bath', tr: 'Köpük banyosu yap', prompt: 'relaxing in a bubble bath, candles, glowing skin' },
  { id: 'shower', level: 6, en: 'Hop in the shower', tr: 'Duşa gir', prompt: 'in a steamy shower behind fogged glass, water droplets, glistening skin' },
];

export function t(key, vars) {
  const dict = lang === 'tr' ? tr : en;
  let s = dict[key] ?? en[key] ?? key;
  if (vars) for (const k of Object.keys(vars)) s = s.split(`{${k}}`).join(String(vars[k] ?? ''));
  return s;
}

/** Translate a data value (trait, interest…) — returns it unchanged in English. */
export const tv = (value) => (lang === 'tr' && trValues[value]) || value;

/** Pick the right language field of a character: pick(c, 'tagline') → tagline_tr in Turkish. */
export const pick = (obj, field) => (obj && ((lang === 'tr' && obj[`${field}_tr`]) || obj[field])) || '';

/** Scene label + photo prompt adapted to the character's gender. */
export function sceneFor(scene, gender) {
  const male = gender === 'male';
  return {
    ...scene,
    label: (lang === 'tr' ? (male && scene.mTr) || scene.tr : (male && scene.mEn) || scene.en),
    prompt: (male && scene.mPrompt) || scene.prompt,
  };
}

/** XP needed for each level (same table as the server). */
export const LEVELS = [0, 500, 1000, 2000, 3000, 4000, 5000, 7000, 10000, 15000];
export function levelInfo(xp = 0) {
  let lvl = 1;
  LEVELS.forEach((need, i) => { if (xp >= need) lvl = i + 1; });
  const next = LEVELS[lvl] ?? null;
  const prev = LEVELS[lvl - 1] ?? 0;
  return { level: lvl, next, toNext: next === null ? 0 : next - xp, pct: next === null ? 1 : (xp - prev) / (next - prev) };
}
