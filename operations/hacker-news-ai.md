# Operasyon: hacker-news-ai

**Amaç:** Hacker News `/show` sayfasından `AI`, `agent`, `LLM` anahtar kelimeleri geçen ve 50+ puana sahip son 24 saatteki başlıkları çekerek araştırma notuna dönüştürmek.

**Tetik:** Manuel (`/hn-ai` komutu) veya sabah 09:00 zamanlanmış çalışma.

**Kaynak:** `https://news.ycombinator.com/show`

---

## Adımlar

### 1. Sayfaya Git
Playwright ile `https://news.ycombinator.com/show` adresine git.
Sayfanın tam yüklenmesini bekle (`networkidle`).

### 2. Başlıkları ve Puanları Çek
Sayfadaki tüm `.athing` satırlarını iterate et.
Her satır için:
- Başlık metni: `.titleline > a` içeriği
- Puan: bir sonraki `tr` içindeki `.score` içeriği (örn: "127 points" → 127)
- Zaman damgası: `.age a` title attribute'u (Unix timestamp veya "X hours ago")

### 3. Filtrele
Aşağıdaki kriterlerin ikisini de sağlayan başlıkları tut:
- Başlık (case-insensitive) `AI`, `agent` veya `LLM` kelimelerinden en az birini içeriyor
- Puan `>= 50`
- Zaman damgası son 24 saat içinde (sayfa zaten güncel olduğundan genellikle tüm başlıklar uygun)

### 4. Eşleşme Varsa — Araştırma Notu Oluştur
Dosya: `research/hacker-news-YYYY-MM-DD.md`

Format:
```markdown
# Hacker News AI Taraması — YYYY-MM-DD

**Kaynak:** https://news.ycombinator.com/show  
**Filtre:** AI / agent / LLM · Puan ≥ 50  
**Taranma Zamanı:** HH:MM

## Eşleşen Başlıklar

| Puan | Başlık | URL |
|------|--------|-----|
| 127  | Show HN: ... | https://... |
```

### 5. index.md'ye Link Ekle
`index.md` dosyasına `[[hacker-news-YYYY-MM-DD]]` linkini `## Araştırma` bölümüne ekle.
Link zaten varsa tekrar ekleme.

### 6. log.md ve INBOX.md'yi Güncelle

**log.md'ye ekle:**
```
## [YYYY-MM-DD HH:MM] hacker-news-ai | Hacker News AI taraması tamamlandı: X eşleşme
```

**INBOX.md'ye ekle:**
```
| YYYY-MM-DD HH:MM | hacker-news-ai | Hacker News AI taraması tamamlandı: X eşleşme | okunmadı |
```

### 7. Eşleşme Yoksa
Sadece `log.md`'ye yaz:
```
## [YYYY-MM-DD HH:MM] hacker-news-ai | Hacker News: eşleşme yok (filtre: AI/agent/LLM, puan>=50)
```
INBOX.md'ye ve `index.md`'ye ekleme yapma.

---

## Hata Yönetimi

| Durum | Aksiyon |
|-------|---------|
| Sayfa yüklenemedi | `log.md`'ye "hacker-news-ai başarısız: bağlantı hatası" yaz, dur |
| `.score` parse edilemiyor | O başlığı atla, devam et |
| `research/` dizini yoksa | Oluştur, devam et |

---

## Örnek Çıktı

```
research/hacker-news-2026-06-27.md  →  3 eşleşme
log.md  →  ## [2026-06-27 09:05] hacker-news-ai | Hacker News AI taraması tamamlandı: 3 eşleşme
INBOX.md  →  | 2026-06-27 09:05 | hacker-news-ai | Hacker News AI taraması tamamlandı: 3 eşleşme | okunmadı |
```

---

**İlgili:** [[github-trending]] · [[index]] · [[log]]
