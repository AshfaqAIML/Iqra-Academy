# فقہِ حنفی — Hanafi Fiqh

> [← سالِ سوم](../README.md) · [تین سالہ پروگرام](../../README.md)

| تفصیل | معلومات |
|---|---|
| مضمون | فقہِ حنفی |
| مقررہ متن / بنیاد | مختصر القدوری — منتخب ابوابِ بیوع و نکاح |
| سالانہ وقت | 110 گھنٹے |
| نوعیت | مقررہ متن پر مبنی تدریسی مضمون |
| حالت | ١٠ typed source modules؛ ٤٧/٤٧ lessons اور IMAGE blocks؛ ٤٧ local website SVG copies؛ ٤١٢ جواب شدہ مشقیں؛ ١٥١ عربی–اردو جوڑیاں؛ draft-only Prisma staging configured؛ GitHub Actions image/staging-safety gate: 45 checks passed / 0 failed in hosted Run #17; explicit DATABASE_URL, DRAFT-only conditional writes and block-lock safeguards verified؛ scholarly review، actual DB run، build اور Vercel runtime test باقی |

## تعارف اور مقصد

مختصر القدوری کے منتخب ابوابِ بیوع اور نکاح کا منظم مطالعہ، فقہی اصطلاحات کی پہچان، عقد کی ساخت، مسائل کی درجہ بندی اور متن سے مسئلہ اخذ کرنے کی ابتدائی مشق۔

## نصاب کی حد اور ترتیب

سال کے موجودہ خاکے میں بیوع و نکاح کے منتخب مباحث درج ہیں؛ اس لیے دوسرے ابوابِ مختصر القدوری کو بلااجازت نصاب میں شامل نہیں کیا جائے گا۔

## ماخذ اور علمی امانت

- بنیادی آن لائن متن/فہرست: [مختصر القدوري](https://rosettalibrary.com/works/mukhtasar-al-quduri)
- یہ تدریسی تقسیم متن کے منتخب مباحث کو دس قابلِ تدریس ابواب میں مرتب کرتی ہے؛ یہ دعویٰ نہیں کہ مصنف نے عین یہی دس ابواب بنائے ہیں۔
- رضاعت، طلاق، ایلاء، ظہار اور نفقات مختصر القدوری میں الگ کتابوں کے طور پر آتے ہیں؛ موجودہ سالانہ خاکے میں انہیں مستقل نصاب نہیں بنایا گیا۔
- قدیم فقہی متن میں مذکور تاریخی سماجی احکام کو ان کے زمانے اور فقہی سیاق میں پڑھایا جائے گا؛ انہیں خودکار طور پر عصرِ حاضر کے قانونی یا عملی مشورے کے طور پر پیش نہیں کیا جائے گا۔
- مذہبی و فقہی مواد کی اشاعت سے پہلے اہلِ تخصص حنفی عالم کا علمی جائزہ ضروری ہے۔

## تازہ جامع ساختی audit — ۲۶ دسمبر ۲۰۲۶

[مکمل audit report](./AUDIT-2026-12-26-COMPLETE-COURSE-STRUCTURAL-AUDIT.md)

دسوں typed sources اور دسوں Markdown manuscripts کا دوبارہ مقابلہ کیا گیا: ٤٧/٤٧ lesson codes، titles اور مسلسل order indexes؛ ٤١٢/٤١٢ سوالات اور جوابات؛ ١٥١/١٥١ متصل عربی–اردو جوڑیاں؛ ١٤٥ reference blocks؛ اور ٤٧/٤٧ embedded SVG assets۔ تمام SVG files میں root، title، description، viewBox اور diagram shapes موجود ہیں۔ یہ ساختی alignment audit ہے، علمی صحت، TypeScript build یا database publication کی منظوری نہیں۔

٢١ دسمبر کی [پہلی structural report](./AUDIT-2026-12-21-STRUCTURAL-REPORT.md) تاریخی snapshot ہے؛ موجودہ repository کے لیے تازہ شمار ٤١٢ مشقیں اور ١٤٥ reference blocks ہیں۔

## Website integration audit — ٢٦ دسمبر ٢٠٢٦

[Website اور Prisma integration report](./AUDIT-2026-12-26-WEBSITE-INTEGRATION-REPORT.md)

تمام ٤٧ diagrams اب `website/public/courses/mukhtasar-al-quduri/` میں static copies کے طور پر موجود ہیں؛ ہر typed Quduri lesson میں ایک مقامی `IMAGE` block شامل ہے۔ Prisma lesson runner اب Year-03 کے Quduri اور Shashi مواد کو DRAFT میں stage کرتا ہے؛ scholarly approval کے بغیر خودکار publication نہیں ہوتی۔ Live database execution، TypeScript/Next.js build اور browser-level Vercel rendering ابھی باقی ہیں۔ اب `website/scripts/verify-quduri-image-integration.ts` اور `npm run verify:quduri-images` بھی شامل ہیں؛ یہ اصل typed modules، CMS Zod schema، ٤٧/٤٧ assets اور reader/editor wiring کی database-independent جانچ کرتے ہیں۔ اس verifier کا مقامی execution ابھی باقی ہے۔

## ابتدائی علمی و ماخذی audit — باب ۱ (۲۲ دسمبر ۲۰۲۶)

باب ۱ کے تین بنیادی عربی اقتباسات اسلام آرکائیو کی مطبوعہ موافق ترقیم والی ڈیجیٹل نقل، ص ٧٨، اور Rosetta Library کے متن سے مقابل کیے گئے۔ فتح القدير (٦:٢٤٩–٢٥٢) اور بدائع الصنائع (٥:١٣٣) کی روشنی میں «بلفظ الماضي» کو واحد جائز صیغہ قرار دینے اور قبول/تعاطی کو خلط کرنے والی تعبیرات درست کی گئیں۔ خیارِ عیب اور خیارِ رؤیت کے ذکر کو تمام خیارات کی جامع فہرست نہیں کہا گیا؛ خیارِ شرط کا مستقل باب بھی درج کیا گیا۔ یہ جزوی ماخذی audit ہے، مکمل تخصصی حنفی توثیق نہیں؛ تفصیل [مرکزی علمی و حوالہ جاتی رجسٹر](./AUDIT-2026-12-22-SCHOLARLY-AND-SOURCE-REGISTER.md) میں ہے۔

## ابتدائی علمی و ماخذی audit — باب ۲ (۲۲ دسمبر ۲۰۲۶)

باب ۲ کے نو بنیادی عربی اقتباسات IslamBook/Rosetta اور ایک searchable PDF edition سے مقابل کیے گئے؛ PDF extracted text میں مطبوعہ ص ١٤٧–١٤٨ کے markers موجود ہیں۔ الجوهرة النيرة سے مطلق ثمن اور ثمن کے اطلاق، مؤجل ثمن، مجازفہ کی ربوی قید، مستحکم برتن/پتھر اور اختلافِ قفیز کی وضاحت شامل کی گئی۔ التصحيح والترجيح کے حاشیے کی ترجیح اور نسخہ جاتی نقلِ فتویٰ دونوں درج کی گئیں۔ اصل page images کا بصری معائنہ اور specialist review باقی ہے؛ تفصیل [مرکزی علمی و حوالہ جاتی رجسٹر](./AUDIT-2026-12-22-SCHOLARLY-AND-SOURCE-REGISTER.md) میں ہے۔

## ابتدائی علمی و ماخذی audit — باب ۳ (۲۲ دسمبر ۲۰۲۶)

باب ۳ کے دس بنیادی عربی اقتباسات دار الكتب العلمية کے دستیاب scan کے مطبوعہ صفحہ ٧٩ سے بصری طور پر ملائے گئے؛ صفحہ ٨٠ پر «باب خيار الشرط» شروع ہوتا ہے۔ العناية شرح الهداية سے پھل کی بیع کے لیے پہلے ظہور اور موجودہ/آئندہ انتفاع کی قید، نیز شرطِ ترکِ ثمرہ کے اختلافی پہلو شامل کیے گئے؛ شرح مشكلات القدوري سے ایک صاع/ایک رَطل کے قلیل استثناء اور گندم کے قدرتی غلاف کی تفصیل لی گئی؛ البناية شرح الهداية سے ناقد الثمن کی اجرت کے منقول اختلاف اور ترجیح کو الگ نسبت دی گئی۔ مطبوعہ scan کے مطابق «دخل في البيع» اور «فإذا دفع الثمن» کی دو نقلیں بھی درست ہوئیں۔ شرح میں بیہقی کی ایک روایت کا حوالہ موجود ہے مگر «فإن ثبت الخبر» کے الفاظ کی وجہ سے اس کی مستقل تخریج/درجہ بندی باقی ہے۔ یہ باب PARTIALLY VERIFIED ہے؛ اہلِ تخصص کی منظوری اور database publication ابھی نہیں ہوئی۔ تفصیل [مرکزی علمی و حوالہ جاتی رجسٹر](./AUDIT-2026-12-22-SCHOLARLY-AND-SOURCE-REGISTER.md) میں ہے۔

## تیار شدہ درسی مسودے
- **باب ۱۰ — پانچ اسباق:** [مکمل اردو مسودہ](./CHAPTER-10-NIKAH-SELECTED-ISSUES-REVISION-LESSONS.md)۔
- [باب کا خاکہ](./CHAPTER-10-NIKAH-SELECTED-ISSUES-REVISION.md) · Typed lesson source: [`website/prisma/content/year03-mukhtasar-quduri-lessons-ch10.ts`](../../../../website/prisma/content/year03-mukhtasar-quduri-lessons-ch10.ts)۔
- حیثیت: پانچ typed lessons، ١٥ مقاصدِ تعلیم، ٤٠ مشقیں، ٢٩ عربی/اردو جوڑیاں، ١٦ حوالہ جاتی بلاکس؛ ساختی و schema verification مکمل۔ مطبوعہ متن کی مکمل حرف بہ حرف collation، فقہی review، TypeScript build اور database publication باقی۔ [مرکزی علمی آڈٹ رجسٹر](./AUDIT-2026-12-22-SCHOLARLY-AND-SOURCE-REGISTER.md)۔
- **باب ۹ — پانچ اسباق:** [مکمل اردو مسودہ](./CHAPTER-09-MAHR-MAHR-MITHL-AND-CONDITIONS-LESSONS.md)۔
- [باب کا خاکہ](./CHAPTER-09-MAHR-MAHR-MITHL-AND-CONDITIONS.md) · Typed lesson source: [`website/prisma/content/year03-mukhtasar-quduri-lessons-ch9.ts`](../../../../website/prisma/content/year03-mukhtasar-quduri-lessons-ch9.ts)۔
- حیثیت: ٥ typed lessons، ١٥ learning objectives، ٤٠ مشقیں، ٢٧ عربی/اردو جوڑیاں، ١٤ حوالہ جاتی بلاکس؛ ساختی و schema verification مکمل۔ حدیثی تخریج، مطبوعہ متن کی آزادانہ collation، اہلِ تخصص کی نظرِ ثانی اور database publication باقی۔ [مرکزی علمی آڈٹ رجسٹر](./AUDIT-2026-12-22-SCHOLARLY-AND-SOURCE-REGISTER.md)۔
- **باب ۸ — پانچ اسباق:** [مکمل اردو مسودہ](./CHAPTER-08-WILAYAH-CONSENT-KAFAAHA-LESSONS.md)۔
- Typed lesson source: [`website/prisma/content/year03-mukhtasar-quduri-lessons-ch8.ts`](../../../../website/prisma/content/year03-mukhtasar-quduri-lessons-ch8.ts)۔
- حیثیت: پانچ typed lessons، ۱۵ مقاصدِ تعلیم، ۴۰ مشقیں، ۲۱ عربی/اردو جوڑیاں، ۱۶ حوالہ جاتی بلاکس؛ ساختی تصدیق مکمل۔ مطبوعہ متن کی آزادانہ حرف بہ حرف تحقیق، فقہی نظرِ ثانی اور database publication باقی۔
- Typed lesson source: [`website/prisma/content/year03-mukhtasar-quduri-lessons-ch8.ts`](../../../../website/prisma/content/year03-mukhtasar-quduri-lessons-ch8.ts)。

- **باب ۷ — پانچ اسباق:** [مکمل اردو مسودہ](./CHAPTER-07-PROHIBITED-DEGREES-AND-COMBINATION-LESSONS.md)۔
- Typed lesson source: [`website/prisma/content/year03-mukhtasar-quduri-lessons-ch7.ts`](../../../../website/prisma/content/year03-mukhtasar-quduri-lessons-ch7.ts)۔
- حیثیت: source manuscript تیار؛ scholarly review اور database publication باقی۔
- **باب ۶ — چار اسباق:** [مکمل اردو مسودہ](./CHAPTER-06-NIKAH-CONTRACT-FORMULA-WITNESSES-LESSONS.md)۔
- Typed lesson source: [`website/prisma/content/year03-mukhtasar-quduri-lessons-ch6.ts`](../../../../website/prisma/content/year03-mukhtasar-quduri-lessons-ch6.ts)۔
- حیثیت: source manuscript تیار؛ scholarly review اور database publication باقی۔
- **باب ۵ — پانچ اسباق:** [مکمل اردو مسودہ](./CHAPTER-05-FASID-BATIL-AND-PROHIBITED-SALES-LESSONS.md)۔
- Typed lesson source: [`website/prisma/content/year03-mukhtasar-quduri-lessons-ch5.ts`](../../../../website/prisma/content/year03-mukhtasar-quduri-lessons-ch5.ts)۔
- حیثیت: source manuscript تیار؛ scholarly review اور database publication باقی۔
- **باب ۴ — پانچ اسباق، ٥٠ جواب شدہ مشقیں:** [مفصل اردو درسی مواد](./CHAPTER-04-KHIYAR-DEFECT-RESCISSION-LESSONS.md) · [باب کا خاکہ](./CHAPTER-04-KHIYAR-DEFECT-RESCISSION.md)۔
- Typed lesson source: [`website/prisma/content/year03-mukhtasar-quduri-lessons-ch4.ts`](../../../../website/prisma/content/year03-mukhtasar-quduri-lessons-ch4.ts)۔
- حیثیت: ہر سبق میں فقہی تطبیق، حل شدہ صورتیں اور ١٠ مشقیں؛ باب کا جامع خلاصہ انگریزی میں۔ مطبوعہ ص ٨٠–٨٢ کے scans کا معائنہ؛ ص ٨٢ میں «فله/فليس له» اختلاف برقرار اور حتمی ترجیح pending۔ [مرکزی علمی رجسٹر](./AUDIT-2026-12-22-SCHOLARLY-AND-SOURCE-REGISTER.md)۔
- **باب ۳ — پانچ اسباق:** [مکمل اردو مسودہ](./CHAPTER-03-SALE-APPURTENANCES-FRUIT-AND-DELIVERY-LESSONS.md)۔
- Typed lesson source: [`website/prisma/content/year03-mukhtasar-quduri-lessons-ch3.ts`](../../../../website/prisma/content/year03-mukhtasar-quduri-lessons-ch3.ts)۔
- حیثیت: پانچوں اسباق میں مزید فقہی تطبیق اور حل شدہ صورتیں شامل؛ ٥٠ جواب شدہ مشقیں typed source سے ہم آہنگ؛ باب کا جامع خلاصہ انگریزی میں۔ scan-based print verification برقرار؛ مکمل تخصصی review، حدیثی تخریج، دوسری edition سے collation اور database publication باقی۔ [مرکزی علمی رجسٹر](./AUDIT-2026-12-22-SCHOLARLY-AND-SOURCE-REGISTER.md)۔
- **باب ۲ — پانچ اسباق:** [مکمل اردو مسودہ](./CHAPTER-02-SALE-PRICE-SUBJECT-MAALUMIYAT-LESSONS.md)۔
- Typed lesson source: [`website/prisma/content/year03-mukhtasar-quduri-lessons-ch2.ts`](../../../../website/prisma/content/year03-mukhtasar-quduri-lessons-ch2.ts)۔
- حیثیت: پانچوں اسباق کو مفصل اردو شرح، اضافی فقہی توضیحات، عملی مثالوں اور ٥٠ جواب شدہ مشقوں کے ساتھ وسعت دی گئی؛ باب کا جامع خلاصہ انگریزی میں۔ الجوهرة النيرة سے مؤجل ثمن، رائج نقد، ربوی مجازفہ، مستحکم ظرف، اختلافِ قفیز اور کمی/زیادتی کی تین الگ صورتیں واضح کی گئیں۔ searchable PDF کے مطبوعہ page markers ص ١٤٧–١٤٨ موجود ہیں مگر اصل page images، مکمل edition collation، specialist review اور database production باقی۔ [مرکزی علمی رجسٹر](./AUDIT-2026-12-22-SCHOLARLY-AND-SOURCE-REGISTER.md)۔

- **باب ۱ — تین اسباق:** [مکمل اردو مسودہ](./CHAPTER-01-SALE-CONTRACT-IJAB-QABUL-LESSONS.md)۔
- Typed lesson source: [`website/prisma/content/year03-mukhtasar-quduri-lessons-ch1.ts`](../../../../website/prisma/content/year03-mukhtasar-quduri-lessons-ch1.ts)۔
- حیثیت: تینوں اردو اسباق میں اضافی فقہی تشریح، عملی مثالیں اور نئی مشقیں شامل؛ باب کا جامع خلاصہ انگریزی میں۔ فتح القدير (٦:٢٤٩–٢٥٦) اور بدائع الصنائع (٥:١٣٣–١٣٤) سے خيار القبول، تعاطی، صیغوں اور لزوم کی توضیح درج؛ اصل صفحہ image کا بصری معائنہ، مکمل فقہی source audit، اہلِ تخصص کی نظرِ ثانی اور database publication باقی۔ [باب ۱ کا علمی رجسٹر](./AUDIT-2026-12-22-SCHOLARLY-AND-SOURCE-REGISTER.md)۔

## باب وار فہرست

| باب | عنوان | خاکہ |
|---|---|---|
| 01 | بیع کا تعارف، عقد اور ایجاب و قبول | [باب کا خاکہ](./CHAPTER-01-SALE-CONTRACT-IJAB-QABUL.md) |
| 02 | مبیع، ثمن اور معلومیت کی شرائط | [باب کا خاکہ](./CHAPTER-02-SALE-PRICE-SUBJECT-MAALUMIYAT.md) |
| 03 | مبیع کے توابع، پھل کی فروخت اور تسلیم کے مسائل | [باب کا خاکہ](./CHAPTER-03-SALE-APPURTENANCES-FRUIT-AND-DELIVERY.md) |
| 04 | خیار، عیب اور فسخِ بیع | [باب کا خاکہ](./CHAPTER-04-KHIYAR-DEFECT-RESCISSION.md) |
| 05 | بیعِ فاسد، باطل اور ممنوع صورتیں | [باب کا خاکہ](./CHAPTER-05-FASID-BATIL-AND-PROHIBITED-SALES.md) |
| 06 | نکاح کا عقد، صیغہ اور گواہی | [باب کا خاکہ](./CHAPTER-06-NIKAH-CONTRACT-FORMULA-WITNESSES.md) |
| 07 | محرماتِ نکاح اور جمع بین النساء کے احکام | [باب کا خاکہ](./CHAPTER-07-PROHIBITED-DEGREES-AND-COMBINATION.md) |
| 08 | ولایت، رضامندی اور کفائت | [مکمل مسودہ](./CHAPTER-08-WILAYAH-CONSENT-KAFAAHA-LESSONS.md) · [باب کا خاکہ](./CHAPTER-08-WILAYAH-CONSENT-KAFAAHA.md) |
| 09 | مہر، مہرِ مثل اور عقد کی مالی شرائط | [مکمل مسودہ](./CHAPTER-09-MAHR-MAHR-MITHL-AND-CONDITIONS-LESSONS.md) · [باب کا خاکہ](./CHAPTER-09-MAHR-MAHR-MITHL-AND-CONDITIONS.md) |
| 10 | کتاب النکاح کے متفرق مسائل اور جامع مراجعہ | [مکمل مسودہ](./CHAPTER-10-NIKAH-SELECTED-ISSUES-REVISION-LESSONS.md) · [باب کا خاکہ](./CHAPTER-10-NIKAH-SELECTED-ISSUES-REVISION.md) |

## تدریسی و امتحانی طریقہ

- ہر باب میں اصل متن/منظور شدہ مواد، اردو وضاحت، اصطلاحات، مثالیں، مشق اور اعادہ شامل ہوگا۔
- باب وار جانچ میں فہمِ عبارت، اصطلاحات، مختصر و تفصیلی سوالات اور اطلاقی مشقیں شامل ہوں گی۔
- سالانہ جانچ 110 گھنٹوں کے مقررہ وقت اور منظور شدہ باب وار مواد کے مطابق مرتب ہوگی۔

## اشاعت سے پہلے لازم امور

- [ ] منتخب مطبوعہ ایڈیشن کے ساتھ تمام متعلقہ عربی passages کی آخری حرف بہ حرف collation۔
- [ ] تمام قرآنی، حدیثی، فقہی اور شرحی حوالوں کی آزادانہ جانچ اور اختلافی نسبتوں کی توثیق۔
- [ ] متعلقہ مضمون کے اہلِ تخصص حنفی عالم سے علمی نظرِ ثانی۔
- [ ] TypeScript/ESLint اور production build کی کامیاب verification۔
- [ ] Prisma seed/import اور database publication کی تصدیق۔
- [ ] Vercel lesson renderer میں SVG relative paths اور تمام diagram embeds کا browser-level test۔

> ساختی audit مکمل ہے؛ اسے فقہی توثیق، database publication یا live production deployment نہ سمجھا جائے۔
