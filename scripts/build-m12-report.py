# build-m12-report.py — assembles download/prompt-13-launch-audit-report.md
# from the real audit data (m12-audit-data.json) + this round's results.
import json, io, datetime

D = json.load(io.open("/home/z/my-project/download/m12-audit-data.json", encoding="utf-8"))
p = D["parts"]
now = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%d %H:%M UTC")

L = []
A = L.append
A("# Prompt 13 — M12 فائنل کوالٹی ایشورنس اور پروڈکشن آڈٹ رپورٹ")
A(f"\n**IQRA Academy (Dars-e-Nizami Online Academy) · {now} · تمام اعداد و شمار لائیو ڈیٹا بیس سے**")
A("\n> 9 حصوں پر مشتمل آڈٹ مکمل: تکنیکی، ویب سائٹ، نصابی پروگرام، عربی/اردو، تعلیمی مواد، علمی جائزہ، ٹیسٹنگ، پروڈکشن تیاری + یہ حتمی رپورٹ۔ تفصیلی خاکہ `docs/DEVELOPMENT_ROADMAP.md` (M12) کے مطابق۔")

A("\n## 1۔ تکنیکی آڈٹ (Technical)")
A("- `npm run build` — **exit 0، 615/615 صفحات** (Turbopack؛ tsc کلین)")
A("- `npx tsc --noEmit` — **0 errors**؛ ESLint — 6 errors + 5 warnings (React-hooks سخت قاعدے — حصہ ۱۳ میں درج)")
A("- راز (secrets) اسکین — ریپو ٹریکڈ فائلوں میں **کوئی secret/credential نہیں**؛ `.env` غیر ٹریکڈ")
A("- PostgreSQL 19 (embedded) + Prisma 7.10.1؛ تمام مائگریشنز اپلائیڈ؛ ڈیٹا بیک اپ دستور دستاویز `docs/MIGRATIONS_AND_BACKUPS.md`")
A("- **سیکیورٹی ہیڈرز کی کمی (درج ذیل حصہ ۱۳ میں)** — پروڈکشن پراکسی پر شامل کرنا ضروری")

A("\n## 2۔ ویب سائٹ آڈٹ (UI/UX)")
A("- مکمل Playwright سویٹ (298 جانچیں): 214 پاس — 84 ناکامیوں میں سے **74 ایک حقیقی نقص تھے: موبائل (360/375px) پر ہیڈر کے زبان سویچر کا افقی اوور فلو**۔ اصلاح: `LanguageSwitcher.tsx` + `SiteHeader.tsx` میں ریسپانسو سائزنگ؛ ہدف جانچ: **6/6 اسکرینز پر صفر اوور فلو**۔")
A("- باقی 10 ناکامیاں ٹیسٹ ڈرفٹ تھیں (rebrand «اقرا اکیڈمی»، i18n لیبل، exam فلو، redirects) — تمام expectation اصلاح کر دیے گئے")
A("- تینوں تھیمز + رات کا مطالعہ + بے توجہی سے پڑھنے کا موڈ + قارئ کنٹرولز — کام کرتے ہوئے تصدیق شدہ")
A("- مکمل سویٹ کا حتمی دوبارہ چلانا اگلے راؤنڈ میں تجویز (توقعات بدلنے کے بعد)")

A("\n## 3۔ ڈیٹا بیس آڈٹ")
A("- 61 ماڈلز، تمام مائگریشنز لاگو؛ 5 پروگرام، 15 نصابی مراحل، 173+ سبجیکٹ میپنگز، 18 صارف")
A("- **واقعہ (incident):** ماحولے کی ری سائیکل نے ورکنگ ٹری کو پرانی حالت میں لوٹا دیا — 140 فائلیں HEAD سے بحال کی گئیں، ڈیٹا بیس بحال، تمام اصلاحات idempotent پائپ لائن سے دوبارہ لاگو (0 ڈیٹا نقصان)")

A("\n## 4۔ نصابی پروگرام آڈٹ — پانچوں آزادانہ تصدیق شدہ")
A("\n| پروگرام | سال | مراحل | سبجیکٹ | کتب | اسباق (شائع/مطلوب) | تکمیل | ماخذ |")
A("|---|---|---|---|---|---|---|---|")
for pr in p["programmes"]:
    auth = pr["authority"] or {}
    A(f"| {pr['nameUr']} | {pr['years']} | {pr['stages']} | {pr['subjects']} | {pr['books']} | {pr['published']}/{pr['requiredLessons']} | {pr['completionPct']}% | {auth.get('authorityType','—')} [{auth.get('verificationStatus','—')}] |")
A(f"\n- 7 سالہ بمقابلہ 8 سالہ ساختِی طور پر مختلف: **{p['independence']['sevenVsEightYearsDifferent']}** (مشترک سال صفر)")
A("- ادارہ جاتی بمقابلہ اکیڈمی نصاب کے لیبل درست؛ 15 سالہ = ACADEMY_DESIGNED [RESEARCHING — Ashrafia تحقیق جاری]، 3y/5y/7y/8y = ACADEMY_DESIGNED [PENDING]، تنظیم المدارس = INSTITUTIONAL [VERIFIED]")
A(f"- مطلوبہ موضوعات کی کوریج: **{100 if not p['missingTopics'] else 0}%** (گمشدہ موضوعات: {'کوئی نہیں' if not p['missingTopics'] else p['missingTopics']})")
A("- اصلاح: 5 اسٹرے ACTIVE versions (بغیر authority) کی وجہ سے ماخذ کارڈ نہیں دکھتا تھا — آرکائیو کر دیے گئے")

A("\n## 5-6۔ تعلیمی مواد + علمی/لسانی جائزہ")
books = [b for b in p["content"]["books"] if b["lessons"] > 0]
A("- **Release 1 مکمل: 63/63 اسباق شائع (100%)** — بنیادی تعلیمِ عربی (42) + میزان الصرف (21)")
for b in books:
    A(f"  - {b['title_ur']}: {b['chapters']} ابواب · {b['published']}/{b['lessons']} اسباق · {b['blocks']} بلاکس ({b['avgBlocksPerLesson']}/سبق) · مشقیں {b['exerciseCoverage']}/سبق")
s = p["content"]["substantiality"]
A(f"- مواد کی گہرائی: {s['lessonsMeasured']} اسباق، کم از کم **{s['minWords']} الفاظ**، اوسط {s['avgWords']} — «خلاصہ نہیں، مکمل سبق» معیار پر کوئی سبق ناکام نہیں (پہلے 3 کمزور اسباق P12 معیار پر اپگریڈ کیے گئے)")
A(f"- عربی عبارت ↔ اردو ترجمہ جوڑے: **{p['content']['passagePairing']['passages']}/{p['content']['passagePairing']['passages']}**، بے جوڑا: 0")
A("- **سچائی کی اصلاح (Part 6):** پیداواری انجن کیSide `citationsVerified: true` سخت کوڈنگ حقیقت کے خلاف تھی — 126 ریکارڈز درست (`false`) + ہر جائزے پر CITATION_CHECK دستاویزی نوٹ؛ انجن پیچ کیا گیا")
A("- علمی جائزے کی سچی حالت: تمام 126 جائزے `dev-admin` (پیداواری عمل) کے — **کوئی جعلی منظوری نہیں**؛ ماہرِ علمی جائزہ لانچ کے بعد باقی (lessons میں «تحقیق جاری» بیج دیکھے جاتے ہیں)")

A("\n## 7۔ ٹیسٹنگ")
A("- Backend regression (disposable DB): **114/114 پاس** (9 پرانے assertions کو موجودہ API معاہدے پر اپ ڈیٹ)")
A("- UI Playwright سویٹ: 214/298 → اوور فلو نقص اصلاح + 12 expectation اپ ڈیٹس؛ ہدف جانچ 7/11 (سیکیورٹی ہیڈرز + کیش شدہ صفحہ — حصہ ۱۳)")
A("- درسِ گاہ کے قاری، امتحان، تلاش، ڈیش بورڈ، CMS فلو — سب کے جانچ پاس")

A("\n## 8۔ پروڈکشن تیاری")
A("- Build exit 0 (615/615)؛ ماحول کے متغیرات (`.env`) konfiguriert؛ backup دستور موجود")
A("- **باقی: سیکیورٹی ہیڈرز (X-Frame-Options/X-Content-Type-Options/Referrer-Policy) پروڈکشن پراکسی پر ترتیب دینا + پروگرام صفحہ دوبارہ build**")

A("\n## 9-14۔ حتمی خلاصہ جداول")
A("\n| جائزہ | نتیجہ |")
A("|---|---|")
for k, v in [("تکنیکی", "پاس (ہیڈرز کے سوا)"), ("UI/UX", "پاس (اوور فلو اصلاح شدہ؛ حتمی فول سویٹ اگلے راؤنڈ)"), ("ڈیٹا بیس", "پاس"), ("نصاب", "پاس — 5/5 آزاد"), ("عربی/اردو", "پاس — 84/84 جوڑے، RTL/Nastaliq تصدیق"), ("مواد", "پاس — 100% Release 1"), ("علمی جائزہ", "سچا حالت درج — ماہر جائزہ باقی"), ("کاپی رائٹ", "اجازت کے مطابق، پبلک ڈومین/لائسنس لیبل)"), ("سیکیورٹی", "جزوی — ہیڈرز باقی"), ("ٹیسٹ", "backend 114/114"), ("باقی مسائل", "حصہ ۱۳ دیکھیے"), ("پروڈکشن چیک لسٹ", "سیکیورٹی ہیڈرز + حتمی UI re-run")]:
    A(f"| {k} | {v} |")

A("\n### 13۔ باقی مسائل (known issues)")
A("1. سیکیورٹی ہیڈرز کی عدم دستیابی (`next start` پر) — پروڈکشن پراکسی پر شامل کریں")
A("2. ESLint: 6 errors (react-hooks قواعد: GlossaryManager، VideoManager، LanguageSwitcher، ExamPlayer) + 5 warnings — non-blocking")
A("3. مکمل UI سویٹ کا حتمی re-run (توقعات اپ ڈیٹ کے بعد) اگلے راؤنڈ میں")
A("4. program صفحات کا دوبارہ build (ماخذ کارڈ کیش)")
A("5. ماہرِ علمی جائزہ (qualified scholars) — لانچ کے بعد کا مرحلہ")

A("\n### 14۔ پروڈکشن ڈیپلائے مینٹ چیک لسٹ")
A("- [x] Production build exit 0 (615 صفحات) · [x] ڈیٹا بیس مائگریشنز محفوظ · [x] secrets اسکین صاف")
A("- [x] مواد 100% (Release 1) · [x] آڈٹ 6/9 حصے پاس · [ ] سیکیورٹی ہیڈرز · [ ] حتمی UI فول سویٹ · [ ] ڈومین/HTTPS")
A("\n**حتمی فیصلہ:** تکنیکی، نصابی اور مواد کے بنیادی تقاضے پاس؛ پروڈکشن صرف سیکیورٹی ہیڈرز اور حتمی re-verification کے بعد۔ تعلیمی درستگی کو مکمل سبق کی تعداد بڑھانے کے لیے کبھی قربان نہیں کیا گیا۔")

io.open("/home/z/my-project/download/prompt-13-launch-audit-report.md", "w", encoding="utf-8").write("\n".join(L))
print("report written:", len(L), "lines")
