import { expect, test, type Page } from '@playwright/test'
import { SMOKE_SETUP_CODE } from '../playwright.config'

// One pass over the main flow, against the built app on a fresh local D1:
// a Visitor sends consented General Feedback, the Owner is created with the Setup Code and signs in,
// sees it in the Overview statistics, features it in Manual mode, and it shows on the homepage.

const owner = { email: 'owner@example.com', password: 'smoke-password-1' }
const message = 'القهوة ممتازة والمكان هادئ ومريح، شكرًا لكم على حسن الاستقبال.'

/** Load a page and wait until its scripts have loaded, so clicks reach React's handlers. */
async function open(page: Page, path: string) {
  await page.goto(path, { waitUntil: 'networkidle' })
}

test('consented General Feedback becomes a Featured Review picked by the Owner', async ({ page }) => {
  // 1. A Visitor sends General Feedback with Publishing Consent.
  await open(page, '/')
  await expect(page.locator('#reviews')).toHaveCount(0)
  const consent = page.getByRole('checkbox', { name: /أوافق على نشر رأيي/ })
  await page.getByRole('button', { name: 'رأي عام', exact: true }).click()
  await expect(consent).toBeVisible()
  await page.getByPlaceholder('اسمك').fill('أحمد علي')
  await page.getByRole('button', { name: '5 نجوم' }).click()
  await page.getByPlaceholder('اكتب اقتراحك أو شكواك أو رأيك هنا...').fill(message)
  await consent.check()
  await page.getByRole('button', { name: 'إرسال الرسالة' }).click()
  await expect(page.getByRole('status')).toContainText('تم إرسال رسالتك بنجاح')

  // 2. Owner Setup with the Setup Code (this also signs in), then sign out.
  await open(page, '/admin')
  await expect(page).toHaveURL(/\/admin\/setup$/)
  await page.getByLabel('رمز الإعداد').fill(SMOKE_SETUP_CODE)
  await page.getByLabel('البريد الإلكتروني').fill(owner.email)
  await page.getByLabel('كلمة المرور', { exact: true }).fill(owner.password)
  await page.getByLabel('تأكيد كلمة المرور').fill(owner.password)
  await page.getByRole('button', { name: 'إنشاء الحساب' }).click()
  await expect(page.getByRole('heading', { name: 'نظرة عامة' })).toBeVisible()

  await open(page, '/admin/settings')
  await page.getByRole('button', { name: 'تسجيل الخروج' }).click()
  await expect(page).toHaveURL(/\/admin\/sign-in$/)

  // 3. Sign in.
  await open(page, '/admin/sign-in')
  await page.getByLabel('البريد الإلكتروني').fill(owner.email)
  await page.getByLabel('كلمة المرور').fill(owner.password)
  await page.getByRole('button', { name: 'دخول', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'نظرة عامة' })).toBeVisible()

  // 4. The Feedback is counted in the Overview statistics.
  const statistics = page.getByRole('region', { name: 'إحصائيات الآراء' })
  await expect(statistics.getByText('إجمالي الآراء').locator('..')).toContainText('1')
  await expect(statistics.getByText('متوسط التقييم').locator('..')).toContainText('5.0')

  // 5. Switch to Manual (nothing is featured yet), then feature it from the Feedback list.
  const manual = page.getByRole('radio', { name: /يدوي/ })
  await manual.click()
  await expect(manual).toHaveAttribute('aria-checked', 'true')
  await open(page, '/')
  await expect(page.locator('#reviews')).toHaveCount(0)

  await open(page, '/admin/feedback')
  const entry = page.locator('article', { hasText: message })
  await entry.getByRole('button', { name: 'تمييز في الموقع' }).click()
  await expect(entry.getByRole('button', { name: 'إلغاء التمييز' })).toHaveAttribute('aria-pressed', 'true')

  // 6. It shows on the homepage as a Featured Review, with the first name only.
  await open(page, '/')
  const reviews = page.locator('#reviews')
  await expect(reviews).toContainText(message)
  await expect(reviews).toContainText('أحمد')
  await expect(reviews).not.toContainText('علي')
})
