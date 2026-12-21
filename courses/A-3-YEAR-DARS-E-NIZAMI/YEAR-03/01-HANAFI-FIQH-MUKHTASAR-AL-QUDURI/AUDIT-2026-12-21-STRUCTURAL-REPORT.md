# فقہِ حنفی — مختصر القدوری کے منتخب ابواب
## ساختی audit رپورٹ

**تاریخ:** ۲۱ دسمبر ۲۰۲۶  
**Repository:** `AshfaqAIML/Iqra-Academy`  
**Branch:** `main`  
**دائرۂ کار:** دس typed TypeScript lesson modules، ان کے دس Urdu lesson manuscripts، shared lesson schema، اور متعلقہ subject/year indexes۔

## خلاصۂ نتائج

| جانچ | نتیجہ |
|---|---:|
| درسی ابواب | ۱۰ |
| typed اسباق | ۴۷ |
| manuscript سبق headings | ۴۷ |
| منفرد lesson codes | ۴۷ |
| مسلسل order indexes | ۱–۴۷، کوئی خلا یا تکرار نہیں |
| مشقیں | ۳۷۶ |
| عربی اقتباسات | ۱۵۱ |
| ان کے متصل اردو تراجم | ۱۵۱ |
| reference blocks | ۱۳۰ |
| باب ۹ میں schema کے خلاف exercise values | ۳؛ درست کر دیے گئے |
| placeholder markers (`TODO`, `TBD`, `${...}`) | صفر |

## باب وار ترتیب

| باب | اسباق | order indexes |
|---|---:|---|
| ۱ | ۳ | ۱–۳ |
| ۲ | ۵ | ۴–۸ |
| ۳ | ۵ | ۹–۱۳ |
| ۴ | ۵ | ۱۴–۱۸ |
| ۵ | ۵ | ۱۹–۲۳ |
| ۶ | ۴ | ۲۴–۲۷ |
| ۷ | ۵ | ۲۸–۳۲ |
| ۸ | ۵ | ۳۳–۳۷ |
| ۹ | ۵ | ۳۸–۴۲ |
| ۱۰ | ۵ | ۴۳–۴۷ |

## کیا جانچا گیا؟

- ہر باب کے TypeScript array کو پڑھ کر lesson count، code uniqueness، chapter assignment اور global order sequence ملائی گئی۔
- ہر TypeScript lesson title کو متعلقہ Urdu manuscript کے `سبق` heading سے ملایا گیا؛ تمام ۴۷ عنوانات برابر ملے۔
- تمام lessons میں learning objectives، prerequisites، covered topics، exercise، summary، glossary اور reference block کی موجودگی دیکھی گئی۔
- ہر `ARABIC_PASSAGE` کے فوراً بعد اسی lesson میں `URDU_TRANSLATION` block ہونا، اور passage/translation کا متن خالی نہ ہونا چیک کیا گیا۔ `arabicBlockOrder` کو متعلقہ عربی block کی 1-based position کے مطابق جانچا گیا۔
- exercise types کو `website/prisma/content/prompt12-lessons.ts` میں درج مشترک `P12Block` schema سے ملایا گیا۔
- باب ۹ میں تین `COMPARISON` values schema میں موجود نہیں تھیں۔ تقابلی نوعیت کے سوالات کو `DETAILED_QUESTION` میں تبدیل کیا گیا؛ سوال اور جواب کا متن برقرار رکھا گیا۔
- متعلقہ subject اور Year 03 README کے شمار و status کو تازہ کیا گیا۔

## حدود اور باقی کام

یہ **ساختی اور schema audit** ہے؛ اسے فقہی یا حدیثی مواد کی صحت کا فیصلہ نہ سمجھا جائے۔ اس audit نے تمام ۱۵۱ عربی اقتباسات کو منتخب مطبوعہ نسخے کے ساتھ حرف بہ حرف collate نہیں کیا، نہ تمام ۱۳۰ حوالوں کی علمی صحت کی آزادانہ توثیق کی۔ اختلافی فقہی نسبتیں، روایت/حوالہ، ترجمے کی صحت اور مطبوعہ edition/page references اہلِ تخصص حنفی عالم اور اصل نسخے سے الگ جانچنے باقی ہیں۔

Database seeding/publication، ویب ایپ کا مکمل build، runtime rendering اور production deployment اس audit میں نہیں چلائے گئے۔ اس لیے ان کی کامیابی کا دعویٰ نہیں کیا جا رہا۔ باب ۴ کے flagged نسخہ جاتی فرق اور README میں درج دیگر printed-edition verification tasks بھی برقرار ہیں۔

## نتیجہ

تمام دس ابواب کے source lesson counts اور manuscript headings باہم مطابقت رکھتے ہیں؛ global lesson order مسلسل ہے؛ عربی/اردو block pairing ساختی طور پر درست ہے؛ اور باب ۹ کی تین exercise-type خلاف ورزیاں مشترک schema کے مطابق درست کی گئی ہیں۔ علمی نظرِ ثانی اور database publication ابھی باقی ہیں۔
