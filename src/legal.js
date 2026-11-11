// Legal texts in English and Turkish. They describe how the app actually works
// (guest accounts, storage keys, processors). Update them when the product changes.
export const BRAND = 'Velvet Cake AI';
export const OPERATOR = 'LenstedReal';
export const SITE_URL = 'https://velvetcakeai.vercel.app';
export const CONTACT_EMAIL = 'contact_velvetai@protonmail.com';
export const UPDATED = { en: '12 November 2026', tr: '12 Kasım 2026' };

const en = {
  privacy: {
    title: 'Privacy Policy',
    sections: [
      {
        h: 'Who we are',
        body: `${BRAND} (“we”, “us”) is an 18+ interactive AI companion and roleplay service operated by ${OPERATOR}. This policy explains what we collect, why, who processes it and how you can control it. Site: ${SITE_URL}. Contact: ${CONTACT_EMAIL}.`,
      },
      {
        h: 'Age requirement',
        body: 'The service is for adults only. You must be at least 18 years old. We do not knowingly collect data from anyone under 18; if we learn that an under-18 account exists, we delete it. Every character on the platform is an adult: the character creator and our servers reject any age below 18.',
      },
      {
        h: 'Data we collect',
        body: 'No sign-up is needed. Guest account: the first time you open Velvet we create an anonymous account tied to a random device ID stored on your device; we do not ask for your name, e-mail or phone number. Usage: characters you create, conversations and messages, links to photos you request, and how many messages, photos and voice replies you used in the current period. Technical: your IP address, used to enforce fair-use limits and prevent abuse, plus request logs kept by our hosting provider.',
      },
      {
        h: 'How we use data',
        body: 'To run your account, keep you signed in, show your characters and chat history, generate the replies, images and voice you ask for, prevent abuse and keep the service reliable. We do not sell your personal data and we do not use your chats for advertising. The app shows banner ads to cover its costs; see “Advertising” below.',
      },
      {
        h: 'AI processing (important)',
        body: 'Chats are not end-to-end encrypted. To produce a reply, your message, the recent conversation and the character description are sent from our server to our AI provider (OpenRouter and the model provider behind it). Image requests: the text prompt is sent to an AI image service (Pollinations.ai) and the finished picture is loaded by your phone directly from that service, so it also sees your IP address. Voice: the text of the message you want to hear is sent to Microsoft’s online text-to-speech service. Do not put passwords, ID numbers, financial details or other people’s private information into chats or prompts.',
      },
      {
        h: 'Storage on your device',
        body: 'We store a few values on your device instead of cookies: velvet_device (your anonymous device ID), velvet_token (keeps your guest session, valid for up to 30 days), velvet_age_ok (remembers you passed the 18+ gate) and velvet_lang (your language). Clearing the app’s data removes them and your old guest chats can no longer be opened from that device. We run no analytics trackers. The ad banner is a separate web frame that may keep its own cookies; see “Advertising”.',
      },
      {
        h: 'Who processes your data',
        body: 'App server: Render. Database: MongoDB Atlas (guest accounts, characters, conversations, media links). Download and policy page hosting: Vercel. Chat replies: OpenRouter and the underlying model provider. Images: Pollinations.ai; character portraits and default avatars are loaded from third-party image hosts, which receive your IP address like any website you visit. Voice: Microsoft online text-to-speech; the audio is kept on our server for a few minutes so your phone can play it, then discarded. Advertising: banner ads are served by ExoClick (EXOCLICK SL, Spain) inside an isolated web frame. When a banner loads, ExoClick receives your IP address, device and browser information and may set its own cookies in that frame to measure and limit ads; we do not give it your chats, characters or account data. Ads are labelled, and tapping one opens your browser. Each provider receives only what is needed for the feature you use. We may disclose data when the law requires it or to prevent serious harm or illegal abuse, including child sexual abuse material.',
      },
      {
        h: 'Retention',
        body: 'Your guest account, characters, conversations and photo links are kept until you delete them. Use "Delete my data" on the Me screen to erase your account, chats, characters and photo links at once. Usage counters are kept only for the current limit period. Hosting logs are kept by the provider for a limited period. Generated images are stored by the image service under its own policy.',
      },
      {
        h: 'Your rights',
        body: `You can delete your conversations, characters and the whole account in the app at any time (Me → Delete my data). For any other request — a copy of your data or a correction — e-mail ${CONTACT_EMAIL} and include the device ID from your device storage so we can find your anonymous account. Where GDPR / UK GDPR applies you have the rights of access, rectification, erasure, restriction, portability and objection, and the right to complain to your data-protection authority. If you are in Türkiye you have the rights listed in Article 11 of Law No. 6698 (KVKK).`,
      },
      {
        h: 'Security',
        body: `Sessions use signed access tokens and the app talks to our server over HTTPS. Your guest account is protected by your device ID, so do not share it. No system is completely secure; if you suspect unauthorised access, write to ${CONTACT_EMAIL}.`,
      },
      {
        h: 'International transfers',
        body: 'Our providers store and process data in the United States, the European Union and other countries. By using the service you understand that your data may be processed outside your country.',
      },
      {
        h: 'Changes',
        body: 'We may update this policy. The “Last updated” date at the top changes whenever we do, and the current version is always on this page.',
      },
      {
        h: 'Contact',
        body: `Operator: ${OPERATOR}. E-mail: ${CONTACT_EMAIL}. Website: ${SITE_URL}.`,
      },
    ],
  },
  terms: {
    title: 'Terms of Service',
    sections: [
      {
        h: 'Agreement',
        body: `These Terms govern your use of ${BRAND} at ${SITE_URL}, operated by ${OPERATOR}. By passing the 18+ gate, creating an account or using the service you agree to these Terms, the Privacy Policy and the 18+ Age Policy. If you do not agree, do not use the service.`,
      },
      {
        h: '18+ only',
        body: 'You must be 18 or older and legally allowed to view adult content where you live. You will not create, request or share characters, images or stories that depict anyone under 18 — including descriptions such as “teen”, “schoolgirl”, “young-looking” or a stated age below 18. Illegal content is removed, the account is banned and it may be reported to the authorities.',
      },
      {
        h: 'What the service is',
        body: `${BRAND} is a free interactive roleplay and AI companion platform: ready-made and user-created adult characters, text chat, AI image generation, voice playback and related features. All characters are fictional; they are not real people. Everything they say and every image is generated by AI and can be inaccurate, inconsistent or offensive. Features shown as “coming soon” (such as video and live calls) are not available yet.`,
      },
      {
        h: 'Guest access and fair-use limits',
        body: 'You do not need to register. Velvet creates an anonymous guest account for your device automatically, and you are responsible for activity on it. Because every AI reply, photo and voice clip costs us real money with our providers, each visitor gets a free budget per period (by default 24 hours): a set number of messages, photos, voice replies and created characters. The current numbers and the time they refill are shown on the Me screen. Limits are counted per device and per IP address. We may change the limits, and we may suspend access for abuse, automation or attempts to get around them.',
      },
      {
        h: 'Free service, provided “as is”',
        body: 'The service is free: there are no subscriptions, tokens or payments, only the fair-use limits above. Availability, AI models, image generation and uptime may change, slow down or stop without notice. THE SERVICE IS PROVIDED “AS IS” AND “AS AVAILABLE”, WITHOUT WARRANTIES OF ANY KIND. AI output is entertainment only and is not professional, medical, psychological, legal or financial advice.',
      },
      {
        h: 'Your content',
        body: 'You keep your rights in the prompts and custom characters you create. You give us permission to store, process and display that content as needed to run the service, including sending prompts to our AI providers. Only submit content you have the right to submit. Do not create characters of real people without their consent and do not upload other people’s personal data.',
      },
      {
        h: 'Acceptable use',
        body: 'Do not: (1) involve minors in any sexual or exploitative way, or try to generate such content; (2) create sexual content about real, identifiable people; (3) use the service for scams, harassment, threats, malware or attacks; (4) scrape, automate, overload or abuse the API, or rotate devices or IP addresses to get around the limits; (5) bypass the age gate or security measures; (6) use the service where adult content is illegal for you. We may remove content and end access for violations.',
      },
      {
        h: 'AI and third parties',
        body: 'Replies come from third-party model APIs (OpenRouter). Images come from a third-party AI image service (Pollinations.ai) and voice from Microsoft online text-to-speech. Their availability and policies apply to those features, and we are not responsible for their outages or for model behaviour.',
      },
      {
        h: 'Intellectual property',
        body: `The ${BRAND} name, logo and interface belong to ${OPERATOR}. You may not copy the service, brand or logo for a competing product without permission. Third-party names and images belong to their owners.`,
      },
      {
        h: 'Liability',
        body: `To the fullest extent the law allows, ${OPERATOR} is not liable for indirect, incidental or consequential damages, or for the loss of data, chats or generated media. Because the service is free, our total liability is limited to the minimum amount your local law requires. Nothing here limits liability that cannot be limited by law, or your rights as a consumer.`,
      },
      {
        h: 'Termination',
        body: 'You may stop using the service at any time and ask us to delete your account. We may suspend or delete accounts that violate these Terms. Sections that by their nature should survive (intellectual property, liability, 18+ rules) remain in force.',
      },
      {
        h: 'Governing law',
        body: 'These Terms are governed by the law of the operator’s country of residence, without prejudice to mandatory consumer-protection rules of the country where you live. If a court finds a clause unenforceable, the rest remains in effect.',
      },
      {
        h: 'Contact',
        body: `Questions: ${CONTACT_EMAIL}. Operator: ${OPERATOR}.`,
      },
    ],
  },
  age: {
    title: '18+ Age Policy',
    sections: [
      {
        h: 'Adults only',
        body: `${BRAND} is an adult (18+) product. You must be eighteen (18) years of age or older — or the age of majority where you live, if that is higher — to enter or use the app.`,
      },
      {
        h: 'What you confirm',
        body: 'When you tap “I am 18 or older” you confirm that you are an adult, that you want to see adult roleplay content, and that you will not let minors use the service on your device. We store that confirmation on your device (velvet_age_ok) so we do not ask on every visit.',
      },
      {
        h: 'Characters are 18+',
        body: 'Official and user-created characters must be adults. The character creator only accepts ages from 21 upwards and our servers reject anything lower. Descriptions, names, images or chat that present a character as under 18 are forbidden and will be removed.',
      },
      {
        h: 'Zero tolerance for child sexual abuse material',
        body: 'Any attempt to create, request or distribute sexual content involving minors — real or fictional — is prohibited. Requests for pictures or characters that mention minors or real people are blocked automatically, and every AI reply has a Report link. We delete such content, ban the account and report it to the relevant authorities and providers where required.',
      },
      {
        h: 'If you are under 18',
        body: `Close the app and do not use it. If a parent or guardian believes a minor has used ${BRAND}, contact ${CONTACT_EMAIL} and we will delete the account.`,
      },
      {
        h: 'Related documents',
        body: 'This policy works together with our Terms of Service and Privacy Policy. Using the service after passing the gate means you accept all three.',
      },
    ],
  },
};

const tr = {
  privacy: {
    title: 'Gizlilik Politikası',
    sections: [
      {
        h: 'Biz kimiz',
        body: `${BRAND} (“biz”), ${OPERATOR} tarafından işletilen, yalnızca 18 yaş ve üzeri için sunulan etkileşimli bir yapay zekâ partner ve rol yapma hizmetidir. Bu politika hangi verileri topladığımızı, neden topladığımızı, kimlerin işlediğini ve bunları nasıl kontrol edebileceğini açıklar. Site: ${SITE_URL}. İletişim: ${CONTACT_EMAIL}.`,
      },
      {
        h: 'Yaş şartı',
        body: 'Hizmet yalnızca yetişkinler içindir. En az 18 yaşında olmalısın. 18 yaşından küçüklerden bilerek veri toplamayız; 18 yaşından küçük birine ait bir hesap olduğunu öğrenirsek sileriz. Platformdaki her karakter yetişkindir: karakter oluşturucu ve sunucularımız 18’in altındaki yaşları reddeder.',
      },
      {
        h: 'Topladığımız veriler',
        body: 'Kayıt olman gerekmez. Misafir hesabı: Velvet\'i ilk açtığında, cihazında saklanan rastgele bir cihaz kimliğine bağlı anonim bir hesap oluştururuz; adını, e-postanı veya telefon numaranı istemeyiz. Kullanım: oluşturduğun karakterler, sohbetler ve mesajlar, istediğin fotoğrafların bağlantıları ve mevcut dönemde kaç mesaj, fotoğraf ve sesli yanıt kullandığın. Teknik: adil kullanım sınırlarını uygulamak ve kötüye kullanımı önlemek için IP adresin ve barındırma sağlayıcımızın tuttuğu istek kayıtları.',
      },
      {
        h: 'Verileri nasıl kullanıyoruz',
        body: 'Hesabını çalıştırmak, oturumunu açık tutmak, karakterlerini ve sohbet geçmişini göstermek, istediğin yanıtları, görselleri ve sesleri üretmek, kötüye kullanımı önlemek ve hizmeti güvenilir tutmak için. Kişisel verilerini satmayız ve sohbetlerini reklam amacıyla kullanmayız. Uygulama, masraflarını karşılamak için banner reklam gösterir; aşağıdaki “Reklam” açıklamasına bak.',
      },
      {
        h: 'Yapay zekâ işleme (önemli)',
        body: 'Sohbetler uçtan uca şifreli değildir. Yanıt üretmek için mesajın, son konuşmalar ve karakter açıklaması sunucumuzdan yapay zekâ sağlayıcımıza (OpenRouter ve arkasındaki model sağlayıcısı) gönderilir. Görsel istekleri: yazdığın istek metni bir yapay zekâ görsel servisine (Pollinations.ai) gönderilir ve hazır görsel telefonun tarafından doğrudan bu servisten yüklenir; dolayısıyla servis IP adresini de görür. Ses: dinlemek istediğin mesajın metni Microsoft’un çevrimiçi metin okuma servisine gönderilir. Sohbetlere veya istek metinlerine şifre, kimlik numarası, finansal bilgi ya da başkalarına ait özel bilgiler yazma.',
      },
      {
        h: 'Cihazındaki depolama',
        body: 'Çerez yerine cihazında birkaç değer saklarız: velvet_device (anonim cihaz kimliğin), velvet_token (misafir oturumunu tutar, en fazla 30 gün geçerlidir), velvet_age_ok (18+ onayını hatırlar) ve velvet_lang (dil tercihin). Uygulama verilerini temizlemek bunları siler ve eski misafir sohbetlerin o cihazdan açılamaz. Analiz izleyicisi çalıştırmayız. Reklam bannerı ayrı bir web çerçevesidir ve kendi çerezlerini tutabilir; “Reklam” açıklamasına bak.',
      },
      {
        h: 'Verilerini kimler işler',
        body: 'Uygulama sunucusu: Render. Veritabanı: MongoDB Atlas (misafir hesaplar, karakterler, sohbetler, medya bağlantıları). İndirme ve politika sayfasının barındırması: Vercel. Sohbet yanıtları: OpenRouter ve arkasındaki model sağlayıcısı. Görseller: Pollinations.ai; karakter portreleri ve varsayılan avatarlar üçüncü taraf görsel sunucularından yüklenir ve bu sunucular, ziyaret ettiğin her site gibi IP adresini görür. Ses: Microsoft çevrimiçi metin okuma; ses dosyası telefonunun çalabilmesi için sunucumuzda birkaç dakika tutulur, sonra silinir. Reklam: banner reklamlar ExoClick (EXOCLICK SL, İspanya) tarafından yalıtılmış bir web çerçevesi içinde sunulur. Bir banner yüklendiğinde ExoClick IP adresini, cihaz ve tarayıcı bilgilerini alır ve reklamları ölçmek ve sınırlamak için o çerçevede kendi çerezlerini kullanabilir; sohbetlerini, karakterlerini veya hesap verilerini ona vermeyiz. Reklamlar etiketlidir ve bir reklama dokunmak tarayıcını açar. Her sağlayıcı yalnızca kullandığın özellik için gerekli olan veriyi alır. Yasa gerektirdiğinde ya da çocukların cinsel istismarı içerikleri dâhil ciddi zararı veya yasa dışı kötüye kullanımı önlemek için veri paylaşabiliriz.',
      },
      {
        h: 'Saklama süresi',
        body: 'Misafir hesabın, karakterlerin, sohbetlerin ve fotoğraf bağlantıların sen silene kadar saklanır. Ben ekranındaki "Verilerimi sil" ile hesabını, sohbetlerini, karakterlerini ve fotoğraf bağlantılarını tek seferde silebilirsin. Kullanım sayaçları yalnızca mevcut sınır dönemi boyunca tutulur. Barındırma kayıtları sağlayıcı tarafından sınırlı bir süre tutulur. Üretilen görseller, görsel servisinin kendi politikasına göre o serviste saklanır.',
      },
      {
        h: 'Hakların',
        body: `Sohbetlerini, karakterlerini ve hesabının tamamını istediğin zaman uygulama içinden silebilirsin (Ben → Verilerimi sil). Verilerinin bir kopyası veya düzeltilmesi gibi diğer talepler için ${CONTACT_EMAIL} adresine yaz ve anonim hesabını bulabilmemiz için cihaz depolamandaki cihaz kimliğini ekle. Türkiye\'de isen 6698 sayılı Kişisel Verilerin Korunması Kanunu\'nun (KVKK) 11. maddesindeki haklara sahipsin: verilerinin işlenip işlenmediğini öğrenme, bilgi talep etme, düzeltilmesini veya silinmesini isteme, aktarıldığı üçüncü kişileri öğrenme, işlemeye itiraz etme ve Kişisel Verileri Koruma Kurulu\'na şikâyette bulunma. GDPR\'ın uygulandığı durumlarda erişim, düzeltme, silme, kısıtlama, taşınabilirlik ve itiraz haklarına da sahipsin.`,
      },
      {
        h: 'Güvenlik',
        body: `Oturumlar imzalı erişim anahtarlarıyla yönetilir ve uygulama sunucumuzla HTTPS üzerinden konuşur. Misafir hesabın cihaz kimliğinle korunur; bu kimliği kimseyle paylaşma. Hiçbir sistem tamamen güvenli değildir; yetkisiz erişimden şüphelenirsen ${CONTACT_EMAIL} adresine yaz.`,
      },
      {
        h: 'Yurt dışına aktarım',
        body: 'Sağlayıcılarımız verileri Amerika Birleşik Devletleri, Avrupa Birliği ve başka ülkelerde saklar ve işler. Hizmeti kullanarak verilerinin bulunduğun ülke dışında işlenebileceğini kabul etmiş olursun.',
      },
      {
        h: 'Değişiklikler',
        body: 'Bu politikayı güncelleyebiliriz. Güncellediğimizde sayfanın başındaki “Son güncelleme” tarihi değişir; güncel sürüm her zaman bu sayfadadır.',
      },
      {
        h: 'İletişim',
        body: `İşletmeci: ${OPERATOR}. E-posta: ${CONTACT_EMAIL}. Web sitesi: ${SITE_URL}.`,
      },
    ],
  },
  terms: {
    title: 'Kullanım Şartları',
    sections: [
      {
        h: 'Sözleşme',
        body: `Bu Şartlar, ${OPERATOR} tarafından işletilen ${SITE_URL} adresindeki ${BRAND} hizmetini kullanımını düzenler. 18+ kapısından geçerek, hesap oluşturarak veya hizmeti kullanarak bu Şartları, Gizlilik Politikası’nı ve 18+ Yaş Politikası’nı kabul etmiş olursun. Kabul etmiyorsan hizmeti kullanma.`,
      },
      {
        h: 'Yalnızca 18+',
        body: '18 yaşında veya daha büyük olmalı ve yaşadığın yerde yetişkin içeriği görüntülemen yasal olmalıdır. 18 yaşından küçük herhangi birini tasvir eden karakter, görsel veya hikâye oluşturmayacak, istemeyecek ve paylaşmayacaksın — “genç kız”, “liseli”, “küçük görünen” gibi tanımlar veya 18’in altında belirtilen bir yaş da buna dâhildir. Yasa dışı içerik kaldırılır, hesap yasaklanır ve yetkili makamlara bildirilebilir.',
      },
      {
        h: 'Hizmet nedir',
        body: `${BRAND} ücretsiz, etkileşimli bir rol yapma ve yapay zekâ partner platformudur: hazır ve kullanıcıların oluşturduğu yetişkin karakterler, yazılı sohbet, yapay zekâ ile görsel üretimi, sesli okuma ve ilgili özellikler. Tüm karakterler kurgusaldır; gerçek kişiler değildir. Söyledikleri her şey ve her görsel yapay zekâ tarafından üretilir; hatalı, tutarsız veya rahatsız edici olabilir. “Yakında” olarak gösterilen özellikler (video ve canlı arama gibi) henüz kullanılamaz.`,
      },
      {
        h: 'Misafir erişimi ve adil kullanım sınırları',
        body: 'Kayıt olman gerekmez. Velvet cihazın için otomatik olarak anonim bir misafir hesabı oluşturur ve bu hesaptaki işlemlerden sen sorumlusun. Her yapay zekâ yanıtı, fotoğraf ve ses kaydı sağlayıcılarımızda bize gerçek para maliyeti çıkardığından, her ziyaretçiye dönem başına (varsayılan 24 saat) ücretsiz bir hak verilir: belirli sayıda mesaj, fotoğraf, sesli yanıt ve oluşturulan karakter. Güncel sayılar ve yenilenme zamanı Ben ekranında gösterilir. Sınırlar cihaz ve IP adresi başına sayılır. Sınırları değiştirebilir, kötüye kullanım, otomasyon veya sınırları aşma girişimlerinde erişimi askıya alabiliriz.',
      },
      {
        h: 'Ücretsiz hizmet, “olduğu gibi” sunulur',
        body: 'Hizmet ücretsizdir: abonelik, jeton veya ödeme yoktur; yalnızca yukarıdaki adil kullanım sınırları vardır. Erişilebilirlik, yapay zekâ modelleri, görsel üretimi ve çalışma süresi haber verilmeden değişebilir, yavaşlayabilir veya durabilir. HİZMET, HİÇBİR GARANTİ VERİLMEKSİZİN “OLDUĞU GİBİ” VE “MEVCUT OLDUĞU ŞEKLİYLE” SUNULUR. Yapay zekâ çıktıları yalnızca eğlence amaçlıdır; profesyonel, tıbbi, psikolojik, hukuki veya finansal tavsiye değildir.',
      },
      {
        h: 'İçeriğin',
        body: 'Yazdığın istek metinleri ve oluşturduğun özel karakterler üzerindeki hakların sende kalır. Bu içeriği, hizmeti çalıştırmak için gerektiği ölçüde saklamamıza, işlememize ve göstermemize, istek metinlerini yapay zekâ sağlayıcılarımıza göndermemiz dâhil, izin verirsin. Yalnızca gönderme hakkına sahip olduğun içeriği gönder. Rızası olmadan gerçek kişilerin karakterlerini oluşturma ve başkalarının kişisel verilerini yükleme.',
      },
      {
        h: 'Kabul edilebilir kullanım',
        body: 'Şunları yapma: (1) reşit olmayanları cinsel veya istismar edici herhangi bir biçimde dâhil etmek ya da böyle bir içerik üretmeye çalışmak; (2) gerçek, tanınabilir kişiler hakkında cinsel içerik oluşturmak; (3) hizmeti dolandırıcılık, taciz, tehdit, zararlı yazılım veya saldırı için kullanmak; (4) API\'yi kazımak, otomatikleştirmek, aşırı yüklemek veya kötüye kullanmak ya da sınırları aşmak için cihaz veya IP adresi değiştirmek; (5) yaş kapısını veya güvenlik önlemlerini aşmak; (6) yetişkin içeriğin senin için yasa dışı olduğu bir yerde hizmeti kullanmak. İhlal durumunda içeriği kaldırabilir ve erişimi sonlandırabiliriz.',
      },
      {
        h: 'Yapay zekâ ve üçüncü taraflar',
        body: 'Yanıtlar üçüncü taraf model API’lerinden (OpenRouter) gelir. Görseller üçüncü taraf bir yapay zekâ görsel servisinden (Pollinations.ai), ses ise Microsoft çevrimiçi metin okuma servisinden gelir. Bu özellikler için onların erişilebilirliği ve politikaları geçerlidir; kesintilerinden veya model davranışından sorumlu değiliz.',
      },
      {
        h: 'Fikri mülkiyet',
        body: `${BRAND} adı, logosu ve arayüzü ${OPERATOR}’e aittir. İzin almadan hizmeti, markayı veya logoyu rakip bir ürün için kopyalayamazsın. Üçüncü taraf adları ve görselleri sahiplerine aittir.`,
      },
      {
        h: 'Sorumluluk',
        body: `Yasanın izin verdiği azami ölçüde ${OPERATOR}; dolaylı, arızi veya sonuç olarak doğan zararlardan ya da veri, sohbet veya üretilmiş medya kaybından sorumlu değildir. Hizmet ücretsiz olduğundan toplam sorumluluğumuz, yerel yasanın gerektirdiği asgari tutarla sınırlıdır. Buradaki hiçbir hüküm, yasayla sınırlandırılamayan sorumluluğu veya tüketici olarak sahip olduğun hakları sınırlamaz.`,
      },
      {
        h: 'Sona erme',
        body: 'Hizmeti kullanmayı istediğin zaman bırakabilir ve hesabının silinmesini isteyebilirsin. Bu Şartları ihlal eden hesapları askıya alabilir veya silebiliriz. Niteliği gereği yürürlükte kalması gereken bölümler (fikri mülkiyet, sorumluluk, 18+ kuralları) geçerliliğini korur.',
      },
      {
        h: 'Uygulanacak hukuk',
        body: 'Bu Şartlar, yaşadığın ülkenin emredici tüketici koruma kurallarına halel gelmeksizin, işletmecinin ikamet ettiği ülkenin hukukuna tabidir. Bir mahkeme bir hükmü uygulanamaz bulursa geri kalan hükümler yürürlükte kalır.',
      },
      {
        h: 'İletişim',
        body: `Sorular: ${CONTACT_EMAIL}. İşletmeci: ${OPERATOR}.`,
      },
    ],
  },
  age: {
    title: '18+ Yaş Politikası',
    sections: [
      {
        h: 'Yalnızca yetişkinler',
        body: `${BRAND} yetişkinlere yönelik (18+) bir üründür. Uygulamaya girmek veya uygulamayı kullanmak için on sekiz (18) yaşında veya daha büyük — yaşadığın yerde reşit olma yaşı daha yüksekse o yaşta — olmalısın.`,
      },
      {
        h: 'Neyi onaylıyorsun',
        body: '“18 yaşında veya daha büyüğüm” düğmesine dokunduğunda yetişkin olduğunu, yetişkinlere yönelik rol yapma içeriği görmek istediğini ve cihazında reşit olmayanların hizmeti kullanmasına izin vermeyeceğini onaylarsın. Bu onayı cihazında (velvet_age_ok) saklarız; böylece her ziyarette yeniden sormayız.',
      },
      {
        h: 'Karakterler 18+',
        body: 'Hazır ve kullanıcıların oluşturduğu karakterler yetişkin olmak zorundadır. Karakter oluşturucu yalnızca 21 ve üzeri yaşları kabul eder, sunucularımız daha düşük değerleri reddeder. Bir karakteri 18 yaşından küçük gösteren açıklamalar, isimler, görseller veya sohbetler yasaktır ve kaldırılır.',
      },
      {
        h: 'Çocukların cinsel istismarı içeriklerine sıfır tolerans',
        body: 'Gerçek ya da kurgusal, reşit olmayanları içeren cinsel içerik oluşturmaya, istemeye veya dağıtmaya yönelik her girişim yasaktır. Reşit olmayanlardan veya gerçek kişilerden söz eden görsel ve karakter istekleri otomatik olarak engellenir ve her yapay zekâ yanıtında bir Bildir bağlantısı bulunur. Bu tür içeriği sileriz, hesabı yasaklarız ve gerektiğinde ilgili makamlara ve sağlayıcılara bildiririz.',
      },
      {
        h: '18 yaşından küçüksen',
        body: `Uygulamayı kapat ve kullanma. Bir ebeveyn veya vasi, reşit olmayan birinin ${BRAND} kullandığını düşünüyorsa ${CONTACT_EMAIL} adresine yazsın; hesabı sileriz.`,
      },
      {
        h: 'İlgili belgeler',
        body: 'Bu politika, Kullanım Şartları ve Gizlilik Politikası ile birlikte geçerlidir. Kapıdan geçtikten sonra hizmeti kullanmak üçünü de kabul ettiğin anlamına gelir.',
      },
    ],
  },
};

export const LEGAL = { en, tr };
export default LEGAL;
