export const defaultLocale = "tr";
export const supportedLocales = ["tr", "en"] as const;

export type Locale = (typeof supportedLocales)[number];

type SearchParamsLike = Record<string, string | string[] | undefined>;

export function normalizeLocale(value: unknown): Locale {
  return value === "en" ? "en" : defaultLocale;
}

export function getLocaleFromSearchParams(params: SearchParamsLike): Locale {
  const value = params.lang;
  return normalizeLocale(Array.isArray(value) ? value[0] : value);
}

export function withLocale(href: string, locale: Locale) {
  if (href.startsWith("http") || href.startsWith("mailto:") || href.startsWith("tel:")) {
    return href;
  }

  const [withoutHash, hash] = href.split("#");
  const [pathname, queryString] = withoutHash.split("?");
  const query = new URLSearchParams(queryString);

  if (locale === "en") {
    query.set("lang", "en");
  } else {
    query.delete("lang");
  }

  const nextQuery = query.toString();
  return `${pathname}${nextQuery ? `?${nextQuery}` : ""}${hash ? `#${hash}` : ""}`;
}

export function formatDateLocalized(value: Date | string, locale: Locale) {
  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return locale === "tr" ? "Beklemede" : "Pending";
  }

  return new Intl.DateTimeFormat(locale === "tr" ? "tr-TR" : "en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function formatDateTimeLocalized(value: Date | string, locale: Locale) {
  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return locale === "tr" ? "Beklemede" : "Pending";
  }

  return new Intl.DateTimeFormat(locale === "tr" ? "tr-TR" : "en-US", {
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
}

export const publicCopy = {
  tr: {
    shell: {
      nav: {
        home: "Ana Sayfa",
        menu: "Menü",
        order: "Sipariş",
        about: "Hikâye",
        events: "Etkinlikler",
        reservation: "Rezervasyon",
        contact: "İletişim",
      },
      subtitle: "Fine dining restoranı",
      reservation: "Rezervasyon",
      order: "Online sipariş",
      signature: "Rest-Up Signature",
      footerCopy:
        "Rezervasyon, menü, sipariş ve içerik akışı aynı sakin marka atmosferi içinde çalışır.",
      reserveTable: "Masa ayır",
      reviewMenu: "Menüyü incele",
      address: "Adres",
      hours: "Saatler",
      updated: "Güncellendi",
    },
    home: {
      eyebrow: "Fine dining restoranı",
      descriptionSuffix:
        "Her detay sessiz bir zarafet, ölçülü servis ve daha yavaş bir akşam ritmi için kurgulanır.",
      primaryCta: "Akşamı rezerve et",
      secondaryCta: "Menüyü incele",
      stats: [
        ["Açık", "7 gün", "Akşam odaklı servis"],
        ["Akış", "5 kurs", "Nightfall tadım seçeneği"],
        ["Tempo", "110 dk.", "Uzun formlu yemek deneyimi"],
      ],
      experience: "Deneyim",
      experienceTitle: "Modern yemek kültürünün daha sakin yorumu.",
      experienceCopy:
        "Mekân masanın etrafındaki sesi kısar: loş ışık, temiz bir akış ve gürültü yerine amaçla gelen tabaklar.",
      signatureMenu: "İmza Menü",
      fullMenu: "Tüm menü",
      events: "Etkinlikler",
      eventsTitle: "Nefes alan servis anları.",
      eventsCopy:
        "Şef tezgâhı akşamları, teras buluşmaları ve geç servis etkinlikleri aynı rafine ritmi özel gecelere taşır.",
      journal: "Günlük",
      journalTitle: "Mekândan, ateşten ve gece menüsünden notlar.",
      readJournal: "Günlüğü oku",
    },
    menu: {
      eyebrow: "Menü",
      title: "Yavaş akşamlar için ölçülü bir menü.",
      copy:
        "Canlı başlangıçlar, ateşten çıkan imzalar, tadım kursları ve sakin bar programı ilk yudumdan son tabağa akşam temposuyla ilerler.",
    },
    reservation: {
      eyebrow: "Rezervasyon",
      title: "Salon, teras veya şef tezgâhı için yer ayırın.",
      copy:
        "Randevu geceleri, tadım menüleri ve etkinlik akşamları için rezervasyon oluşturun. Talepler zamanlama, akış ve oturma düzeni açısından ekip tarafından incelenir.",
      leadTime: "Minimum ön hazırlık süresi",
      leadTimeSuffix:
        "saat. Ekip, gönderimden sonra masa akışını, oturma tercihlerini ve etkinlik eklerini onaylar.",
      success: "Rezervasyon talebiniz alındı. Ekibimiz kısa süre içinde dönüş yapacak.",
      guestName: "Misafir adı",
      phone: "Telefon",
      email: "E-posta",
      partySize: "Kişi sayısı",
      seating: "Teras, salon, şef tezgâhı...",
      notes: "Özel gün, zamanlama talebi, alerji veya notlar...",
      submit: "Rezervasyon talep et",
      pending: "Rezervasyon gönderiliyor...",
      upcomingEvents: "Yaklaşan etkinlikler",
      serviceHours: "Servis saatleri",
    },
    order: {
      eyebrow: "Online sipariş",
      title: "Akşam ritmini daha sakin bir sipariş akışıyla eve taşıyın.",
      copy:
        "Canlı menüyü inceleyin, servis detaylarını seçin ve talebinizi masa rezervasyonu kadar özenli bir akışla mutfağa iletin.",
      success: "Sipariş başarıyla gönderildi. Referans",
    },
    orderBuilder: {
      kitchenTime: "dk. mutfak süresi",
      add: "Sepete ekle",
      unavailable: "Mevcut değil",
      guestDetails: "Misafir bilgileri",
      guestName: "Misafir adı",
      phone: "Telefon",
      email: "E-posta",
      pickup: "Gel-al",
      delivery: "Teslimat",
      dineIn: "Masada servis",
      table: "Masa numarası",
      notes: "Alerji notları, varış talimatı veya servis isteği...",
      emptyCart: "Sepetiniz boş. Soldaki menüden ürün ekleyin.",
      each: "adet",
      subtotal: "Ara toplam",
      serviceFee: "Servis ücreti",
      total: "Toplam",
      submit: "Siparişi gönder",
      pending: "Sipariş gönderiliyor...",
    },
    about: {
      badge: "Mekân hakkında",
      title: "Editoryal bir deneyim gibi tasarlanmış modern misafirperverlik.",
      suffix:
        "Mekân sıcak, dengeli ve sinematik hissettirmek için tasarlandı; servis ritmi misafirleri acele ettirmek yerine anda tutar.",
      principle: "Prensip",
      cards: [
        {
          title: "Hikâye odaklı yemek",
          copy: "Kurs akışı, ışık ve tempo tek bir akşam anlatısı gibi kurgulanır.",
        },
        {
          title: "Canlı ateş hassasiyeti",
          copy: "Mutfak, ağırlık yaratmadan derinlik vermek için kömür ve kontrollü dinlendirme ile çalışır.",
        },
        {
          title: "Sakin servis",
          copy: "Servis hareketleri ince, sıcak ve mekân atmosferini koruyacak şekilde zamanlanır.",
        },
      ],
    },
    contact: {
      badge: "İletişim",
      title:
        "Concierge ekibine ulaşın, özel yemek talep edin veya etkinlik gecesi planlayın.",
      copy:
        "Rest-Up iletişimi sade tutar: doğrudan hatlar, net saatler ve rezervasyon odaklı misafirperverlik.",
      call: "Telefon",
      email: "E-posta",
      address: "Adres",
      hours: "Saatler",
      map: "Harita",
      district: "Soho bölgesi",
      mapCopy:
        "Gün batımı içkileri için gelin, salona yerleşin veya özel anları doğrudan concierge ekibiyle planlayın.",
    },
    events: {
      badge: "Etkinlikler",
      title: "Özel akşam yemekleri, şef tezgâhı geceleri ve dinleme odası servisi.",
      back: "Etkinliklere dön",
      venue: "Mekân",
      capacity: "Kapasite",
      limited: "sınırlı",
      reservationRequired: "Rezervasyon gerekli",
    },
    blog: {
      badge: "Blog",
      title: "Mekândan, ateş programından ve gece menüsünden notlar.",
      copy:
        "Restoranın yalnızca bir menü değil, yaşayan bir marka gibi hissedilmesini sağlayan editoryal hikâyeler.",
      back: "Blog’a dön",
      minuteRead: "dakikalık okuma",
    },
    announcements: {
      badge: "Duyurular",
      title: "Canlı servis notları, lansmanlar ve mekân güncellemeleri.",
      pinned: "Sabit",
    },
  },
  en: {
    shell: {
      nav: {
        home: "Home",
        menu: "Menu",
        order: "Order",
        about: "Story",
        events: "Events",
        reservation: "Reservation",
        contact: "Contact",
      },
      subtitle: "Fine dining restaurant",
      reservation: "Reservation",
      order: "Order online",
      signature: "Rest-Up Signature",
      footerCopy:
        "Reservations, menu, ordering, and publishing move inside the same calm brand atmosphere.",
      reserveTable: "Reserve a table",
      reviewMenu: "View menu",
      address: "Address",
      hours: "Hours",
      updated: "Updated",
    },
    home: {
      eyebrow: "Fine dining restaurant",
      descriptionSuffix:
        "Every detail is staged for quiet elegance, measured service, and a slower evening rhythm.",
      primaryCta: "Reserve the evening",
      secondaryCta: "View menu",
      stats: [
        ["Open", "7 days", "Evening-first service"],
        ["Flow", "5 courses", "Nightfall tasting option"],
        ["Pace", "110 min", "Long-form dining"],
      ],
      experience: "Experience",
      experienceTitle: "A quieter expression of modern dining.",
      experienceCopy:
        "The room lowers the volume around the table: low light, clean pacing, and dishes that arrive with purpose rather than noise.",
      signatureMenu: "Signature menu",
      fullMenu: "Full menu",
      events: "Events",
      eventsTitle: "Service moments with room to breathe.",
      eventsCopy:
        "Chef's counter evenings, terrace moments, and late service events extend the same restrained rhythm into special nights.",
      journal: "Journal",
      journalTitle: "Notes from the room, the fire, and the after-hours menu.",
      readJournal: "Read the journal",
    },
    menu: {
      eyebrow: "Menu",
      title: "A restrained menu for slow evenings.",
      copy:
        "Bright openings, live-fire signatures, tasting courses, and a quiet bar program move at an evening pace from first pour to final plate.",
    },
    reservation: {
      eyebrow: "Reservations",
      title: "Book the room, the terrace, or the chef's counter.",
      copy:
        "Reserve for date nights, tasting menus, or event evenings. Requests are reviewed by the concierge team for timing, pacing, and seating.",
      leadTime: "Lead time",
      leadTimeSuffix:
        "hours minimum. The concierge team will confirm table pacing, seating requests, and any event add-ons after submission.",
      success: "Reservation request received. The team will confirm shortly.",
      guestName: "Guest name",
      phone: "Phone",
      email: "Email",
      partySize: "Party size",
      seating: "Terrace, dining room, chef's counter...",
      notes: "Special occasion, timing request, dietary notes...",
      submit: "Request reservation",
      pending: "Sending reservation...",
      upcomingEvents: "Upcoming events",
      serviceHours: "Service hours",
    },
    order: {
      eyebrow: "Online ordering",
      title: "Carry the evening home with a calmer order flow.",
      copy:
        "Browse live dishes, choose service details, and send the request to the kitchen with the same care as a table reservation.",
      success: "Order submitted successfully. Reference",
    },
    orderBuilder: {
      kitchenTime: "min kitchen time",
      add: "Add to cart",
      unavailable: "Unavailable",
      guestDetails: "Guest details",
      guestName: "Guest name",
      phone: "Phone",
      email: "Email",
      pickup: "Pickup",
      delivery: "Delivery",
      dineIn: "Dine-in",
      table: "Table number",
      notes: "Dietary notes, arrival instructions, pacing requests...",
      emptyCart: "Your cart is empty. Add dishes from the menu on the left.",
      each: "each",
      subtotal: "Subtotal",
      serviceFee: "Service fee",
      total: "Total",
      submit: "Place order",
      pending: "Submitting order...",
    },
    about: {
      badge: "About the room",
      title: "Modern hospitality shaped like an editorial experience.",
      suffix:
        "The room is designed to feel warm, grounded, and cinematic, with a service rhythm that keeps guests present rather than rushed.",
      principle: "Principle",
      cards: [
        {
          title: "Story-led dining",
          copy: "Course progression, lighting, and pacing are composed as one continuous evening arc.",
        },
        {
          title: "Live-fire precision",
          copy: "The kitchen works with coal and controlled rest to deliver depth without heaviness.",
        },
        {
          title: "Calm service",
          copy: "Front-of-house gestures are subtle, warm, and timed to preserve the atmosphere of the room.",
        },
      ],
    },
    contact: {
      badge: "Contact",
      title:
        "Reach the concierge, request private dining, or plan an event night.",
      copy:
        "Rest-Up keeps contact simple: direct lines, clear hours, and reservation-first hospitality.",
      call: "Call",
      email: "Email",
      address: "Address",
      hours: "Hours",
      map: "Map view",
      district: "Soho district",
      mapCopy:
        "Arrive for golden-hour drinks, settle into the dining room, or coordinate private moments directly with the concierge.",
    },
    events: {
      badge: "Events",
      title: "Special dinners, chef's counter nights, and listening-room service.",
      back: "Back to events",
      venue: "Venue",
      capacity: "Capacity",
      limited: "limited",
      reservationRequired: "Reservation required",
    },
    blog: {
      badge: "Blog",
      title: "Notes from the room, the fire program, and the after-hours menu.",
      copy:
        "Editorial stories that help the restaurant feel like a living brand, not just a menu.",
      back: "Back to blog",
      minuteRead: "minute read",
    },
    announcements: {
      badge: "Announcements",
      title: "Live service notices, launches, and room updates.",
      pinned: "Pinned",
    },
  },
} as const;

const trContent: Record<string, string> = {
  "Monday": "Pazartesi",
  "Tuesday": "Salı",
  "Wednesday": "Çarşamba",
  "Thursday": "Perşembe",
  "Friday": "Cuma",
  "Saturday": "Cumartesi",
  "Sunday": "Pazar",
  "Late-night tasting theatre with a calm, modern pulse.":
    "Sakin ve modern bir ritme sahip gece tadım sahnesi.",
  "Rest-Up Client blends live-fire technique, coastal ingredients, and intimate hospitality into a high-touch dining ritual designed for modern city nights.":
    "Rest-Up Client; canlı ateş tekniğini, kıyı ürünlerini ve samimi misafirperverliği modern şehir geceleri için tasarlanmış rafine bir yemek ritüelinde buluşturur.",
  "Small Plates": "Küçük Tabaklar",
  "Elegant openings with bright acid, smoke, and texture.":
    "Canlı asidite, is ve dokuyla açılan zarif başlangıçlar.",
  "From The Fire": "Ateşten",
  "Signature proteins finished over hardwood and copper.":
    "Sert odun ve bakır üzerinde tamamlanan imza proteinler.",
  "Tasting Journey": "Tadım Yolculuğu",
  "Curated courses designed for slow, immersive evenings.":
    "Yavaş ve içine alan akşamlar için kurgulanmış seçili kurslar.",
  "Desserts": "Tatlılar",
  "Warm spice, dark chocolate, and bright fruit finales.":
    "Sıcak baharat, bitter çikolata ve canlı meyve finalleri.",
  "Bar Program": "Bar Programı",
  "Zero-proof and signature pours tailored to the menu.":
    "Menüye göre tasarlanmış alkolsüz ve imza içkiler.",
  "Smoked Oyster Crumpet": "İsli İstiridyeli Crumpet",
  "Warm cultured butter, apple mignonette, and fennel ash on toasted crumpet.":
    "Kızarmış crumpet üzerinde ılık kültür tereyağı, elmalı mignonette ve rezene külü.",
  "Citrus Hamachi": "Narenciyeli Hamachi",
  "Yuzu kosho, compressed melon, and elderflower oil over shaved cucumber.":
    "İnce salatalık üzerinde yuzu kosho, sıkıştırılmış kavun ve mürver çiçeği yağı.",
  "Coal-Roasted Lamb Saddle": "Kömürde Kuzu Sırtı",
  "Black garlic jus, charred alliums, and rosemary potato pave.":
    "Siyah sarımsak jus, közlenmiş alliumlar ve biberiyeli patates pave.",
  "Butter-Aged Seabass": "Tereyağında Dinlendirilmiş Levrek",
  "Brown butter nage, caviar cream, and grilled leek hearts.":
    "Kahverengi tereyağı nage, havyar kreması ve ızgara pırasa kalbi.",
  "Five-Course Nightfall Menu": "Beş Kursluk Nightfall Menüsü",
  "A guided five-course sequence with optional reserve pairing.":
    "Opsiyonel özel eşleşmeyle sunulan rehberli beş kursluk akış.",
  "Burnt Honey Mille-Feuille": "Yanık Ballı Mille-Feuille",
  "Buckwheat pastry cream, salted honey lacquer, and pear sorbet.":
    "Karabuğday pastacı kreması, tuzlu bal cilası ve armut sorbe.",
  "Copper Ember": "Copper Ember",
  "Reposado tequila, saffron apricot, smoked citrus, and sea salt.":
    "Reposado tekila, safranlı kayısı, isli narenciye ve deniz tuzu.",
  "Velvet Orchard": "Velvet Orchard",
  "Zero-proof plum cordial, lapsang tea, verjus, and basil vapor.":
    "Alkolsüz erik cordial, lapsang çayı, verjus ve fesleğen buharı.",
  "chef pick": "şef seçimi",
  "signature": "imza",
  "shellfish": "kabuklu deniz ürünü",
  "cold": "soğuk",
  "bright": "canlı",
  "gluten-free": "glutensiz",
  "best seller": "çok satan",
  "coastal": "kıyı",
  "experiential": "deneyimsel",
  "available vegetarian": "vejetaryen seçilebilir",
  "pastry": "pastane",
  "vegetarian": "vejetaryen",
  "cocktail": "kokteyl",
  "zero-proof": "alkolsüz",
  "vegan": "vegan",
  "Designing a Tasting Room That Slows Time":
    "Zamanı Yavaşlatan Bir Tadım Mekânı Tasarlamak",
  "How material choices, sound, and pacing shape the emotional arc of dinner.":
    "Malzeme seçimlerinin, sesin ve temponun yemeğin duygusal akışını nasıl şekillendirdiği.",
  "Rest-Up Client is built around a single idea: the room should lower your pulse before the first plate arrives. Stone, leather, dim copper light, and restrained music are all tuned to make service feel intentional and immersive. The result is a dining pace that feels calm, cinematic, and deeply personal.":
    "Rest-Up Client tek bir fikir etrafında kuruldu: İlk tabak gelmeden önce mekân nabzınızı düşürmeli. Taş, deri, loş bakır ışık ve ölçülü müzik; servisin bilinçli ve içine alan bir his vermesi için ayarlandı. Sonuç, sakin, sinematik ve derinden kişisel bir yemek temposu.",
  "Why Late-Night Menus Need Different Balance":
    "Gece Menülerinin Neden Farklı Bir Dengeye İhtiyacı Var?",
  "A look at acidity, smoke, and lighter textures designed for second seating.":
    "İkinci oturum için tasarlanan asidite, is ve hafif dokulara bir bakış.",
  "We build our late menus around energy instead of heaviness. That means sharper acid, brighter herbs, layered smoke, and desserts that close the night without flattening it. In a city restaurant, pacing matters just as much as flavor.":
    "Gece menülerimizi ağırlık yerine enerji etrafında kuruyoruz. Bu; daha keskin asidite, daha parlak otlar, katmanlı is ve geceyi yormadan kapatan tatlılar demek. Bir şehir restoranında tempo, lezzet kadar önemlidir.",
  "Inside the Fire Program": "Ateş Programının İçinden",
  "Why coal, copper, and resting time are central to our signatures.":
    "Kömürün, bakırın ve dinlenme süresinin imzalarımız için neden merkezde olduğu.",
  "The fire program is less about aggression and more about contour. Coal gives us immediacy, copper softens response, and rest time finishes the work. That combination lets lamb, fish, and vegetables arrive with depth instead of weight.":
    "Ateş programı sertlikten çok konturla ilgilidir. Kömür bize doğrudanlık verir, bakır tepkiyi yumuşatır, dinlenme süresi işi tamamlar. Bu kombinasyon kuzu, balık ve sebzelerin ağırlık yerine derinlikle gelmesini sağlar.",
  "Terrace seating opens this Thursday": "Teras oturumu bu perşembe açılıyor",
  "Reserve early for golden-hour terrace seating and the new spring aperitif flight.":
    "Gün batımı teras oturumu ve yeni bahar aperitif seçkisi için erken rezervasyon yapın.",
  "Book terrace": "Terası rezerve et",
  "Nightfall menu refreshed": "Nightfall menüsü yenilendi",
  "Our five-course tasting now features butter-aged seabass and pear sorbet.":
    "Beş kursluk tadımımızda artık tereyağında dinlendirilmiş levrek ve armut sorbe yer alıyor.",
  "View menu": "Menüyü incele",
  "Chef's Counter: Ember & Citrus": "Şef Tezgâhı: Kor ve Narenciye",
  "A twelve-seat live-fire tasting with citrus-led pairings and direct kitchen storytelling.":
    "Narenciye odaklı eşleşmeler ve doğrudan mutfak anlatımıyla on iki kişilik canlı ateş tadımı.",
  "Join us for a one-night chef's counter experience centered on smoke, acid, and late-spring produce. Seats include a guided pairing and a private walkthrough of the fire sequence behind our signature mains.":
    "İs, asidite ve geç bahar ürünleri etrafında şekillenen tek gecelik şef tezgâhı deneyimine katılın. Oturumlara rehberli eşleşme ve imza ana yemeklerimizin arkasındaki ateş akışına özel bir bakış dahildir.",
  "Chef's Counter": "Şef Tezgâhı",
  "Reserve seat": "Yer ayır",
  "After-Hours Listening Dinner": "Servis Sonrası Dinleme Yemeği",
  "Vinyl-led service, low light, and a paired four-course menu after regular hours.":
    "Normal servis saatlerinden sonra plak odaklı servis, loş ışık ve eşleşmeli dört kursluk menü.",
  "An intimate event that turns the dining room into a listening lounge. Expect a slower menu, reserve pours, and a vinyl soundtrack curated to the service arc.":
    "Yemek salonunu bir dinleme lounge’una dönüştüren samimi bir etkinlik. Daha yavaş bir menü, özel içkiler ve servis akışına göre seçilmiş bir plak listesi bekleyin.",
  "Main Dining Room": "Ana Yemek Salonu",
};

export function translateContent(value: string, locale: Locale) {
  return locale === "tr" ? trContent[value] ?? value : value;
}

export function translateContentList(values: string[], locale: Locale) {
  return values.map((value) => translateContent(value, locale));
}
