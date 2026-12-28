/* The editable source lives in Supabase (trend_free_legal_documents, row 1).
   This key is the public publishable client key, never a privileged key. */
(function () {
  'use strict';
  const status = document.getElementById('legal-status');
  const ar = document.getElementById('legal-ar');
  const en = document.getElementById('legal-en');
  const kind = document.documentElement.dataset.legalKind;
  if (!status || !ar || !en || !['terms','privacy'].includes(kind)) return;
  const api = 'https://qoaaolcnooixigtaoans.supabase.co/rest/v1/trend_free_legal_documents';
  const key = "sb_publishable_AwcmXmJbljgGIpXLKLjoeA_2mTPn_3_";
  function draw(text) {
    if (typeof text !== 'string' || !text.trim()) throw new Error('Missing document');
    const fragment = document.createDocumentFragment();
    text.trim().split(/\n+/).forEach((line, index) => {
      const el = document.createElement(index === 0 ? 'h1' : 'p');
      el.textContent = line;
      fragment.append(el);
    });
    return fragment;
  }
  async function load() {
    const params = new URLSearchParams({id:'eq.1',select:'revision,updated_at,'+kind+'_ar,'+kind+'_en'});
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch(api+'?'+params.toString(), {
        headers:{apikey:key,Accept:'application/json'},
        cache:'no-store',signal:controller.signal
      });
      if (!response.ok) throw new Error('Unavailable');
      const rows = await response.json();
      if (!Array.isArray(rows) || rows.length !== 1 || !Number.isSafeInteger(rows[0].revision) || rows[0].revision < 1) throw new Error('Invalid document revision');
      const row = rows[0];
      const arabic = draw(row[kind+'_ar']);
      const english = draw(row[kind+'_en']);
      ar.replaceChildren(arabic);
      en.replaceChildren(english);
      status.textContent = 'المراجعة المنشورة: '+row.revision+' | Published revision: '+row.revision;
    } catch (_) {
      status.textContent = 'تعذر جلب أحدث نسخة. المعروض نسخة محفوظة بتاريخ ٢٨ ديسمبر ٢٠٢٦. / Could not load the latest version; showing the saved 28 December 2026 copy.';
    } finally {clearTimeout(timeout);}
  }
  load();
})();

