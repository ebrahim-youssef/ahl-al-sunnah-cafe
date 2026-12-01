# كافيه أهل السنة | Ahl Al-Sunnah Café

موقع ويب احترافي للكافيه، مبني كـ PWA قابل للتثبيت، بواجهة عربية RTL وهوية بصرية بني داكن وذهبي.

## التقنيات

- React + TypeScript
- Vite
- Tailwind CSS v4
- React Router
- Lucide React
- Vite PWA Plugin

## التشغيل محليًا

```bash
npm install
npm run dev
```

## البناء والمعاينة

```bash
npm run build
npm run preview
```

## أين أضيف بياناتي الحقيقية؟

- **المنتوِجات:** `src/data/products.ts`
- **التصنيفات:** `src/data/categories.ts`
- **اسم/بيانات التواصل:** `src/data/site.ts`
- **ربط الفيدباك بـ Backend:** `src/services/feedback.ts` — غيّر قيمة `FEEDBACK_ENDPOINT` عند تجهيز الـ API.

> ملاحظة: لا يحتوي المشروع على منتجات أو أسعار أو بيانات اتصال حقيقية حتى الآن؛_all placeholder data يجب استبدالها قبل النشر الفعلي للكافيه.

## بنية المشروع

```text
src/
  components/   مكونات قابلة لإعادة الاستخدام
  sections/     أقسام الصفحة
  data/         بيانات المنيو والإعدادات
  hooks/        Hooks مخصصة (PWA / Reveal)
  services/     طبقة الربط بـ API
  types/        الأنواع
  App.tsx
  main.tsx
public/
  icons/        أيقونات PWA
  images/       صور الأقسام والمنيو
```

## ملاحظات PWA

-يعمل بوضع Standalone عند التثبيت.
- زر "تثبيت التطبيق" يظهر في المتصفحات الداعمة، مع إرشادات iOS.
- يتم تحديث التطبيق تلقائيًا عند توفر نسخة جديدة.
- الخدمة لا تدّعي إرسال الفيدباك بدون Backend أو اتصال إنترنت.
