'use strict';
(() => {
  const API_KEY = 'gemini_api_key';
  const HISTORY_KEY = 'affiliate_studio_history_v4';
  const presets = {
    hijab: { niche: 'Fashion & Hijab', product: 'Hijab instan jersey premium', features: 'Bahan terasa adem, model praktis sekali pakai, menutup dada. Sesuaikan klaim dengan detail produk sebenarnya.', audience: 'Hijabers harian, pekerja, dan mahasiswa', duration: '15 detik', tone: 'Review jujur' },
    worksheet: { niche: 'Digital Products & Worksheets', product: 'Printable worksheet edukasi anak', features: 'File PDF berisi lembar aktivitas anak; cek jumlah halaman, rentang usia, dan isi produk sebelum menyebutkannya.', audience: 'Orang tua dan pendamping belajar anak', duration: '30 detik', tone: 'Edukasi / tutorial' },
    celana: { niche: 'Menswear', product: 'Celana chino pria stretch', features: 'Tampilkan bahan, ukuran, detail jahitan, dan cara memilih size sesuai informasi penjual.', audience: 'Pria dewasa muda, pekerja, dan mahasiswa', duration: '30 detik', tone: 'Review jujur' },
    tanaman: { niche: 'Gardening & Lifestyle', product: 'Perlengkapan perawatan tanaman', features: 'Jelaskan cara pakai sesuai label produk. Jangan membuat klaim hasil pasti atau klaim bebas bahan tertentu tanpa bukti.', audience: 'Pemula dan penghobi tanaman hias', duration: '30 detik', tone: 'Edukasi / tutorial' },
    template: { niche: 'Social Media Templates & Design', product: 'Template desain media sosial editable', features: 'Tunjukkan contoh template, cara mengedit, format file, dan aplikasi yang benar-benar didukung.', audience: 'Pebisnis kecil, kreator, dan admin media sosial', duration: '30 detik', tone: 'Storytelling' }
  };
  let currentResult = null;
  const $ = (id) => document.getElementById(id);

  function notify(message) {
    const toast = $('toast');
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(notify.timer);
    notify.timer = setTimeout(() => toast.classList.remove('show'), 2800);
  }

  function updateApiStatus() {
    let configured = false;
    try { configured = Boolean(sessionStorage.getItem(API_KEY)); } catch { /* Storage may be disabled. */ }
    const label = configured ? 'Gemini AI siap' : 'Atur Gemini AI';
    $('api-status-label').textContent = label;
    $('studio-key-label').textContent = configured ? 'API key tersimpan di browser' : 'Hubungkan Gemini AI';
  }

  function openModal() {
    try { $('api-key-input').value = sessionStorage.getItem(API_KEY) || ''; } catch { $('api-key-input').value = ''; }
    $('api-modal').hidden = false;
    $('api-key-input').focus();
  }
  function closeModal() { $('api-modal').hidden = true; }

  function getBrief() {
    return {
      niche: $('studio-niche').value,
      product: $('studio-product').value.trim(),
      features: $('studio-features').value.trim(),
      audience: $('studio-audience').value.trim(),
      duration: $('studio-duration').value,
      tone: $('studio-tone').value,
      trend: $('studio-trend').value.trim(),
      disclosure: $('studio-disclosure').checked
    };
  }

  function promptFor(brief) {
    return `Anda adalah strategist konten TikTok berbahasa Indonesia. Buat paket konten affiliate yang orisinal, natural, spesifik, mudah direkam, dan mengikuti brief. Jangan mengarang harga, diskon, stok, testimoni, hasil pasti, statistik, tren aktual, atau klaim kesehatan. Gunakan hanya fakta produk yang disediakan. Jika referensi tren/audio ada, anggap belum diverifikasi dan jangan menyalin lirik, dialog, atau karya berhak cipta. ${brief.disclosure ? 'Sertakan pengungkapan promosi/affiliate secara singkat dan natural.' : 'Jangan menambahkan disclosure kecuali diperlukan oleh aturan yang berlaku.'}

BRIEF
Niche: ${brief.niche}
Produk: ${brief.product}
Fakta yang diketahui: ${brief.features}
Audiens: ${brief.audience}
Durasi: ${brief.duration}
Gaya: ${brief.tone}
Referensi tren dari pengguna (belum diverifikasi): ${brief.trend || 'tidak ada'}

Kembalikan hanya JSON valid tanpa markdown. Semua nilai berbahasa Indonesia, kecuali ai_video_prompt boleh bahasa Inggris. Gunakan skema:
{"trend_angle":"sudut kreatif dan catatan verifikasi bila relevan","content_ideas":["3 konsep berbeda"],"hooks":["5 hook singkat tanpa klaim palsu"],"script_scenes":[{"time":"00:00-00:03","visual":"arahan visual vertikal 9:16","audio_vo":"dialog/voiceover","text_on_screen":"teks layar"}],"shot_list":["daftar shot praktis"],"caption":"caption dengan CTA","hashtags":["3-5 hashtag relevan"],"comment_cta":"ajakan komentar yang natural","ai_video_prompt":"prompt visual generatif vertikal tanpa teks/logo palsu","editing_tips":["3 tips editing dan audio"],"ab_test":{"opening_a":"variasi A","opening_b":"variasi B","metric":"metrik sederhana untuk dibandingkan"},"posting_checklist":["cek fakta, disclosure, hak audio, dan detail produk"]}
Pastikan jumlah adegan dan panjang VO sesuai durasi. Jangan menyatakan sesuatu sedang viral tanpa bukti.`;
  }

  function normalize(result) {
    const arr = (value) => Array.isArray(value) ? value.map((item) => String(item ?? '')) : [];
    const scenes = Array.isArray(result.script_scenes) ? result.script_scenes.map((scene) => ({
      time: String(scene?.time ?? ''), visual: String(scene?.visual ?? ''), audio_vo: String(scene?.audio_vo ?? ''), text_on_screen: String(scene?.text_on_screen ?? '')
    })) : [];
    return {
      trend_angle: String(result.trend_angle ?? ''), content_ideas: arr(result.content_ideas), hooks: arr(result.hooks), script_scenes: scenes,
      shot_list: arr(result.shot_list), caption: String(result.caption ?? ''), hashtags: arr(result.hashtags), comment_cta: String(result.comment_cta ?? ''),
      ai_video_prompt: String(result.ai_video_prompt ?? ''), editing_tips: arr(result.editing_tips),
      ab_test: { opening_a: String(result.ab_test?.opening_a ?? ''), opening_b: String(result.ab_test?.opening_b ?? ''), metric: String(result.ab_test?.metric ?? '') },
      posting_checklist: arr(result.posting_checklist)
    };
  }

  function setState(state, message = '') {
    $('studio-placeholder').hidden = state !== 'placeholder';
    $('studio-loading').hidden = state !== 'loading';
    $('studio-error').hidden = state !== 'error';
    $('studio-result').hidden = state !== 'result';
    $('studio-actions').hidden = state !== 'result';
    if (state === 'error') $('studio-error').textContent = message;
  }

  function addCard(container, title, content, asList = false) {
    if (!content || (Array.isArray(content) && content.length === 0)) return;
    const card = document.createElement('section');
    card.className = 'result-card';
    const heading = document.createElement('h3');
    heading.className = 'result-title';
    heading.textContent = title;
    card.append(heading);
    if (asList) {
      const list = document.createElement('ul');
      list.className = 'result-list';
      content.forEach((value) => { const item = document.createElement('li'); item.textContent = value; list.append(item); });
      card.append(list);
    } else {
      const paragraph = document.createElement('p');
      paragraph.className = 'result-copy';
      paragraph.textContent = content;
      card.append(paragraph);
    }
    container.append(card);
  }

  function renderResult(result) {
    const container = $('studio-result');
    container.replaceChildren();
    addCard(container, 'Sudut tren & format', result.trend_angle);
    addCard(container, 'Ide konten', result.content_ideas, true);
    addCard(container, 'Hook pembuka', result.hooks, true);
    if (result.script_scenes.length) {
      const card = document.createElement('section'); card.className = 'result-card';
      const heading = document.createElement('h3'); heading.className = 'result-title'; heading.textContent = 'Skrip adegan'; card.append(heading);
      result.script_scenes.forEach((scene, index) => {
        const article = document.createElement('article'); article.className = 'result-scene';
        const time = document.createElement('strong'); time.textContent = `ADEGAN ${index + 1} · ${scene.time}`; article.append(time);
        [['VISUAL', scene.visual], ['VOICEOVER', scene.audio_vo], ['TEKS LAYAR', scene.text_on_screen]].forEach(([label, value]) => {
          const p = document.createElement('p'); const b = document.createElement('b'); b.textContent = label; p.append(b, document.createElement('br'), document.createTextNode(value)); article.append(p);
        });
        card.append(article);
      });
      container.append(card);
    }
    addCard(container, 'Shot list produksi', result.shot_list, true);
    addCard(container, 'Caption & CTA', `${result.caption}\n\n${result.hashtags.join(' ')}\n\n${result.comment_cta}`);
    addCard(container, 'Prompt visual AI', result.ai_video_prompt);
    addCard(container, 'Editing & audio', result.editing_tips, true);
    addCard(container, 'Tes A/B pembuka', `A: ${result.ab_test.opening_a}\nB: ${result.ab_test.opening_b}\nMetrik: ${result.ab_test.metric}`);
    addCard(container, 'Checklist sebelum upload', result.posting_checklist, true);
    setState('result');
  }

  function readHistory() {
    try { const data = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]'); return Array.isArray(data) ? data : []; } catch { return []; }
  }
  function writeHistory(items) { try { localStorage.setItem(HISTORY_KEY, JSON.stringify(items.slice(0, 6))); } catch { notify('Browser tidak mengizinkan penyimpanan riwayat.'); } }
  function renderHistory() {
    const container = $('studio-history-list');
    const items = readHistory(); container.replaceChildren();
    if (!items.length) { const empty = document.createElement('p'); empty.className = 'studio-muted'; empty.textContent = 'Hasil terakhir akan tersimpan di browser ini.'; container.append(empty); return; }
    const list = document.createElement('div'); list.className = 'studio-history-list';
    items.forEach((item) => {
      const button = document.createElement('button'); button.type = 'button'; button.className = 'history-item'; button.dataset.historyId = String(item.id);
      const title = document.createElement('span'); title.textContent = item.name || 'Paket konten';
      const date = document.createElement('small'); date.textContent = new Date(item.createdAt).toLocaleString('id-ID');
      button.append(title, date); list.append(button);
    });
    container.append(list);
  }

  function resultAsText(result) {
    const lines = [`SUDUT TREN\n${result.trend_angle}`, `IDE KONTEN\n${result.content_ideas.map((item, i) => `${i + 1}. ${item}`).join('\n')}`, `HOOK\n${result.hooks.map((item, i) => `${i + 1}. ${item}`).join('\n')}`, `SKRIP\n${result.script_scenes.map((scene) => `[${scene.time}]\nVisual: ${scene.visual}\nVO: ${scene.audio_vo}\nTeks layar: ${scene.text_on_screen}`).join('\n\n')}`, `SHOT LIST\n${result.shot_list.join('\n')}`, `CAPTION\n${result.caption}\n${result.hashtags.join(' ')}\nCTA: ${result.comment_cta}`, `PROMPT AI VIDEO\n${result.ai_video_prompt}`, `EDITING\n${result.editing_tips.join('\n')}`, `A/B TEST\nA: ${result.ab_test.opening_a}\nB: ${result.ab_test.opening_b}\nMetrik: ${result.ab_test.metric}`, `CHECKLIST\n${result.posting_checklist.join('\n')}`];
    return lines.join('\n\n');
  }

  async function handleGenerate(event) {
    event.preventDefault();
    let key = '';
    try { key = sessionStorage.getItem(API_KEY) || ''; } catch { /* handled below */ }
    if (!key) { openModal(); notify('Atur Gemini API key terlebih dahulu.'); return; }
    const brief = getBrief();
    if (!brief.product || !brief.features || !brief.audience) { notify('Lengkapi semua kolom brief wajib.'); return; }
    const button = $('studio-generate'); button.disabled = true; setState('loading');
    try {
      let result = null; let lastError = '';
      for (const model of ['gemini-2.5-flash', 'gemini-2.0-flash']) {
        try {
          const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
            method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
            body: JSON.stringify({ contents: [{ parts: [{ text: promptFor(brief) }] }], generationConfig: { responseMimeType: 'application/json', temperature: 0.8 } })
          });
          const payload = await response.json().catch(() => ({}));
          if (!response.ok) {
            lastError = payload.error?.message || `Permintaan gagal (HTTP ${response.status}).`;
            if ([400, 401, 403].includes(response.status)) break;
            continue;
          }
          const raw = payload.candidates?.[0]?.content?.parts?.map((part) => part.text || '').join('');
          if (!raw) throw new Error('Respons AI kosong. Coba lagi.');
          result = normalize(JSON.parse(raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '')));
          break;
        } catch (error) { lastError = error.message || 'Koneksi ke Gemini gagal.'; }
      }
      if (!result) throw new Error(lastError || 'Tidak berhasil menghubungi Gemini. Periksa koneksi, API key, dan kuota.');
      currentResult = result; renderResult(result);
      const history = [{ id: Date.now(), name: brief.product, result, createdAt: new Date().toISOString() }, ...readHistory()];
      writeHistory(history); renderHistory(); notify('Paket konten berhasil dibuat. Periksa faktanya sebelum publikasi.');
    } catch (error) {
      setState('error', `${error.message} Periksa API key, kuota, dan koneksi. Jika berjalan dari file lokal, coba gunakan server statis lokal.`);
    } finally { button.disabled = false; }
  }

  document.addEventListener('DOMContentLoaded', () => {
    updateApiStatus(); renderHistory();
    document.querySelectorAll('[data-open-api]').forEach((button) => button.addEventListener('click', openModal));
    $('api-close').addEventListener('click', closeModal);
    $('api-modal').addEventListener('click', (event) => { if (event.target === $('api-modal')) closeModal(); });
    document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeModal(); });
    $('api-save').addEventListener('click', () => {
      const key = $('api-key-input').value.trim();
      if (!key) { notify('API key tidak boleh kosong.'); return; }
      try { sessionStorage.setItem(API_KEY, key); } catch { notify('Browser tidak mengizinkan penyimpanan key.'); return; }
      updateApiStatus(); closeModal(); notify('API key disimpan di browser ini.');
    });
    $('api-remove').addEventListener('click', () => { try { sessionStorage.removeItem(API_KEY); } catch { /* ignore */ } $('api-key-input').value = ''; updateApiStatus(); closeModal(); notify('API key dihapus dari browser ini.'); });
    document.querySelectorAll('[data-preset]').forEach((button) => button.addEventListener('click', () => {
      const preset = presets[button.dataset.preset]; if (!preset) return;
      $('studio-niche').value = preset.niche; $('studio-product').value = preset.product; $('studio-features').value = preset.features;
      $('studio-audience').value = preset.audience; $('studio-duration').value = preset.duration; $('studio-tone').value = preset.tone;
      $('studio').scrollIntoView({ behavior: 'smooth', block: 'start' }); notify('Preset dimuat. Sesuaikan fakta dengan produk Anda.');
    }));
    $('studio-form').addEventListener('submit', handleGenerate);
    $('studio-form').addEventListener('reset', () => setTimeout(() => { setState('placeholder'); currentResult = null; }, 0));
    $('studio-actions').addEventListener('click', async (event) => {
      const action = event.target.closest('[data-studio-action]')?.dataset.studioAction;
      if (!currentResult || !action) return;
      if (action === 'download') {
        const url = URL.createObjectURL(new Blob([JSON.stringify(currentResult, null, 2)], { type: 'application/json' }));
        const link = document.createElement('a'); link.href = url; link.download = 'affiliate-content-blueprint.json'; link.click(); URL.revokeObjectURL(url); return;
      }
      try { await navigator.clipboard.writeText(resultAsText(currentResult)); notify('Paket konten disalin.'); }
      catch { notify('Clipboard tidak tersedia di browser ini.'); }
    });
    $('studio-clear-history').addEventListener('click', () => { try { localStorage.removeItem(HISTORY_KEY); } catch { /* ignore */ } renderHistory(); notify('Riwayat lokal dihapus.'); });
    $('studio-history-list').addEventListener('click', (event) => {
      const button = event.target.closest('[data-history-id]'); if (!button) return;
      const item = readHistory().find((entry) => String(entry.id) === button.dataset.historyId); if (!item) return;
      currentResult = normalize(item.result); renderResult(currentResult); $('studio').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
})();
