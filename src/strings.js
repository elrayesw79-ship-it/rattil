// ترجمة واجهة التطبيق. المفتاح هو النص العربي، والقيمة ترتيبها:
// [en, fr, es, pt, de, ru, tr, id, ur, fa]. أي نص بلا ترجمة يظهر بالعربية (آمن).
import { S } from './store.js'

export const UILANGS = [
  { c: 'ar', native: 'العربية', en: 'Arabic', dir: 'rtl' },
  { c: 'en', native: 'English', en: 'English', dir: 'ltr' },
  { c: 'fr', native: 'Français', en: 'French', dir: 'ltr' },
  { c: 'es', native: 'Español', en: 'Spanish', dir: 'ltr' },
  { c: 'pt', native: 'Português', en: 'Portuguese', dir: 'ltr' },
  { c: 'de', native: 'Deutsch', en: 'German', dir: 'ltr' },
  { c: 'ru', native: 'Русский', en: 'Russian', dir: 'ltr' },
  { c: 'tr', native: 'Türkçe', en: 'Turkish', dir: 'ltr' },
  { c: 'id', native: 'Indonesia', en: 'Indonesian', dir: 'ltr' },
  { c: 'ur', native: 'اردو', en: 'Urdu', dir: 'rtl' },
  { c: 'fa', native: 'فارسی', en: 'Persian', dir: 'rtl' },
]
const IDX = { en: 0, fr: 1, es: 2, pt: 3, de: 4, ru: 5, tr: 6, id: 7, ur: 8, fa: 9 }
export const uiDir = () => (UILANGS.find((l) => l.c === (S.lang || 'ar'))?.dir || 'rtl')
export const isRTL = () => uiDir() === 'rtl'

export function t(s) {
  const lang = S.lang || 'ar'
  if (lang === 'ar') return s
  const row = TR[s]; if (!row) return s
  return row[IDX[lang]] ?? s
}
// ترجمة مع إدراج قيم: t2('صفحة', n) حيث المفتاح يحوي {0}
export function t2(s, ...a) { return t(s).replace(/\{(\d+)\}/g, (_, i) => a[i] ?? '') }

export const TR = {
  // ----- التنقل والشريط العلوي -----
  'الفهرس': ['Index', 'Sommaire', 'Índice', 'Índice', 'Index', 'Содержание', 'Fihrist', 'Indeks', 'فہرست', 'فهرست'],
  'الختمة': ['Khatmah', 'Khatma', 'Jatma', 'Khatma', 'Khatma', 'Хатм', 'Hatim', 'Khatam', 'ختم', 'ختم'],
  'صحّح تلاوتي': ['Correct my recitation', 'Corriger ma récitation', 'Corrige mi recitación', 'Corrigir recitação', 'Rezitation prüfen', 'Проверить чтение', 'Okumamı düzelt', 'Perbaiki bacaan', 'تلاوت درست کریں', 'تلاوتم را تصحیح کن'],
  'الأذكار': ['Adhkar', 'Dhikr', 'Adhkar', 'Adhkar', 'Adhkar', 'Азкар', 'Zikirler', 'Zikir', 'اذکار', 'اذکار'],
  'المزيد': ['More', 'Plus', 'Más', 'Mais', 'Mehr', 'Ещё', 'Daha fazla', 'Lainnya', 'مزید', 'بیشتر'],
  'بحث': ['Search', 'Rechercher', 'Buscar', 'Buscar', 'Suche', 'Поиск', 'Ara', 'Cari', 'تلاش', 'جستجو'],
  'ابحث': ['Search', 'Rechercher', 'Buscar', 'Buscar', 'Suchen', 'Поиск', 'Ara', 'Cari', 'تلاش کریں', 'جستجو'],
  'استماع': ['Listen', 'Écouter', 'Escuchar', 'Ouvir', 'Anhören', 'Слушать', 'Dinle', 'Dengar', 'سنیں', 'گوش دادن'],
  'سورة': ['Surah', 'Sourate', 'Sura', 'Surata', 'Sure', 'Сура', 'Sure', 'Surah', 'سورہ', 'سوره'],
  'الجزء': ['Juz', 'Juz', 'Yuz', 'Juz', 'Dschuz', 'Джуз', 'Cüz', 'Juz', 'پارہ', 'جزء'],
  'صفحة': ['Page', 'Page', 'Página', 'Página', 'Seite', 'Страница', 'Sayfa', 'Halaman', 'صفحہ', 'صفحه'],
  // ----- عناوين الشاشات -----
  'السور': ['Surahs', 'Sourates', 'Suras', 'Suratas', 'Suren', 'Суры', 'Sureler', 'Surah', 'سورتیں', 'سوره‌ها'],
  'الأجزاء والأرباع': ['Juz & quarters', 'Juz et quarts', 'Yuz y cuartos', 'Juz e quartos', 'Dschuz & Viertel', 'Джузы и четверти', 'Cüz ve hizipler', 'Juz & seperempat', 'پارے اور ارباع', 'جزءها و ربع‌ها'],
  'العلامات والملاحظات': ['Bookmarks & notes', 'Signets et notes', 'Marcadores y notas', 'Marcadores e notas', 'Lesezeichen & Notizen', 'Закладки и заметки', 'Yer imleri ve notlar', 'Penanda & catatan', 'نشانات اور نوٹس', 'نشان‌ها و یادداشت‌ها'],
  'مواضع الأخطاء': ['Mistakes', 'Erreurs', 'Errores', 'Erros', 'Fehlerstellen', 'Ошибки', 'Hatalar', 'Kesalahan', 'غلطیاں', 'خطاها'],
  'البحث في القرآن': ['Search the Quran', 'Rechercher dans le Coran', 'Buscar en el Corán', 'Buscar no Alcorão', 'Im Koran suchen', 'Поиск в Коране', 'Kuran’da ara', 'Cari dalam Al-Qur’an', 'قرآن میں تلاش', 'جستجو در قرآن'],
  'استماع وتكرار': ['Listen & repeat', 'Écouter et répéter', 'Escuchar y repetir', 'Ouvir e repetir', 'Hören & wiederholen', 'Слушать и повторять', 'Dinle ve tekrarla', 'Dengar & ulang', 'سنیں اور دہرائیں', 'گوش و تکرار'],
  'الأذكار والأدعية': ['Adhkar & supplications', 'Dhikr et invocations', 'Adhkar y súplicas', 'Adhkar e súplicas', 'Adhkar & Bittgebete', 'Азкар и дуа', 'Zikir ve dualar', 'Zikir & doa', 'اذکار و دعائیں', 'اذکار و دعاها'],
  'تصحيح التلاوة': ['Recitation correction', 'Correction de récitation', 'Corrección de recitación', 'Correção da recitação', 'Rezitationskorrektur', 'Исправление чтения', 'Okuma düzeltme', 'Koreksi bacaan', 'تلاوت کی تصحیح', 'تصحیح تلاوت'],
  'لغة ترجمة المعاني': ['Translation language', 'Langue de traduction', 'Idioma de la traducción', 'Idioma da tradução', 'Übersetzungssprache', 'Язык перевода', 'Çeviri dili', 'Bahasa terjemahan', 'ترجمے کی زبان', 'زبان ترجمه'],
  'الأحكام والشروط': ['Terms & conditions', 'Conditions d’utilisation', 'Términos y condiciones', 'Termos e condições', 'Nutzungsbedingungen', 'Условия использования', 'Şartlar ve koşullar', 'Syarat & ketentuan', 'شرائط و ضوابط', 'شرایط و ضوابط'],
  // ----- أزرار ورقة الآية والعامة -----
  'استمع': ['Listen', 'Écouter', 'Escuchar', 'Ouvir', 'Anhören', 'Слушать', 'Dinle', 'Dengar', 'سنیں', 'گوش'],
  'صحّح من هنا': ['Correct from here', 'Corriger d’ici', 'Corregir desde aquí', 'Corrigir daqui', 'Ab hier prüfen', 'Проверить отсюда', 'Buradan düzelt', 'Perbaiki dari sini', 'یہاں سے درست کریں', 'از اینجا تصحیح'],
  'علامة': ['Bookmark', 'Signet', 'Marcador', 'Marcador', 'Lesezeichen', 'Закладка', 'Yer imi', 'Penanda', 'نشان', 'نشان'],
  'ملاحظة': ['Note', 'Note', 'Nota', 'Nota', 'Notiz', 'Заметка', 'Not', 'Catatan', 'نوٹ', 'یادداشت'],
  'مشاركة': ['Share', 'Partager', 'Compartir', 'Partilhar', 'Teilen', 'Поделиться', 'Paylaş', 'Bagikan', 'شیئر', 'اشتراک'],
  'الآية السابقة': ['Previous verse', 'Verset précédent', 'Verso anterior', 'Versículo anterior', 'Vorheriger Vers', 'Предыдущий аят', 'Önceki ayet', 'Ayat sebelumnya', 'پچھلی آیت', 'آیهٔ قبلی'],
  'الآية التالية': ['Next verse', 'Verset suivant', 'Verso siguiente', 'Próximo versículo', 'Nächster Vers', 'Следующий аят', 'Sonraki ayet', 'Ayat berikutnya', 'اگلی آیت', 'آیهٔ بعدی'],
  'إغلاق': ['Close', 'Fermer', 'Cerrar', 'Fechar', 'Schließen', 'Закрыть', 'Kapat', 'Tutup', 'بند کریں', 'بستن'],
  'إلغاء': ['Cancel', 'Annuler', 'Cancelar', 'Cancelar', 'Abbrechen', 'Отмена', 'İptal', 'Batal', 'منسوخ', 'لغو'],
  'احذف': ['Delete', 'Supprimer', 'Eliminar', 'Excluir', 'Löschen', 'Удалить', 'Sil', 'Hapus', 'حذف کریں', 'حذف'],
  'تغيير': ['Change', 'Changer', 'Cambiar', 'Alterar', 'Ändern', 'Изменить', 'Değiştir', 'Ubah', 'تبدیل', 'تغییر'],
  'تحميل': ['Loading', 'Chargement', 'Cargando', 'Carregando', 'Lädt', 'Загрузка', 'Yükleniyor', 'Memuat', 'لوڈ ہو رہا ہے', 'در حال بارگذاری'],
  'احفظ الملاحظة': ['Save note', 'Enregistrer la note', 'Guardar nota', 'Guardar nota', 'Notiz speichern', 'Сохранить заметку', 'Notu kaydet', 'Simpan catatan', 'نوٹ محفوظ کریں', 'ذخیرهٔ یادداشت'],
  'احذف العلامة': ['Remove bookmark', 'Retirer le signet', 'Quitar marcador', 'Remover marcador', 'Lesezeichen entfernen', 'Убрать закладку', 'Yer imini kaldır', 'Hapus penanda', 'نشان ہٹائیں', 'حذف نشان'],
  'أظهر ترجمة المعاني بلغتك': ['Show translation in your language', 'Afficher la traduction', 'Mostrar traducción', 'Mostrar tradução', 'Übersetzung anzeigen', 'Показать перевод', 'Çeviriyi göster', 'Tampilkan terjemahan', 'اپنی زبان میں ترجمہ دکھائیں', 'ترجمه را نشان بده'],
  'ترجمة المعاني': ['Translation', 'Traduction', 'Traducción', 'Tradução', 'Übersetzung', 'Перевод', 'Çeviri', 'Terjemahan', 'ترجمہ', 'ترجمه'],
  'القارئ': ['Reciter', 'Récitateur', 'Recitador', 'Recitador', 'Rezitator', 'Чтец', 'Kari', 'Qari', 'قاری', 'قاری'],
  'من الآية': ['From verse', 'Du verset', 'Desde el verso', 'Do versículo', 'Ab Vers', 'От аята', 'Ayetten', 'Dari ayat', 'آیت سے', 'از آیه'],
  'إلى': ['to', 'à', 'a', 'a', 'bis', 'до', 'ile', 'ke', 'تک', 'تا'],
  'شغّل': ['Play', 'Lancer', 'Reproducir', 'Reproduzir', 'Abspielen', 'Воспроизвести', 'Oynat', 'Putar', 'چلائیں', 'پخش'],
  'بلا ترجمة': ['No translation', 'Aucune traduction', 'Sin traducción', 'Sem tradução', 'Keine Übersetzung', 'Без перевода', 'Çeviri yok', 'Tanpa terjemahan', 'بغیر ترجمہ', 'بدون ترجمه'],
  'النص العربي وحده': ['Arabic text only', 'Texte arabe seul', 'Solo texto árabe', 'Apenas texto árabe', 'Nur arabischer Text', 'Только арабский текст', 'Yalnız Arapça metin', 'Teks Arab saja', 'صرف عربی متن', 'فقط متن عربی'],
  // ----- الإعدادات -----
  'المظهر': ['Theme', 'Thème', 'Tema', 'Tema', 'Design', 'Тема', 'Tema', 'Tema', 'ظاہری شکل', 'پوسته'],
  'تلقائي': ['Auto', 'Auto', 'Automático', 'Automático', 'Automatisch', 'Авто', 'Otomatik', 'Otomatis', 'خودکار', 'خودکار'],
  'نهاري': ['Light', 'Clair', 'Claro', 'Claro', 'Hell', 'Светлая', 'Açık', 'Terang', 'روشن', 'روشن'],
  'ليلي': ['Dark', 'Sombre', 'Oscuro', 'Escuro', 'Dunkel', 'Тёмная', 'Koyu', 'Gelap', 'تاریک', 'تیره'],
  'عرض المصحف': ['Mushaf view', 'Affichage du Mushaf', 'Vista del Mushaf', 'Visualização do Mushaf', 'Mushaf-Ansicht', 'Вид мусхафа', 'Mushaf görünümü', 'Tampilan Mushaf', 'مصحف کا منظر', 'نمای مصحف'],
  'كصفحة المصحف': ['Like the Mushaf page', 'Comme la page du Mushaf', 'Como la página del Mushaf', 'Como a página do Mushaf', 'Wie die Mushaf-Seite', 'Как страница мусхафа', 'Mushaf sayfası gibi', 'Seperti halaman Mushaf', 'مصحف کے صفحے کی طرح', 'مانند صفحهٔ مصحف'],
  'خط مكبّر': ['Large text', 'Grand texte', 'Texto grande', 'Texto grande', 'Großer Text', 'Крупный текст', 'Büyük yazı', 'Teks besar', 'بڑا متن', 'متن بزرگ'],
  'نعم': ['Yes', 'Oui', 'Sí', 'Sim', 'Ja', 'Да', 'Evet', 'Ya', 'ہاں', 'بله'],
  'لا': ['No', 'Non', 'No', 'Não', 'Nein', 'Нет', 'Hayır', 'Tidak', 'نہیں', 'خیر'],
  'ترجمة معاني القرآن': ['Quran translation', 'Traduction du Coran', 'Traducción del Corán', 'Tradução do Alcorão', 'Koranübersetzung', 'Перевод Корана', 'Kuran çevirisi', 'Terjemahan Al-Qur’an', 'قرآن کا ترجمہ', 'ترجمهٔ قرآن'],
  'اختر لغة لترجمة المعاني': ['Choose a translation language', 'Choisir une langue de traduction', 'Elegir idioma de traducción', 'Escolher idioma da tradução', 'Übersetzungssprache wählen', 'Выберите язык перевода', 'Çeviri dili seçin', 'Pilih bahasa terjemahan', 'ترجمے کی زبان چنیں', 'زبان ترجمه را انتخاب کنید'],
  'إبقاء الشاشة مضاءة أثناء القراءة': ['Keep screen on while reading', 'Garder l’écran allumé', 'Mantener pantalla encendida', 'Manter a tela ligada', 'Bildschirm anlassen', 'Не гасить экран', 'Okurken ekran açık', 'Biarkan layar menyala', 'پڑھتے وقت اسکرین روشن', 'روشن ماندن صفحه'],
  // ----- تصحيح التلاوة -----
  'تجهيز المحرك': ['Preparing engine', 'Préparation du moteur', 'Preparando el motor', 'Preparando o motor', 'Engine wird vorbereitet', 'Подготовка движка', 'Motor hazırlanıyor', 'Menyiapkan mesin', 'انجن تیار ہو رہا ہے', 'آماده‌سازی موتور'],
  'حسبك': ['Stop', 'Arrête', 'Detente', 'Pare', 'Halt', 'Стоп', 'Dur', 'Berhenti', 'ٹھہریں', 'بس کن'],
  'استمع إلى الشيخ الحصري': ['Listen to Sheikh Al-Husary', 'Écoute cheikh Al-Husary', 'Escucha al jeque Al-Husary', 'Ouça o xeque Al-Husary', 'Höre Scheich Al-Husary', 'Слушайте шейха аль-Хусари', 'Şeyh Husari’yi dinle', 'Dengarkan Syekh Al-Husary', 'شیخ حصری کو سنیں', 'به شیخ حصری گوش بده'],
  'أعد الآن': ['Repeat now', 'Répète maintenant', 'Repite ahora', 'Repita agora', 'Jetzt wiederholen', 'Повторите сейчас', 'Şimdi tekrarla', 'Ulangi sekarang', 'اب دہرائیں', 'حالا تکرار کن'],
  'أعد الآية': ['Repeat the verse', 'Répète le verset', 'Repite el verso', 'Repita o versículo', 'Vers wiederholen', 'Повторите аят', 'Ayeti tekrarla', 'Ulangi ayat', 'آیت دہرائیں', 'آیه را تکرار کن'],
  'أسمعني ثانية': ['Play again', 'Réécouter', 'Reproducir otra vez', 'Ouvir de novo', 'Nochmal abspielen', 'Прослушать снова', 'Tekrar dinlet', 'Putar lagi', 'دوبارہ سنائیں', 'دوباره پخش'],
  'مراجعة آخر الكلمات': ['Reviewing last words', 'Révision des derniers mots', 'Revisando últimas palabras', 'Revendo últimas palavras', 'Letzte Wörter prüfen', 'Проверка последних слов', 'Son kelimeler denetleniyor', 'Memeriksa kata terakhir', 'آخری الفاظ کی جانچ', 'بررسی کلمات آخر'],
  'إنهاء التلاوة': ['End recitation', 'Terminer la récitation', 'Terminar recitación', 'Encerrar recitação', 'Rezitation beenden', 'Завершить чтение', 'Okumayı bitir', 'Akhiri bacaan', 'تلاوت ختم کریں', 'پایان تلاوت'],
  'إخفاء الآيات للتسميع': ['Hide verses for recall', 'Masquer les versets', 'Ocultar versos', 'Ocultar versículos', 'Verse ausblenden', 'Скрыть аяты', 'Ayetleri gizle', 'Sembunyikan ayat', 'آیات چھپائیں', 'پنهان کردن آیات'],
  'مواضع تحتاج مراجعة': ['Spots to review', 'Points à revoir', 'Puntos a revisar', 'Pontos a revisar', 'Zu prüfende Stellen', 'Места для повторения', 'Gözden geçirilecekler', 'Bagian untuk ditinjau', 'جانچنے کے مقامات', 'موارد نیازمند مرور'],
  'أحسنت، بارك الله فيك': ['Well done, may God bless you', 'Bravo, que Dieu te bénisse', '¡Bien hecho, que Dios te bendiga', 'Muito bem, que Deus te abençoe', 'Gut gemacht, Gott segne dich', 'Молодец, да благословит вас Аллах', 'Aferin, Allah razı olsun', 'Bagus, semoga Allah memberkahimu', 'شاباش، اللہ آپ کو برکت دے', 'آفرین، خدا برکت دهد'],
  'ملخص التلاوة': ['Recitation summary', 'Résumé de la récitation', 'Resumen de la recitación', 'Resumo da recitação', 'Rezitations-Zusammenfassung', 'Итог чтения', 'Okuma özeti', 'Ringkasan bacaan', 'تلاوت کا خلاصہ', 'خلاصهٔ تلاوت'],
  'اكتمل': ['Done', 'Terminé', 'Completado', 'Concluído', 'Fertig', 'Готово', 'Tamamlandı', 'Selesai', 'مکمل', 'تمام شد'],
  // ----- أنواع الأخطاء -----
  'كلمة مختلفة': ['Wrong word', 'Mot incorrect', 'Palabra distinta', 'Palavra diferente', 'Falsches Wort', 'Другое слово', 'Yanlış kelime', 'Kata salah', 'غلط لفظ', 'کلمهٔ نادرست'],
  'كلمة منسيّة': ['Missed word', 'Mot oublié', 'Palabra omitida', 'Palavra omitida', 'Ausgelassenes Wort', 'Пропущенное слово', 'Atlanan kelime', 'Kata terlewat', 'چھوٹا لفظ', 'کلمهٔ جاافتاده'],
  'كلمة زائدة': ['Extra word', 'Mot en trop', 'Palabra de más', 'Palavra a mais', 'Zusätzliches Wort', 'Лишнее слово', 'Fazla kelime', 'Kata berlebih', 'زائد لفظ', 'کلمهٔ اضافه'],
  'موضع متروك': ['Skipped part', 'Passage omis', 'Parte saltada', 'Trecho pulado', 'Übersprungene Stelle', 'Пропущенный отрывок', 'Atlanan bölüm', 'Bagian terlewat', 'چھوڑا ہوا حصہ', 'بخش رهاشده'],
  'خطأ في الحركة': ['Vowel error', 'Erreur de voyelle', 'Error de vocal', 'Erro de vogal', 'Vokalfehler', 'Ошибка огласовки', 'Hareke hatası', 'Kesalahan harakat', 'حرکت کی غلطی', 'خطای حرکت'],
  'خطأ في حرف المد': ['Long-vowel error', 'Erreur de voyelle longue', 'Error de vocal larga', 'Erro de vogal longa', 'Langvokal-Fehler', 'Ошибка долготы', 'Uzatma hatası', 'Kesalahan mad', 'مد کی غلطی', 'خطای مد'],
  'خطأ في نطق حرف': ['Letter sound error', 'Erreur de prononciation', 'Error de pronunciación', 'Erro de pronúncia', 'Aussprachefehler', 'Ошибка произношения', 'Harf telaffuz hatası', 'Kesalahan makhraj', 'حرف کی ادائیگی کی غلطی', 'خطای تلفظ حرف'],
  'خطأ في اللفظ': ['Pronunciation error', 'Erreur de prononciation', 'Error de pronunciación', 'Erro de pronúncia', 'Aussprachefehler', 'Ошибка произношения', 'Telaffuz hatası', 'Kesalahan pelafalan', 'تلفظ کی غلطی', 'خطای تلفظ'],
  'شدّة ناقصة': ['Missing shadda', 'Chadda manquante', 'Shadda faltante', 'Shadda ausente', 'Fehlende Schadda', 'Пропущена шадда', 'Eksik şedde', 'Syaddah hilang', 'مفقود شد', 'تشدید جاافتاده'],
  'مقدار المد': ['Madd length', 'Longueur du madd', 'Duración del madd', 'Duração do madd', 'Madd-Länge', 'Длина мадда', 'Med miktarı', 'Panjang mad', 'مد کی مقدار', 'مقدار مد'],
  'تفخيم أو ترقيق': ['Heavy/light letter', 'Emphatique/doux', 'Enfático/suave', 'Enfático/suave', 'Schwer/leicht', 'Тафхим/таркик', 'Kalın/ince', 'Tafkhim/tarqiq', 'تفخیم/ترقیق', 'تفخیم/ترقیق'],
  'غنّة': ['Ghunnah', 'Ghounna', 'Gunna', 'Gunnah', 'Ghunna', 'Гунна', 'Gunne', 'Gunnah', 'غنہ', 'غنه'],
  'قلقلة': ['Qalqalah', 'Qalqala', 'Qalqala', 'Qalqalah', 'Qalqala', 'Калькаля', 'Kalkale', 'Qalqalah', 'قلقلہ', 'قلقله'],
  'طول الحركة': ['Vowel length', 'Longueur de voyelle', 'Duración de vocal', 'Duração da vogal', 'Vokallänge', 'Длина гласной', 'Hareke uzunluğu', 'Panjang harakat', 'حرکت کی لمبائی', 'طول حرکت'],
  // ----- أسماء الحركات والحروف (في رسالة التصحيح) -----
  'فتحة': ['fatha (a)', 'fatha (a)', 'fatha (a)', 'fatha (a)', 'Fatha (a)', 'фатха (a)', 'fetha (a)', 'fathah (a)', 'زبر', 'فتحه'],
  'كسرة': ['kasra (i)', 'kasra (i)', 'kasra (i)', 'kasra (i)', 'Kasra (i)', 'касра (i)', 'kesre (i)', 'kasrah (i)', 'زیر', 'کسره'],
  'ضمة': ['damma (u)', 'damma (u)', 'damma (u)', 'damma (u)', 'Damma (u)', 'дамма (u)', 'damme (u)', 'dammah (u)', 'پیش', 'ضمه'],
  'ألف مد': ['alif madd (ā)', 'alif madd (ā)', 'alif madd (ā)', 'alif madd (ā)', 'Alif Madd (ā)', 'алиф мадд (ā)', 'elif med (ā)', 'alif mad (ā)', 'الف مد', 'الف مد'],
  'ياء مد': ['yaa madd (ī)', 'yā madd (ī)', 'ya madd (ī)', 'ia madd (ī)', 'Ya Madd (ī)', 'я мадд (ī)', 'ya med (ī)', 'ya mad (ī)', 'یاء مد', 'یاء مد'],
  'واو مد': ['waw madd (ū)', 'waw madd (ū)', 'waw madd (ū)', 'waw madd (ū)', 'Waw Madd (ū)', 'вав мадд (ū)', 'vav med (ū)', 'wau mad (ū)', 'واؤ مد', 'واو مد'],
  'همزة': ['hamza', 'hamza', 'hamza', 'hamza', 'Hamza', 'хамза', 'hemze', 'hamzah', 'ہمزہ', 'همزه'],
  'لام مفخمة': ['heavy laam', 'lam emphatique', 'lam enfática', 'lam enfático', 'schweres Lam', 'тяжёлый лям', 'kalın lam', 'lam tebal', 'موٹی لام', 'لام درشت'],
  'راء مفخمة': ['heavy raa', 'ra emphatique', 'ra enfática', 'ra enfático', 'schweres Ra', 'тяжёлый ра', 'kalın ra', 'ra tebal', 'موٹی راء', 'راء درشت'],
  'نون مخفاة': ['hidden noon', 'noun caché', 'nun oculta', 'num oculto', 'verborgenes Nun', 'скрытый нун', 'gizli nun', 'nun samar', 'مخفی نون', 'نون مخفی'],
  'ميم مخفاة': ['hidden meem', 'mim caché', 'mim oculta', 'mim oculto', 'verborgenes Mim', 'скрытый мим', 'gizli mim', 'mim samar', 'مخفی میم', 'میم مخفی'],
  // ----- توست ورسائل -----
  'حُفظت العلامة': ['Bookmark saved', 'Signet enregistré', 'Marcador guardado', 'Marcador salvo', 'Lesezeichen gespeichert', 'Закладка сохранена', 'Yer imi kaydedildi', 'Penanda disimpan', 'نشان محفوظ', 'نشان ذخیره شد'],
  'حُذفت العلامة': ['Bookmark removed', 'Signet supprimé', 'Marcador eliminado', 'Marcador removido', 'Lesezeichen entfernt', 'Закладка удалена', 'Yer imi silindi', 'Penanda dihapus', 'نشان حذف', 'نشان حذف شد'],
  'حُفظت الملاحظة': ['Note saved', 'Note enregistrée', 'Nota guardada', 'Nota salva', 'Notiz gespeichert', 'Заметка сохранена', 'Not kaydedildi', 'Catatan disimpan', 'نوٹ محفوظ', 'یادداشت ذخیره شد'],
  'نُسخ النص': ['Text copied', 'Texte copié', 'Texto copiado', 'Texto copiado', 'Text kopiert', 'Текст скопирован', 'Metin kopyalandı', 'Teks disalin', 'متن کاپی', 'متن کپی شد'],
  'لا نتائج. اكتب الكلمة بالإملاء المعتاد دون تشكيل.': ['No results. Type the word normally, without diacritics.', 'Aucun résultat. Écrivez le mot sans voyelles.', 'Sin resultados. Escribe la palabra sin diacríticos.', 'Sem resultados. Escreva a palavra sem diacríticos.', 'Keine Treffer. Wort ohne Vokalzeichen eingeben.', 'Нет результатов. Напишите слово без огласовок.', 'Sonuç yok. Kelimeyi harekesiz yazın.', 'Tidak ada hasil. Tulis kata tanpa harakat.', 'کوئی نتیجہ نہیں۔ لفظ بغیر اعراب لکھیں۔', 'نتیجه‌ای نیست. کلمه را بدون اعراب بنویسید.'],
  'الختمة': ['Khatmah', 'Khatma', 'Jatma', 'Khatma', 'Khatma', 'Хатм', 'Hatim', 'Khatam', 'ختم', 'ختم'],
  'ابدأ ختمة': ['Start a khatmah', 'Démarrer une khatma', 'Iniciar una jatma', 'Iniciar uma khatma', 'Khatma starten', 'Начать хатм', 'Hatim başlat', 'Mulai khatam', 'ختم شروع کریں', 'ختم را آغاز کن'],
  'المدة': ['Duration', 'Durée', 'Duración', 'Duração', 'Dauer', 'Срок', 'Süre', 'Durasi', 'مدت', 'مدت'],
  'ابدأ من': ['Start from', 'Commencer à', 'Empezar en', 'Começar de', 'Beginnen ab', 'Начать с', 'Başlangıç', 'Mulai dari', 'شروع کریں', 'شروع از'],
  'الاسم': ['Name', 'Nom', 'Nombre', 'Nome', 'Name', 'Название', 'Ad', 'Nama', 'نام', 'نام'],
  'اقرأ الورد': ['Read today’s portion', 'Lire la portion', 'Leer la porción', 'Ler a porção', 'Pensum lesen', 'Читать норму', 'Virdi oku', 'Baca wirid', 'آج کا حصہ پڑھیں', 'ورد را بخوان'],
  'أتممته': ['Completed', 'Terminé', 'Completado', 'Concluído', 'Erledigt', 'Выполнено', 'Tamamladım', 'Selesai', 'مکمل کیا', 'انجام شد'],
  'أنشئ الختمة': ['Create khatmah', 'Créer la khatma', 'Crear jatma', 'Criar khatma', 'Khatma erstellen', 'Создать хатм', 'Hatim oluştur', 'Buat khatam', 'ختم بنائیں', 'ایجاد ختم'],
  'أول المصحف': ['Start of the Mushaf', 'Début du Mushaf', 'Inicio del Mushaf', 'Início do Mushaf', 'Anfang des Mushaf', 'Начало мусхафа', 'Mushaf’ın başı', 'Awal Mushaf', 'مصحف کا آغاز', 'ابتدای مصحف'],
  'مرة': ['once', 'une fois', 'una vez', 'uma vez', 'einmal', 'раз', 'bir kez', 'sekali', 'ایک بار', 'یک بار'],
  'السرعة': ['Speed', 'Vitesse', 'Velocidad', 'Velocidade', 'Tempo', 'Скорость', 'Hız', 'Kecepatan', 'رفتار', 'سرعت'],
  'بطيئة': ['Slow', 'Lente', 'Lenta', 'Lenta', 'Langsam', 'Медленно', 'Yavaş', 'Lambat', 'آہستہ', 'آهسته'],
  'عادية': ['Normal', 'Normale', 'Normal', 'Normal', 'Normal', 'Обычно', 'Normal', 'Normal', 'عام', 'عادی'],
  'أسرع': ['Faster', 'Plus vite', 'Más rápida', 'Mais rápida', 'Schneller', 'Быстрее', 'Daha hızlı', 'Lebih cepat', 'تیز', 'سریع‌تر'],
  'انتقل': ['Go', 'Aller', 'Ir', 'Ir', 'Los', 'Перейти', 'Git', 'Pergi', 'جائیں', 'برو'],
  'مكية': ['Meccan', 'Mecquoise', 'Mecana', 'Meca', 'Mekkanisch', 'Мекканская', 'Mekki', 'Makkiyah', 'مکی', 'مکی'],
  'تبرّع لدعم التطبيق (اختياري)': ['Support the app (optional)', 'Soutenir l’app (facultatif)', 'Apoyar la app (opcional)', 'Apoiar o app (opcional)', 'App unterstützen (optional)', 'Поддержать приложение (по желанию)', 'Uygulamayı destekle (isteğe bağlı)', 'Dukung aplikasi (opsional)', 'ایپ کی مدد کریں (اختیاری)', 'حمایت از برنامه (اختیاری)'],
  'تبرّع لدعم التطبيق': ['Support the app', 'Soutenir l’app', 'Apoyar la app', 'Apoiar o app', 'App unterstützen', 'Поддержать приложение', 'Uygulamayı destekle', 'Dukung aplikasi', 'ایپ کی مدد کریں', 'حمایت از برنامه'],
  'تبرّع عبر PayPal': ['Donate via PayPal', 'Faire un don via PayPal', 'Donar con PayPal', 'Doar via PayPal', 'Per PayPal spenden', 'Пожертвовать через PayPal', 'PayPal ile bağış', 'Donasi via PayPal', 'PayPal سے عطیہ', 'کمک از طریق PayPal'],
  'قام على هذا العمل': ['By', 'Réalisé par', 'Por', 'Por', 'Von', 'Автор', 'Hazırlayan', 'Oleh', 'تیار کردہ', 'تهیه‌کننده'],
  'حجم الخط المكبّر': ['Large text size', 'Taille du grand texte', 'Tamaño de texto grande', 'Tamanho do texto grande', 'Große Schriftgröße', 'Размер крупного текста', 'Büyük yazı boyutu', 'Ukuran teks besar', 'بڑے متن کا سائز', 'اندازهٔ متن بزرگ'],
  'عند الخطأ': ['On a mistake', 'En cas d’erreur', 'Ante un error', 'Em caso de erro', 'Bei einem Fehler', 'При ошибке', 'Hata olunca', 'Saat salah', 'غلطی پر', 'هنگام خطا'],
  'يوقفك عند الخطأ في': ['Stops you on errors in', 'Vous arrête sur les erreurs de', 'Te detiene en errores de', 'Para você em erros de', 'Stoppt bei Fehlern in', 'Останавливает при ошибках в', 'Şu hatalarda durdurur', 'Berhenti pada kesalahan', 'ان غلطیوں پر روکتا ہے', 'در خطاها متوقف می‌کند'],
  'الكلمات فقط': ['Words only', 'Mots seulement', 'Solo palabras', 'Apenas palavras', 'Nur Wörter', 'Только слова', 'Yalnız kelimeler', 'Kata saja', 'صرف الفاظ', 'فقط کلمات'],
  'الكلمات والتشكيل والحروف': ['Words, vowels & letters', 'Mots, voyelles et lettres', 'Palabras, vocales y letras', 'Palavras, vogais e letras', 'Wörter, Vokale & Buchstaben', 'Слова, огласовки и буквы', 'Kelime, hareke ve harfler', 'Kata, harakat & huruf', 'الفاظ، اعراب اور حروف', 'کلمات، اعراب و حروف'],
  'ومعها التجويد': ['Plus tajweed', 'Avec le tajwid', 'Con tajwid', 'Com tajwid', 'Mit Tadschwid', 'Плюс таджвид', 'Tecvit dahil', 'Plus tajwid', 'تجوید سمیت', 'به‌همراه تجوید'],
  'أوقفني كالشيخ': ['Stop me like a teacher', 'M’arrêter comme un cheikh', 'Deténme como un jeque', 'Pare-me como um xeque', 'Wie ein Scheich stoppen', 'Останавливать как учитель', 'Hoca gibi durdur', 'Hentikan seperti guru', 'شیخ کی طرح روکیں', 'مانند استاد متوقف کن'],
  'لوّن ولا تقاطعني': ['Highlight, don’t interrupt', 'Surligner sans interrompre', 'Resaltar sin interrumpir', 'Destacar sem interromper', 'Markieren, nicht unterbrechen', 'Выделять, не прерывать', 'Vurgula, kesme', 'Tandai, jangan ganggu', 'نشان کریں، نہ روکیں', 'برجسته کن، قطع نکن'],
  'الآية كاملة': ['Full verse', 'Verset entier', 'Verso completo', 'Versículo completo', 'Ganzer Vers', 'Весь аят', 'Tüm ayet', 'Seluruh ayat', 'پوری آیت', 'آیهٔ کامل'],
  'التسميع غيبًا': ['Recite from memory', 'Réciter de mémoire', 'Recitar de memoria', 'Recitar de memória', 'Aus dem Gedächtnis', 'Чтение наизусть', 'Ezberden okuma', 'Membaca dari hafalan', 'زبانی سنانا', 'از حفظ خواندن'],
  'أظهر الآيات': ['Show verses', 'Afficher les versets', 'Mostrar versos', 'Mostrar versículos', 'Verse zeigen', 'Показывать аяты', 'Ayetleri göster', 'Tampilkan ayat', 'آیات دکھائیں', 'نمایش آیات'],
  'أخفها حتى أقرأها': ['Hide until I recite', 'Masquer jusqu’à la récitation', 'Ocultar hasta recitar', 'Ocultar até recitar', 'Ausblenden bis zur Rezitation', 'Скрыть до чтения', 'Okuyana dek gizle', 'Sembunyikan sampai dibaca', 'پڑھنے تک چھپائیں', 'پنهان تا بخوانم'],
  'ابدأ التلاوة': ['Start reciting', 'Commencer la récitation', 'Empezar a recitar', 'Começar a recitar', 'Rezitation starten', 'Начать чтение', 'Okumaya başla', 'Mulai membaca', 'تلاوت شروع کریں', 'آغاز تلاوت'],
  'ابدأ من الآية': ['Start from verse', 'Commencer au verset', 'Empezar en el verso', 'Começar no versículo', 'Ab Vers beginnen', 'Начать с аята', 'Ayetten başla', 'Mulai dari ayat', 'آیت سے شروع', 'شروع از آیه'],
  'كلمة أو جزء من آية': ['A word or part of a verse', 'Un mot ou une partie de verset', 'Una palabra o parte de un verso', 'Uma palavra ou parte do versículo', 'Ein Wort oder Versteil', 'Слово или часть аята', 'Bir kelime veya ayet parçası', 'Kata atau bagian ayat', 'لفظ یا آیت کا حصہ', 'یک کلمه یا بخشی از آیه'],
  'كرّر كل آية': ['Repeat each verse', 'Répéter chaque verset', 'Repetir cada verso', 'Repetir cada versículo', 'Jeden Vers wiederholen', 'Повторять каждый аят', 'Her ayeti tekrarla', 'Ulangi tiap ayat', 'ہر آیت دہرائیں', 'تکرار هر آیه'],
  'كرّر المقطع كله': ['Repeat whole range', 'Répéter tout le passage', 'Repetir todo el pasaje', 'Repetir todo o trecho', 'Ganzen Abschnitt wiederholen', 'Повторять весь отрывок', 'Tüm bölümü tekrarla', 'Ulangi seluruh bagian', 'سارا حصہ دہرائیں', 'تکرار کل قطعه'],
  'أوقف التلاوة بعد': ['Stop playback after', 'Arrêter après', 'Detener después de', 'Parar após', 'Wiedergabe stoppen nach', 'Остановить через', 'Şundan sonra durdur', 'Hentikan setelah', 'اس کے بعد روکیں', 'توقف پس از'],
  'لا توقف': ['No stop', 'Pas d’arrêt', 'Sin parar', 'Sem parar', 'Kein Stopp', 'Без остановки', 'Durma yok', 'Tanpa henti', 'نہ روکیں', 'بدون توقف'],
  'نزّل السورة للاستماع دون اتصال': ['Download surah for offline', 'Télécharger la sourate hors ligne', 'Descargar sura sin conexión', 'Baixar surata offline', 'Sure offline laden', 'Скачать суру офлайн', 'Sureyi çevrimdışı indir', 'Unduh surah untuk offline', 'آف لائن کے لیے سورہ ڈاؤن لوڈ', 'دانلود سوره برای آفلاین'],
  'احذف السورة المنزّلة': ['Delete downloaded surah', 'Supprimer la sourate', 'Eliminar sura descargada', 'Excluir surata baixada', 'Geladene Sure löschen', 'Удалить скачанную суру', 'İndirilen sureyi sil', 'Hapus surah terunduh', 'ڈاؤن لوڈ سورہ حذف کریں', 'حذف سورهٔ دانلودشده'],
  'احفظ نسخة': ['Save a backup', 'Enregistrer une sauvegarde', 'Guardar copia', 'Salvar backup', 'Sicherung speichern', 'Сохранить копию', 'Yedek kaydet', 'Simpan cadangan', 'بیک اپ محفوظ کریں', 'ذخیرهٔ نسخه'],
  'استرجع نسخة': ['Restore a backup', 'Restaurer une sauvegarde', 'Restaurar copia', 'Restaurar backup', 'Sicherung laden', 'Восстановить копию', 'Yedeği geri yükle', 'Pulihkan cadangan', 'بیک اپ بحال کریں', 'بازیابی نسخه'],
  'عن البرنامج': ['About', 'À propos', 'Acerca de', 'Sobre', 'Über', 'О приложении', 'Hakkında', 'Tentang', 'ایپ کے بارے میں', 'درباره'],
  'آخر جلسات التصحيح': ['Recent correction sessions', 'Dernières sessions', 'Sesiones recientes', 'Sessões recentes', 'Letzte Sitzungen', 'Последние сессии', 'Son düzeltme oturumları', 'Sesi koreksi terakhir', 'حالیہ سیشنز', 'جلسات اخیر'],
  'نسخة احتياطية': ['Backup', 'Sauvegarde', 'Copia de seguridad', 'Backup', 'Sicherung', 'Резервная копия', 'Yedekleme', 'Cadangan', 'بیک اپ', 'پشتیبان'],
  'استمع': ['Listen', 'Écouter', 'Escuchar', 'Ouvir', 'Anhören', 'Слушать', 'Dinle', 'Dengar', 'سنیں', 'گوش'],
  'ما يتلوه الحصري عند الخطأ الثاني': ['What Al-Husary recites on a 2nd mistake', 'Ce que récite Al-Husary à la 2e erreur', 'Lo que recita Al-Husary al 2.º error', 'O que Al-Husary recita no 2º erro', 'Was Al-Husary beim 2. Fehler rezitiert', 'Что читает аль-Хусари при 2-й ошибке', '2. hatada Husari ne okur', 'Yang dibaca Al-Husary saat salah ke-2', 'دوسری غلطی پر حصری کیا پڑھیں', 'در خطای دوم حصری چه می‌خواند'],
  'تلاوة الحصري': ['Al-Husary’s recitation', 'Récitation d’Al-Husary', 'Recitación de Al-Husary', 'Recitação de Al-Husary', 'Al-Husarys Rezitation', 'Чтение аль-Хусари', 'Husari’nin okuyuşu', 'Bacaan Al-Husary', 'حصری کی تلاوت', 'تلاوت حصری'],
  'بين وقفين': ['Between two stops', 'Entre deux pauses', 'Entre dos pausas', 'Entre duas pausas', 'Zwischen zwei Pausen', 'Между остановками', 'İki durak arası', 'Antara dua waqaf', 'دو وقفوں کے بیچ', 'بین دو وقف'],
  'الكلمة وحدها': ['The word alone', 'Le mot seul', 'Solo la palabra', 'Apenas a palavra', 'Nur das Wort', 'Только слово', 'Yalnız kelime', 'Kata itu saja', 'صرف لفظ', 'فقط کلمه'],
  'المرتّل': ['Murattal', 'Mourattal', 'Murattal', 'Murattal', 'Murattal', 'Мураттal', 'Murattel', 'Murattal', 'مرتل', 'مرتل'],
  'المصحف المعلّم': ['Teaching Mushaf', 'Mushaf pédagogique', 'Mushaf didáctico', 'Mushaf de ensino', 'Lehr-Mushaf', 'Обучающий мусхаф', 'Öğretici Mushaf', 'Mushaf pengajaran', 'معلّم مصحف', 'مصحف معلّم'],
  'الصفحة الحالية': ['Current page', 'Page actuelle', 'Página actual', 'Página atual', 'Aktuelle Seite', 'Текущая страница', 'Geçerli sayfa', 'Halaman ini', 'موجودہ صفحہ', 'صفحهٔ کنونی'],
  'مدنية': ['Medinan', 'Médinoise', 'Medinense', 'Medinense', 'Medinensisch', 'Мединская', 'Medeni', 'Madaniyah', 'مدنی', 'مدنی'],
}

// يترجم نصوص عنصر مرسوم: عقد النص والسمات التي تطابق مفتاحًا. لا يمسّ نص القرآن (ليس مفاتيح).
export function trTree(root) {
  if ((S.lang || 'ar') === 'ar' || !root) return root
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const nodes = []; while (w.nextNode()) nodes.push(w.currentNode)
  for (const n of nodes) {
    const raw = n.nodeValue, s = raw.trim()
    if (s && TR[s]) n.nodeValue = raw.replace(s, t(s))
  }
  const sel = '[aria-label],[placeholder],[title]'
  for (const el of [...(root.matches?.(sel) ? [root] : []), ...root.querySelectorAll(sel)])
    for (const a of ['aria-label', 'placeholder', 'title']) {
      const v = el.getAttribute(a); const s = v && v.trim()
      if (s && TR[s]) el.setAttribute(a, t(s))
    }
  return root
}
