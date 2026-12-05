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
cp .dev.vars.example .dev.vars   # الأسرار المحلية (SETUP_CODE و IP_HASH_SECRET)
npm run db:migrate:local         # ينشئ قاعدة D1 المحلية ويضع البيانات المبدئية
npm run dev                      # http://localhost:3000
```

## البناء والمعاينة والفحص

```bash
npm run build      # يبني الموقع لـ Cloudflare Workers في dist/
npm run preview    # يشغّل النسخة المبنية داخل Workers runtime
npx wrangler dev   # بديل: يشغّل النسخة المبنية عبر Wrangler (بعد build)
npm run typecheck
npm run lint
npm test           # اختبارات وحدة Café على D1 محلية (Vitest)
```

## النشر

النشر على Cloudflare Workers فقط:

```bash
npm run deploy     # build ثم wrangler deploy
```

## لوحة التحكم وحساب المالك

- أول زيارة لـ `/admin` تفتح شاشة **إعداد حساب المالك**، وتتطلب **رمز الإعداد** (`SETUP_CODE`). محليًا تجده في `.dev.vars`، وفي الإنتاج: `npx wrangler secret put SETUP_CODE`.
- بعد إنشاء المالك تُغلق شاشة الإعداد نهائيًا، ويسجّل المالك الدخول بالبريد وكلمة المرور (الجلسة 30 يومًا).
- **تغيير كلمة المرور:** من صفحة **الإعدادات** في لوحة التحكم (`/admin/settings`). تتطلب كلمة المرور الحالية، ويُسجَّل الخروج من كل الأجهزة الأخرى بينما يبقى هذا الجهاز مسجّلًا.
- **نسيت كلمة المرور؟** احذف حساب المالك وجلساته ليُفتح الإعداد من جديد (ما زال يتطلب رمز الإعداد)، ثم افتح `/admin` وأنشئ الحساب بكلمة مرور جديدة:

```bash
npx wrangler d1 execute DB --remote --command "DELETE FROM owner_session; DELETE FROM owner;"   # أو --local محليًا
```

  لا يمسّ هذا الأمر الفيدباك أو المنيو أو بيانات الكافيه.

## أين أضيف بياناتي الحقيقية؟

- **المنيو وبيانات الكافيه:** مخزّنة في قاعدة Cloudflare D1. البيانات المبدئية في `migrations/0001_seed.sql`، وسيعدّلها المالك من لوحة التحكم.
- **تعديل الجداول:** عدّل `src/server/schema.ts` ثم `npm run db:generate` وأضف ملف الـ migration الناتج.
- **ربط الفيدباك بـ Backend:** `src/services/feedback.ts` — غيّر قيمة `FEEDBACK_ENDPOINT` عند تجهيز الـ API.

> ملاحظة: لا يحتوي المشروع على منتجات أو أسعار أو بيانات اتصال حقيقية حتى الآن؛_all placeholder data يجب استبدالها قبل النشر الفعلي للكافيه.

## بنية المشروع

```text
src/
  components/   مكونات قابلة لإعادة الاستخدام
  sections/     أقسام الصفحة
  server/       وحدة Café (قواعد العمل) و schema قاعدة البيانات و server functions
  hooks/        Hooks مخصصة (PWA / Reveal)
  services/     طبقة الربط بـ API
  types/        الأنواع
  routes/       مسارات TanStack Start (__root.tsx للـ head والصفحة، index.tsx للرئيسية)
  router.tsx
  routeTree.gen.ts  (يُولَّد تلقائيًا عند dev/build)
  styles.css
test/           اختبارات Vitest لوحدة Café
migrations/     ملفات SQL لقاعدة D1 (يولّدها drizzle-kit)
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
