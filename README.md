# 🐴 At Yarışı Simülasyonu

Modern web teknolojileri kullanılarak geliştirilmiş interaktif at yarışı simülasyonu uygulaması. 20 benzersiz atın 6 tur boyunca yarıştığı, gerçek zamanlı animasyonlarla desteklenen bir yarış deneyimi sunar.

## ✨ Özellikler

- **20 Benzersiz At**: Her atın kendine özgü ismi, rengi ve kondisyon durumu
- **6 Tur Yarış Sistemi**: Her tur farklı mesafede (1200m - 2200m)
- **Gerçek Zamanlı Animasyon**: requestAnimationFrame ile smooth 60fps animasyonlar
- **At Seçme ve Vurgulama**: İstediğiniz atı seçerek yarışı takip edebilirsiniz
- **Responsive Tasarım**: Mobil ve desktop için optimize edilmiş arayüz
- **Kullanıcı Tanıtım Turu**: İlk kullanımda Intro.js ile rehberlik
- **Yarış İstatistikleri**: Her turun sonuçlarını ve sıralamalarını görüntüleme
- **Kondisyon Sistemi**: Atların kondisyonları yarış sonrası azalır
- **Finish Çizgisi**: Gerçekçi finish kontrolü (atın burnu çizgiyi geçtiğinde)

## 🛠️ Teknoloji Stack

- **Vue 3.5** - Composition API ile modern Vue.js
- **TypeScript 5.9** - Tip güvenliği
- **Pinia 3.0** - State management
- **Vue Router 4.6** - SPA routing
- **Tailwind CSS 4.1** - Utility-first CSS framework
- **Vite 7.1** - Build tool ve dev server
- **Vitest 3.2** - Unit test framework
- **Playwright 1.56** - E2E test framework
- **Intro.js 8.3** - Kullanıcı tanıtım turu

## 📋 Gereksinimler

- Node.js >= 20.19.0 veya >= 22.12.0
- npm veya yarn

## 🚀 Kurulum

```bash
# Bağımlılıkları yükle
npm install

# Development server'ı başlat
npm run dev

# Production build
npm run build

# Production preview
npm run preview
```

## 🧪 Testler

```bash
# Tüm testleri çalıştır
npm test

# Sadece unit testler
npm run test:unit

# Unit testleri watch mode'da
npm run test:unit:watch

# Test coverage
npm run test:unit:coverage

# E2E testler
npm run test:e2e

# E2E testler UI modunda
npm run test:e2e:ui

# E2E testler headed modda (tarayıcı görünür)
npm run test:e2e:headed
```

## 🐳 Docker

### Production

```bash
# Docker Compose ile
docker-compose up -d

# Manuel build ve çalıştırma
docker build -t horses-racing-app .
docker run -p 8080:80 horses-racing-app
```

Uygulama `http://localhost:8080` adresinde çalışır.

### Development

```bash
# Docker Compose ile
docker-compose -f docker-compose.dev.yml up

# Manuel build ve çalıştırma
docker build -f Dockerfile.dev -t horses-racing-app-dev .
docker run -p 5173:5173 -v $(pwd):/app -v /app/node_modules horses-racing-app-dev
```

Development server `http://localhost:5173` adresinde çalışır.

### Docker Komutları

```bash
# Container'ı durdur
docker-compose down

# Logları görüntüle
docker-compose logs -f

# Cache olmadan yeniden build
docker-compose build --no-cache

# Container durumunu kontrol et
docker-compose ps
```

## 📁 Proje Yapısı

```
src/
├── assets/          # Statik dosyalar (CSS, SVG)
├── components/      # Vue component'leri
│   ├── icons/      # SVG icon component'leri
│   ├── layout/     # Layout component'leri
│   └── racing/     # Yarış ile ilgili component'ler
├── constants/      # Sabit değerler
├── router/         # Vue Router yapılandırması
├── stores/         # Pinia store'ları
├── types/          # TypeScript type tanımları
├── utils/          # Yardımcı fonksiyonlar
└── views/          # Sayfa component'leri
```

## 🎮 Kullanım

1. **Ana Sayfa**: 20 atın listesini görüntüleyin, her atın kondisyon durumunu kontrol edin
2. **Program Oluştur**: "Program Oluştur" butonuna tıklayarak 6 tur yarış programını oluşturun
3. **Yarışı Başlat**: Play butonuna tıklayarak yarışı başlatın
4. **At Seçme**: İstediğiniz atı tıklayarak vurgulayın ve yarışı takip edin
5. **Sonuçları İzle**: Her turun sonuçlarını sağ panelde (desktop) veya modal'da (mobil) görüntüleyin

## 🎯 Özellik Detayları

### Yarış Sistemi

- Her turda 10 at yarışır
- Atlar kondisyonlarına göre hızlanır: `hız = mesafe / kondisyon`
- Finish çizgisi kontrolü atın burnu (sağ kenarı) ile yapılır
- Her tur sonunda atların kondisyonları 1-3 arası azalır
- Kondisyonu 10'un altına düşen atlar yarışa katılamaz

### Animasyon Sistemi

- requestAnimationFrame ile 60fps smooth animasyon
- Delta time kullanarak frame rate'den bağımsız hız
- GPU accelerated transform3d kullanımı
- Her at kendi animasyon loop'unu yönetir

### Responsive Tasarım

- **Desktop (≥1024px)**: 3 kolonlu layout (At listesi | Yarış pisti | İstatistikler)
- **Mobil (<1024px)**: Tek kolon, modal'lar ile at listesi ve istatistikler

## 🔧 Geliştirme

```bash
# Code linting
npm run lint

# Code formatting
npm run format

# Type checking
npm run type-check
```

## 📝 Scripts

- `npm run dev` - Development server başlatır
- `npm run build` - Production build oluşturur
- `npm run preview` - Production build'i preview eder
- `npm test` - Tüm testleri çalıştırır
- `npm run lint` - ESLint ile kod kontrolü yapar
- `npm run format` - Prettier ile kod formatlar

## 🧩 Mimari

### State Management

Pinia store ile global state yönetimi:

- `race`: Yarış durumu, program, at listesi
- `highlightedHorseId`: Seçili at
- Modal state'leri

### Component Hiyerarşisi

```
App.vue
├── RacingHeader
└── RouterView
    ├── WelcomeView
    └── RacingView
        ├── HorseList
        ├── RacingTrack
        │   └── RacingLines
        │       └── RacingLine
        │           └── RacingHorse
        └── RaceStatistics
```

## 🎨 Stil ve Tasarım

- **Glassmorphism**: Modern cam efekti tasarım
- **Gradient Background**: Animasyonlu yeşil gradient arka plan
- **Tailwind CSS**: Utility-first CSS yaklaşımı
- **Responsive**: Mobil-first tasarım prensibi

## 📊 Test Coverage

- **70+ Unit Test**: Store, component ve utility fonksiyonları
- **9 E2E Test**: Kullanıcı akışları ve etkileşimler
- Kritik fonksiyonlar %100 coverage

## 🚢 Deployment

Production build için:

```bash
npm run build
```
