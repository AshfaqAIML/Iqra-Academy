# مختصر القدوری — جامع ساختی و اثاثہ audit

**تاریخ:** ٢٦ دسمبر ٢٠٢٦  
**Repository:** `AshfaqAIML/Iqra-Academy`  
**Branch:** `main`  
**دائرۂ کار:** دس TypeScript lesson modules، دس Urdu learner manuscripts، مشترک `P12LessonDef/P12Block` schema، اور دس chapter asset folders۔

## خلاصۂ نتائج

| جانچ | موجودہ نتیجہ |
|---|---:|
| منتخب درسی ابواب | ١٠ |
| TypeScript اسباق | ٤٧ |
| Markdown سبق headings | ٤٧ |
| منفرد lesson codes | ٤٧ |
| مسلسل global order | ١–٤٧، کوئی خلا یا تکرار نہیں |
| مقاصدِ تعلیم | ١٥٢ |
| عربی passages | ١٥١ |
| متصل اردو تراجم | ١٥١ |
| درست `arabicBlockOrder` positions | ١٥١/١٥١ |
| جواب شدہ مشقیں | ٤١٢ |
| Markdown میں بعینہٖ ملنے والے سوالات | ٤١٢/٤١٢ |
| Markdown میں بعینہٖ ملنے والے جوابات | ٤١٢/٤١٢ |
| Reference blocks | ١٤٥ |
| Markdown میں embedded SVG references | ٤٧ |
| موجود اور structural checks سے گزرنے والے SVG assets | ٤٧/٤٧ |
| خالی سوال یا جواب | ٠ |
| غیر منظور شدہ exercise types | ٠ |
| غیر موجود SVG references | ٠ |

**Verdict:** دسوں ابواب کے typed lesson sources، learner-facing Markdown manuscripts اور embedded diagrams ساختی طور پر باہم مربوط ہیں۔ یہ نتیجہ علمی/فقہی صحت، TypeScript compilation، database publication یا production rendering کی منظوری نہیں ہے۔

## باب وار اعداد

| باب | اسباق | عربی/اردو جوڑیاں | مشقیں | حوالہ blocks | SVGs |
|---|---:|---:|---:|---:|---:|
| ١ | ٣ | ٣ | ٣٠ | ١١ | ٣ |
| ٢ | ٥ | ٩ | ٥٠ | ٢٤ | ٥ |
| ٣ | ٥ | ١٠ | ٥٠ | ١٢ | ٥ |
| ٤ | ٥ | ١٨ | ٥٠ | ١٥ | ٥ |
| ٥ | ٥ | ١٥ | ٤٠ | ١٥ | ٥ |
| ٦ | ٤ | ٧ | ٣٢ | ٩ | ٤ |
| ٧ | ٥ | ١٢ | ٤٠ | ١٣ | ٥ |
| ٨ | ٥ | ٢١ | ٤٠ | ١٦ | ٥ |
| ٩ | ٥ | ٢٧ | ٤٠ | ١٤ | ٥ |
| ١٠ | ٥ | ٢٩ | ٤٠ | ١٦ | ٥ |
| **کل** | **٤٧** | **١٥١** | **٤١٢** | **١٤٥** | **٤٧** |

## کیا verify کیا گیا؟

### Typed sources اور lesson order

- تمام دس TypeScript modules کے lesson arrays parse کیے گئے۔
- ہر lesson کا `code` منفرد ہے؛ کل ٤٧ codes ہیں۔
- `orderIndex` مسلسل ١ سے ٤٧ تک ہے؛ کوئی خلا یا duplicate نہیں۔
- ہر lesson کا chapter number اپنے source module کے مطابق ہے۔
- ہر lesson کے Urdu title کو متعلقہ Markdown heading سے code کے ذریعے ملایا گیا؛ ٤٧/٤٧ titles match ہوئے۔
- تمام ٤٧ lessons میں learning objectives، prerequisites اور covered topics کی arrays موجود اور غیر خالی ہیں؛ ١٥٢ objectives شمار ہوئے۔
- تمام lessons میں editor note، Urdu explanation، glossary، example، summary، exercise اور reference blocks موجود ہیں۔

### عربی اور اردو متن

- ١٥١ `ARABIC_PASSAGE` blocks اور ١٥١ `URDU_TRANSLATION` blocks موجود ہیں۔
- ہر اردو ترجمہ متعلقہ عربی passage کے فوراً بعد آتا ہے۔
- تمام ١٥١ `arabicBlockOrder` values، متعلقہ عربی block کی ١-based array position سے match کرتی ہیں۔
- عربی اور اردو blocks کے متن خالی نہیں۔

### مشقیں

- دس typed sources میں ٤١٢ `EXERCISE` blocks ہیں۔
- ہر مشق میں سوال اور جواب موجود اور غیر خالی ہیں۔
- ہر exercise type مشترک `P12Block` union میں درج مجاز types میں سے ہے۔
- تمام ٤١٢ سوالات اور تمام ٤١٢ جوابات learner-facing Markdown میں بعینہٖ ملے۔
- باب وار Markdown exercise counts بھی اپنے typed source counts سے match ہوئے۔

### SVG assets اور Markdown embeds

- ہر learner manuscript میں ہر سبق کے لیے ایک متعلقہ SVG embed موجود ہے: کل ٤٧۔
- تمام ٤٧ relative paths متعلقہ `assets/chapter-XX/` فولڈر کی موجود فائلوں سے resolve ہوتے ہیں۔
- تمام SVG files کو read back کیا گیا؛ ہر فائل میں SVG root، title، description، viewBox اور کم از کم ایک diagram rectangle موجود ہے۔
- GitHub Markdown کے لیے relative image paths اور descriptive alt text محفوظ ہیں۔ Vercel renderer میں ان paths کے runtime resolution کی تصدیق اس audit کا حصہ نہیں تھی۔

## سابقہ audit کے شمار سے فرق

٢١ دسمبر ٢٠٢٦ کی تاریخی structural report میں ٣٧٦ exercises اور ١٣٠ reference blocks درج تھے۔ موجودہ `main` branch کے دس typed sources اور دس manuscripts دوبارہ شمار کرنے پر ٤١٢ exercises اور ١٤٥ reference blocks سامنے آئے۔ اس لیے اس تازہ audit کے شمار موجودہ repository snapshot کے لیے استعمال کیے جائیں؛ ٢١ دسمبر کی report کو تاریخی snapshot کے طور پر برقرار رکھا گیا ہے۔

- تاریخی رپورٹ: [AUDIT-2026-12-21-STRUCTURAL-REPORT.md](./AUDIT-2026-12-21-STRUCTURAL-REPORT.md)
- علمی و ماخذی رجسٹر: [AUDIT-2026-12-22-SCHOLARLY-AND-SOURCE-REGISTER.md](./AUDIT-2026-12-22-SCHOLARLY-AND-SOURCE-REGISTER.md)

## باقی کام — ابھی مکمل نہیں

1. **TypeScript validation:** اس audit میں website package کا TypeScript compiler، ESLint یا production build نہیں چلایا گیا۔
2. **Database publication:** Prisma seed/import، database records اور live course pages کی publication verify نہیں ہوئی۔
3. **Runtime rendering:** GitHub Markdown embeds کے relative paths درج ہیں؛ Vercel lesson renderer میں SVG/image-block support اور path resolution کا browser test باقی ہے۔
4. **Scholarly review:** تمام ١٥١ عربی passages کی منتخب مطبوعہ edition سے مکمل حرف بہ حرف آزادانہ collation اور اہلِ تخصص حنفی عالم کی آخری منظوری باقی ہے۔
5. **Hadith and references:** تمام ١٤٥ reference blocks کی آزادانہ تخریج/تحقیق اس structural audit میں نہیں کی گئی۔ اختلافی روایات، متنی variants اور شرحی نسبتوں کو متعلقہ scholarly register کے مطابق الگ جانچنا ہوگا۔
6. **Legal and historical context:** قبلِ جدید غلامی، اسیری، دارالحرب، مذہبی حیثیت اور نکاحی احکام کو تاریخی فقہی سیاق میں ہی رکھا جائے؛ اس مواد کو موجودہ قانونی مشورہ یا کسی فرد کے خلاف جبر کا جواز نہ سمجھا جائے۔

## نتیجہ

مختصر القدوری کے منتخب ابوابِ بیوع و نکاح کے لیے دس typed lesson modules، دس learner manuscripts، ٤٧ lessons، ٤١٢ جواب شدہ مشقیں، ١٥١ عربی–اردو جوڑیاں اور ٤٧ embedded SVG diagrams ساختی طور پر باہم match کرتے ہیں۔ اگلا release gate academic review، source collation، application build، database integration اور Vercel runtime rendering ہے۔

> یہ رپورٹ ساختی و content-alignment audit ہے، فقہی فتویٰ، حدیثی تخریج یا production deployment certificate نہیں۔
