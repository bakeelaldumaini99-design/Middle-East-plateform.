# مصدر كتب دورة CSCA (رياضيات + فيزياء)

- `content/<subject>/*.txt` — نص الكتاب (فصل لكل ملف) بصيغة نصية بسيطة: `##` درس، `def:` تعريف، `f:` قانون، `ex:` مثال، `q:` تمرين، `mcq:` سؤال اختيار.
- `parse.js` يحوّل النص إلى بيانات، `render.js` يرسم الكتاب بمحرّك الرياضيات الخاص بالمنصة، و`build.js` يطبعه PDF.

```
CSCA_INDEX=file:///path/to/csca/index.html node build.js math out.pdf
CSCA_INDEX=file:///path/to/csca/index.html node build.js physics out.pdf
```
يتطلب Playwright. أسئلة "اختبار الفصل" تُسحب تلقائيًا من بنك أسئلة المنصة.
