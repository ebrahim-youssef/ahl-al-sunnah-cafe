# كافيه أهل السنة | Ahl Al-Sunnah Café

موقع ويب احترافي للكافيه، مبني كـ PWA قابل للتثبيت، بواجهة عربية RTL وهوية بصرية بني داكن وذهبي.

## التقنيات

- TanStack Start (React + TypeScript، مسارات مبنية على الملفات)
- Cloudflare Workers (عبر Cloudflare Vite Plugin و Wrangler)
- Vite
- Tailwind CSS v4
- Lucide React
- Vite PWA Plugin

## التشغيل محليًا

```bash
npm install
npm run dev        # http://localhost:3000
```

## البناء والمعاينة والفحص

```bash
npm run build      # يبني الموقع لـ Cloudflare Workers في dist/
npm run preview    # يشغّل النسخة المبنية داخل Workers runtime
npx wrangler dev   # بديل: يشغّل النسخة المبنية عبر Wrangler (بعد build)
npm run typecheck
npm run lint
```

## النشر

النشر على Cloudflare Workers فقط:

```bash
npm run deploy     # build ثم wrangler deploy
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
  routes/       مسارات TanStack Start (__root.tsx للـ head والصفحة، index.tsx للرئيسية)
  router.tsx
  routeTree.gen.ts  (يُولَّد تلقائيًا عند dev/build)
  styles.css
public/
  icons/        أيقونات PWA
  images/       صور الأقسام والمنيو
```

## ملاحظات PWA

- يعمل بوضع Standalone عند التثبيت.
- زر "تثبيت التطبيق" يظهر في المتصفحات الداعمة، مع إرشادات iOS.
- يتم تحديث التطبيق تلقائيًا عند توفر نسخة جديدة.
- الـ Service Worker يخزّن الملفات الثابتة فقط؛ الصفحات و`/admin` وردود الخادم تُطلب دائمًا من الخادم.
- الخدمة لا تدّعي إرسال الفيدباك بدون Backend أو اتصال إنترنت.
