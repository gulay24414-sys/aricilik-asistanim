window.BEEKEEPING_KNOWLEDGE = {
  MONTH_NAMES: [
    'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
    'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'
  ],

  REGIONS: {
    marmara: {
      id: 'marmara',
      name: 'Marmara Bölgesi (Silivri / Trakya Dahil)',
      shift: 0,
      flora: 'Kanola (Nisan), Akasya (Mayıs), Ayçiçeği & Ihlamur (Haziran–Temmuz), Püren & Kır Çiçekleri',
      summary: 'Silivri/Trakya’da Nisan ortasında Kanola açtığı için teşvik şurubu Nisan ortasında kesilir; Haziran sonu–Temmuz arası ana Ayçiçeği bal akımı görülür.'
    },
    karadeniz: {
      id: 'karadeniz',
      name: 'Karadeniz Bölgesi',
      shift: 0,
      flora: 'Kestane, orman gülü (komar), ıhlamur, yayla çiçekleri',
      summary: 'Nemli iklim nedeniyle kovan içi havalandırma ve kireç/varroa kontrolü kritik önem taşır. Sahilde kestane, yükseklerde yayla balı öne çıkar.'
    },
    ege: {
      id: 'ege',
      name: 'Ege Bölgesi',
      shift: -1,
      flora: 'Çam (basra), narenciye, kekik, hayıt, püren, badem',
      summary: 'Ilıman iklim sayesinde bahar erken başlar; oğul dönemi Mart sonu–Nisan başında yoğunlaşır. Çam balı için sonbahar akımı görülebilir.'
    },
    akdeniz: {
      id: 'akdeniz',
      name: 'Akdeniz Bölgesi',
      shift: -1,
      flora: 'Narenciye, keçiboynuzu, kekik, okaliptüs, yayla çiçekleri',
      summary: 'Türkiye’de sezonun en erken açıldığı bölgedir. Şubat sonundan itibaren hızlı gelişim ve erken oğul riski vardır.'
    },
    ic_anadolu: {
      id: 'ic_anadolu',
      name: 'İç Anadolu Bölgesi',
      shift: 1,
      flora: 'Geven, kekik, korunga, ayçiçeği, yonca, kır çiçekleri',
      summary: 'Kışlar soğuk ve uzun sürer; erken ilkbahar donlarına karşı kovan sıkıştırma ve geç kat verme büyük önem taşır.'
    },
    dogu_anadolu: {
      id: 'dogu_anadolu',
      name: 'Doğu Anadolu Bölgesi',
      shift: 1,
      flora: 'Geven, kekik, yüksek yayla çiçekleri, korunga',
      summary: 'Yüksek rakım nedeniyle bahar geç gelir, kış erken başlar. Haziran–Temmuz kısa ama çok kaliteli ana bal akımı yaşanır.'
    },
    guneydogu: {
      id: 'guneydogu',
      name: 'Güneydoğu Anadolu Bölgesi',
      shift: -1,
      flora: 'Badem, pamuk, kır çiçekleri, kekik, meyve ağaçları',
      summary: 'Yaz sıcakları çok yüksek olduğundan gölgelendirme, su temini ve yaz sonu yağmacılık kontrolü hayati önemdedir.'
    }
  },

  ALTITUDES: {
    sahil: { id: 'sahil', name: 'Sahil / Alçak Rakım (0–400 m)', shift: 0 },
    orta: { id: 'orta', name: 'Orta Rakım (400–900 m)', shift: 0 },
    yuksek: { id: 'yuksek', name: 'Yüksek / Yayla (900 m+)', shift: 1 }
  },

  PROVINCES_BY_REGION: {
    marmara: ['İstanbul', 'Tekirdağ', 'Edirne', 'Kırklareli', 'Çanakkale', 'Balıkesir', 'Bursa', 'Yalova', 'Kocaeli', 'Sakarya', 'Bilecik'],
    karadeniz: ['Ordu', 'Trabzon', 'Rize', 'Artvin', 'Giresun', 'Samsun', 'Sinop', 'Kastamonu', 'Bartın', 'Zonguldak', 'Karabük', 'Düzce', 'Bolu', 'Amasya', 'Tokat', 'Çorum', 'Gümüşhane', 'Bayburt'],
    ege: ['Muğla', 'İzmir', 'Aydın', 'Manisa', 'Denizli', 'Uşak', 'Kütahya', 'Afyonkarahisar'],
    akdeniz: ['Antalya', 'Mersin', 'Adana', 'Hatay', 'Isparta', 'Burdur', 'Kahramanmaraş', 'Osmaniye'],
    ic_anadolu: ['Ankara', 'Konya', 'Sivas', 'Kayseri', 'Eskişehir', 'Yozgat', 'Kırşehir', 'Kırıkkale', 'Aksaray', 'Nevşehir', 'Niğde', 'Karaman', 'Çankırı'],
    dogu_anadolu: ['Erzurum', 'Kars', 'Ardahan', 'Ağrı', 'Iğdır', 'Van', 'Hakkari', 'Bitlis', 'Muş', 'Bingöl', 'Tunceli', 'Elazığ', 'Malatya', 'Erzincan'],
    guneydogu: ['Şanlıurfa', 'Gaziantep', 'Diyarbakır', 'Mardin', 'Batman', 'Siirt', 'Şırnak', 'Adıyaman', 'Kilis']
  },

  DISTRICTS_BY_CITY: {
    'İstanbul': [
      'Adalar', 'Arnavutköy', 'Ataşehir', 'Avcılar', 'Bağcılar', 'Bahçelievler', 'Bakırköy', 'Başakşehir',
      'Bayrampaşa', 'Beşiktaş', 'Beykoz', 'Beylikdüzü', 'Beyoğlu', 'Büyükçekmece', 'Çatalca', 'Çekmeköy',
      'Esenler', 'Esenyurt', 'Eyüpsultan', 'Fatih', 'Gaziosmanpaşa', 'Güngören', 'Kadıköy', 'Kağıthane',
      'Kartal', 'Küçükçekmece', 'Maltepe', 'Pendik', 'Sancaktepe', 'Sarıyer', 'Silivri', 'Sultanbeyli',
      'Sultangazi', 'Şile', 'Şişli', 'Tuzla', 'Ümraniye', 'Üsküdar', 'Zeytinburnu'
    ],
    'Tekirdağ': ['Çorlu', 'Çerkezköy', 'Saray', 'Kapaklı', 'Malkara', 'Hayrabolu', 'Muratlı', 'Süleymanpaşa', 'Şarköy', 'Marmaraereğlisi', 'Ergene'],
    'Kırklareli': ['Merkez', 'Demirköy', 'Vize', 'Lüleburgaz', 'Babaeski', 'Pınarhisar', 'Kofçaz', 'Pehlivanköy'],
    'Edirne': ['Merkez', 'Keşan', 'Uzunköprü', 'İpsala', 'Enez', 'Havsa', 'Lalapaşa', 'Meriç', 'Süloğlu'],
    'Çanakkale': ['Merkez', 'Ayvacık', 'Bayramiç', 'Biga', 'Bozcaada', 'Çan', 'Eceabat', 'Ezine', 'Gelibolu', 'Gökçeada', 'Lapseki', 'Yenice'],
    'Balıkesir': ['Merkez', 'Edremit', 'Ayvalık', 'Burhaniye', 'Gönen', 'Bandırma', 'Dursunbey', 'Bigadiç', 'Sındırgı', 'Susurluk'],
    'Bursa': ['Osmangazi', 'Nilüfer', 'Yıldırım', 'İnegöl', 'Mustafakemalpaşa', 'Karacabey', 'Orhaneli', 'Keles', 'Gemlik', 'Mudanya'],
    'Sakarya': ['Adapazarı', 'Hendek', 'Akyazı', 'Karasu', 'Geyve', 'Sapanca', 'Taraklı', 'Pamukova'],
    'Kocaeli': ['İzmit', 'Gebze', 'Kandıra', 'Gölcük', 'Karamürsel', 'Kartepe', 'Başiskele'],
    'Ordu': ['Altınordu', 'Ünye', 'Fatsa', 'Mesudiye', 'Gölköy', 'Aybastı', 'Akkuş', 'Korgan', 'Perşembe', 'Ulubey'],
    'Trabzon': ['Ortahisar', 'Akçaabat', 'Maçka', 'Of', 'Sürmene', 'Araklı', 'Tonya', 'Vakfıkebir', 'Çaykara'],
    'Rize': ['Merkez', 'Çamlıhemşin', 'Ardeşen', 'Pazar', 'Fındıklı', 'İkizdere', 'Güneysu', 'Kalkandere'],
    'Artvin': ['Merkez', 'Borçka', 'Şavşat', 'Ardanuç', 'Hopa', 'Yusufeli', 'Murgul', 'Arhavi'],
    'Muğla': ['Menteşe', 'Milas', 'Marmaris', 'Datça', 'Fethiye', 'Köyceğiz', 'Ortaca', 'Ula', 'Bodrum', 'Yatağan', 'Seydikemer'],
    'İzmir': ['Bornova', 'Kemalpaşa', 'Ödemiş', 'Tire', 'Bergama', 'Seferihisar', 'Urla', 'Çeşme', 'Menderes', 'Torbalı', 'Bayındır'],
    'Antalya': ['Muratpaşa', 'Alanya', 'Manavgat', 'Kumluca', 'Kaş', 'Finike', 'Korkuteli', 'Elmalı', 'Akseki', 'Gündoğmuş', 'Gazipaşa'],
    'Mersin': ['Yenişehir', 'Tarsus', 'Silifke', 'Erdemli', 'Anamur', 'Mut', 'Gülnar', 'Bozyazı', 'Çamlıyayla'],
    'Adana': ['Seyhan', 'Çukurova', 'Kozan', 'İmamoğlu', 'Feke', 'Saimbeyli', 'Tufanbeyli', 'Aladağ', 'Karaisalı'],
    'Ankara': ['Çankaya', 'Polatlı', 'Beypazarı', 'Kızılcahamam', 'Nallıhan', 'Gölbaşı', 'Haymana', 'Çubuk', 'Elmadağ'],
    'Konya': ['Selçuklu', 'Meram', 'Beyşehir', 'Seydişehir', 'Akşehir', 'Ereğli', 'Bozkır', 'Hadim', 'Taşkent'],
    'Sivas': ['Merkez', 'Zara', 'Suşehri', 'Divriği', 'Kangal', 'Yıldızeli', 'Gürün', 'Gemerek', 'Koyulhisar'],
    'Erzurum': ['Yakutiye', 'Palandöken', 'Oltu', 'İspir', 'Tortum', 'Horasan', 'Pasinler', 'Narman', 'Şenkaya'],
    'Ardahan': ['Merkez', 'Posof', 'Göle', 'Çıldır', 'Hanak', 'Damal'],
    'Kars': ['Merkez', 'Kağızman', 'Sarıkamış', 'Selim', 'Susuz', 'Digor', 'Arpaçay'],
    'Van': ['İpekyolu', 'Edremit', 'Erciş', 'Gevaş', 'Bahçesaray', 'Çatak', 'Gürpınar', 'Özalp'],
    'Hakkari': ['Merkez', 'Yüksekova', 'Şemdinli', 'Çukurca', 'Derecik'],
    'Bingöl': ['Merkez', 'Genç', 'Solhan', 'Karlıova', 'Kiğı', 'Adaklı', 'Yayladere'],
    'Bitlis': ['Merkez', 'Tatvan', 'Ahlat', 'Hizan', 'Mutki', 'Adilcevaz', 'Güroymak'],
    'Şanlıurfa': ['Haliliye', 'Eyyübiye', 'Siverek', 'Viranşehir', 'Birecik', 'Suruç', 'Hilvan'],
    'Gaziantep': ['Şahinbey', 'Şehitkamil', 'Nizip', 'İslahiye', 'Nurdağı', 'Araban'],
    'Diyarbakır': ['Bağlar', 'Kayapınar', 'Ergani', 'Silvan', 'Lice', 'Kulp', 'Çermik']
  },

  // 12 aylık temel döngü (Marmara referanslı; bölge ve rakım kaydırmasıyla uyarlanır)
  MONTHLY_PLAN: [
    {
      month: 0,
      phase: 'Kış Salkımı & Dinlenme',
      feedingStatus: 'Sıvı Şurup Kesinlikle Yok',
      feedingType: 'danger',
      feedingDetail: 'Kovan açılmaz. Çok soğukta arı salkımı bozulmamalıdır. Yalnızca stok çok kritikse sıcak bir günde (12°C+) hızlıca çerçeve üstüne katı arı keki konur.',
      swarmRisk: 'Yok',
      honeyFlow: 'Yok',
      superAdvice: 'Tek katlı kışlatma düzeni korunur. Kovan kapağı altı nem kontrolü yapılır.',
      healthFocus: 'Kovan önündeki ölü arı temizliği ve fare/kuş ızgarası kontrolü.',
      tasks: [
        'Kovanları rüzgar ve yağmurdan koru, uçuş deliğinin kar veya ölü arılarla kapanmadığını dışarıdan kontrol et.',
        'Kovanı gereksiz yere kesinlikle açma; salkımı dağıtma.',
        'Bahar hazırlığı için boş çıta ve temel petekleri depoda hazırla.'
      ]
    },
    {
      month: 1,
      phase: 'Geç Kış / İlk Uyanış',
      feedingStatus: 'Gerekirse Katı Arı Keki',
      feedingType: 'warning',
      feedingDetail: 'Yavru üretimi yavaşça başlarken stok hızla tükenir. Açlık riski olan kovanlara 1 kg kadar proteinli veya sade katı arı keki verilebilir. Soğuk günlerde sıvı şurup verilmez.',
      swarmRisk: 'Yok',
      honeyFlow: 'Erken polen (fındık, söğüt, badem)',
      superAdvice: 'Arılar henüz sıkışık tutulmalıdır; fazla boş çıta varsa alınır, bölme tahtası ile ısı korunur.',
      healthFocus: 'Erken Nosema belirtisi (kovan önünde ishal lekesi) gözlemlenir.',
      tasks: [
        'Güneşli, rüzgarsız ve 14°C üstü bir öğle saatinde çok kısa stok kontrolü yap.',
        'Çıta üstü yemleme keki bitmişse yenile.',
        'Arıların içebileceği yakına temiz su kaynağı hazırla.'
      ]
    },
    {
      month: 2,
      phase: 'Erken İlkbahar Bakımı',
      feedingStatus: '1:1 Teşvik Şurubu (Hava 14°C+ ise)',
      feedingType: 'info',
      feedingDetail: 'Hava sıcaklığı gündüz 14–15°C üzerine çıkıp arılar uçuşa geçtiğinde ana arıyı yumurtaya teşvik için 1 ölçü şeker + 1 ölçü su (1:1) azar azar (kovan başı 250–400 ml, 2–3 günde bir) akşamüstü verilir.',
      swarmRisk: 'Çok Düşük',
      honeyFlow: 'Meyve ağaçları, karahindiba, söğüt poleni',
      superAdvice: 'İlk genel ilkbahar temizliği yapılır. Küflü/eski siyah petekler alınır; arıların sardığı kadar çıta bırakılır.',
      healthFocus: 'İlkbahar Varroa kontrolü (pudra şekeri veya taban tablası ile akar sayımı) ve yavru düzeni kontrolü.',
      tasks: [
        'İlk sıcak günde ana arının günlük yumurta atıp atmadığını kontrol et.',
        'Kovan tabanını temizle, nemli örtü bezlerini kurusuyla değiştir.',
        'Varroa yükü yüksekse bal akımı öncesi ruhsatlı organik asit uygulamasını planla.'
      ]
    },
    {
      month: 3,
      phase: 'Kanola (Kolza) Akımı & Hızlı Gelişim',
      feedingStatus: 'Nisan Ortası Kanola Açarken ŞURUBU KES!',
      feedingType: 'danger',
      feedingDetail: 'Silivri/Marmara’da Nisan ortasında (10–15 Nisan) Kanola ve meyve çiçekleri yoğun nektar vermeye başlar. Kanola açtığı anda şeker şurubu kesinlikle KESİLMELİDİR; aksi halde bala şurup karışır ve koloni kuluçkalığı bloke olur.',
      swarmRisk: 'Yüksek (Ay Sonu)',
      honeyFlow: 'Kanola (Kolza — Nisan ortası–Mayıs ortası), meyve ağaçları, hardal, erguvan',
      superAdvice: 'Kanola nektarı çok hızlı geldiği için kuluçkalıkta sıkışıklık oluşur; 8–10 çıtaya ulaşan kovana 2. katı (ballığı) atıp araya temel petek verin.',
      healthFocus: 'Yavru çürüklüğü, kireç hastalığı ve erken oğul memesi taraması.',
      tasks: [
        'Nisan ortasında kanola açmasıyla birlikte 1:1 teşvik şurubunu tamamen kes.',
        'Kanola akımında sıkışan kovanlara zamanında kat vererek oğul eğilimini önle.',
        'Tarım alanlarında kanola ilaçlamalarına karşı uçuş saatlerini takip et.'
      ]
    },
    {
      month: 4,
      phase: 'Kanola Sonu, Akasya & Oğul Zirvesi',
      feedingStatus: 'BESLEME YAPILMAZ (Kanola / Akasya Akımı)',
      feedingType: 'danger',
      feedingDetail: 'Mayıs başında kanola devam eder, ardından akasya ve kır çiçekleri açar. Bal kalitesi için kesinlikle şurup veya kek verilmez (sadece yağışlı uzun kesintide açlık riski varsa acil kontrol yapılır).',
      swarmRisk: 'ÇOK YÜKSEK',
      honeyFlow: 'Kanola (Mayıs ortasına kadar), akasya, kır çiçekleri, ıhlamur başlangıcı',
      superAdvice: 'Kanola balı hızlı kristalize olduğu için sırlanan çıtaları sağabilir veya alt kattan 1–2 kapalı yavrulu çıtayı üst kata çekerek oğulu engelleyebilirsiniz.',
      healthFocus: 'Haftalık oğul memesi (yüksük) kontrolü. Bal akımında kimyasal ilaç kullanılmaz.',
      tasks: [
        '7–10 günde bir çıta alt ve kenarlarındaki oğul memelerini kontrol et.',
        '8–10 çıtayı dolduran güçlü kovanlara 2. katı (ballığı) zamanında at.',
        'Uçuş deliğini tamamen aç, kovan içi sıcaklığı ve havalandırmayı rahatlat.'
      ]
    },
    {
      month: 5,
      phase: 'Ayçiçeği & Ihlamur Ana Bal Akımı',
      feedingStatus: 'BESLEME KESİNLİKLE YAPILMAZ',
      feedingType: 'danger',
      feedingDetail: 'Haziran sonu itibarıyla Silivri/Trakya’da Ayçiçeği ve orman kesimlerinde Ihlamur/Kestane ana nektar akımı başlar. Kesinlikle şurup veya kek verilmez.',
      swarmRisk: 'Orta (Ay Başında)',
      honeyFlow: 'Ayçiçeği (Haziran sonu–Temmuz), ıhlamur, kestane, kekik',
      superAdvice: '2. kattaki peteklerin %70’i dolmaya başlarsa boş kabarmış petek veya gerekiyorsa 3. kat verilir. Kovanı gereksiz açıp arının çalışma düzenini bozmamaya özen göster.',
      healthFocus: 'İlaçlama yapılmaz. Ayçiçeği öncesi zirai ilaçlamalara dikkat edilir; gölgede temiz su bulundurulur.',
      tasks: [
        'Kovan önü uçuş yoğunluğunu ve nektar gelişini izle.',
        'Sıcak öğle günlerinde kovanları gölgelemeyi veya üst havalandırmayı kontrol et.',
        'Oğul ihtimaline karşı kovan önü sakallanmasını gözlemle.'
      ]
    },
    {
      month: 6,
      phase: 'Ayçiçeği Zirve Akımı & Hasat Başlangıcı',
      feedingStatus: 'BESLEME YOK (Hasada Kadar)',
      feedingType: 'danger',
      feedingDetail: 'Temmuz ayı Silivri’de Ayçiçeği ana bal akımının zirvesidir. Hasat bitene kadar kesinlikle besleme yapılmaz.',
      swarmRisk: 'Düşük',
      honeyFlow: 'Ayçiçeği (Temmuz boyunca), püren ve yaz kır çiçekleri',
      superAdvice: 'Petek gözlerinin en az %70–80’i beyaz bal mumuyla sırlanmışsa bal olgunlaşmıştır ve Temmuz sonu–Ağustos başında sağım yapılabilir.',
      healthFocus: 'Hasat biter bitmez Varroa yükünü düşürmek çok önemlidir; kış arıları doğmadan akar temizliği başlamalıdır.',
      tasks: [
        'Sadece en az %70–80 oranında sırlanmış ballı çıtaları hasat et.',
        'Sağım sırasında yağmacılık olmaması için işlemleri hızlı ve kapalı alanda yap.',
        'Hasat sonrası kuluçkalıkta arının kendi yiyeceği kadar (en az 2–3 ballı çıta) bırak.'
      ]
    },
    {
      month: 7,
      phase: 'Hasat Sonu & Kış Arısı Yetiştirme',
      feedingStatus: 'Gerekirse Akşam 1:1 Destek (Yağmacılığa Dikkat)',
      feedingType: 'warning',
      feedingDetail: 'Nektar kuraklığında ana arının yumurtlamayı kesmemesi (kışlayacak genç arıların doğması) için stok azsa akşam karanlığına yakın az miktarda 1:1 destek verilebilir.',
      swarmRisk: 'Yok',
      honeyFlow: 'Az / Püren / Pamuk / Yaz sonu kuraklığı',
      superAdvice: 'Ballıktaki (2. kat) boş petekler temizletilip indirilebilir; fazla petekler balmumu güvesine karşı serin, havadar ve korunaklı yerde saklanır.',
      healthFocus: 'KRİTİK VARROA DÖNEMİ: Ağustos–Eylül’de doğacak işçi arılar kışı çıkaracak olan arılardır. Ruhsatlı Varroa mücadelesi mutlaka yapılmalıdır!',
      tasks: [
        'Hasat sonrası Varroa mücadelesini geciktirmeden uygula.',
        'Eşek arısı (sarıca) saldırılarına karşı uçuş deliklerini daraltmaya başla.',
        'Zayıf kovanları kontrol et; çok zayıfsa güçlü kovanla birleştirmeyi düşün.'
      ]
    },
    {
      month: 8,
      phase: 'Sonbahar Kışlık Stok Hazırlığı',
      feedingStatus: '2:1 Koyu Şurup (Stok Eksikse)',
      feedingType: 'warning',
      feedingDetail: 'Kovan stoğu 12–15 kg altında ise arılar soğuklar gelmeden sırlayabilsin diye 2 ölçü şeker + 1 ölçü su (2:1) koyu şurup akşamları verilir.',
      swarmRisk: 'Yok',
      honeyFlow: 'Püren, sarmaşık, sonbahar çiçekleri',
      superAdvice: '2. katta arı kalmamışsa üst kat indirilir, kovan tek katlı kompakt düzene alınır. Arıların sarmadığı boş petekler çıkarılır (sıkıştırma).',
      healthFocus: 'Yağmacılık zirve yapabilir; kovanı uzun süre açık bırakma, dışarıya şurup dökme.',
      tasks: [
        'Arı mevcuduna göre çıta sıkıştırması yap; arısız boş çıtaları depoya kaldır.',
        'Kışlık bal ve polen stoğunu kontrol et, eksikse 2:1 koyu şurupla tamamla.',
        'Ana arıların performansını son kez doğrula.'
      ]
    },
    {
      month: 9,
      phase: 'Kışlatma Öncesi Son Kontroller',
      feedingStatus: 'Hava Soğumadan Şurubu Bitir',
      feedingType: 'warning',
      feedingDetail: 'Gece sıcaklıkları 10°C altına düşmeden sıvı şurup beslemesi tamamen bitirilmelidir. Geç verilen sıvı şurup sırlanamaz ve kışın kovan içinde rutubete yol açar.',
      swarmRisk: 'Yok',
      honeyFlow: 'Yok / Çok Az',
      superAdvice: 'Kovan son kış düzenindedir: ortada yavrulu/esmer petekler, iki yanında dolu ballı/polenli çıtalar ve kenarda bölme tahtası.',
      healthFocus: 'Sonbahar Varroa kontrolü ve yavrusuz döneme yaklaşırken son temizlik (ör. okzalik asit takibi).',
      tasks: [
        'Uçuş deliklerini daralt ve fare ızgaralarını tak.',
        'Kovanı arkadan 1–2 cm hafifçe öne doğru eğik yerleştir (içerideki nem/su dışarı aksın).',
        'Kovan üstüne nemi emen temiz çuval/örtü bezi koy.'
      ]
    },
    {
      month: 10,
      phase: 'Kışa Giriş',
      feedingStatus: 'Sıvı Besleme Yok (Acil Durumda Kek)',
      feedingType: 'danger',
      feedingDetail: 'Artık sıvı besleme yapılmaz. Kış salkımı oluşmaya başlar. Tüm stok kontrolleri Ekim’de bitirilmiş olmalıdır.',
      swarmRisk: 'Yok',
      honeyFlow: 'Yok',
      superAdvice: 'Kovan kapaklarının rüzgarda uçmaması için üzerine ağırlık konur veya sabitlenir.',
      healthFocus: 'Yavrunun tamamen bittiği dönem; gerekiyorsa son yavrusuz dönem Varroa uygulaması yapılabilir.',
      tasks: [
        'Kovan kapaklarını ve rüzgar sabitlemelerini kontrol et.',
        'Arılıktaki kuru otları ve kovan altlarını farelere karşı temizle.',
        'Depodaki boş petekleri güveye karşı kontrol et.'
      ]
    },
    {
      month: 11,
      phase: 'Tam Kış Salkımı',
      feedingStatus: 'Besleme Yok (Sadece Acil Katı Kek)',
      feedingType: 'danger',
      feedingDetail: 'Arılar birbirine sokulup salkım kurarak ısı üretir (merkez ~34°C). Kovan açılmaz, rahatsız edilmez.',
      swarmRisk: 'Yok',
      honeyFlow: 'Yok',
      superAdvice: 'Hiçbir çıta müdahalesi yapılmaz.',
      healthFocus: 'Sessizlik, kuru ortam ve dışarıdan uçuş deliği tıkanıklığı kontrolü.',
      tasks: [
        'Kovanlara sarsıntı ve gürültü verecek müdahalelerden kaçın.',
        'Kayıt defterinden yılın bal verimini ve gelecek yıl hedeflerini değerlendir.',
        'Yeni sezon için kovan ve çıta tamirlerini yap.'
      ]
    }
  ],

  FEEDING_METHODS: [
    {
      id: 'spring-syrup',
      title: 'İlkbahar Teşvik Beslemesi (1:1 Şurup)',
      ratio: '1 kg toz şeker + 1 litre temiz içme suyu',
      when: 'İlkbaharda hava gündüz 14–15°C üstüne çıkıp uçuş başladığında, ana bal akımından önce.',
      stopWhen: 'Doğadan yoğun nektar gelmeye başladığında ve 2. kat (ballık) koyulmadan 15–20 gün önce KESİNLİKLE kesilir.',
      how: 'Su kaynatılıp ocaktan alındıktan sonra şeker içine dökülüp tamamen eritilir (şekeri suyla kaynatmayın!). Vücut sıcaklığına (ılık) gelince akşamüstü kovan içi yemlikle verilir.',
      warning: 'Asla bal akımı sırasında vermeyin; bala şeker karışır.'
    },
    {
      id: 'autumn-syrup',
      title: 'Sonbahar Kışlık Stok Beslemesi (2:1 Koyu Şurup)',
      ratio: '2 kg toz şeker + 1 litre temiz içme suyu',
      when: 'Bal hasadından sonra, Eylül – Ekim başı (gece sıcaklıkları 10–12°C altına kalıcı düşmeden).',
      stopWhen: 'Hava soğuduğunda ve arılar şurubu peteklere çekip sırlayamayacak hale geldiğinde kesilir.',
      how: 'Sıcak suya şeker eklenip eritilir, ılıyınca akşam karanlığına yakın verilir. Koyu olduğu için arılar suyu daha kolay uçurur ve hızlıca sırlayarak kış stoğu yapar.',
      warning: 'Sonbaharda yağmacılık çok yüksektir; kovan dışına damlatmayın ve uçuş deliklerini daraltın.'
    },
    {
      id: 'winter-fondant',
      title: 'Kış Acil Beslemesi (Katı Arı Keki / Fondan)',
      ratio: 'Hazır arı keki veya pudra şekeri + bal/invert şurup karışımı',
      when: 'Kasım – Şubat arası stok yetersizliği varsa.',
      stopWhen: 'Bahar gelip doğal nektar ve şurup dönemine geçildiğinde.',
      how: 'Sıcaklığın uygun olduğu sakin bir günde, salkımın hemen üstündeki çıta başlarına poşeti alttan yarım açılmış şekilde konur. Sıvı şurup verilmez!',
      warning: 'Kışın sıvı şurup vermek arıda rutubete ve ishal (Nosema) hastalığına yol açarak koloniyi söndürebilir.'
    }
  ],

  SWARM_GUIDE: {
    signs: [
      {
        title: 'Oğul Memeleri (Yüksükler)',
        detail: 'Çıtaların alt kenarlarında ve yanlarında aşağıya doğru sarkan, fıstık/yüksük benzeri ana arı memeleri görülür. İçinde larva ve arı sütü varsa oğul çok yakındır!'
      },
      {
        title: 'Kovan Önünde Sakallanma',
        detail: 'Gündüz ve akşam serinliğinde bile yüzlerce arı uçuş tahtasının önünde salkım gibi birikip boşta bekler.'
      },
      {
        title: 'Ana Arının Yumurtayı Azaltması',
        detail: 'Oğul çıkacak ana arı uçabilmek için zayıflar, yumurtlamayı azaltır; gözlerde taze günlük yumurta azalır.'
      },
      {
        title: 'Uçuş ve Çalışmada Durgunluk',
        detail: 'Arılar nektar/polen taşımayı yavaşlatır; kovanda gergin ve gürültülü bir uğultu artar.'
      }
    ],
    preventionSteps: [
      '2 katlı ve 8–10 arılı çıtalı kovanınızda sıkışmayı önlemek için kuluçkalıktaki kapalı yavrulu çıtalardan 1–2 tanesini üst kata (ballığa) çekip, alt kata boş kabarmış petek veya ham petek koyun.',
      'Alt katta her zaman ana arının yumurta atabileceği boş göz alanı bırakın (nektar/polen kuluçkalığı bloke etmesin).',
      '10 günde bir çıtaları kontrol edip başlangıç halindeki oğul memelerini temizleyin (ancak ana arının içeride olduğundan mutlaka emin olun, yoksa koloniyi anasız bırakırsınız!).',
      'Çok güçlenen koloniden 2–3 yavrulu çıta alarak yapay bölme yapın; hem oğulu önler hem kovan sayınızı güvenle artırırsınız.',
      'Yaşlı (2 yaş üstü) ana arılar daha sık oğul verir; genç ana arı ile çalışmak oğul eğilimini ciddi şekilde azaltır.',
      'Kovan içi sıcaklığını düşürmek için uçuş deliğini açın ve öğle güneşinde hafif gölge sağlayın.'
    ],
    captureSteps: [
      'Oğul genellikle kovanın yakınındaki bir ağaç dalına konar ve ilk 1–2 saat sakindir (bal mideleri dolu olduğu için sokma eğilimi düşüktür).',
      'Altına temiz bir boş kovan, oğul sepeti veya karton kutu tutarak dalı tek seferde sertçe silkeleyin (mümkünse içine 1 adet eski yavrulu/ballı çıta koyun, oğulu hemen tutar).',
      'Ana arı içeri girdiğinde diğer arılar kanat çırpıp Nasonov koku bezini yayarak peşinden yürür. Dalda kalan küçük gruplar 15–20 dk içinde kutuya toplanır.',
      'Akşam serinliğinde kovanı kalıcı yerine alın, ertesi gün 1:1 şurupla destekleyin. Ana kovanı ise ertesi gün kontrol edip sadece 1–2 güçlü kapalı meme bırakın ki ikincil (artçı) oğul çıkmasın.'
    ],
    causes: [
      'Kuluçkalık Sıkışması & Bloke: Nektar/polen akımı hızlandığında yavruluğun bal ile dolması ve ana arının yumurta atacak boş göz bulamaması.',
      'Aşırı Nüfus & Havalandırma Yetersizliği: Genç bakıcı arı sayısının çok artması, kovan içi sıcaklığın ve nemin yükselmesi.',
      'Yaşlı Ana Arı & Feromon Azalması: 2 yaşını geçmiş ana arıların ana arı feromonu düşer; işçi arılar yeni ana yetiştirme içgüdüsüne girer.',
      'Genetik Oğul Eğilimi: Bazı hatlarda/melezlerde sıkışıklık olmasa bile bahar zirvesinde oğul eğilimi yüksektir.'
    ],
    extraSigns: [
      'Kovan tabanında veya çıta alt kenarlarında içi yumurtalı/sütlü yüksük (yüksük başlangıcı) görülmesi en erken uyarıdır.',
      'Ana arının yumurtlamayı azaltıp zayıflaması (uçuşa hazırlanması) ve işçilerin ana arıyı itip kakması.',
      'Öğle saatlerinde kovan önünde yüzlerce arının "sakal" yapması ve tarlacı uçuşunun aniden yavaşlaması.',
      'Genç bakıcı arıların çıta üstlerinde sakin bekleyişi ve kovan içinde tiz "tıüt/kuak" ana arı sesleri (oğulun çıkmasına 1–2 gün kala).'
    ],
    postCleanupRule: 'Oğul memelerini temizledikten sonra kuluçkalığı genişletmezseniz arılar 5–9 gün içinde yeniden yüksük diker (kapalı meme 8. gün doğuma yaklaşır, 9. gün ilk oğul çıkar). Bu yüzden yüksük temizliği tek başına yetmez; mutlaka 1–2 kapalı yavrulu çıtayı üst kata/bölmeye çekip araya kabarmış boş petek vermelisiniz.',
    falseQueenVsSwarm: 'Yalancı ana durumunda memeler genellikle çıta ortasında, düzensiz ve çoklu yumurtalı olur; oysa gerçek oğul memeleri çoğunlukla çıta alt kenarlarında (7–15 adet) büyük ve düzgün fıstık kabuğu şeklindedir. Ana arıyı görmeden tüm memeleri kesinlikle bozmayın!'
  },

  SYMPTOM_TAGS: [
    { id: 'deformed_wings', label: 'Kanatsız veya kıvrık kanatlı arılar' },
    { id: 'mites_on_bees', label: 'Arı sırtında kahverengi-kırmızı parazitler (Varroa)' },
    { id: 'sunken_cappings', label: 'Delikli kapalı yavru / çökmüş koyu gözler' },
    { id: 'ropy_larva', label: 'Çürük yavru kokusu & iplik gibi uzayan larva' },
    { id: 'yellow_larva', label: 'Açık gözde sararmış larva & ekşimsi koku' },
    { id: 'diarrhea_spots', label: 'Kovan önü ve çıtalarda ishal lekeleri' },
    { id: 'chalk_mummies', label: 'Kovan önünde beyaz/gri kireçleşmiş mumya larva' },
    { id: 'webbing_combs', label: 'Peteklerde örümcek ağı gibi tünel & güve kurdu' },
    { id: 'dead_pile_front', label: 'Kovan önünde aniden yüzlerce ölü / titreyen arı' },
    { id: 'sac_larva', label: 'Gözde tulum/kese gibi su dolu ölü larva' },
    { id: 'crawling_bees', label: 'Kovan önünde sürünen / uçamayan arılar' },
    { id: 'slimy_honey', label: 'Peteklerde köpüklü/ekşimiş bal & siyah böcek' },
    { id: 'wasp_attack', label: 'Kovan önünde eşek arısı veya arı kuşu saldırısı' }
  ],

  DISEASES: [
    {
      id: 'varroa',
      name: 'Varroa (Varroa destructor)',
      severity: 'Çok Yüksek',
      category: 'Parazit',
      symptomsTags: ['deformed_wings', 'mites_on_bees'],
      symptoms: 'Arıların sırtında ve karnında toplu iğne başı kadar kırmızımsı-kahverengi akarlar; kanatları gelişmemiş/kıvrık doğan genç arılar (Deforme Kanat Virüsü); kovan mevcudunda hızlı erime ve kışın sönme.',
      cause: 'Yavru gözlerinin içinde üreyen, arıların yağ dokusuyla beslenen ve virüs taşıyan dış parazit.',
      fieldChecks: [
        'Uçuş tahtasında kanatsız/kıvrık kanatlı genç arıları kontrol edin.',
        'İşçi arıların sırtında ve karnında koyu kırmızı-kahverengi akar arayın.',
        'Erkek arı gözlerini açıp larva üzerinde akar yoğunluğunu sayın.'
      ],
      action: 'Formik Asit (%65, 15–25°C arası, kapalı yavruya da etki eder; 10 çıtalı kovana ort. 20–30 ml buharlaştırıcı ile) veya Okzalik Asit (yavrusuz kış başı dönemde: 1L su + 1kg şeker + 35g okzalik asit dihidrat çözeltisinden arılı çıta arası ~5 ml damlatma veya buharlaştırma) ya da ruhsatlı timol/şerit kullanın. Erkek arı gözü kesimi mekanik azaltma sağlar.',
      warning: 'Bal akımı sırasında ve ballık varken kesinlikle ilaç kullanmayın! Formik asidi 25°C üstünde uygularsanız ana arı kaybı olabilir.'
    },
    {
      id: 'afb',
      name: 'Amerikan Yavru Çürüklüğü (AYÇ)',
      severity: 'Acil / Bildirimi Zorunlu',
      category: 'Bakteriyel (Çok Bulaşıcı)',
      symptomsTags: ['sunken_cappings', 'ropy_larva'],
      symptoms: 'Kapalı yavru gözlerinde çökme, yağlı görünüm ve küçük delikler; dağınık (karabiber serpilmiş gibi) yavru düzeni; kibrit çöpü sokulup çekildiğinde 2–3 cm iplik gibi uzayan kahverengi yapışkan kitle ve tutkal/çürük balık kokusu.',
      cause: 'Paenibacillus larvae bakterisinin sporları (yıllarca petekte canlı kalır, yağmacılıkla hızla yayılır).',
      fieldChecks: [
        'Kovanı açar açmaz tutkal veya çürük balık benzeri ağır koku olup olmadığını koklayın.',
        'Kapalı yavru gözlerinin içe çökmüş, yağlı ve iğne ucu kadar delikli olup olmadığına bakın.',
        'Şüpheli gözün içine kibrit çöpü sokup çekin: 2–3 cm kahverengi iplik gibi uzuyorsa AYÇ kuvvetle muhtemeldir.'
      ],
      action: 'Şüphe halinde kovanı izole edin, diğer kovanlara aynı eldiven/el demiriyle dokunmayın! İl/İlçe Tarım Müdürlüğüne bildirin. İleri vakalarda bulaşık petek ve materyaller imha edilir; antibiyotik kullanılmaz.',
      warning: 'Bulaşıcıdır! Hasta kovanın ballı çıtalarını kesinlikle başka kovanlara vermeyin.'
    },
    {
      id: 'efb',
      name: 'Avrupa Yavru Çürüklüğü',
      severity: 'Orta–Yüksek',
      category: 'Bakteriyel',
      symptomsTags: ['yellow_larva'],
      symptoms: 'Genellikle açık (sırlanmamış) yavru gözlerindeki larvaların C şeklini kaybedip sararması, kahverengileşmesi ve ekşimsi bir koku yayması. İplik gibi uzamaz.',
      cause: 'Melissococcus plutonius bakterisi; özellikle ilkbaharda soğuk, açlık ve stres altındaki zayıf kolonilerde ortaya çıkar.',
      fieldChecks: [
        'Açık (sırlanmamış) gözlerdeki larvaların C duruşunu kaybedip sararıp eridiğini kontrol edin.',
        'Kibrit çöpü testinde iplik gibi uzama olmadığını ve ekşimsi koku geldiğini doğrulayın.'
      ],
      action: 'Kovanı daraltıp sıcak tutun, iyi besleyin, kötü petekleri alın, koloniyi güçlendirin ve gerekirse ana arıyı genç bir ana ile değiştirin.',
      warning: 'Antibiyotik kalıntı bırakır ve sorunu kökten çözmez; stres ve beslenme yönetimini düzeltmek esastır.'
    },
    {
      id: 'nosema',
      name: 'Nosema (Arı İshali)',
      severity: 'Yüksek',
      category: 'Mantar / Protozoa',
      symptomsTags: ['diarrhea_spots', 'crawling_bees'],
      symptoms: 'Uçuş tahtası, kovan ön duvarı ve çıta üstlerinde kahverengi-sarı ishal lekeleri; uçamayıp otların üzerinde sürünen arılar; ilkbaharda hızlı nüfus kaybı.',
      cause: 'Nemli ve havasız kışlatma, kalitesiz/fermente olmuş kış stoğu veya kışın sıvı şurup verilmesi.',
      fieldChecks: [
        'Uçuş tahtası ve kovan ön duvarında sarı-kahverengi leke izlerini inceleyin.',
        'Kovan önünde otlara tırmanıp uçamayan, karnı şişkin arılara bakın.'
      ],
      action: 'Kovan nemini giderin, temiz su kaynağı sağlayın, lekeli eski petekleri değiştirin ve iyi bal/şurup stoğu ile güçlü kışlatma yapın.',
      warning: 'İlkbahar başında sık görülür; kovan altını kuru ve güneş alan bir yerde tutmak büyük koruma sağlar.'
    },
    {
      id: 'chalkbrood',
      name: 'Kireç Hastalığı',
      severity: 'Orta',
      category: 'Mantar (Fungal)',
      symptomsTags: ['chalk_mummies'],
      symptoms: 'Kovan tabanında ve uçuş tahtası önünde beyaz, gri veya siyahlaşmış sert tebeşir/mumya benzeri ölü larvalar.',
      cause: 'Yüksek nem, soğuk ilkbahar geceleri ve havalandırması yetersiz kovanlar (özellikle Karadeniz/Marmara nemli bölgelerde).',
      fieldChecks: [
        'Uçuş tahtasında ve dip tabanında beyaz/gri sert tebeşir görünümlü mumya larvaları kontrol edin.',
        'Petekleri salladığınızda kurumuş mumyaların tıkırtı sesi çıkarıp çıkarmadığına bakın.'
      ],
      action: 'Kovan altını yerden yükseltin, güneş gören ve rüzgarsız yere alın, arısız fazla çıtaları çıkarıp koloniyi sıkıştırın. Tekrarlarsa hijyenik eğilimli genç bir ana arı verin.',
      warning: 'Antibiyotik etki etmez; nemi azaltmak ve koloniyi güçlendirmek temel çözümdür.'
    },
    {
      id: 'waxmoth',
      name: 'Büyük Balmumu Güvesi (Petek Güvesi)',
      severity: 'Orta',
      category: 'Zararlı',
      symptomsTags: ['webbing_combs'],
      symptoms: 'Özellikle depodaki boş esmer peteklerde veya zayıf kovanların kenar çıtalarında örümcek ağı benzeri tüneller, siyah dışkılar ve peteği yiyen beyaz kurtçuklar.',
      cause: 'Zayıf koloniler peteği koruyamaz veya depolanan petekler sıcak ve havasız bırakılmıştır.',
      action: 'Güçlü kovan kendi içinde güveye izin vermez. Depodaki petekleri serin, havadar ve ışık alan ortamda veya uygun soğuk/biyolojik yöntemle koruyun.',
      warning: 'Siyahlaşmış çok eski petekleri eritip taze temel petek kullanmak güve riskini azaltır.'
    },
    {
      id: 'pesticide',
      name: 'Zirai İlaç (Pestisit) Zehirlenmesi',
      severity: 'Acil',
      category: 'Çevresel Tehlike',
      symptomsTags: ['dead_pile_front'],
      symptoms: 'Kovan önünde aniden biriken yüzlerce taze ölü arı, dili dışarıda kalmış veya yerde titreyen/dönen felçli arılar, ani tarlacı kaybı.',
      cause: 'Çiçeklenme döneminde çevredeki tarla/bahçelere gündüz yapılan tarım ilacı uygulamaları.',
      action: 'İlaçlama yapılacağı biliniyorsa arıları akşamdan kapatıp yeterli havalandırma ve su verin; zehirlenme olmuşsa zehirli polen çıtalarını ayırıp temiz su ve hafif şurupla destekleyin.',
      warning: 'Çevredeki çiftçilerle iletişimde kalarak ilaçlamaların akşamüstü arı uçuşu bittikten sonra yapılmasını rica edin.'
    },
    {
      id: 'sacbrood',
      name: 'Tulumsu Yavru Çürüklüğü (Sacbrood)',
      severity: 'Orta',
      category: 'Viral',
      symptomsTags: ['sac_larva', 'sunken_cappings'],
      symptoms: 'Kapalı yavru gözlerinde delik ve düzensiz görünüm; larva pupa olmadan ölür ve cımbızla çekildiğinde içi sıvı dolu kese/tulum gibi bütün halde çıkar, ucu koyulaşır.',
      cause: 'Sacbrood virüsü (SBV); özellikle ilkbahar stresinde ve zayıf/hijyensiz kolonilerde görülür.',
      action: 'Kesin ilaç tedavisi yoktur. Hastalıklı çıtaları ayırın, koloniyi sıkıştırıp besleyin ve hijyenik özelliği yüksek genç bir ana arı ile değiştirin.',
      warning: 'Güçlü ve iyi beslenen koloniler virüslü larvaları hızla temizleyip kendiliğinden iyileşir.'
    },
    {
      id: 'tracheal',
      name: 'Trake Akarı (Acarapis woodi)',
      severity: 'Orta–Yüksek',
      category: 'İç Parazit',
      symptomsTags: ['crawling_bees'],
      symptoms: 'Arıların ön ve arka kanatları birbirinden ayrık ("K kanat" görünümü), uçamayıp kovan önünde yere düşen ve otlara tırmanan arılar; kış sonu hızlı sönme.',
      cause: 'Arının göğüs soluk borularına (trake) yerleşip hemolenf emen mikroskobik akar.',
      action: 'Mentol kristalleri veya formik asit buharlaştırma uygulamaları etkilidir. Dayanıklı hatlardan genç ana arı kullanımı ve iyi kışlatma koruma sağlar.',
      warning: 'Belirtileri Nosema ile karışabilir; kesin teşhis için mikroskobik inceleme gerekir.'
    },
    {
      id: 'shb',
      name: 'Küçük Kovan Böceği (Aethina tumida)',
      severity: 'Acil / Bildirimi Zorunlu',
      category: 'Bulaşıcı Zararlı',
      symptomsTags: ['slimy_honey'],
      symptoms: 'Kovan köşe ve dip tahtasında hızlı koşan küçük koyu kahverengi/siyah böcekler; peteklerde larvaların açtığı tüneller ve dışkı nedeniyle köpürüp ekşimiş, akışkanlaşmış bal.',
      cause: 'Petek, polen ve yavruyu yiyerek balı fermente eden istilacı kovan böceği.',
      action: 'Güçlü koloni tutun, kovan çatlaklarını kapatın, kovan içi yağ tuzakları kullanın ve şüphe durumunda derhal İl/İlçe Tarım Müdürlüğüne bildirin.',
      warning: 'Hasat odasında bekletilen ballı çıtalar hızlı süzülmeli; bulaşık kovanlar nakledilmemelidir.'
    },
    {
      id: 'wasps_birds',
      name: 'Eşek Arısı (Sarıca) & Arı Kuşu Zararı',
      severity: 'Orta–Yüksek',
      category: 'Avcı Zararlı',
      symptomsTags: ['wasp_attack'],
      symptoms: 'Yaz sonu–sonbaharda uçuş tahtası önünde tarlacıları yakalayıp parçalayan sarıca/eşek arıları; zayıf kovanlarda yağma ve stres; havada arı avlayan göçmen arı kuşları.',
      cause: 'Protein ve şeker ihtiyacı artan eşek arıları ile göç dönemindeki arı kuşu sürüleri.',
      action: 'Uçuş deliklerini daraltın, arılık çevresine elma sirkesi/mayalı tuzaklar asın (bal koymayın, arıları çeker!). Arı kuşu için sesli/görsel korkutucular kullanın.',
      warning: 'Arı kuşları koruma altındaki kuş türlerindendir; zarar verilmeden uzaklaştırılmalıdır.'
    }
  ],

  HIGH_YIELD_TIPS: [
    {
      title: '1. Genç ve Verimli Ana Arı ile Çalışın',
      detail: '1–2 yaşındaki genç ana arılar daha hızlı ve düzenli yumurtlar, bal akımına dev bir tarlacı ordusu yetiştirir ve çok daha az oğul verir.'
    },
    {
      title: '2. Bal Akımına Güçlü Koloniyle Girin',
      detail: '2 tane zayıf kovan yerine 1 tane 10+ çıtayı doldurmuş güçlü kovan her zaman katbekat fazla bal yapar. İlkbaharda zayıfları birleştirmekten çekinmeyin.'
    },
    {
      title: '3. 2. Katı (Ballığı) Ne Erken Ne Geç Verin',
      detail: 'Alt katta 8–10 çıta arı ile tamamen dolup üst çıta başları beyazlanmaya ("ağartma") başladığında 2. katı verin. Erken verirseniz ısı kaçar, geç verirseniz kovan oğula gider!'
    },
    {
      title: '4. Kabarmış Petek Hazırlığı Yapın',
      detail: 'Arıların 1 kg bal mumu üretmesi için yaklaşık 6–8 kg bal tüketmesi gerekir. Bal akımı döneminde hazır kabarmış petek vermek bal verimini %30–40 artırabilir.'
    },
    {
      title: '5. Şurubu Doğru Zamanda Kesin',
      detail: 'Bal akımından 15–20 gün önce teşvik şurubunu kesmek hem balınızın %100 saf ve kaliteli olmasını sağlar hem de kuluçkalıkta nektar için yer açar.'
    },
    {
      title: '6. Sırlanmadan Sağım Yapmayın',
      detail: 'Peteklerin en az %70–80’i bal mumuyla sırlanmadan alınan balda su oranı yüksek olur, ekşir ve kalitesi düşer.'
    },
    {
      title: '7. Hasat Sonrası Varroa’yı İhmal Etmeyin',
      detail: 'Bir sonraki yılın bahar gücü, bir önceki yıl Ağustos–Eylül aylarında sağlıklı doğan kış arılarına bağlıdır. Hasat sonrası Varroa mücadelesi gelecek yılın balının garantisidir.'
    },
    {
      title: '8. Temiz Su ve Gölgeleme Sağlayın',
      detail: 'Yaz sıcağında arılar kovanı soğutmak için su taşır. Arılığın yakınında boğulmayacakları taşlı/yüzer tahtalı temiz su bulundurmak tarlacıların nektara odaklanmasını sağlar.'
    }
  ],

  WINTER_CHECKLIST: [
    {
      id: 'wc-1',
      title: '2. Kat (Ballık) İndirme & Çıta Sıkıştırma',
      detail: 'Sonbaharda arı mevcudu azaldığı için üst kat indirilir, arıların basmadığı boş petekler kovanlardan alınır ve bölme tahtasıyla alan daraltılır.'
    },
    {
      id: 'wc-2',
      title: 'Yeterli Kış Bal ve Polen Stoğu (12–18 kg)',
      detail: 'Kuluçkalıktaki yan çıtalar tamamen sırlı bal ve polen dolu olmalıdır. Eksikse Ekim soğukları başlamadan 2:1 koyu şurupla tamamlanmalıdır.'
    },
    {
      id: 'wc-3',
      title: 'Sonbahar Varroa Mücadelesi',
      detail: 'Kışı geçirecek arıların parazitten arınmış olması gerekir; ruhsatlı sonbahar uygulaması tamamlanmış olmalıdır.'
    },
    {
      id: 'wc-4',
      title: 'Ana Arı ve Koloni Gücü Doğrulaması',
      detail: 'Anasız veya çok zayıf (3 çıta altı) kovanlar tek başına kışı çıkaramaz; sonbaharda güçlü bir kovanla birleştirilmelidir.'
    },
    {
      id: 'wc-5',
      title: 'Uçuş Deliği Daraltma ve Fare Izgarası',
      detail: 'Soğuk rüzgarı kesmek, eşek arılarını engellemek ve kovan içine fare girmesini önlemek için daraltıcı/ızgara takılır.'
    },
    {
      id: 'wc-6',
      title: 'Nem ve Havalandırma Önlemi',
      detail: 'Kışın arıyı soğuktan çok NEM öldürür. Üstte nefes alan kalın örtü bezi/çuval olmalı, kovan öne 1–2 cm hafif eğimli durmalıdır.'
    },
    {
      id: 'wc-7',
      title: 'Kovan Kapağı & Rüzgar Sabitlemesi',
      detail: 'Saç kapağın su geçirmediği kontrol edilir ve fırtınada açılmaması için üzerine ağırlık konur veya bağlanır.'
    },
    {
      id: 'wc-8',
      title: 'Acil Durum Kış Keki Hazırlığı',
      detail: 'Şubat–Mart gibi stok azalması ihtimaline karşı yedek katı arı keki el altında bulundurulur.'
    }
  ],

  BROOD_DEVELOPMENT: [
    {
      caste: 'Ana Arı (Kraliçe)',
      eggDays: 3,
      larvaDays: 5,
      cappedDays: 8,
      totalDays: 16,
      lifespan: '3–5 yıl (En verimli ilk 2 yıl)',
      role: 'Kovanın tek yumurtlayan dişisi; günde 1.500–2.000 yumurta atar ve feromonuyla koloniyi bir arada tutar.'
    },
    {
      caste: 'İşçi Arı (Dişi)',
      eggDays: 3,
      larvaDays: 6,
      cappedDays: 12,
      totalDays: 21,
      lifespan: 'Yazın 35–45 gün, Kışın 4–6 ay',
      role: '1–3. gün göz temizliği, 4–12. gün yavru besleme, 12–18. gün petek örme, 18–21. gün bekçilik, 21+ gün tarlacılık (nektar, polen, su, propolis).'
    },
    {
      caste: 'Erkek Arı (Dron)',
      eggDays: 3,
      larvaDays: 6.5,
      cappedDays: 14.5,
      totalDays: 24,
      lifespan: 'Yaz boyunca 40–60 gün (Sonbaharda kovandan atılır)',
      role: 'Döllenmemiş yumurtadan doğar. Görevi genç ana arılarla havada çiftleşmektir; iğnesi yoktur, bal toplamaz.'
    }
  ],

  QUEEN_COLORS: [
    { digits: '1 veya 6 ile biten yıllar', color: 'Beyaz', hex: '#f8fafc', example: '2021, 2026' },
    { digits: '2 veya 7 ile biten yıllar', color: 'Sarı', hex: '#facc15', example: '2022, 2027' },
    { digits: '3 veya 8 ile biten yıllar', color: 'Kırmızı', hex: '#ef4444', example: '2023, 2028' },
    { digits: '4 veya 9 ile biten yıllar', color: 'Yeşil', hex: '#22c55e', example: '2024, 2029' },
    { digits: '5 veya 0 ile biten yıllar', color: 'Mavi', hex: '#3b82f6', example: '2020, 2025' }
  ],

  BEE_RACES: [
    {
      name: 'Kafkas Arısı (Apis mellifera caucasica)',
      origin: 'Artvin / Ardahan (Macahel – Camili saf hattı)',
      traits: 'Dil uzunluğu 6.8–7.2 mm · Koyu gri/siyah renk · Çok yüksek propolis · Çok uysal',
      bestFor: 'Doğu Karadeniz, yüksek yaylalar ve derin çiçekli (yonca, korunga, geven) bölgeler',
      pros: 'Dünyanın en uzun dilli arısıdır (6.8–7.2 mm); yonca/korunga gibi derin çiçeklerden nektar alır. Çok sakin, az oğulcu ve propolis üretimi yüksektir.',
      cons: 'İlkbaharda geç gelişir, yoğun propolis yaptığı için çıtaları birbirine sıkı yapıştırır.',
      prosList: [
        'Dünyanın en uzun hortumlu (6.8–7.2 mm) bal arısıdır; derin korollalı çiçeklerden (korunga, yonca, üçgül) yüksek nektar toplar.',
        'Son derece sakin ve uysaldır; maskesiz dahi çalışmaya yakın yumuşak huylu koloniler oluşturur.',
        'Oğul verme eğilimi düşüktür, balı beyaz ve düzgün sırlama özelliğine sahiptir.',
        'Yüksek propolis toplama gücü sayesinde kovan içi hijyeni güçlüdür ve ek gelir (propolis üretimi) sağlar.'
      ],
      consList: [
        'İlkbaharda koloni gelişimi diğer ırklara göre 2–3 hafta daha geç başlar; erken bahar bal akımlarına zayıf girebilir.',
        'Aşırı propolis biriktirdiği için çıtalar, örtü bezi ve kat araları sıkı yapışır; muayenede el demiri zorlanır.',
        'Sıcak ve nemli alçak sahillerde yavru hastalıklarına (özellikle kireç/yavru çürüklüğü) karşı hassasiyet gösterebilir.',
        'Yağmacılık eğilimi bazı melezlerinde yüksek olabilir; sonbaharda uçuş deliği dikkatle daraltılmalıdır.'
      ]
    },
    {
      name: 'Anadolu Arısı (Apis mellifera anatoliaca)',
      origin: 'İç Anadolu ve Türkiye geneli',
      traits: 'Dil uzunluğu 6.3–6.6 mm · Sarı-kahverengi · Güçlü kışlama · Tutumlu stok',
      bestFor: 'İç Anadolu, Marmara, geçiş bölgeleri ve zorlu karasal iklimler',
      pros: 'Zorlu iklim, kuraklık ve soğuk kışlara yüksek dayanıklılık; kışlık stok tüketimi ekonomiktir.',
      cons: 'Bazı ekotipleri hırçın olabilir ve baharda oğul eğilimi gösterebilir.',
      prosList: [
        'Türkiye iklimine binlerce yılda adapte olduğu için sert kışları, ani bahar donlarını ve yaz kuraklığını kolay atlatır.',
        'Kış salkımında bal ve polen tüketimi çok ekonomiktir; az stokla kışı sağlıklı çıkarabilir.',
        'Yavru yetiştirme düzenini dışarıdaki nektar ve polen akımına göre hızla ayarlar, açlık riskini azaltır.',
        'Hastalık ve yerel zararlılara karşı direnci ithal ırklara kıyasla yüksektir.'
      ],
      consList: [
        'Yerel ekotiplerin bir kısmı (özellikle kontrolsüz melezler) hırçın ve sokma eğilimli olabilir.',
        'İlkbaharda sıkışık bırakılırsa orta-yüksek düzeyde oğul verme eğilimi gösterir.',
        'Nektar akımı çok yüksek yoğunluklu kısa dönemlerde (örn. ayçiçeği) İtalyan/Karniyol kadar hızlı kat doldurmayabilir.'
      ]
    },
    {
      name: 'Karniyol Arısı (Apis mellifera carnica)',
      origin: 'Orta Avrupa (Trakya, İstanbul/Silivri ve Marmara’da çok yaygın)',
      traits: 'Dil uzunluğu 6.4–6.8 mm · Koyu gri şeritli · Çok sakin · Hızlı bahar gelişimi',
      bestFor: 'Marmara (İstanbul/Silivri, Trakya), serin baharlı ve erken nektarlı bölgeler',
      pros: 'Çok uysal, çalışkan ve besin ekonomisi mükemmeldir. Nektar kesilince yumurtayı kısar, az stokla kışlar.',
      cons: 'İlkbaharda ani nüfus patlaması yaptığı için zamanında kat/bölme yapılmazsa oğul verir.',
      prosList: [
        'Çıta üzerinde son derece sakindir; petek üzerinde sabit durur, dağılmaz ve saldırgan değildir.',
        'İlkbaharda ilk polenle birlikte çok hızlı yavru yapar; Marmara ve Trakya’daki erken kanola/akasya akımına tam kadro yetişir.',
        'Kışlaması küçük/orta salkım halinde çok ekonomiktir; sonbaharda boşuna fazla yavru basıp balı tüketmez.',
        'Yön bulma (oryantasyon) kabiliyeti çok güçlüdür; yan yana dizili kovanlarda şaşırma (drift) azdır.'
      ],
      consList: [
        'Baharda ani nüfus patlaması yaşadığından erken kat verilmez veya bölünmezse şiddetli oğul verir.',
        'Uzun süreli nektar kesintilerinde yumurtlamayı sert biçimde kestiği için sonraki akıma arı sayısı düşebilir.',
        'Propolis kullanımı azdır; soğuk rüzgarlı bölgelerde kovan çatlaklarını kendisi az kapatır.'
      ]
    },
    {
      name: 'Muğla Arısı (Anadolu Çam Balı Ekotipi)',
      origin: 'Ege / Muğla – Aydın – Denizli Bölgesi',
      traits: 'Dil uzunluğu ~6.4 mm · Sarımsı-kahve · Yüksek ısı toleransı · Erken yavru',
      bestFor: 'Ege, Akdeniz sahili ve sonbahar Çam (Basra) Balı üretimi',
      pros: 'Çam (basra) balı akımına ve sıcak iklime kusursuz uyum sağlar; ilkbaharda çok hızlı koloni büyütür.',
      cons: 'Soğuk yüksek yaylalarda kışlatma performansı yerel ırklara göre daha düşüktür.',
      prosList: [
        'Sonbahar çam (Marchalina hellenica) balı akımında yüksek nem ve sıcaklığa rağmen aralıksız çalışır.',
        'Narenciye ve erken Ege flora akımlarında çok hızlı koloni mevcuduna ulaşır.',
        'Sıcak yaz günlerinde kovan içi havalandırma ve su taşıma refleksi çok gelişmiştir.'
      ],
      consList: [
        'Kışın sert ve uzun geçtiği İç/Doğu Anadolu yaylalarında yavruyu geç kestiği için kış kaybı riski taşır.',
        'Kışlık bal stoku tüketimi Anadolu ve Karniyol arısına göre biraz daha yüksektir.',
        'Nektarsız sıcak yaz sonlarında yağmacılığa karşı dikkatli yönetilmelidir.'
      ]
    },
    {
      name: 'İtalyan Arısı (Apis mellifera ligustica)',
      origin: 'İtalya (Dünya genelinde ticari bal üretiminde yaygın)',
      traits: 'Altın sarısı karın halkaları · 6.3–6.6 mm dil · Çok yüksek yumurtlama · Az propolis',
      bestFor: 'Uzun ve kesintisiz nektar akımlı ılıman sahil bölgeleri, ana arı ve paket arı üretimi',
      pros: 'Çok yüksek nüfus ve bal verimi, sakin mizaç, düşük oğul eğilimi ve beyaz düzgün sırlama.',
      cons: 'Kışın bile fazla yavru ve stok tüketir; yağmacılığa yatkındır, sert kışlara dayanıksızdır.',
      prosList: [
        'Ana arısı çok yüksek yumurtlama kapasitesine sahiptir; uzun süreli akımlarda 3–4 katlı dev koloniler kurar.',
        'Çok uysaldır, az propolis kullanır ve petek sırlaması bembeyaz/estetiktir (petek balı için ideal).',
        'Oğul eğilimi düşüktür ve temizlik (hijyenik) davranışı genelde iyidir.'
      ],
      consList: [
        'Sonbahar ve kış boyunca yavru faaliyetini sürdürmeye eğilimli olduğundan kışlık bal stokunu hızla tüketir; açlıktan sönme riski vardır.',
        'Yağmacılık (soygun) davranışı en yüksek ırklardan biridir; zayıf kovanlara hızla saldırır.',
        'Soğuk ve rüzgarlı bölgelerde (Marmara kışları dahil) iyi yalıtım ve yüksek stok olmadan kışlatılması zordur.'
      ]
    },
    {
      name: 'Buckfast Arısı (Kültür Melezi)',
      origin: 'İngiltere (Brother Adam tarafından geliştirilen kontrollü melez hat)',
      traits: 'Altın-kahve tonlar · Çok sakin · Düşük oğul · Yüksek hastalık direnci',
      bestFor: 'Profesyonel ve hobi arıcılar, yoğun bal akımlı bölgeler (F1 hatları)',
      pros: 'Son derece sakin, oğul eğilimi çok düşük, Varroa/Trake direnci yüksek ve bal verimi çok güçlüdür.',
      cons: 'F1 nesilden sonraki açık çiftleşmelerde (F2/F3) açılım yaparak aşırı hırçınlaşabilir; damızlık yenileme gerekir.',
      prosList: [
        'Birçok ırkın en iyi yönlerini birleştirir: yüksek bal verimi, sakinlik ve düşük oğul eğilimi.',
        'Trake akarı ve kuluçka hastalıklarına karşı seleksiyonla geliştirilmiş güçlü hijyenik davranışa sahiptir.',
        'Az propolis kullanır, çıta üzerinde çalışması çok rahattır.'
      ],
      consList: [
        'Saf ırk değil kontrollü bir melezdir; kendi kızları (F2) yerli erkeklerle çiftleşirse ciddi hırçınlık ve verim düşüşü görülebilir.',
        'Kışlık stok ihtiyacı Karniyol ve Anadolu arısından biraz daha fazladır.',
        'Sürekli performans için her 1–2 yılda bir sertifikalı F1 ana arı temini gerektirir.'
      ]
    },
    {
      name: 'Yığılca Arısı (Batı Karadeniz Ekotipi)',
      origin: 'Düzce / Yığılca ve Batı Karadeniz Ormanları',
      traits: 'Koyu kahverengi-gri · Uzun dil · Nemli orman uyumuna sahip · Güçlü kışlama',
      bestFor: 'Batı Karadeniz, Marmara doğusu (Kocaeli, Sakarya, İstanbul orman kuşağı) kestane ve ıhlamur alanları',
      pros: 'Orman balı (kestane, ıhlamur, orman gülü) ve yüksek nem koşullarında üstün performans gösterir.',
      cons: 'Çiçek nektarının kıt olduğu kuru bozkır alanlarında verimi düşebilir; bazı hatları savunmacıdır.',
      prosList: [
        'Nemli ormanlık bölgelerde rutubete ve soğuğa karşı direnci çok yüksektir.',
        'Kestane ve ıhlamur gibi kısa ama yoğun orman akımlarında hızlı nektar depolar.',
        'Yerli gen kaynağı olduğu için Marmara ve Karadeniz geçiş ikliminde hastalık direnci yüksektir.'
      ],
      consList: [
        'Kovan açıldığında savunma refleksi Kafkas/Karniyol kadar düşük değildir; körük kullanımı ister.',
        'Kurak ve yüksek rakımlı bozkır ikliminde yerli Anadolu arısı kadar verimli değildir.'
      ]
    },
    {
      name: 'Gökçeada (Efe) Arısı',
      origin: 'Çanakkale / Gökçeada (İzole ada ekosistemi)',
      traits: 'Orta boy · Rüzgara dayanıklı · Sakin · Tutumlu stok kullanımı',
      bestFor: 'Kuzey Ege ve Marmara sahil şeridi, rüzgarlı bölgeler',
      pros: 'Rüzgarlı iklimlerde güçlü uçuş kabiliyeti, yüksek uyum ve dengeli yavru gelişimi.',
      cons: 'Saf hat temini sınırlıdır; yoğun yağışlı kara kış bölgeleri için uygun değildir.',
      prosList: [
        'Ada iklimi nedeniyle rüzgarlı havalarda dahi tarlacılık yapabilme yeteneği yüksektir.',
        'Kekik ve püren gibi kıyı maki florasını çok iyi değerlendirir.',
        'İzole yapısı sayesinde yerel hastalıklara karşı doğal direnç taşır.'
      ],
      consList: [
        'Sert karasal kış koşullarının hakim olduğu iç bölgelerde kış kaybı riski artar.',
        'Saf damızlık ana arı temini sınırlı kontenjanla mümkündür.'
      ]
    },
    {
      name: 'Suriye Arısı (Apis mellifera syriaca / Hatay Ekotipi)',
      origin: 'Hatay, Güneydoğu Anadolu ve Doğu Akdeniz',
      traits: 'Küçük yapılı · Açık sarı karın · Aşırı sıcak toleransı · Çok erken bahar',
      bestFor: 'Çok sıcak Güneydoğu Anadolu ve Doğu Akdeniz ovaları',
      pros: '45°C’ye varan aşırı sıcaklara, kuraklığa ve eşek arısı saldırılarına yüksek direnç.',
      cons: 'Çok hırçın (savunmacı) ve aşırı oğulcu (onlarca oğul memesi yapabilir); soğuğa dayanıksızdır.',
      prosList: [
        'Aşırı sıcak ve kurak iklimlerde diğer tüm ırkların durduğu saatlerde bile nektar/su taşıyabilir.',
        'Eşek arısı (Vespa orientalis) ve yağmacılara karşı kovan savunması son derece etkilidir.',
        'Çok erken ilkbaharda (Şubat) hızlı çoğalır.'
      ],
      consList: [
        'Mizaç olarak oldukça serttir; duman az verilirse veya rüzgarda kovan açılırsa toplu saldırı gösterebilir.',
        'Aşırı derecede oğul eğilimlidir; bir kovanda 30–80 arası ana arı memesi yapabilir.',
        'Marmara, Karadeniz ve İç Anadolu’nun soğuk kışlarında yaşama şansı çok düşüktür.'
      ]
    },
    {
      name: 'Kırklareli / Trakya Arısı (Kıyı Ekotipi)',
      origin: 'Trakya (Kırklareli, Istranca Ormanları – Tekirdağ)',
      traits: 'Karniyol geçiş özellikleri · Koyu gri · Güçlü kışlama · Ihlamur/Ayçiçeği uyumu',
      bestFor: 'İstanbul (Silivri-Çatalca), Tekirdağ, Kırklareli ve Edirne arılıkları',
      pros: 'Trakya ve Silivri bölgesinin rüzgarlı kışlarına, bahar kanola/akasya ve yaz ayçiçeği akımlarına tam uyumludur.',
      cons: 'Bahar gelişimi hızlı olduğu için Mayıs ayında kat ve bölme takibi geciktirilmemelidir.',
      prosList: [
        'Silivri, Çatalca ve Trakya’daki ayçiçeği, kanola, ıhlamur ve püren akımına en yüksek yerel uyumu sağlar.',
        'Karadeniz rüzgarlarına ve ani bahar soğuklarına karşı salkım disiplini güçlüdür.',
        'Oldukça sakin çalışır, kışlık stok tüketimi dengelidir.'
      ],
      consList: [
        'Mayıs ayında kat verilmezse hızlı şekilde oğul hazırlığına girer.',
        'Saf hat korunmazsa çevredeki ticari ırklarla melezlenip özellik kaybedebilir.'
      ]
    }
  ],

  HIVE_SPECS: [
    { label: 'Langstroth Kovan Gövde (Dış)', value: 'Genişlik ~41.5–42 cm · Uzunluk ~50–50.5 cm · Yükseklik ~24.5 cm' },
    { label: 'Langstroth Çıta (Üst Çete)', value: 'Kulaklı toplam uzunluk 480 mm (48 cm) · Genişlik 25 mm · Kalınlık 20 mm' },
    { label: 'Langstroth Çıta (Yan & Alt)', value: 'Yan yükseklik 232 mm (23.2 cm) · Alt çete uzunluğu 448 mm (44.8 cm)' },
    { label: 'Dadant Kovan (Karadeniz/Büyük)', value: 'Daha derin kuluçkalık (~30 cm); tek katta geniş yumurtlama alanı, ağır gövde' },
    { label: 'Temel Ekipmanlar', value: 'Körük, el demiri (çerçeve kaldıracı), arıcı maskesi/tulumu, tel & mahmuz, ana arı ızgarası, arı fırçası, kaçıran tahta' }
  ],

  HONEY_STANDARDS: [
    { param: 'Nem Oranı (Su)', limit: 'En fazla %20 (Püren balında %23)', note: 'Sırlanmamış (%70-80 altı) balda nem yüksek olur, ekşir/fermente olur.' },
    { param: 'HMF (Hidroksimetilfurfural)', limit: 'En fazla 40 mg/kg', note: 'Balın ısıtılıp ısıtılmadığını ve tazeliğini gösterir. Yüksek ısı/kötü depolama HMF’yi artırır.' },
    { param: 'Diastaz Sayısı (Enzim)', limit: 'En az 8 (Narenciyede en az 3)', note: 'Doğal enzim aktivitesini gösterir; aşırı ısıtılmış veya sahte ballarda düşer.' },
    { param: 'Prolin & C4 Şeker Testi', limit: 'Prolin ≥ 300 mg/kg · C4 ≤ %7', note: 'Balın gerçek çiçek/salgı kökenini ve şeker şurubu katılıp katılmadığını doğrular.' }
  ],

  ENCYCLOPEDIA: [
    {
      id: 'enc-open-hive',
      section: 'basics',
      category: 'Temel Uygulama',
      title: 'Kovan Açma, Körük Kullanımı ve Çıta Tutma Tekniği',
      summary: 'Arıyı sakinleştirmenin, ana arıyı ezmemenin ve kovan düzenini bozmamanın altın kuralları.',
      points: [
        'Körükte kesinlikle çam iğnesi, kuru karton, kuru ağaç kabuğu veya temiz tezek kullanın; plastik, boyalı odun veya petrol ürünü yakmayın.',
        'Kovana her zaman yandan veya arkadan yaklaşın, uçuş deliğinin önünü kapatmayın. Uçuş deliğinden 2–3 hafif soğuk duman verip 45–60 saniye bekleyin.',
        'Örtü bezini yavaşça kaldırın, üstten hafif duman verin. Önce duvar kenarındaki 1. çıtayı çıkarıp kovan kenarına dik dayayın ki diğer çıtaları çekerken arılar ve ana arı ezilmesin.',
        'Çıtaları her zaman yere dik (veya hafif eğimli) tutun; sıcak havada taze nektarlı ve ağır ballı petekleri yatay çevirirseniz petek bel verip kırılabilir.',
        'Çıta kenarlarını el demiriyle kazırken çıkan propolis ve balmumu kırıntılarını yere atmayın; yağmacılığı davet eder, bir kutuda toplayın.'
      ]
    },
    {
      id: 'enc-hive-placement',
      section: 'basics',
      category: 'Temel Uygulama',
      title: 'Kovan Yeri Seçimi, Yönü ve Su İhtiyacı',
      summary: 'Kovanların verimini ve kış sağlığını doğrudan etkileyen arılık yerleşimi.',
      points: [
        'Yön: Kovanların uçuş deliği güney veya güneydoğuya bakmalıdır; sabah güneşini erken alan arı daha erken tarlaya çıkar.',
        'Zemin & Nem: Kovanlar toprakla doğrudan temas etmemeli, yerden 25–40 cm yüksek sehpaya konulmalıdır. Çukur ve soğuk/sis biriken dere yataklarından kaçının.',
        'Su Kaynağı: Yazın kovanı serinletmek ve yavru mamasını sulandırmak için günde yarım litreye yakın su gerekir. Arılığın 5–10 m yakınına içinde yüzer taş/mantar bulunan sığ bir suluk koyun.'
      ]
    },
    {
      id: 'enc-sting-safety',
      section: 'basics',
      category: 'Koruma & Güvenlik',
      title: 'Arı Sokmasında Doğru İlk Yardım & Alerji Önlemleri',
      summary: 'Arılıkta güvenli çalışma ve sokma anında zehir kesesini sıkmadan müdahale etme.',
      points: [
        'İğneyi Çıkarma: Arının iğnesinin ucunda zehir pompalamaya devam eden bir kese vardır. ASLA cımbızla veya parmakla sıkıp çekmeyin! Tırnak veya el demiriyle deriye paralel kazıyarak hemen çıkarın.',
        'Rahatlatma: Bölgeyi sabunlu suyla yıkayıp soğuk buz kompresi uygulayın. Siyah/koyu renkli kıyafetler ve parfüm/alkol kokusu arıları agresifleştirir; açık beyaz/sarı tulum ve temiz maske kullanın.',
        'Acil Durum: Sokma sonrası nefes darlığı, boğazda şişme, baş dönmesi veya tüm vücutta kızarıklık (anafilaksi) olursa vakit kaybetmeden 112 Acil’e başvurun.'
      ]
    },
    {
      id: 'enc-queen-rearing',
      section: 'management',
      category: 'Ana Arı Yetiştirme',
      title: 'Doolittle (Larva Transferi) ve Koloni İçi Ana Arı Üretimi',
      summary: 'Tarım ve Orman Bakanlığı teknik rehberlerine göre kaliteli, verimli ve sakin ana arı üretimi.',
      points: [
        'Damızlık Seçimi: Yüksek bal verimli, uysal, hastalıklara dirençli ve oğul eğilimi düşük koloninin ana arısı damızlık seçilir.',
        'Başlatıcı & Bitirici Koloni: Genç bakıcı arı yoğunluğu yüksek, polen ve şurupla iyi beslenmiş güçlü bir koloni hazırlanır.',
        'Larva Transferi: 24–36 saatlikten küçük işçi arı larvaları transfer kaşığıyla ana arı yüksüklerine aktarılır.',
        'Dağıtım & Çiftleşme: 10–11. günde olgunlaşan kapalı yüksükler (sarsmadan!) çiftleştirme kutularına veya bölmelere verilir; genç ana 5–8 gün içinde çiftleşme uçuşuna çıkar.'
      ]
    },
    {
      id: 'enc-queenless',
      section: 'management',
      category: 'Koloni Yönetimi',
      title: 'Anasız Kovan Nasıl Anlaşılır & Yalancı Ana Nasıl Önlenir?',
      summary: 'Kovanın anasız kaldığını erken fark etmek ve yalancı ana (işçi arı yumurtlaması) oluşmadan müdahale etmek.',
      points: [
        'Anasız kovan belirtileri: Kapağı açınca normal uğultu yerine yüksek tiz/ağlamaklı ses, huzursuz koşuşma, günlük tek yumurta yokluğu ve ortada ana arı memeleri.',
        'Önemli Kontrol: Kovanda ana arı görmeseniz bile petek gözlerinin tam ortasında tek ve dik duran günlük yumurta varsa ana arı 3 gün içinde oradaydı.',
        'Yalancı Ana Tehlikesi: Kovan uzun süre anasız kalırsa işçi arıların yumurtalıkları gelişir ve aynı gözün içine kenarlara yapışık 2–5 adet düzensiz yumurta atar; bunlardan sadece erkek arı çıkar.',
        'Çözüm: Yeni anasız kalmış kovana başka bir güçlü kovandan üzerinde günlük yumurta bulunan 1 çıta (arısız) verin ya da hazır çiftleşmiş ana arıyı kafesle alıştırın.',
        'Yalancı anaya kaçmış kovana doğrudan ana arı verirseniz öldürürler; böyle bir kovanı güneşli bir günde 20–30 metre uzağa silkeleyip boş kovanı yerine koymak veya güçlü kovanla gazete yöntemiyle birleştirmek gerekir.'
      ]
    },
    {
      id: 'enc-combine',
      section: 'management',
      category: 'Koloni Yönetimi',
      title: 'Kovan Birleştirme (Gazete Kağıdı Yöntemi)',
      summary: 'Zayıf veya anasız koloniyi güçlü kovanla tek bir arı bile kavgaya tutuşmadan birleştirme.',
      points: [
        'Akşamüstü uçuş bittiğinde yapılır. Güçlü kovanın kapağı açılır, çıta üstlerine tek kat temiz gazete kağıdı serilir ve el demiriyle 8–10 küçük delik/çizik atılır.',
        'Üzerine boş bir kat konur ve zayıf (anasız veya zayıf ana arılı) kovanın çıtaları arılarıyla birlikte üst kata yerleştirilir.',
        'Gazeteyi yavaşça kemirerek 24–48 saat içinde iki koloninin kokusu birbirine karışır ve kavgasız birleşirler.',
        'Birleştirmeden önce istenmeyen/yaşlı ana arı varsa mutlaka alınmalıdır.'
      ]
    },
    {
      id: 'enc-excluder-frames',
      section: 'management',
      category: 'Koloni Yönetimi',
      title: 'Ana Arı Izgarası ve Ham (Temel) Petek Verme Zamanı',
      summary: 'Ballığa yavru atılmasını engelleme ve arıların yeni peteği düzgün kabartmasını sağlama.',
      points: [
        'Ana Arı Izgarası: İşçi arıların geçebildiği, iri gövdeli ana arının geçemediği ızgaradır. 2. katta sadece saf bal istiyorsanız kuluçkalık ile ballık arasına konur (ancak arı yukarı çıkma alışkanlığı kazandıktan sonra!).',
        'Temel Petek (Ham Petek) Verme: Sadece nektar akımı veya teşvik beslemesi varken ve arılar kuluçkalıkta sıkıştığında verilir. İki yavrulu çıtanın tam ortasına değil, son yavrulu çıta ile ballı/polenli çıta arasına konursa yavruyu bölmeden hızla kabartılır.',
        'Eski Petek Değişimi: Kuluçkalıktaki 3–4 yıllık kapkara olmuş petekler hastalık ve küçük arı doğmasına yol açar; her yıl kovan başına en az 2–3 eski petek taze petekle yenilenmelidir.'
      ]
    },
    {
      id: 'enc-robbing',
      section: 'management',
      category: 'Koruma & Güvenlik',
      title: 'Yağmacılık (Soygun) Nedir, Nasıl Anlaşılır ve Durdurulur?',
      summary: 'Bal akımı bittikten sonra (Temmuz sonu – Ekim) kovanların birbirini yağmalamasını önleme.',
      points: [
        'Belirtileri: Uçuş tahtasında yoğun kavga, birbirini sokan arılar, kovanın kapak ve birleşim köşelerinde içeri sızmaya çalışan parlak siyahlaşmış yağmacı arılar.',
        'Nedenleri: Gündüz saatinde açıkta şurup/bal bırakmak, şurup dökmek, zayıf kovanın uçuş deliğini geniş bırakmak ve kovanı uzun süre açık tutmak.',
        'Acil Müdahale: Saldırıya uğrayan kovanın uçuş deliğini sadece 1–2 arı geçecek kadar daraltın, önüne ıslak ot/dal yığın veya kovanın üstüne ıslak çarşaf örtün.',
        'Beslemeyi mutlaka güneş battıktan sonra yapın ve kovan dışına tek damla şurup damlatmayın.'
      ]
    },
    {
      id: 'enc-migratory',
      section: 'management',
      category: 'Koloni Yönetimi',
      title: 'Gezginci Arıcılık & Kovan Nakil Kuralları',
      summary: 'Farklı bölgelerdeki nektar akımlarını takip ederken kolonileri telef etmeden taşıma.',
      points: [
        'Nakliye sadece gece serinliğinde ve tüm tarlacılar kovana döndükten sonra yapılır; kovan parçaları kemer/kayışla sabitlenir.',
        'Yaz nakillerinde boğulmayı önlemek için üstten telli havalandırma kapağı (elekli kapak) takılır.',
        'Gezginci arıcılık öncesinde AKS kovan plakalarının takılı olması, işletme/nakil belgeleri ve konaklama izni alınması yasal zorunluluktur.'
      ]
    },
    {
      id: 'enc-harvest-quality',
      section: 'products',
      category: 'Hasat & Kalite',
      title: 'Bal Sağımı, Olgunluk, Dinlendirme ve Saklama',
      summary: 'Balın ekşimeden yıllarca dayanması ve Türk Gıda Kodeksi standartlarını sağlaması için gereken kurallar.',
      points: [
        'Olgunlaşma Kuralı: Petek gözlerinin en az %70–80’i beyaz bal mumuyla sırlanmış olmalıdır. Sırlanmamış nektar suludur (%22+ nem); sağım yapılırsa fermante olup ekşir.',
        'Hasat Ekipmanı: Çıtaları alırken arıları yumuşak arı fırçasıyla silkeleyin veya arı kaçıran (bee escape) tahta kullanın; hasat ettiğiniz ballı çıtaları hemen kapalı kapağa alın ki yağmacılık başlamasın.',
        'Dinlendirme: Süzülen balı ince süzgeçten geçirip gıda uyumlu dinlendirme tankında 3–5 gün bekletin; üstte toplanan mum kırıntıları ve hava köpüğünü alın.',
        'Saklama & Kristalleşme: Balı 18–22°C kuru, karanlık yerde cam kavanozlarda saklayın. Gerçek ham bal zamanla donabilir (kristalleşir); bu doğallık göstergesidir, 40°C geçmeyen ılık su benmarisiyle (HMF yükseltmeden) açılabilir.'
      ]
    },
    {
      id: 'enc-bee-products',
      section: 'products',
      category: 'Katma Değerli Ürünler',
      title: 'Polen, Propolis, Arı Sütü, Arı Zehri & Apiterapi',
      summary: 'Bal dışında yüksek katma değerli tüm arı ürünlerinin üretim yöntemleri.',
      points: [
        'Polen: İlkbaharda uçuş deliğine polen tuzağı takılır (kesintisiz takılmaz, yoksa yavru beslenmesi aksar). Nemli olduğu için günlük toplanıp gölgede kurutulur veya dondurulur.',
        'Propolis: Kovan üstüne propolis tuzağı (plastik ızgara) konur. Arılar boşlukları reçineyle kapatınca ızgara dondurulur, sertleşen propolis kırılarak kazınır.',
        'Arı Sütü: Güçlü anasız/başlatıcı kolonideki ana arı yüksüklerine 1 günlük larva aktarılıp 48–72 saat sonra yüksüklerde biriken süt spatulayla toplanır ve hemen soğuk zincire alınır.',
        'Arı Zehri (Apitoksin): Çerçeve veya uçuş önüne konan düşük akımlı cam plaka cihazıyla arıyı öldürmeden toplanır, kuruyunca kazınır; apiterapi ve kozmetikte kullanılır.',
        'Apiterapi Uyarısı: Tüm arı ürünleri güçlü biyolojik etkiye sahiptir; alerjik bireylerde anafilaksi riskine karşı uzman kontrolünde kullanılmalıdır.'
      ]
    },
    {
      id: 'enc-beeswax',
      section: 'products',
      category: 'Balmumu İşleme',
      title: 'Balmumu Eritme ve Eski Petek Geri Dönüşümü',
      summary: 'Sır mumlarını ve eski petekleri yakmadan, rengini bozmadan saf bal mumuna dönüştürme.',
      points: [
        'Balmumu asla doğrudan ateşe konmaz (yanar ve yapısı bozulur). Güneş enerjili mum eritici, buharlı kazan veya su banyosu (benmari) kullanılır.',
        'Eriyen mum tülbent/ince süzgeçten geçirilip temiz kalıplara dökülür; soğurken tortu altta birikir ve kazınarak saf sarı mum elde edilir.',
        'Elde edilen saf balmumu temel petek üretiminde değerlendirilir veya apiterapik krem/merhem yapımında kullanılır.'
      ]
    },
    {
      id: 'enc-legal-aks',
      section: 'legal',
      category: 'Arıcılık Yönetmeliği',
      title: 'TÜRKVET, AKS Kaydı ve Sarı Kovan Plakası Zorunluluğu',
      summary: 'T.C. Tarım ve Orman Bakanlığı Arıcılık Yönetmeliği kapsamında yasal kayıt ve tanımlama esasları.',
      points: [
        'İşletme Kaydı: Arıcılık yapan tüm gerçek ve tüzel kişiler İl/İlçe Tarım ve Orman Müdürlüklerine başvurarak TÜRKVET üzerinden işletme numarası ve Arıcılık Kayıt Sistemi (AKS) kaydı almalıdır.',
        'Kovan Plakası Teknik Standardı: Plakalar dayanıklı plastikten ve SARI renkte olmalıdır. En az 55 mm eninde, 95 mm boyunda olmalı; üzerinde Bakanlık logosu, 14 haneye kadar tanımlama numarası, barkod ve karekod lazer baskı ile yer almalıdır.',
        'Nakil & Konaklama: Yönetmeliğe uygun plakalanmamış koloniler nakledilemez. Gezginci arıcılar gidecekleri il/ilçe müdürlüklerinden konaklama ve veteriner sağlık/nakil belgesi almak zorundadır.'
      ]
    },
    {
      id: 'enc-legal-disease',
      section: 'legal',
      category: 'Mevzuat & Gıda Güvenliği',
      title: 'İhbarı Mecburi Hastalıklar, İlaç Kalıntısı & Bal Tebliği',
      summary: 'Yasal sorumluluklar, hastalık bildirimi ve piyasaya arz edilen balda yasal sınırlar.',
      points: [
        'İhbar Zorunluluğu: Amerikan Yavru Çürüklüğü (AYÇ) ve Küçük Kovan Böceği gibi bulaşıcı hastalıklar görüldüğünde derhal İl/İlçe Tarım Müdürlüğüne bildirilmesi zorunludur; hasta kolonilerin nakli yasaktır.',
        'İlaç Kullanımı: Sadece Tarım ve Orman Bakanlığı ruhsatlı arıcılık ilaçları kullanılmalıdır. Bal akımı döneminde antibiyotik ve kalıntı bırakan kimyasalların kullanımı kesinlikle yasaktır.',
        'Bal Tebliği Sınırları: Satışa sunulan ballarda nem en fazla %20 (püren %23), HMF en fazla 40 mg/kg, diastaz sayısı en az 8 olmalıdır; aksi halde ürün gıda mevzuatına aykırı sayılır.'
      ]
    },
    {
      id: 'enc-legal-adulteration',
      section: 'legal',
      category: 'Gıda Denetimi & Cezalar',
      title: '5996 Sayılı Kanun: Taklit, Tağşiş ve Etiketleme Kuralları',
      summary: 'Bal ve arı ürünlerinin paketlenmesi, etiketlenmesi, izlenebilirlik ve 5996 sayılı Veteriner Hizmetleri ve Gıda Kanunu yaptırımları.',
      points: [
        'Etiket Zorunluluğu: Satışa sunulan her kavanozda üretici/işletme kayıt numarası, menşei, net miktar, parti/seri numarası, dolum tarihi ve "1 yaşından küçük bebeklere bal yedirilmemelidir" uyarısı bulunmalıdır.',
        'Taklit ve Tağşiş Yasağı: Bala dışarıdan glikoz, fruktoz, mısır/nişasta şurubu, şeker veya aroma katılması 5996 sayılı Kanun gereği ağır idari para cezası, ürün imhası ve kamuoyu ifşası ile cezalandırılır.',
        'Çevre & Tarım İlacı Koruma: Zirai ilaçlama yapacak çiftçilerin en az 48 saat önceden çevre arıcılara bildirimde bulunması yönetmelikle düzenlenmiştir; arı ölümlerinde tutanak tutulup numune alınmalıdır.'
      ]
    },
    {
      id: 'enc-legal-migratory-rules',
      section: 'legal',
      category: 'Gezginci Arıcılık Mevzuatı',
      title: 'Konaklama Mesafeleri, Mera İzinleri ve Yerleşim Esasları',
      summary: 'Arılıkların yerleşim yerlerine, karayollarına ve diğer arılıklara olan yasal mesafe kuralları.',
      points: [
        'Yerleşim & Yol Mesafesi: Kovanlar köy/mahalle yerleşim alanlarına, okul, hastane ve toplu yaşam alanlarına zarar vermeyecek güvenli mesafede; karayollarına ise uçuş yönü yola bakmayacak şekilde konumlandırılmalıdır.',
        'Arılıklar Arası Mesafe: Gezginci arıcıların konaklama noktaları arasındaki mesafe bölgenin flora kapasitesine göre İl/İlçe Tarım Müdürlükleri ve mera komisyonlarınca belirlenir; izinsiz konaklama yapılamaz.',
        'Veteriner Sağlık Raporu: İl dışı nakillerde TÜRKVET üzerinden alınan Veteriner Sağlık Raporu yanında taşınmalıdır.'
      ]
    },
    {
      id: 'enc-split-detailed',
      section: 'management',
      category: 'Kovan Ayırma (Bölme)',
      title: 'Kovan Ayırma (Yapay Bölme) Yöntemleri & Tarlacı Yönetimi',
      summary: 'Aynı arılıkta veya farklı arılıkta kayıpsız bölme yapma, çıta dağılımı ve bölme sonrası bakım.',
      points: [
        'Ne Zaman Yapılır: Koloni en az 8–10 arılı çıtaya ulaştığında, havalar 18°C+ olduğunda ve ortamda erkek arı uçuşu başladığında (Marmara/Silivri için Nisan sonu – Mayıs).',
        'Aynı Arılıkta Bölme (Uçuşçu Kaybı Önlemi): Yeni kovana 2–3 kapalı yavrulu + 1–2 ballı/polenli çıta alınır. Eski kovanı besleyen tarlacılar eski yere döneceği için yeni bölmeye fazladan 1–2 çıtanın genç arıları silkelenir ve uçuş deliği 2 gün yarı kapalı/otlu tutulur.',
        'Farklı Arılığa Bölme (En İdeal Yöntem): Bölünen yeni kovan en az 3–4 km uzağa taşınırsa tüm arılar yeni kovanda kalır, tarlacı kaybı sıfır olur.',
        'Ana Verme & Besleme: Bölmeden 24 saat sonra hazır çiftleşmiş ana arı kafesle verilir veya olgun ana memesi takılır. Bölme kovanı 1:1 teşvik şurubuyla desteklenir; ancak yağmacılığa karşı uçuş deliği 2–3 arılık daraltılır.',
        'Varroa Fırsatı: Bölme kovanda yavru arası/döngü boşluğu oluştuğunda organik asit (okzalik/formik) ile temiz başlangıç yapmak büyük avantaj sağlar.'
      ]
    },
    {
      id: 'enc-combine-detailed',
      section: 'management',
      category: 'Kovan Birleştirme',
      title: 'Kovan Birleştirme Teknikleri: Gazete, Şerbet ve Koku Eşitleme',
      summary: 'Zayıf, anasız veya yalancı anaya kaçmış kolonileri sıfır arı kaybıyla birleştirmenin tüm detayları.',
      points: [
        'Altın Kural: İki zayıf kovanı birleştirmek, iki zayıf kovanı kışa sokmaktan her zaman iyidir. İki zayıf koloniden 1 güçlü koloni çıkar ve kışı %90+ başarıyla atlatır.',
        'Gazete Yöntemi (Adım Adım): Akşam uçuş bitince güçlü kovan açılır, çıta üstüne tek kat gazete serilir ve el demiriyle 8–10 küçük çizik atılır. Üste boş kat konup zayıf kovanın arılı çıtaları yerleştirilir. İstenmeyen ana arı mutlaka önceden alınır.',
        'Şerbet/Nane Esansı Yöntemi: Acil durumlarda her iki kovanın arılarına ılık şeker şurubuna damlatılmış 2–3 damla nane veya kekik yağı püskürtülüp çıtalar yan yana getirilebilir (ancak gazete yöntemi daha güvenlidir).',
        'Yalancı Analı Kovan Birleştirme: Yalancı anaya gitmiş kovan doğrudan güçlü kovana konursa kavga çıkar. Önce yalancı analı kovan güneşli günde 30 m uzağa silkelenip arıların güçlü komşu kovanlara sığınması sağlanmalıdır.',
        'Sonbahar Birleştirmesi: Eylül–Ekim aylarında 4 çıtanın altındaki kovanlar kesinlikle birleştirilmeli, ertesi bahara güçlü kadro hazırlanmalıdır.'
      ]
    },
    {
      id: 'enc-queen-accept',
      section: 'management',
      category: 'Ana Arı Yönetimi',
      title: 'Kafesle Ana Arı Verme & Kabul Oranını %95’e Çıkarma',
      summary: 'Değerli damızlık veya genç ana arının kolonide öldürülmeden kabul edilmesini sağlayan kritik adımlar.',
      points: [
        'Eski Anayı Alma: Yeni ana verilmeden önce kovanda kesinlikle eski ana arı ve açık/kapalı ana arı memesi olmamalıdır. İdeal bekleme süresi anasız kaldıktan 12–24 saat sonradır.',
        'Kafes Yerleştirme: Ana arı kafesi kek kısmı açıkta ve aşağı/yana bakacak şekilde iki yavrulu çıta arasına sıkıştırılır; önce refakatçi işçileri çıkarmak kabul oranını artırır.',
        'Sabır Kuralı (Çok Kritik): Kafes konulduktan sonra kovan EN AZ 5–7 gün hiç açılmamalıdır. Erken açılan kovanlarda strese giren işçiler yeni anayı yumaklayıp (boğup) öldürür.',
        'Kabul Kontrolü: Kafes boşalmış ve arılar anayı besleyip etrafında sakin halka oluşturuyorsa kabul başarılıdır; yumurtlama görülene kadar sert müdahale yapılmaz.'
      ]
    },
    {
      id: 'enc-royal-jelly-detailed',
      section: 'products',
      category: 'Arı Sütü Üretimi',
      title: 'Profesyonel Arı Sütü Üretimi: Başlatıcı Koloni, Transfer & Soğuk Zincir',
      summary: 'Yüksek katma değerli arı sütünün adım adım üretim takvimi, verim artırma ve saklama standartları.',
      points: [
        'Koloni Hazırlığı: Arı sütü üretimi için en az 18–20 çıtalı, genç bakıcı arı (4–12 günlük) nüfusu çok yüksek güçlü koloniler seçilir. Başlatıcı koloni anasız bırakılabilir veya Cloake tahtasıyla geçici bölünür.',
        'Larva Transferi: Plastik veya balmumu yüksüklere (çıta başına 30–45 adet) 12–24 saatlikten küçük çok minik işçi larvaları paslanmaz transfer kaşığıyla (az miktarda sulandırılmış arı sütü yatağı üzerine) aktarılır.',
        'Hasat Zamanlaması (72 Saat Kuralı): Transferden tam 48–72 saat sonra yüksükler maksimum arı sütüyle dolar. 72. saatten sonra larva büyüyüp sütü tüketmeye başlar; bu yüzden tam saatinde hasat edilir.',
        'Toplama & Hijyen: Yüksük ağızları sıcak bıçakla kesilir, larva cımbızla alınır ve süt cam/plastik spatulayla veya vakum pompasıyla koyu renkli cam şişeye alınır. Metal kaşık/kap kullanılmaz (asidik olduğu için okside olur).',
        'Soğuk Zincir: Arı sütü ışığa, ısıya ve havaya çok duyarlıdır. Hasat anından itibaren buz akülü termosa konmalı, +4°C buzdolabında kısa süre veya -18°C derin dondurucuda saklanmalıdır.'
      ]
    },
    {
      id: 'enc-pollen-detailed',
      section: 'products',
      category: 'Polen Üretimi',
      title: 'Polen Üretimi: Tuzak Yönetimi, Kurutma ve Saklama Rehberi',
      summary: 'Koloni gelişimini zayıflatmadan yüksek kaliteli çiçek poleni toplama ve bozulmadan kurutma.',
      points: [
        'Tuzak Takma Zamanı: Polen tuzakları yalnızca doğada yoğun polen akımı varken (ilkbahar-yaz başı) ve güçlü kolonilere takılır. Zayıf kolonilere veya yavru besleme kıtlığında tuzak takılmaz.',
        'Aralıklı Kullanım Kuralı: Tuzak kovanın %50–70 polenini toplar; arının kendi yavrusu da polensiz kalmamalıdır. 3 gün açık / 2 gün kapalı veya haftada 4 gün tuzaklı çalıştırmak koloniyi korur.',
        'Günlük Toplama: Taze polen yüksek nem (%20–30) içerdiği için çekmecede beklerse küflenir ve toksin üretir. Her akşam güneş batarken mutlaka toplanmalıdır.',
        'Kurutma vs Dondurma: Polen kurutma fırınında 38–42°C arası sıcaklıkta (42°C geçilmez, vitamin ve enzimler bozulur) nemi %8–10’a düşene kadar kurutulur ya da taze olarak -18°C’de dondurulur.',
        'Polen Güvesi Önlemi: Kurutulmuş polenler cam kavanozlarda hava almayacak şekilde saklanmalı ve kurtlanmayı önlemek için paketleme öncesi 48 saat -18°C şoklama yapılmalıdır.'
      ]
    },
    {
      id: 'enc-propolis-apilarnil',
      section: 'products',
      category: 'Propolis, Perga & Apilarnil',
      title: 'Propolis, Arı Ekmeği (Perga), Apilarnil ve Arı Zehri Üretimi',
      summary: 'Kovanın diğer şifa kaynağı ürünlerinin hijyenik hasat ve işleme esasları.',
      points: [
        'Propolis Üretimi: Çıta üstlerine plastik/gıda uyumlu delikli propolis tuzağı serilir ve üst örtü hafif aralanarak hava akımı oluşturulur; arı boşlukları propolisle kapatır. Izgara derin dondurucuda 2 saat bekletilip bükülerek saf propolis dökülür.',
        'Arı Ekmeği (Perga): Arıların petek gözlerine polen, bal ve enzimlerle basıp fermente ettiği süper besindir. Kış sonu/ilkbaharda fazla polenli eski petekler dondurulup kırılarak ya da özel perga ayırıcılarla çıkarılır.',
        'Apilarnil (Erkek Arı Larvası): Erkek arı gözlerindeki 7–10 günlük (kapanmadan hemen önceki) larvaların homojenize edilip soğuk zincirde saklanmasıyla elde edilir; yüksek protein ve hormon öncüleri içerir.',
        'Arı Zehri (Apitoksin): Kovan girişine konan düşük voltajlı elektrik akımlı cam plaka sistemiyle arıya zarar vermeden cam yüzeye zehir bırakması sağlanır; kuruyan zehir maske ve eldivenle jilet yardımıyla kazınır.'
      ]
    },
    {
      id: 'enc-organic-varroa',
      section: 'management',
      category: 'Sağlık & Organik Mücadele',
      title: 'Organik Asitlerle Varroa Mücadelesi (Formik, Okzalik, Timol)',
      summary: 'Balda kalıntı bırakmayan ruhsatlı organik yöntemlerin doğru sıcaklık ve dozaj kuralları.',
      points: [
        'Formik Asit (Yavru Gözüne İşleyen Tek Organik Asit): Kapalı yavru gözleri içindeki Varroa akarlarını da öldürebilir. İdeal dış ortam sıcaklığı 12–25°C arasıdır! 28°C üstünde buharlaşma aşırı hızlanıp ana arı ve yavru ölümüne yol açar.',
        'Okzalik Asit Damlatma: Sadece kovan yavrusuzken (kasım–aralık kış salkımı dönemi veya yeni bölmelerde) uygulanır. 1:1 şurupla hazırlanan ruhsatlı çözelti çıta aralarındaki arı salkımının üzerine şırıngayla damlatılır (yılda 1 kez).',
        'Okzalik Asit Buharlaştırma (Süblimasyon): Özel buharlaştırıcı tava ile uçuş deliğinden uygulanır; maske (ABEK filtreli gaz maskesi) ve koruyucu gözlük kullanımı hayati zorunluluktur.',
        'Timol (Kekik Yağı Esaslı): Hasat sonrası Ağustos–Eylül aylarında 15–28°C aralığında uygulanır; yüksek sıcaklıkta kovan terkine (oğul gibi kaçışa) neden olabileceği için dozaj etiketine sıkı uyulmalıdır.'
      ]
    },
    {
      id: 'enc-winter-moisture',
      section: 'management',
      category: 'Kışlama Fizyolojisi',
      title: 'Kış Salkımı, Kovan İçi Nem Kontrolü ve Havalandırma',
      summary: 'Kış kayıplarının %70 nedeni soğuk değil nem ve açlıktır; kış salkımını korumanın bilimi.',
      points: [
        'Soğuk değil Nem Öldürür: Arılar -20°C’de bile bal yiyerek salkım merkezini 34–35°C’de tutabilir; ancak salkımın ürettiği su buharı soğuk kovan tavanında yoğunlaşıp arıların üzerine damlarsa koloni donarak söner.',
        'Kış Havalandırması: Kovan önü hafif öne eğimli konmalı ki yoğuşan su uçuş deliğinden aksın. Üst örtü tahtası/bezi arkasında veya alt polen çekmecesinde kontrollü nem tahliyesi bırakılmalıdır.',
        'Gıda Teması: Salkım kış boyunca yavaşça yukarı ve arkaya doğru hareket eder. Bal çerçeveleri salkımın hemen bitişiğinde ve üzerinde olmalı; ayrı kenarda kalan bala soğukta ulaşamayan arılar açlıktan ölebilir.'
      ]
    }
  ],

  ANNUAL_GRANTS_DATA: [
    {
      year: 2026,
      status: 'Güncel Dönem',
      title: '2026 Yılı Arılı Kovan & Arıcılık Desteklemeleri',
      summary: 'Tarım ve Orman Bakanlığı Hayvancılık Desteklemeleri Uygulama Tebliği kapsamında Arıcılar Birliği (TAB) üyesi ve AKS kayıtlı üreticilere verilen yıllık destek kalemleri.',
      items: [
        { name: 'Arılı Kovan Desteği (TAB / Birlik Üyesi)', amount: 'Yıllık Tebliğ Birim Tutarı × Kovan (Genç/Kadın arıcı & gezginci ek katsayısı)', note: 'Birlik üyesi olmayanlara göre %25–50 daha yüksek katsayı uygulanır; en az 30 / en fazla üst sınır kovan şartları tebliğde ilan edilir.' },
        { name: 'Damızlık Ana Arı & Üretim Desteği', amount: 'Ana Arı Başına Ek Destekleme', note: 'Bakanlık izinli damızlık ana arı yetiştiricilerinden alınan veya üretilen sertifikalı ana arılar için.' },
        { name: 'Organik Arıcılık Desteği', amount: 'Kovan Başına Ek Organik Destek', note: 'OTBİS (Organik Tarım Bilgi Sistemi) kayıtlı ve sertifikalı arılıklara verilir.' },
        { name: 'TKDK / IPARD III & KKYDP Kırsal Kalkınma Hibeleri', amount: '%50 – %75 Hibe Oranı', note: 'Bal sağım makinesi, dinlendirme tankı, karavan/gezginci arıcılık ekipmanı, güneş enerjisi ve paketleme yatırımları.' },
        { name: 'Ziraat Bankası Sübvansiyonlu Arıcılık Kredisi', amount: 'Düşük / %50–100 Faiz İndirimli', note: 'Kovan, arılı koloni alımı ve işletme sermayesi için AKS kayıtlı arıcılara.' }
      ],
      requirements: [
        'Aktif AKS (Arıcılık Kayıt Sistemi) ve TÜRKVET işletme kaydı',
        'Türkiye Arı Yetiştiricileri Merkez Birliği’ne (TAB) bağlı İl Arıcılar Birliği üyeliği',
        'Tüm kovanlarda mevzuata uygun 55×95 mm sarı plastik kovan plakası takılı olması',
        'Sonbahar/İlkbahar tespit döneminde İlçe Tarım Müdürlüğü teknik personelince kovan sayım tutanağı'
      ]
    },
    {
      year: 2025,
      status: 'Tamamlanan / Ödeme Dönemi',
      title: '2025 Yılı Arıcılık Destekleme Esasları',
      summary: '2025 üretim yılı için hayvancılık destekleme kararnamesi (2024–2026 yeni model) kapsamında uygulanan temel destek ve yönlendirici katsayı sistemi.',
      items: [
        { name: 'Temel Arılı Kovan Desteği (Birlik Üyesi)', amount: 'Temel Katsayı + Birlik Üyelik İlavesi (100 TL/kovan baz + ek katsayı)', note: 'Yeni destekleme modelinde birlik üyeliği, kadın ve 41 yaş altı genç arıcılar için ilave çarpan uygulandı.' },
        { name: 'Gezginci Arıcı & Birinci Derece Örgüt İlavesi', amount: 'Ek %20–30 Katsayı Artışı', note: 'Birinci derece tarımsal amaçlı örgüt kapsamındaki birlik üyelerine ek destek sağlandı.' },
        { name: 'Bombus Arısı (Sera Tozlaşma) Desteği', amount: 'Koloni Başına Destek', note: 'Örtü altı üretimde tozlaşma amaçlı kullanılan bombus kolonileri için.' }
      ],
      requirements: [
        'Başvurular genellikle Eylül–Kasım aylarında İl/İlçe Tarım Müdürlükleri veya üye olunan Arıcılar Birliği aracılığıyla alınır.',
        'Kovan plakası eksik veya tespit sırasında arılı olmayan boş kovanlar destekleme dışı bırakılır.'
      ]
    },
    {
      year: 2024,
      status: 'Geçmiş Dönem',
      title: '2024 Yılı Arılı Kovan Destekleme Özeti',
      summary: '2024 yılı arılı kovan desteklemeleri ve birlik/genç çiftçi ek destek uygulamaları.',
      items: [
        { name: 'Arılı Kovan Desteği (Birlik Üyesi)', amount: 'Kovan başına birlik üyesi tarifesi (60–100 TL bandı & ek destek)', note: 'Birlik üyelerine üye olmayanlara kıyasla daha yüksek birim ödeme yapıldı.' },
        { name: 'KKYDP Bireysel Sulama / Arıcılık Makine Ekipman', amount: '%50 Hibe Desteği', note: 'Arıcılık makine ve ekipman alımlarında %50 hibe desteği sağlandı.' }
      ],
      requirements: [
        '2024 yılı AKS güncellemesi ve birlik aidat/üyelik belgesi ibrazı'
      ]
    }
  ],

  VARROA_TREATMENT_PRESETS: [
    { id: 'kekik_yagi', name: '🌿 Kekik Esans Yağı (Doğal Timol)', repeatDays: 7, withdrawalDays: 0, note: 'Emici bez/karton şeride 2–3 ml damlatılarak çıta üstüne konur; 7 günde bir yenilenir. Kalıntı bırakmaz.' },
    { id: 'nane_yagi', name: '🌿 Nane Esans Yağı (Mentol)', repeatDays: 7, withdrawalDays: 0, note: 'Buharlaşarak Varroa tutunmasını azaltır ve trake akarına karşı destek sağlar; 7 günde bir tekrarlanır.' },
    { id: 'okaliptus_yagi', name: '🌿 Okaliptüs Esans Yağı', repeatDays: 7, withdrawalDays: 0, note: 'Kekik/nane yağı ile dönüşümlü veya taşıyıcı yağ ile seyreltilerek kovan içi buharlaşma sağlar.' },
    { id: 'portakal_limon', name: '🍋 Portakal / Limon Kabuğu Esans Yağı', repeatDays: 7, withdrawalDays: 0, note: 'Doğal limonen içerir; şerbet veya bez şerit ile düşük dozda uygulanır.' },
    { id: 'biberiye_defne', name: '🌿 Biberiye & Defne Esans Karışımı', repeatDays: 10, withdrawalDays: 0, note: 'Kovan içi koku bariyeri oluşturur ve doğal hijyen davranışını destekler.' },
    { id: 'pudra_sekeri', name: '🍬 Pudra Şekeri Serpmesi (İlaçsız)', repeatDays: 10, withdrawalDays: 0, note: 'Arıların üzerine ince elenmiş pudra şekeri serpilir; arılar temizlenirken Varroa tel tabandan düşer.' },
    { id: 'erkek_gozu', name: '🐝 Erkek Arı Gözü Tuzağı (Biyoteknik)', repeatDays: 21, withdrawalDays: 0, note: 'Varroa erkek arı gözlerini 8–10 kat fazla tercih eder; kapanan erkek gözleri kesilip temizlenir.' },
    { id: 'formik_organik', name: '🧪 Formik Asit (Organik)', repeatDays: 7, withdrawalDays: 14, note: '15–25°C arası uygulanır; doğal organik asittir.' },
    { id: 'okzalik_organik', name: '🧪 Okzalik Asit (Organik Damlatma/Buhar)', repeatDays: 0, withdrawalDays: 14, note: 'Yavrusuz kış döneminde tek uygulama yapılır.' }
  ],

  NATURAL_VARROA_METHODS: [
    {
      title: '1. Esans Yağları ile Buharlaşma Yöntemi (Kekik, Nane, Okaliptüs, Biberiye)',
      detail: 'Sentetik kimyasal kullanmadan timol ve mentol bazlı uçucu yağların kovan içinde kontrollü buharlaştırılmasıdır. 15–25°C aralığında, akşamüstü bir karton/keçe parçasına birkaç damla (aşırı doz vermeden, ana arı kokusunu bozmadan) damlatılarak çıtaların üst köşesine konur ve 7 günde bir yenilenir.'
    },
    {
      title: '2. Pudra Şekeri Uygulaması (Mekanik Düşürme)',
      detail: 'Tel tabanlı kovanlarda arıların arasına 1–2 yemek kaşığı çok ince pudra şekeri serpilir. Şeker tozu Varroa akarlarının vantuz ayaklarının tutunmasını bozar, işçi arılar da birbirini temizlerken akarlar taban çekmecesinden aşağı düşer.'
    },
    {
      title: '3. Erkek Arı Yavru Çıtası Tuzağı (Biyoteknik Mücadele)',
      detail: 'Varroa dişileri üremek için işçi arı gözü yerine erkek arı gözlerini tercih eder. Kovana 1 adet boş/erkek gözlü çerçeve konup gözler kapandıktan sonra çıkarılıp temizlenirse kimyasal kullanmadan koloni akar yükü %40–60 düşürülebilir.'
    },
    {
      title: '4. Tel Tabanlı (Polen Tuzaklı) Kovan & Taban Sayımı',
      detail: 'Tel taban sayesinde düşen akarlar tekrar arılara tırmanamaz. Yağlı kağıt serili taban çekmecesinde 24 saatte düşen doğal akar sayısı takip edilerek esans yağı sıklığı ayarlanır.'
    },
    {
      title: '5. Hijyenik Ana Arı Seçimi & Bölme ile Yavru Kesintisi',
      detail: 'Kendi kendini temizleyen (VSH/hijyenik) ana arı hatlarından bölme yapmak ve yaz ortası kısa süreli yavru kesintisi oluşturmak ilaçsız arıcılığın en güçlü silahıdır.'
    }
  ],

  FRAME_ARRANGEMENT_GUIDES: [
    // --- YAZLIK / İLKBAHAR - BAL AKIMI DÜZENLERİ (Tarım Bakanlığı & Arıcılık Enstitüsü Esasları) ---
    {
      id: 'arr-yaz-3-4',
      season: 'yazlik',
      title: '☀️ Yazlık 3–4 Çıtalı Yeni Bölme / Erken Gelişim',
      subtitle: 'Kaynak: T.C. Tarım ve Orman Bakanlığı & Enstitü Rehberleri — Daraltılmış sıcak merkez',
      slots: ['balli_polenli', 'yavrulu', 'yavrulu_polenli', 'ham', 'tahta', 'bos', 'bos', 'bos', 'bos', 'bos'],
      tips: [
        '1. sıra (duvar): Ballı & Polenli (B/P) koruyucu besin çıtası.',
        '2–3. sıra: Yavrulu ve Yavrulu+Polenli (Y/P) çıtalar ortada blok halinde tutulur; iki yavru arasına asla ham petek girmez.',
        '4. sıra: Sadece nektar akımı veya şurup desteği varken 1 Ham Petek (H) + hemen arkasına Bölme Tahtası (║) konur.'
      ]
    },
    {
      id: 'arr-yaz-5-6',
      season: 'yazlik',
      title: '☀️ Yazlık 5–6 Çıtalı Gelişen İlkbahar Kolonisi',
      subtitle: 'Ham petek yavru bloğunun dışına, kenar besin çıtasının hemen içine konur',
      slots: ['balli_polenli', 'yavrulu_polenli', 'yavrulu', 'yavrulu', 'ham', 'balli', 'tahta', 'bos', 'bos', 'bos'],
      tips: [
        'Ham petekler asla art arda (yan yana) dizilmez; kabarmış/yavrulu ile duvar çıtası arasına (5. sıraya) konur.',
        'Gece soğukları sürerken yavruyu bölüp araya soğuk ham petek koymak yavru üşümesine yol açar.',
        'Nektar azsa ham petek kabartma döneminde hafif şerbet desteği sağlanır.'
      ]
    },
    {
      id: 'arr-yaz-7-8',
      season: 'yazlik',
      title: '☀️ Yazlık 7–8 Çıtalı Güçlü Kuluçkalık (Kat Öncesi)',
      subtitle: '10 çıtalı kovanda 8–9 çıta arı ve yavruyla dolduğunda kat atma zamanı gelir',
      slots: ['balli_polenli', 'yavrulu_polenli', 'yavrulu', 'yavrulu', 'yavrulu', 'yavrulu', 'ham', 'balli_polenli', 'bos', 'bos'],
      tips: [
        'Ortadaki 4–5 çıta düzenli açık/kapalı yavru ile dolu, yanlarda polenli (Y/P) ve dışta B/P duvar çıtaları yer alır.',
        '7. sıraya kabartılacak Ham Petek verilir; 8. çıta da arıyla tamamen kaplanıp üstler ağardığında 2. kat atılır.',
        'Çok erken kat atmak ısıyı dağıtır, geç atmak ise koloniyi oğula sürükler.'
      ]
    },
    {
      id: 'arr-yaz-9-10',
      season: 'yazlik',
      title: '☀️ Yazlık 9–10 Çıtalı Alt Kat & 2. Kat (Ballık) Düzeni',
      subtitle: 'Alt katta 2. ve 9. sıraya ham petek; üst kata 2 kapalı yavrulu çıta çekme kuralı',
      slots: ['balli_polenli', 'ham', 'yavrulu_polenli', 'yavrulu', 'yavrulu', 'yavrulu', 'yavrulu', 'yavrulu_polenli', 'ham', 'balli_polenli'],
      tips: [
        'Alt Kat (Kuluçkalık): 2. ve 9. sıralar (kenar bal-polen duvarlarının hemen içi) ham petek vermek için en ideal yerlerdir; ana arı buraları hemen yumurtlama alanına çevirir.',
        'Üst Kat (Ballık): Alttan 2 adet çıkmak üzere olan kapalı yavrulu çıta arısıyla birlikte üst katın ortasına çekilir; sağ ve soluna 1’er kabarmış boş petek, dışlarına ham petek konur.',
        'Ana bal akımında katlar arasına Ana Arı Izgarası konarak üst kat tamamen temiz ballık yapılır.'
      ]
    },
    // --- KIŞLIK / SONBAHAR - KIŞLATMA DÜZENLERİ (DOKAP & Arıcılık Enstitüsü Esasları) ---
    {
      id: 'arr-kis-3-4',
      season: 'kislik',
      title: '❄️ Kışlık 3–4 Çıtalı Sıkıştırılmış Koloni',
      subtitle: 'Kaynak: DOKAP & Enstitüler — Arının saramadığı petekler çıkarılır, bölme tahtası konur',
      slots: ['balli', 'balli_polenli', 'yavrulu_polenli', 'balli', 'tahta', 'bos', 'bos', 'bos', 'bos', 'bos'],
      tips: [
        '14°C altında kış salkımı oluşur; arının saramadığı tüm boş/ham petekler kovandan tamamen çıkarılır.',
        'Dış kenarlarda ballı duvarlar, ortada üstü kemer bal dolu ancak alt gözleri salkım için boş petekler bırakılır.',
        '4. çerçevenin hemen yanına Bölme Tahtası (║) konur; arkasındaki boş oda strafor, bez yastık veya gazete ile yalıtılır.'
      ]
    },
    {
      id: 'arr-kis-5-6',
      season: 'kislik',
      title: '❄️ Kışlık 5–6 Çıtalı İdeal Kışlatma Düzeni',
      subtitle: 'Enstitü tavsiyesi: 12–15 kg (4–5 çerçeve) üstten bal kemerli & polenli stok',
      slots: ['balli', 'balli_polenli', 'yavrulu_polenli', 'yavrulu_polenli', 'balli_polenli', 'balli', 'tahta', 'bos', 'bos', 'bos'],
      tips: [
        'Peteklerin tamamının bal dolu olması istenmez; çünkü tam dolu petekte arı salkım kuracak boş göz bulamaz ve açlıktan ölebilir.',
        'İdeal stok: Üst kısımlarda kemer şeklinde kapalı bal (B/P), alt kısımlarda salkımın tutunacağı boş gözler (Y/P) bulunmalıdır.',
        'Son arılı çıtanın hemen arkasına Bölme Tahtası (║) konur; kovan içi nemi emmesi için örtü üstüne gazete/yastık yerleştirilir.'
      ]
    },
    {
      id: 'arr-kis-7-8',
      season: 'kislik',
      title: '❄️ Kışlık 7–8 Çıtalı Güçlü Koloni',
      subtitle: 'Salkım alttaki boş gözlerden başlayıp soğudukça yukarıdaki bal kemerine yürür',
      slots: ['balli', 'balli_polenli', 'yavrulu_polenli', 'yavrulu_polenli', 'yavrulu_polenli', 'balli_polenli', 'balli', 'tahta', 'bos', 'bos'],
      tips: [
        'Sonbaharda esmerleşmemiş ham petekler ve arısız boş çerçeveler tamamen alınır.',
        'En dış duvarlarda tam sırlı bal çıtaları, merkezde ise üstü bal kemerli ve altı salkım boşluklu çerçeveler dizilir.',
        '7. çıtadan sonra Bölme Tahtası (║) konur; Varroa mücadelesi kışa girmeden %0 seviyesine indirilmiş olmalıdır.'
      ]
    },
    {
      id: 'arr-kis-9-10',
      season: 'kislik',
      title: '❄️ Kışlık 9–10 Çıtalı Tam Koloni (Tek Kat)',
      subtitle: 'Ballık indirilir; tüm koloni kemerli bal stoğuyla tek katta sıkı kışlatılır',
      slots: ['balli', 'balli_polenli', 'balli_polenli', 'yavrulu_polenli', 'yavrulu_polenli', 'yavrulu_polenli', 'yavrulu_polenli', 'balli_polenli', 'balli_polenli', 'balli'],
      tips: [
        'Kışa girerken üst kat (ballık) kaldırılır; kovan içi hacim tek katta tutulur.',
        'Dış kenarlarda ağır Ballı ve B/P çıtalar, merkezde ise arıların salkım kurabileceği alt gözleri boş kemerli petekler bırakılır.',
        'Kışın arıyı soğuk değil aşırı nem öldürür; üst havalandırma ve nem emici örtü ihmal edilmemelidir.'
      ]
    }
  ]
};
