# thehusna.com — kaynak

Kitap (docx) → site. Üç adım:

1. `python3 -I parse.py kitap.docx book.json`   — docx'i yapılandırılmış JSON'a çevirir (99 isim, mukaddime, hâtime)
2. `python3 -I build.py book.json src site`      — `site/` klasörüne her sayfayı üretir
3. `NODE_PATH=<playwright yolu> node og.js site og-data.json` — paylaşım görsellerini (og/*.png) ve apple-touch-icon'u üretir

`site/assets/fonts/` içine Newsreader (latin, latin-ext; 400 normal+italic) ve Amiri (arabic; 400) woff2 dosyaları konur (npm: @fontsource/newsreader, @fontsource/amiri).
`test.js` yerel sunucuda (port 8765) uçtan uca tarayıcı testlerini çalıştırır.

Yayın: `site/` klasörünün **içindekileri** barındırmanın kök dizinine yükle. Her isim kendi klasöründe (`/01-allah/`) bir index.html'dir; özel bir yönlendirme kuralı gerekmez.
