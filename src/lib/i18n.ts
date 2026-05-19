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
        about: "Hakkımızda",
        events: "Etkinlikler",
        reservation: "Rezervasyon",
        contact: "İletişim",
      },
      subtitle: "Restoran",
      reservation: "Rezervasyon",
      order: "Online sipariş",
      signature: "Rest-Up",
      footerCopy: "Rezervasyon ve menü için her zaman buradayız.",
      reserveTable: "Rezervasyon yap",
      reviewMenu: "Menüyü gör",
      address: "Adres",
      hours: "Çalışma saatleri",
      updated: "Güncellendi",
    },
    home: {
      eyebrow: "Restoran",
      descriptionSuffix: "",
      primaryCta: "Rezervasyon yap",
      secondaryCta: "Menüyü gör",
      stats: [
        ["Açık", "7 gün", "Her gün hizmetinizdeyiz"],
        ["Menü", "5 kurs", "Tadım menüsü seçeneği"],
        ["Süre", "~110 dk.", "Ortalama yemek süresi"],
      ],
      experience: "Menümüz",
      experienceTitle: "Mevsimsel malzemelerle hazırlanan lezzetler.",
      experienceCopy:
        "Her tabak taze ve kaliteli malzemelerle özenle hazırlanır. Menümüz mevsime göre güncellenir.",
      signatureMenu: "Öne Çıkan",
      fullMenu: "Tüm menü",
      events: "Etkinlikler",
      eventsTitle: "Özel geceler ve etkinlikler.",
      eventsCopy:
        "Özel yemek geceleri, tadım menüleri ve davetli akşamları için etkinlik takvimine göz atın.",
      journal: "Blog",
      journalTitle: "Restorandan haberler ve yazılar.",
      readJournal: "Tüm yazılar",
    },
    menu: {
      eyebrow: "Menü",
      title: "Menümüzü keşfedin.",
      copy: "Taze malzemeler, mevsimsel tatlar ve özenle hazırlanmış tabaklar.",
    },
    reservation: {
      eyebrow: "Rezervasyon",
      title: "Masa rezervasyonu yapın.",
      copy:
        "Restoran, teras veya özel alan için yer ayırtabilirsiniz. Talepler ekibimiz tarafından onaylanır.",
      leadTime: "En az",
      leadTimeSuffix:
        "saat öncesinden rezervasyon yapmanız önerilir. Ekibimiz talebi inceleyip size dönüş yapar.",
      success: "Rezervasyon talebiniz alındı. Kısa süre içinde size dönüş yapacağız.",
      guestName: "Ad Soyad",
      phone: "Telefon",
      email: "E-posta",
      partySize: "Kişi sayısı",
      seating: "Teras, iç mekan, özel alan...",
      notes: "Özel gün, alerji veya not...",
      submit: "Rezervasyon talebi gönder",
      pending: "Gönderiliyor...",
      upcomingEvents: "Yaklaşan etkinlikler",
      serviceHours: "Servis saatleri",
    },
    order: {
      eyebrow: "Online sipariş",
      title: "Online sipariş verin.",
      copy: "Menüyü inceleyin, ürünleri seçin ve siparişinizi gönderin.",
      success: "Sipariş başarıyla gönderildi. Referans",
    },
    orderBuilder: {
      kitchenTime: "dk. hazırlık süresi",
      add: "Sepete ekle",
      unavailable: "Mevcut değil",
      guestDetails: "İletişim bilgileri",
      guestName: "Ad Soyad",
      phone: "Telefon",
      email: "E-posta",
      pickup: "Gel-al",
      delivery: "Teslimat",
      dineIn: "Masada yemek",
      table: "Masa numarası",
      notes: "Alerji, adres veya özel not...",
      emptyCart: "Sepetiniz boş. Sol taraftaki menüden ürün ekleyin.",
      each: "adet",
      subtotal: "Ara toplam",
      serviceFee: "Servis ücreti",
      total: "Toplam",
      submit: "Siparişi gönder",
      pending: "Gönderiliyor...",
    },
    about: {
      badge: "Hakkımızda",
      title: "Sıcak bir atmosfer, kaliteli yemek ve özenli servis.",
      suffix:
        "Misafirlerimize rahat, samimi ve unutulmaz bir yemek deneyimi sunmak için buradayız.",
      principle: "İlkemiz",
      cards: [
        {
          title: "Kaliteli malzeme",
          copy: "Her tabak, taze ve mevsimsel malzemelerle özenle hazırlanır.",
        },
        {
          title: "Açık ateş mutfağı",
          copy: "Odun ateşi ve kontrollü pişirme ile derin ve doğal lezzetler elde edilir.",
        },
        {
          title: "Sıcak servis",
          copy: "Garsonlarımız zamanında ve nazikçe hizmet vererek rahat bir atmosfer yaratır.",
        },
      ],
    },
    contact: {
      badge: "İletişim",
      title: "Bize ulaşın.",
      copy: "Rezervasyon, özel etkinlik veya genel bilgi için doğrudan iletişime geçebilirsiniz.",
      call: "Telefon",
      email: "E-posta",
      address: "Adres",
      hours: "Çalışma saatleri",
      map: "Konum",
      district: "Bölge",
      mapCopy: "Bir akşam yemeği ya da özel bir kutlama için bizi ziyaret edin.",
    },
    events: {
      badge: "Etkinlikler",
      title: "Özel etkinlikler ve akşam yemekleri.",
      back: "Etkinliklere dön",
      venue: "Mekan",
      capacity: "Kapasite",
      limited: "sınırlı",
      reservationRequired: "Rezervasyon gerekli",
    },
    blog: {
      badge: "Blog",
      title: "Restorandan haberler ve yazılar.",
      copy: "Menü güncellemeleri, etkinlik duyuruları ve restoran haberleri.",
      back: "Blog’a dön",
      minuteRead: "dk. okuma",
    },
    announcements: {
      badge: "Duyurular",
      title: "Güncel duyurular ve haberler.",
      pinned: "Sabit",
    },
  },
  en: {
    shell: {
      nav: {
        home: "Home",
        menu: "Menu",
        order: "Order",
        about: "About",
        events: "Events",
        reservation: "Reservation",
        contact: "Contact",
      },
      subtitle: "Restaurant",
      reservation: "Reservation",
      order: "Order online",
      signature: "Rest-Up",
      footerCopy: "Here for reservations and menu inquiries.",
      reserveTable: "Make a reservation",
      reviewMenu: "View menu",
      address: "Address",
      hours: "Hours",
      updated: "Updated",
    },
    home: {
      eyebrow: "Restaurant",
      descriptionSuffix: "",
      primaryCta: "Make a reservation",
      secondaryCta: "View menu",
      stats: [
        ["Open", "7 days", "Here every day for you"],
        ["Menu", "5 courses", "Tasting menu available"],
        ["Duration", "~110 min", "Average dining time"],
      ],
      experience: "Our Menu",
      experienceTitle: "Seasonal dishes made with care.",
      experienceCopy:
        "Each dish is prepared with fresh, quality ingredients. Our menu changes with the seasons.",
      signatureMenu: "Featured",
      fullMenu: "Full menu",
      events: "Events",
      eventsTitle: "Special evenings and events.",
      eventsCopy:
        "Browse our event calendar for special dinners, tasting menus, and private evenings.",
      journal: "Blog",
      journalTitle: "News and updates from the restaurant.",
      readJournal: "All posts",
    },
    menu: {
      eyebrow: "Menu",
      title: "Explore our menu.",
      copy: "Fresh ingredients, seasonal flavors, and carefully crafted dishes.",
    },
    reservation: {
      eyebrow: "Reservation",
      title: "Make a table reservation.",
      copy:
        "Reserve a table inside, on the terrace, or in a private space. Requests are confirmed by our team.",
      leadTime: "At least",
      leadTimeSuffix:
        "hours in advance is recommended. Our team will review and confirm your request.",
      success: "Reservation request received. We will get back to you shortly.",
      guestName: "Full name",
      phone: "Phone",
      email: "Email",
      partySize: "Party size",
      seating: "Terrace, indoor, private room...",
      notes: "Special occasion, allergies, or notes...",
      submit: "Send reservation request",
      pending: "Sending...",
      upcomingEvents: "Upcoming events",
      serviceHours: "Service hours",
    },
    order: {
      eyebrow: "Online order",
      title: "Order online.",
      copy: "Browse the menu, select your items, and send your order.",
      success: "Order submitted successfully. Reference",
    },
    orderBuilder: {
      kitchenTime: "min prep time",
      add: "Add to cart",
      unavailable: "Unavailable",
      guestDetails: "Contact details",
      guestName: "Full name",
      phone: "Phone",
      email: "Email",
      pickup: "Pickup",
      delivery: "Delivery",
      dineIn: "Dine-in",
      table: "Table number",
      notes: "Allergies, address, or special requests...",
      emptyCart: "Your cart is empty. Add items from the menu on the left.",
      each: "each",
      subtotal: "Subtotal",
      serviceFee: "Service fee",
      total: "Total",
      submit: "Place order",
      pending: "Sending...",
    },
    about: {
      badge: "About",
      title: "A warm atmosphere, quality food, and attentive service.",
      suffix:
        "We are here to provide our guests with a comfortable, genuine, and memorable dining experience.",
      principle: "Our Principle",
      cards: [
        {
          title: "Quality ingredients",
          copy: "Every dish is prepared with care using fresh, seasonal produce.",
        },
        {
          title: "Open fire kitchen",
          copy: "Wood fire and controlled cooking bring out deep, natural flavors.",
        },
        {
          title: "Warm service",
          copy: "Our team serves with care and warmth to create a relaxed atmosphere.",
        },
      ],
    },
    contact: {
      badge: "Contact",
      title: "Get in touch.",
      copy: "Reach us for reservations, private events, or general inquiries.",
      call: "Phone",
      email: "Email",
      address: "Address",
      hours: "Hours",
      map: "Location",
      district: "District",
      mapCopy: "Visit us for a dinner or a special celebration.",
    },
    events: {
      badge: "Events",
      title: "Special events and private dinners.",
      back: "Back to events",
      venue: "Venue",
      capacity: "Capacity",
      limited: "limited",
      reservationRequired: "Reservation required",
    },
    blog: {
      badge: "Blog",
      title: "News and updates from the restaurant.",
      copy: "Menu updates, event announcements, and restaurant news.",
      back: "Back to blog",
      minuteRead: "min read",
    },
    announcements: {
      badge: "Announcements",
      title: "Latest announcements and updates.",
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
