# ترجمات Claude (غير رسمية)

ما لا توجد له ترجمة منشورة ترجمه Claude بطلب صاحب التطبيق (ديسمبر ٢٠٢٦)، ويظهر في الواجهة بتنبيه أنه ترجمة ذكاء اصطناعي:

- فوائد «المختصر» (التدبرات) بالإنجليزية والأردية: الأصل `fawaid_ar.json` (الفوائد الفريدة بترتيب ظهورها في `static/data/tadabbur.json`)، والترجمة `fawaid_<لغة>.txt`.
- «تدبر خاص» بالإنجليزية والإندونيسية: الأصل `static/data/tadabbur_x.json` (العنصر رقم i من `items`)، والترجمة `tdx_<لغة>.txt`.

صيغة ملفات الترجمة: سطر لكل عنصر `رقم|النص` (والسطر الجديد داخل النص يُكتب `\n`). العنصر الناقص يظهر بالعربية.
بعد أي تعديل: `python3 scripts/ai_tr/build.py` يكتب `static/data/tad/{en,ur}.json` و`static/data/tdx/{en,id}.json`.
لعرض دفعة من الأصل للترجمة: `python3 scripts/ai_tr/show.py fawaid 0 100` أو `python3 scripts/ai_tr/show.py tdx 0 80`.
