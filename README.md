# رتّل: مصحف وتصحيح تلاوة

قام على هذا العمل: **د. وائل الريس**

واجهة بعشر لغات (العربية، الإنجليزية، الفرنسية، الإسبانية، البرتغالية، الألمانية، الروسية، التركية، الإندونيسية، الأردية، الفارسية)، وترجمة معاني في 16 لغة.

مصحف المدينة برواية حفص، يستمع إلى تلاوتك وينبّهك إلى الكلمة المختلفة أو المنسية أو الزائدة، ثم يُسمعك الموضع بصوت الشيخ محمود خليل الحصري. تطبيق واحد لأندرويد وآيفون والويب.

## الحصول على ملف APK

1. أنشئ مستودعًا فارغًا في GitHub وارفع إليه محتويات هذا المجلد كلها، ومنها المجلد المخفي `.github`. الملفات نحو ٧٠٠، وصفحة الرفع في الموقع لا تقبل أكثر من ١٠٠ دفعة واحدة، فاستعمل GitHub Desktop أو `git push`.
2. افتح تبويب **Actions** وانتظر انتهاء «بناء رتّل».
3. افتح **Releases** ونزّل `Rattil.apk` على الهاتف.

كل رفع جديد إلى الفرع `main` يبني نسخة جديدة في الرابط نفسه. نسخة الويب تعمل إذا اخترت **Settings، Pages، Source: GitHub Actions** في مستودع عام.

## النشر في Google Play

1. افتح حساب مطوّر في Google Play Console.
2. أنشئ مفتاح التوقيع واحفظه في مكان آمن: `keytool -genkeypair -keystore release.keystore -alias rattil -keyalg RSA -keysize 2048 -validity 10000`
3. أضف في **Settings، Secrets and variables، Actions**: `KEYSTORE_BASE64` (ناتج `base64 -w0 release.keystore`)، و`KEYSTORE_PASSWORD`، و`KEY_ALIAS`، و`KEY_PASSWORD`.
4. شغّل البناء، ونزّل `Rattil-play-aab` وارفعه إلى Play Console.

## النشر في App Store

يلزم اشتراك Apple Developer وجهاز ماك عليه Xcode:

```
npm ci && npm run model && npm run build && npx cap sync ios
npx cap open ios
```

اختر فريقك في **Signing & Capabilities**، ثم **Product، Archive**، ثم **Distribute App**.

## قبل أول نشر

- معرّف التطبيق `com.rattil.quran` لا يتغيّر بعد النشر. إن أردت غيره فغيّره في `capacitor.config.json` و`android/app/build.gradle` ومشروع Xcode.
- راجع `CREDITS.md` لاستئذان أصحاب التفاسير والتلاوات.
- اعرض النص والتفسير والتصحيح على مختص في القراءات.
- سياسة الخصوصية المطلوبة في المتجرين في `public/privacy.html`.

## التطوير

يلزم Node 24. `npm ci` ثم `npm run model` ثم `npm run dev`. لقياس دقة التصحيح على صوت الحصري: `npm run test:engine` (يلزم ffmpeg).
