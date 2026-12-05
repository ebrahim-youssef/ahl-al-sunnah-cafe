# دليل النشر على Cloudflare | Deployment guide

هذا الدليل يأخذك خطوة بخطوة من حساب Cloudflare جديد إلى موقع كافيه أهل السنة يعمل على الإنترنت، مع لوحة تحكم المالك.
لا تحتاج خبرة سابقة بـ Cloudflare. نفّذ الخطوات **بالترتيب**.

> An English quick reference is at the end of this file: [Quick reference (English)](#quick-reference-english).

ما الذي سننشئه؟

- **Worker** على Cloudflare اسمه `ahl-al-sunnah-cafe`: يشغّل الموقع ولوحة التحكم.
- **قاعدة بيانات D1** اسمها `ahl-al-sunnah-cafe`: تحفظ المنيو وبيانات الكافيه والآراء وحساب المالك.
- **سرّان (Secrets)**: `SETUP_CODE` (رمز الإعداد) و `IP_HASH_SECRET` (مفتاح لإخفاء عناوين IP الخاصة بالزوار).
- **Workers Builds**: ربط مستودع GitHub بحيث يُنشر الموقع تلقائيًا مع كل `push` على الفرع `main`.

---

## ٠. المتطلبات | Requirements

- حساب GitHub فيه هذا المستودع، وصلاحية الكتابة على الفرع `main`.
- حساب Cloudflare (الخطة المجانية تكفي): <https://dash.cloudflare.com/sign-up>
- جهاز كمبيوتر عليه:
  - **Node.js 22 أو أحدث** (من <https://nodejs.org>). تأكد بـ `node -v`.
  - **Git**.

كل الأوامر في هذا الدليل تُكتب في الطرفية (Terminal) **داخل مجلد المشروع**.

## ١. تنزيل المشروع وتثبيته | Get the code

```bash
git clone https://github.com/ebrahim-youssef/ahl-al-sunnah-cafe.git
cd ahl-al-sunnah-cafe
npm ci
```

## ٢. تسجيل الدخول إلى Cloudflare من الطرفية | Log in with Wrangler

Wrangler هو أداة Cloudflare، وهو مثبّت مع المشروع (نشغّله بـ `npx wrangler`).

```bash
npx wrangler login
```

سيفتح المتصفح لتوافق على الصلاحيات. إن كنت على جهاز بلا متصفح، استخدم:

```bash
npx wrangler login --device
```

للتأكد أن الدخول نجح:

```bash
npx wrangler whoami
```

## ٣. إنشاء قاعدة البيانات D1 | Create the D1 database

```bash
npx wrangler d1 create ahl-al-sunnah-cafe
```

(اختياري: أضف `--location eeur` لوضع القاعدة في شرق أوروبا، الأقرب لمصر.)

سيطبع الأمر جزءًا فيه سطر مثل:

```text
"database_id": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
```

انسخ هذه القيمة. افتح الملف `wrangler.jsonc` واستبدل القيمة المؤقتة `00000000-0000-4000-8000-000000000000` بالقيمة الحقيقية:

```jsonc
"d1_databases": [
  {
    "binding": "DB",
    "database_name": "ahl-al-sunnah-cafe",
    "database_id": "ضع-هنا-القيمة-التي-نسختها",
    "migrations_dir": "migrations"
  }
]
```

لا تغيّر `binding` ولا `database_name` ولا `name` في أعلى الملف.
ثم احفظ التعديل وارفعه إلى GitHub:

```bash
git add wrangler.jsonc
git commit -m "Use the production D1 database"
git push origin main
```

> `database_id` ليس سرًّا؛ من الطبيعي أن يكون في المستودع.

## ٤. إنشاء الجداول ووضع البيانات المبدئية | Apply the migrations (and the seed)

أولًا ابنِ المشروع. هذا مهم: بعد البناء يقرأ Wrangler إعداداته من نسخة داخل `dist/`، فلا بد أن تُبنى بعد تعديل `database_id`:

```bash
npm run build
```

ثم طبّق ملفات الـ migrations على القاعدة الحقيقية (على Cloudflare):

```bash
npx wrangler d1 migrations apply DB --remote
```

(نفس الأمر موجود كاختصار: `npm run db:migrate:remote`.)

سيعرض قائمة الملفات ويسأل للتأكيد؛ اكتب `y`. هذه الملفات:

- تنشئ كل الجداول.
- `0001_seed.sql` يضع **المنيو المبدئي وبيانات الكافيه المبدئية**، ويجعل طريقة اختيار الآراء المميزة **تلقائي**، حتى لا يظهر الموقع فارغًا قبل أن يعدّله المالك.

للتأكد (يجب أن تظهر أسماء الأقسام):

```bash
npx wrangler d1 execute DB --remote --command "SELECT name FROM category"
```

## ٥. ربط GitHub بـ Cloudflare Workers Builds | Connect the repo to Workers Builds

1. افتح لوحة Cloudflare: <https://dash.cloudflare.com> ثم **Workers & Pages**.
2. اضغط **Create application**، ثم اختر **GitHub** (استيراد مستودع / Import a repository).
3. إن طُلب منك، وافق على تثبيت تطبيق Cloudflare على حساب GitHub، واسمح له بالوصول إلى المستودع `ahl-al-sunnah-cafe`.
4. اختر المستودع، ثم املأ الإعدادات هكذا:

   | الإعداد / Setting | القيمة / Value |
   | --- | --- |
   | Project name (اسم الـ Worker) | `ahl-al-sunnah-cafe` — **يجب** أن يطابق `name` في `wrangler.jsonc`، وإلا يفشل البناء |
   | Production branch / Git branch | `main` |
   | Build command | `npm run build` |
   | Deploy command | `npx wrangler d1 migrations apply DB --remote --force && npx wrangler deploy` |
   | Root directory (Path) | اتركه فارغًا (جذر المستودع `/`) |

   أمر النشر هذا **يطبّق ملفات الـ migrations الجديدة على قاعدة البيانات أولًا، ثم ينشر الموقع**، فلا يعمل الكود الجديد أبدًا على جداول قديمة. إن فشل تطبيق الـ migrations لا يُنشر الموقع (يبقى الموقع السابق يعمل).

   **صلاحية مهمة:** مفتاح الـ API الذي ينشئه Workers Builds تلقائيًا لا يملك صلاحية على D1. بعد إنشاء المشروع افتح <https://dash.cloudflare.com/profile/api-tokens>، وعدّل المفتاح الذي أنشأه Workers Builds (أو أنشئ مفتاحًا خاصًا واختره في إعدادات البناء ← **API token**)، وأضف الصلاحية: **Account ← D1 ← Edit**. بدونها يفشل أمر النشر برسالة صلاحيات (Authentication / not authorized).

   إن لم ترغب في ذلك، يمكنك ترك أمر النشر `npx wrangler deploy` فقط، وتطبيق الـ migrations يدويًا من جهازك (انظر الخطوة ٩).

5. إن ظهر خيار بناء الفروع الأخرى (**Builds for non-production branches** أو **Preview branches**)، **اتركه مغلقًا**: نسخ المعاينة تستخدم نفس قاعدة البيانات الحقيقية.
6. اضغط **Save and Deploy** (أو **Deploy**) وانتظر حتى ينتهي البناء بنجاح.

ستجد رابط الموقع في صفحة الـ Worker، بالشكل:
`https://ahl-al-sunnah-cafe.<اسم-حسابك>.workers.dev`

من الآن، **كل `push` على `main` يبني الموقع وينشره تلقائيًا**. يمكنك متابعة كل عملية بناء من صفحة الـ Worker ← **Deployments** / **Builds**.

## ٦. ضبط الأسرار | Set the secrets

الموقع يقرأ سرّين فقط، ولا يعمل بشكل صحيح بدونهما:

| السر | الاستخدام |
| --- | --- |
| `SETUP_CODE` | **رمز الإعداد**: مطلوب لإنشاء حساب المالك في أول زيارة لـ `/admin`، ومرة أخرى عند استعادة كلمة المرور. |
| `IP_HASH_SECRET` | مفتاح لتحويل عنوان IP الخاص بالزائر إلى بصمة (HMAC) لحدّ عدد الرسائل. لا تُحفظ عناوين IP الحقيقية أبدًا. بدونه يفشل إرسال الآراء. |

ولّد قيمة عشوائية طويلة لكل سر (نفّذ الأمر مرتين، مرة لكل سر):

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

ثم ضع كل قيمة (سيطلب منك الأمر لصقها، ولن تظهر على الشاشة):

```bash
npx wrangler secret put SETUP_CODE
npx wrangler secret put IP_HASH_SECRET
```

للتأكد (يعرض الأسماء فقط، لا القيم):

```bash
npx wrangler secret list
```

**بديل من لوحة Cloudflare:** صفحة الـ Worker ← **Settings** ← **Variables and Secrets** ← **Add**، واختر النوع **Secret**.

مهم:

- احفظ **رمز الإعداد** في مكان آمن (مثل مدير كلمات المرور)؛ ستحتاجه في الخطوة التالية وعند نسيان كلمة المرور.
- **لا** تضع الأسرار في `wrangler.jsonc`، ولا في **Build variables** الخاصة بـ Workers Builds (تلك للبناء فقط ولا تصل للموقع).
- الأسرار تبقى كما هي مع كل نشر جديد؛ تضعها مرة واحدة فقط.

## ٧. إنشاء حساب المالك | First visit: Owner Setup at /admin

1. افتح `https://ahl-al-sunnah-cafe.<اسم-حسابك>.workers.dev/admin`.
2. ستظهر شاشة **إعداد حساب المالك**. أدخل:
   - **رمز الإعداد**: قيمة `SETUP_CODE` من الخطوة ٦.
   - **البريد الإلكتروني** و**كلمة المرور** (8 أحرف على الأقل) وتأكيدها.
3. اضغط **إنشاء الحساب**. ستدخل مباشرة إلى لوحة التحكم.

بعد إنشاء المالك تُغلق شاشة الإعداد نهائيًا، ويكون الدخول بعدها من `/admin/sign-in` بالبريد وكلمة المرور.

الآن عدّل من لوحة التحكم: **المنيو**، و**بيانات الكافيه** (الاسم، العنوان، الهاتف، الروابط...)، فالبيانات المبدئية ليست حقيقية.

## ٨. نسيت كلمة المرور | Forgot the password

لا يوجد بريد لاستعادة كلمة المرور. بدلًا من ذلك احذف حساب المالك وجلساته من قاعدة البيانات، فتُفتح شاشة الإعداد من جديد (وما زالت تتطلب رمز الإعداد):

```bash
npx wrangler d1 execute DB --remote --command "DELETE FROM owner_session; DELETE FROM owner;"
```

ثم افتح `/admin` وأنشئ الحساب من جديد بكلمة مرور جديدة (الخطوة ٧).
لا يمسّ هذا الأمر الآراء ولا المنيو ولا بيانات الكافيه.

إن نسيت رمز الإعداد أيضًا، ضع رمزًا جديدًا أولًا: `npx wrangler secret put SETUP_CODE`.

## ٩. التحديثات اللاحقة | Later updates

- **تعديلات الكود:** ادفعها إلى `main` وسيُنشر الموقع تلقائيًا.
- **ملف migration جديد** في مجلد `migrations/` (تغيير في الجداول): إن كان أمر النشر في Workers Builds يطبّق الـ migrations (الخطوة ٥)، فلا تحتاج لفعل شيء؛ تُطبَّق تلقائيًا قبل النشر.
- **الطريقة اليدوية (بديل):** إن كان أمر النشر `npx wrangler deploy` فقط، أو فشل التطبيق التلقائي، فبعد سحب آخر نسخة شغّل على جهازك:

  ```bash
  npm run build
  npx wrangler d1 migrations apply DB --remote
  ```

  طبّقه **قبل** دفع الكود الذي يحتاجه إلى `main` (أو مباشرة بعده)، حتى لا يعمل الموقع الجديد على جداول قديمة. الأمر يطبّق الملفات الجديدة فقط.

## ١٠. حل المشاكل | Troubleshooting

| المشكلة | الحل |
| --- | --- |
| فشل البناء برسالة `The name in your Wrangler configuration file ... must match the name of your Worker` | اسم الـ Worker في Cloudflare لا يطابق `"name": "ahl-al-sunnah-cafe"` في `wrangler.jsonc`. اجعلهما متطابقين. |
| فشل النشر أو أوامر `--remote` بسبب قاعدة البيانات | تأكد أنك وضعت `database_id` الحقيقي (الخطوة ٣)، ودفعته إلى `main`، وشغّلت `npm run build` قبل أوامر `--remote`. |
| فشل النشر في Workers Builds عند `d1 migrations apply` برسالة صلاحيات | مفتاح الـ API الخاص بالبناء ينقصه **D1 ← Edit**. أضفها (الخطوة ٥)، أو طبّق الـ migrations يدويًا (الخطوة ٩) واجعل أمر النشر `npx wrangler deploy`. |
| الموقع يظهر بلا منيو | لم تُطبَّق الـ migrations على القاعدة الحقيقية. نفّذ الخطوة ٤. |
| إرسال الرأي يفشل دائمًا | تأكد أن `IP_HASH_SECRET` موجود: `npx wrangler secret list`. |
| «رمز الإعداد غير صحيح» | الرمز يجب أن يطابق `SETUP_CODE` تمامًا. إن لم تتذكره ضع رمزًا جديدًا بـ `npx wrangler secret put SETUP_CODE`. |

---

## Quick reference (English)

Run every command from the project folder, after `npm ci` and `npx wrangler login`.

1. **Create D1:** `npx wrangler d1 create ahl-al-sunnah-cafe`. Put the printed `database_id` into `wrangler.jsonc` in place of the placeholder `00000000-0000-4000-8000-000000000000`. Commit and push to `main`.
2. **Apply migrations and the seed** (tables, placeholder Menu and Café Details, Selection Mode = Automatic): `npm run build`, then `npx wrangler d1 migrations apply DB --remote` (also `npm run db:migrate:remote`). Build first: after a build, Wrangler reads the config copy in `dist/server/wrangler.json`, so it must contain the real `database_id`.
3. **Workers Builds:** Dashboard → Workers & Pages → Create application → GitHub → pick the repo.
   - Project name: `ahl-al-sunnah-cafe` (must equal `name` in `wrangler.jsonc`).
   - Branch: `main`. Build command: `npm run build`. Deploy command: `npx wrangler d1 migrations apply DB --remote --force && npx wrangler deploy` (applies pending remote D1 migrations, then deploys; a failed migration stops the deploy). Root directory: empty (repo root).
   - The API token Workers Builds generates has no D1 permission: in My Profile → API Tokens, edit it (or create your own and pick it under the build's **API token** setting) to add **Account → D1 → Edit**. Fallback: set the deploy command to `npx wrangler deploy` and apply migrations by hand (step 7).
   - Keep non-production/preview branch builds off: they would share the production D1.
   - Every push to `main` then builds and deploys.
4. **Secrets** (the only two the code reads, see `src/server/runtime.ts`): `npx wrangler secret put SETUP_CODE` and `npx wrangler secret put IP_HASH_SECRET`. Generate values with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Check with `npx wrangler secret list`. Or use the dashboard: Worker → Settings → Variables and Secrets → Add → Secret. Not as build variables.
5. **Owner Setup:** open `https://ahl-al-sunnah-cafe.<your-subdomain>.workers.dev/admin`, enter the Setup Code, email and password (8+ characters). The setup screen then closes for good.
6. **Password recovery:** `npx wrangler d1 execute DB --remote --command "DELETE FROM owner_session; DELETE FROM owner;"`, then open `/admin` and run Owner Setup again (Setup Code still required). Feedback, Menu and Café Details are untouched.
7. **New migrations later:** applied automatically by the deploy command above. Manual fallback: `npm run build && npx wrangler d1 migrations apply DB --remote` before (or right after) pushing the code that needs them.

To check the main flow locally before going live, run `npm run test:smoke` (see the README).
