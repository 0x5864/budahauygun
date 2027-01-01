const subCheckedOn = '2027-01-01'

const subCategories = [
  { id: 'all', label: 'Tümü' },
  { id: 'streaming', label: 'Dizi & Film' },
  { id: 'music', label: 'Müzik & Video' },
  { id: 'cloud', label: 'Bulut Depolama' },
  { id: 'ai', label: 'Yapay Zekâ' }
]

const subPlanTypes = [
  { id: 'all', label: 'Tümü' },
  { id: 'personal', label: 'Bireysel' },
  { id: 'family', label: 'Aile / Ortak' },
  { id: 'student', label: 'Öğrenci' },
  { id: 'annual', label: 'Yıllık Peşin' }
]

// Gerçek 2026 sonu / 2027 başı aktif Türkiye cashback programları (Nays 2026 ortasında kapandığı için dahil edilmedi)
const subCashbackCards = [
  {
    id: 'none',
    label: 'Kart seçme (Liste)',
    rate: 0,
    monthlyCap: 0,
    eligibleServices: [],
    note: 'Liste fiyatları üzerinden hesaplanır.'
  },
  {
    id: 'on-dijital',
    label: 'ON Dijital (%50 · max ₺250)',
    rate: 0.50,
    monthlyCap: 250,
    eligibleServices: ['netflix', 'spotify', 'youtube', 'disney', 'amazon', 'max'],
    note: 'ON Kart dijital platform harcamalarında %50 iade, aylık toplam 250 TL tavan.'
  },
  {
    id: 'papara',
    label: 'Papara (%50 · max ₺150)',
    rate: 0.50,
    monthlyCap: 150,
    eligibleServices: ['netflix', 'spotify', 'youtube', 'disney', 'amazon', 'max'],
    note: 'Papara Cashback dijital platformlarda %50 iade, tüm platformlar için ortak aylık 150 TL tavan.'
  },
  {
    id: 'sipay',
    label: 'Sipay (%40 · ilk 6 ay)',
    rate: 0.40,
    monthlyCap: 150,
    eligibleServices: ['netflix', 'spotify', 'youtube', 'amazon', 'max'],
    note: 'Yeni kullanıcılara özel ilk 6 ay %40’a varan iade (cüzdan içi kullanım, kampanya limitli).'
  }
]

const subCatalog = [
  // --- Netflix (Ekim 2026) ---
  {
    id: 'netflix-temel',
    serviceId: 'netflix',
    provider: 'Netflix',
    logo: 'netflix.svg',
    category: 'streaming',
    planType: 'personal',
    name: 'Temel Plan (1 Ekran · HD)',
    monthly: 259.99,
    people: 1,
    note: '1 cihazda HD izleme. Resmi web sitesi fiyatı (Ekim 2026).',
    url: 'https://www.netflix.com/tr/'
  },
  {
    id: 'netflix-standart',
    serviceId: 'netflix',
    provider: 'Netflix',
    logo: 'netflix.svg',
    category: 'streaming',
    planType: 'family',
    name: 'Standart Plan (2 Ekran · Full HD)',
    monthly: 389.99,
    people: 2,
    note: 'Aynı hanede 2 cihazda Full HD. Kişi başı ≈ ₺195,00/ay.',
    url: 'https://www.netflix.com/tr/'
  },
  {
    id: 'netflix-premium',
    serviceId: 'netflix',
    provider: 'Netflix',
    logo: 'netflix.svg',
    category: 'streaming',
    planType: 'family',
    name: 'Özel / Premium Plan (4 Ekran · 4K UHD)',
    monthly: 499.99,
    people: 4,
    note: 'Aynı hanede 4 cihazda 4K UHD + uzamsal ses. Kişi başı ≈ ₺125,00/ay.',
    url: 'https://www.netflix.com/tr/'
  },

  // --- Spotify (Ekim 2026) ---
  {
    id: 'spotify-ogrenci',
    serviceId: 'spotify',
    provider: 'Spotify',
    logo: 'spotify.svg',
    category: 'music',
    planType: 'student',
    name: 'Premium Öğrenci',
    monthly: 60.00,
    people: 1,
    note: 'Üniversite öğrencilerine özel, reklamsız müzik ve çevrimdışı indirme.',
    url: 'https://www.spotify.com/tr-tr/premium/'
  },
  {
    id: 'spotify-bireysel',
    serviceId: 'spotify',
    provider: 'Spotify',
    logo: 'spotify.svg',
    category: 'music',
    planType: 'personal',
    name: 'Premium Bireysel',
    monthly: 115.00,
    people: 1,
    note: '1 hesap, reklamsız dinleme ve çevrimdışı indirme.',
    url: 'https://www.spotify.com/tr-tr/premium/'
  },
  {
    id: 'spotify-duo',
    serviceId: 'spotify',
    provider: 'Spotify',
    logo: 'spotify.svg',
    category: 'music',
    planType: 'family',
    name: 'Premium Duo (2 Kişi)',
    monthly: 159.00,
    people: 2,
    note: 'Aynı adreste yaşayan 2 kişi için ayrı hesaplar. Kişi başı ₺79,50/ay.',
    url: 'https://www.spotify.com/tr-tr/premium/'
  },
  {
    id: 'spotify-aile',
    serviceId: 'spotify',
    provider: 'Spotify',
    logo: 'spotify.svg',
    category: 'music',
    planType: 'family',
    name: 'Premium Aile (6 Kişiye Kadar)',
    monthly: 199.00,
    people: 6,
    note: 'Aynı adreste 6 ayrı hesap. 6 kişi bölündüğünde kişi başı sadece ₺33,17/ay.',
    url: 'https://www.spotify.com/tr-tr/premium/'
  },

  // --- YouTube Premium (Haziran 2026) ---
  {
    id: 'yt-lite',
    serviceId: 'youtube',
    provider: 'YouTube',
    logo: 'youtube.svg',
    category: 'music',
    planType: 'personal',
    name: 'Premium Lite (Sadece Reklamsız Video)',
    monthly: 79.99,
    people: 1,
    note: 'Reklamsız video izleme; YouTube Music ve arka planda oynatma hariç.',
    url: 'https://www.youtube.com/premium'
  },
  {
    id: 'yt-ogrenci',
    serviceId: 'youtube',
    provider: 'YouTube',
    logo: 'youtube.svg',
    category: 'music',
    planType: 'student',
    name: 'Premium Öğrenci (YT Music Dahil)',
    monthly: 79.99,
    people: 1,
    note: 'Öğrenci doğrulamasıyla reklamsız YouTube + YouTube Music + arka planda oynatma.',
    url: 'https://www.youtube.com/premium'
  },
  {
    id: 'yt-bireysel',
    serviceId: 'youtube',
    provider: 'YouTube',
    logo: 'youtube.svg',
    category: 'music',
    planType: 'personal',
    name: 'Premium Bireysel (Aylık)',
    monthly: 119.99,
    people: 1,
    note: 'Reklamsız YouTube, YouTube Music ve çevrimdışı indirme (web fiyatı).',
    url: 'https://www.youtube.com/premium'
  },
  {
    id: 'yt-yillik',
    serviceId: 'youtube',
    provider: 'YouTube',
    logo: 'youtube.svg',
    category: 'music',
    planType: 'annual',
    name: 'Premium Bireysel (Yıllık Peşin)',
    monthly: 100.00,
    annualPrice: 1199.99,
    people: 1,
    note: 'Yıllık tek çekim ₺1.199,99 (aylık ₺100,00). Aylık ödemeye göre yılda ₺240 tasarruf.',
    url: 'https://www.youtube.com/premium'
  },
  {
    id: 'yt-aile',
    serviceId: 'youtube',
    provider: 'YouTube',
    logo: 'youtube.svg',
    category: 'music',
    planType: 'family',
    name: 'Premium Aile (6 Kişiye Kadar)',
    monthly: 239.99,
    people: 6,
    note: 'Aynı hanede 6 kişi, YouTube Music dahil. 6 kişi bölündüğünde kişi başı ₺40,00/ay.',
    url: 'https://www.youtube.com/premium'
  },

  // --- Disney+ ---
  {
    id: 'disney-reklamli-aylik',
    serviceId: 'disney',
    provider: 'Disney+',
    logo: 'disney.svg',
    category: 'streaming',
    planType: 'personal',
    name: 'Reklamlı Paket (Aylık)',
    monthly: 249.90,
    people: 1,
    note: 'Reklam destekli izleme, tüm Disney / Pixar / Marvel / FX arşivi.',
    url: 'https://www.disneyplus.com/tr-tr'
  },
  {
    id: 'disney-reklamli-yillik',
    serviceId: 'disney',
    provider: 'Disney+',
    logo: 'disney.svg',
    category: 'streaming',
    planType: 'annual',
    name: 'Reklamlı Paket (Yıllık Peşin)',
    monthly: 208.25,
    annualPrice: 2499.00,
    people: 1,
    note: 'Yıllık tek çekim ₺2.499,00 (aylık ₺208,25). 12 ay yerine 10 ay fiyatı.',
    url: 'https://www.disneyplus.com/tr-tr'
  },
  {
    id: 'disney-reklamsiz-aylik',
    serviceId: 'disney',
    provider: 'Disney+',
    logo: 'disney.svg',
    category: 'streaming',
    planType: 'personal',
    name: 'Reklamsız Paket (Aylık)',
    monthly: 449.90,
    people: 1,
    note: 'Reklamsız 4K UHD izleme ve çevrimdışı indirme.',
    url: 'https://www.disneyplus.com/tr-tr'
  },
  {
    id: 'disney-reklamsiz-yillik',
    serviceId: 'disney',
    provider: 'Disney+',
    logo: 'disney.svg',
    category: 'streaming',
    planType: 'annual',
    name: 'Reklamsız Paket (Yıllık Peşin)',
    monthly: 374.92,
    annualPrice: 4499.00,
    people: 1,
    note: 'Yıllık tek çekim ₺4.499,00 (aylık ₺374,92). Aylığa göre yılda ₺900 tasarruf.',
    url: 'https://www.disneyplus.com/tr-tr'
  },

  // --- Amazon Prime ---
  {
    id: 'amazon-prime',
    serviceId: 'amazon',
    provider: 'Amazon Prime',
    logo: 'amazon.svg',
    category: 'streaming',
    planType: 'personal',
    name: 'Amazon Prime (Video + Kargo + Gaming)',
    monthly: 99.90,
    people: 1,
    note: 'Ücretsiz hızlı kargo, Prime Video (sınırlı reklamlı) ve Prime Gaming dahil.',
    url: 'https://www.amazon.com.tr/prime'
  },
  {
    id: 'amazon-prime-reklamsiz',
    serviceId: 'amazon',
    provider: 'Amazon Prime',
    logo: 'amazon.svg',
    category: 'streaming',
    planType: 'personal',
    name: 'Amazon Prime + Reklamsız Video',
    monthly: 159.80,
    people: 1,
    note: 'Prime üyeliği (₺99,90) + reklamsız Prime Video eki (₺59,90).',
    url: 'https://www.amazon.com.tr/prime'
  },

  // --- Max (eski BluTV) ---
  {
    id: 'max-reklamli',
    serviceId: 'max',
    provider: 'Max',
    logo: 'max.svg',
    category: 'streaming',
    planType: 'personal',
    name: 'Reklamlı Temel Paket (Aylık)',
    monthly: 199.90,
    people: 1,
    note: 'HBO + Warner Bros + eski BluTV arşivi, reklam destekli.',
    url: 'https://www.max.com/tr/tr'
  },
  {
    id: 'max-standart-aylik',
    serviceId: 'max',
    provider: 'Max',
    logo: 'max.svg',
    category: 'streaming',
    planType: 'personal',
    name: 'Standart Paket (Aylık)',
    monthly: 259.90,
    people: 2,
    note: '2 cihazda Full HD, reklamsız + çevrimdışı indirme.',
    url: 'https://www.max.com/tr/tr'
  },
  {
    id: 'max-standart-yillik',
    serviceId: 'max',
    provider: 'Max',
    logo: 'max.svg',
    category: 'streaming',
    planType: 'annual',
    name: 'Standart Paket (Yıllık Peşin)',
    monthly: 191.58,
    annualPrice: 2299.00,
    people: 2,
    note: 'Yıllık tek çekim ₺2.299,00 (aylık ₺191,58). Aylığa göre yılda ₺820 tasarruf.',
    url: 'https://www.max.com/tr/tr'
  },
  {
    id: 'max-ozel-yillik',
    serviceId: 'max',
    provider: 'Max',
    logo: 'max.svg',
    category: 'streaming',
    planType: 'annual',
    name: 'Özel 4K Paket (Yıllık Peşin)',
    monthly: 249.92,
    annualPrice: 2999.00,
    people: 4,
    note: 'Yıllık tek çekim ₺2.999,00. 4 cihazda 4K UHD & Dolby Atmos.',
    url: 'https://www.max.com/tr/tr'
  },

  // --- Apple Music ---
  {
    id: 'apple-music-ogrenci',
    serviceId: 'apple-music',
    provider: 'Apple Music',
    logo: 'apple.svg',
    category: 'music',
    planType: 'student',
    name: 'Apple Music Öğrenci',
    monthly: 49.99,
    people: 1,
    note: 'Kayıpsız ses ve Dolby Atmos, öğrenci doğrulaması ile.',
    url: 'https://www.apple.com/tr/apple-music/'
  },
  {
    id: 'apple-music-bireysel',
    serviceId: 'apple-music',
    provider: 'Apple Music',
    logo: 'apple.svg',
    category: 'music',
    planType: 'personal',
    name: 'Apple Music Bireysel',
    monthly: 89.99,
    people: 1,
    note: 'iCloud+ abonelerine indirimli olarak ₺79,99/ay sunulabiliyor.',
    url: 'https://www.apple.com/tr/apple-music/'
  },
  {
    id: 'apple-music-aile',
    serviceId: 'apple-music',
    provider: 'Apple Music',
    logo: 'apple.svg',
    category: 'music',
    planType: 'family',
    name: 'Apple Music Aile (6 Kişiye Kadar)',
    monthly: 149.99,
    people: 6,
    note: 'Aile Paylaşımı ile 6 kişi. Kişi başı sadece ₺25,00/ay.',
    url: 'https://www.apple.com/tr/apple-music/'
  },

  // --- iCloud+ ---
  {
    id: 'icloud-50gb',
    serviceId: 'icloud',
    provider: 'iCloud+',
    logo: 'apple.svg',
    category: 'cloud',
    planType: 'personal',
    name: 'iCloud+ 50 GB',
    monthly: 49.99,
    people: 1,
    note: '50 GB bulut depolama + Özel Geçiş + E-Postamı Gizle.',
    url: 'https://www.apple.com/tr/icloud/'
  },
  {
    id: 'icloud-200gb',
    serviceId: 'icloud',
    provider: 'iCloud+',
    logo: 'apple.svg',
    category: 'cloud',
    planType: 'family',
    name: 'iCloud+ 200 GB (Aile Paylaşımlı)',
    monthly: 169.99,
    people: 6,
    note: '6 aile üyesiyle paylaşılabilir. Kişi başı ≈ ₺28,33/ay.',
    url: 'https://www.apple.com/tr/icloud/'
  },
  {
    id: 'icloud-2tb',
    serviceId: 'icloud',
    provider: 'iCloud+',
    logo: 'apple.svg',
    category: 'cloud',
    planType: 'family',
    name: 'iCloud+ 2 TB (Aile Paylaşımlı)',
    monthly: 549.99,
    people: 6,
    note: '6 aile üyesiyle paylaşılabilir. Kişi başı ≈ ₺91,67/ay.',
    url: 'https://www.apple.com/tr/icloud/'
  },

  // --- Google One ---
  {
    id: 'google-one-30gb',
    serviceId: 'google-one',
    provider: 'Google One',
    logo: 'google.svg',
    category: 'cloud',
    planType: 'personal',
    name: 'Google One Lite · 30 GB',
    monthly: 37.99,
    people: 1,
    note: 'Gmail, Google Fotoğraflar ve Drive için 30 GB ek alan.',
    url: 'https://one.google.com/about/plans'
  },
  {
    id: 'google-one-100gb',
    serviceId: 'google-one',
    provider: 'Google One',
    logo: 'google.svg',
    category: 'cloud',
    planType: 'family',
    name: 'Google One Basic · 100 GB',
    monthly: 84.99,
    people: 5,
    note: '5 aile üyesiyle paylaşılabilir. Kişi başı ≈ ₺17,00/ay.',
    url: 'https://one.google.com/about/plans'
  },
  {
    id: 'google-ai-plus',
    serviceId: 'google-one',
    provider: 'Google One',
    logo: 'google.svg',
    category: 'ai',
    planType: 'personal',
    name: 'Google AI Plus (400 GB + Gemini)',
    monthly: 199.99,
    people: 1,
    note: '400 GB bulut depolama + Gemini giriş seviyesi yapay zekâ erişimi.',
    url: 'https://one.google.com/about/plans'
  },
  {
    id: 'google-ai-pro',
    serviceId: 'google-one',
    provider: 'Google One',
    logo: 'google.svg',
    category: 'ai',
    planType: 'personal',
    name: 'Google AI Pro (2 TB + Gemini Pro)',
    monthly: 869.99,
    people: 1,
    note: '2 TB depolama + Gemini Pro + Google Workspace AI araçları.',
    url: 'https://one.google.com/about/plans'
  },

  // --- ChatGPT, Claude, Perplexity, Grok, GitHub Copilot, Midjourney ---
  {
    id: 'chatgpt-go',
    serviceId: 'openai',
    provider: 'ChatGPT',
    logo: 'openai.svg',
    category: 'ai',
    planType: 'personal',
    name: 'ChatGPT Go (App Store TR)',
    monthly: 249.99,
    people: 1,
    note: 'OpenAI’ın ekonomik giriş seviyesi paketi. App Store TR yerel fiyatı.',
    url: 'https://chatgpt.com/pricing'
  },
  {
    id: 'chatgpt-plus',
    serviceId: 'openai',
    provider: 'ChatGPT',
    logo: 'openai.svg',
    category: 'ai',
    planType: 'personal',
    name: 'ChatGPT Plus (App Store TR)',
    monthly: 999.99,
    people: 1,
    note: 'App Store TR yerel fiyatı ₺999,99/ay (web $20 + kur/vergi ile daha yüksek olabilir).',
    url: 'https://chatgpt.com/pricing'
  },
  {
    id: 'chatgpt-pro-100',
    serviceId: 'openai',
    provider: 'ChatGPT',
    logo: 'openai.svg',
    category: 'ai',
    planType: 'personal',
    name: 'ChatGPT Pro 100 (App Store TR)',
    monthly: 5299.99,
    people: 1,
    note: 'Yoğun profesyonel kullanım için yüksek limitli Pro paketi.',
    url: 'https://chatgpt.com/pricing'
  },
  {
    id: 'claude-pro',
    serviceId: 'claude',
    provider: 'Claude',
    logo: 'claude.svg',
    category: 'ai',
    planType: 'personal',
    name: 'Claude Pro (App Store TR)',
    monthly: 999.99,
    people: 1,
    note: 'App Store TR yerel fiyatı ₺999,99/ay (web $20 + kur/vergi ile daha yüksek olabilir).',
    url: 'https://claude.ai/upgrade'
  },
  {
    id: 'perplexity-pro-aylik',
    serviceId: 'perplexity',
    provider: 'Perplexity',
    logo: 'perplexity.svg',
    category: 'ai',
    planType: 'personal',
    name: 'Perplexity Pro (Aylık · App Store TR)',
    monthly: 999.99,
    people: 1,
    note: 'Canlı web araştırması ve çoklu model erişimi. App Store TR yerel fiyatı.',
    url: 'https://www.perplexity.ai/pro'
  },
  {
    id: 'perplexity-pro-yillik',
    serviceId: 'perplexity',
    provider: 'Perplexity',
    logo: 'perplexity.svg',
    category: 'ai',
    planType: 'annual',
    name: 'Perplexity Pro (Yıllık Peşin)',
    monthly: 833.33,
    annualPrice: 9999.99,
    people: 1,
    note: 'App Store TR yıllık tek çekim ₺9.999,99 (aylık ₺833,33). Aylığa göre yılda ₺2.000 tasarruf.',
    url: 'https://www.perplexity.ai/pro'
  },
  {
    id: 'grok-plus',
    serviceId: 'grok',
    provider: 'Grok / X',
    logo: 'grok.svg',
    category: 'ai',
    planType: 'personal',
    name: 'X Plus / Grok Plus (Aylık)',
    monthly: 379.99,
    people: 1,
    note: 'Giriş seviyesi Grok ve X abonelik paketi (Türkiye mağaza fiyatı).',
    url: 'https://x.ai/grok'
  },
  {
    id: 'grok-premium',
    serviceId: 'grok',
    provider: 'Grok / X',
    logo: 'grok.svg',
    category: 'ai',
    planType: 'personal',
    name: 'X Premium / Grok Premium (Aylık)',
    monthly: 1749.99,
    people: 1,
    note: 'Yüksek limitli Grok erişimi ve X Premium özellikleri (Türkiye mağaza fiyatı).',
    url: 'https://x.ai/grok'
  },
  {
    id: 'github-copilot-pro',
    serviceId: 'github',
    provider: 'GitHub Copilot',
    logo: 'github.svg',
    category: 'ai',
    planType: 'personal',
    name: 'Copilot Pro ($10/ay)',
    monthly: 517.00,
    people: 1,
    note: 'Kodlama asistanı ve çoklu model sohbet. $10/ay × ₺51,70 referans kuru.',
    url: 'https://github.com/features/copilot/plans'
  },
  {
    id: 'github-copilot-pro-plus',
    serviceId: 'github',
    provider: 'GitHub Copilot',
    logo: 'github.svg',
    category: 'ai',
    planType: 'personal',
    name: 'Copilot Pro+ ($39/ay)',
    monthly: 2016.30,
    people: 1,
    note: 'Yüksek premium istek limiti. $39/ay × ₺51,70 referans kuru.',
    url: 'https://github.com/features/copilot/plans'
  },
  {
    id: 'midjourney-basic',
    serviceId: 'midjourney',
    provider: 'Midjourney',
    logo: 'midjourney.svg',
    category: 'ai',
    planType: 'personal',
    name: 'Midjourney Basic ($10/ay)',
    monthly: 517.00,
    people: 1,
    note: 'Aylık 3,3 saat Fast GPU görsel üretimi. $10/ay × ₺51,70 referans kuru.',
    url: 'https://www.midjourney.com/'
  },
  {
    id: 'midjourney-standard',
    serviceId: 'midjourney',
    provider: 'Midjourney',
    logo: 'midjourney.svg',
    category: 'ai',
    planType: 'personal',
    name: 'Midjourney Standard ($30/ay)',
    monthly: 1551.00,
    people: 1,
    note: 'Aylık 15 saat Fast GPU + sınırsız Relax modu. $30/ay × ₺51,70 referans kuru.',
    url: 'https://www.midjourney.com/'
  }
]

function calcCardCashbackForList(plans, cardId) {
  const card = subCashbackCards.find(c => c.id === cardId) || subCashbackCards[0]
  const grossMonthly = plans.reduce((sum, p) => sum + p.monthly, 0)
  if (!card.rate || !card.monthlyCap) {
    return { grossMonthly, cashbackMonthly: 0, netMonthly: grossMonthly, card }
  }
  const eligibleGross = plans
    .filter(p => card.eligibleServices.includes(p.serviceId))
    .reduce((sum, p) => sum + p.monthly, 0)
  const rawCashback = eligibleGross * card.rate
  const cashbackMonthly = Math.min(card.monthlyCap, Number(rawCashback.toFixed(2)))
  const netMonthly = Number(Math.max(0, grossMonthly - cashbackMonthly).toFixed(2))
  return { grossMonthly, cashbackMonthly, netMonthly, card }
}

if (typeof module !== 'undefined') {
  module.exports = {
    subCheckedOn,
    subCategories,
    subPlanTypes,
    subCashbackCards,
    subCatalog,
    calcCardCashbackForList
  }
}
