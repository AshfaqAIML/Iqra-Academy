# Courses — نصابی پروگرام

The Academy runs five independent Dars-e-Nizami programme families. Each
folder below is the entry point for one family. The authoritative,
always-current curriculum lives in the platform database (managed through the
admin CMS), with its code-first source files in
[`website/prisma/content/`](../website/prisma/content).

| Folder | Programme | Duration |
|---|---|---|
| [`A-3-YEAR-DARS-E-NIZAMI/`](./A-3-YEAR-DARS-E-NIZAMI) | تین سالہ درسِ نظامی | 3 years |
| [`B-5-YEAR-DARS-E-NIZAMI/`](./B-5-YEAR-DARS-E-NIZAMI) | پانچ سالہ درسِ نظامی | 5 years |
| [`C-7-YEAR-DARS-E-NIZAMI/`](./C-7-YEAR-DARS-E-NIZAMI) | سات سالہ درسِ نظامی | 7 years |
| [`C-8-YEAR-DARS-E-NIZAMI/`](./C-8-YEAR-DARS-E-NIZAMI) | آٹھ سالہ درسِ نظامی | 8 years |
| [`D-15-YEAR-DARS-E-NIZAMI/`](./D-15-YEAR-DARS-E-NIZAMI) | پندرہ سالہ درسِ نظامی | 15 years |

Curriculum architecture:
[`CURRICULUM_ARCHITECTURE.md`](../progress-status/01-curriculum-architecture/CURRICULUM_ARCHITECTURE.md).
The 7-year and 8-year variants remain genuinely independent (different
sequencing and دورۂ حدیث placement) — never cosmetic copies.

---

## نیویگیشن — کورس سے باب کی اصل فائل تک

ہر پروگرام فولڈر اب سال وار صفحات رکھتا ہے، اور ہر کتاب جس کا درسی مواد تیار ہو چکا ہے اس کے اصل باب فائلیں (`CHAPTER-NN-….md`) موجود ہیں۔ مسلسل سلسلہ یہ ہے:

```text
courses/ → پروگرام (مثلاً A-3-YEAR-DARS-E-NIZAMI)
        → YEAR-01/README.md          (سال کے مضامین و کتب)
        → MIZAN-AS-SARF/README.md    (کتاب کے ابواب کا صفحہ)
        → CHAPTER-01-….md            (اصل باب — مکمل اسباق)
```

چار کتب کے اصل باب فائلیں حاضر ہیں — ہر باب کی فائل میں مکمل مطبوعہ اسباق شامل ہیں (اصل عربی عبارت، ساتھ ہی اردو ترجمہ، تفصیلی تشریح، جداول، اصطلاحات، مشقیں و جوابات، حوالہ جات):

| کتاب | مصنف | ابواب | مطبوعہ اسباق | مقام |
|---|---|---|---|---|
| [بنیادی تعلیمِ عربی — اکیڈمی نصابی کتاب](./A-3-YEAR-DARS-E-NIZAMI/YEAR-01/ARABIC-FOUNDATIONS/README.md) | درسِ نظامی آن لائن اکیڈمی — نصابی مجلس | ۸ | ۴۲ | A-3-YEAR…/YEAR-01 |
| [میزان الصرف](./A-3-YEAR-DARS-E-NIZAMI/YEAR-01/MIZAN-AS-SARF/README.md) | ملّا نظام الدین سہالوی (روایتی نسبت) | ۵ | ۱۸ | A-3-YEAR…/YEAR-01 |
| [نحوِ میر](./A-3-YEAR-DARS-E-NIZAMI/YEAR-01/NAHW-MIR/README.md) | میر سید شریف جرجانی | ۸ | ۳۹ | A-3-YEAR…/YEAR-01 |
| [الكافیہ فی النحو](./A-3-YEAR-DARS-E-NIZAMI/YEAR-02/AL-KAFIYA/README.md) | ابن حاجب | ۱۲ | ۱۶ | A-3-YEAR…/YEAR-02 |

یہ فائلیں اکیڈمی کے typed content sources (`website/prisma/content/`) سے پیدا ہوئی ہیں — مواد میں کوئی تخلیق نہیں ہوئی، صرف قابلِ مطالعہ عکس بنتا ہے۔ ویب ایپلیکیشن میں یہی مواد قاری کے انجن میں موجود ہے (`/ur/library/<کتاب>` · `/ur/read/<سبق کا کوڈ>`)۔
