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
  const supportEmail = 'trendalmudun@gmail.com';
  // Treat editable copy as text. Only these fixed first-party destinations are links.
  function draw(text, english) {
    if (typeof text !== 'string' || !text.trim()) throw new Error('Missing document');
    const fragment = document.createDocumentFragment();
    const privacy = kind === 'privacy';
    let linked = false;
    for (const [index, line] of text.trim().split(/\r?\n+/).entries()) {
      const heading = privacy && /^[0-9٠-٩]+\.\s/.test(line) && line.length < 85;
      const el = document.createElement(index === 0 ? 'h1' : heading ? 'h2' : 'p');
      const chunks = line.split(supportEmail);
      el.append(chunks[0]);
      for (const chunk of chunks.slice(1)) {
        const mail = document.createElement('a');
        mail.href = 'mailto:' + supportEmail;
        mail.dir = 'ltr';
        mail.textContent = supportEmail;
        el.append(mail, chunk);
      }
      fragment.append(el);
      if (privacy && !linked && /^(?:من خارج التطبيق|Outside the app)/.test(line)) {
        const button = document.createElement('a');
        button.className = 'delete-link';
        button.href = english ? 'delete-account.html#english' : 'delete-account.html';
        button.textContent = english ? 'Request account deletion' : 'طلب حذف الحساب';
        fragment.append(button);
        linked = true;
      }
    }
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
      const arabic = draw(row[kind+'_ar'], false);
      const english = draw(row[kind+'_en'], true);
      ar.replaceChildren(arabic);
      en.replaceChildren(english);
      if (kind === 'privacy') status.hidden = true;
      else status.textContent = 'المراجعة المنشورة: '+row.revision+' | Published revision: '+row.revision;
    } catch (_) {
      status.textContent = kind === 'privacy'
        ? 'تعذر تحديث الصفحة. نعرض النسخة المحفوظة بتاريخ ٢٩ ديسمبر ٢٠٢٦. / Showing the saved 29 December 2026 copy.'
        : 'تعذر تحديث الصفحة. نعرض النسخة المحفوظة بتاريخ ٢٨ ديسمبر ٢٠٢٦. / Showing the saved 28 December 2026 copy.';
    } finally {clearTimeout(timeout);}
  }
  load();
})();

