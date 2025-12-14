let chart = null;

/* =========================
   ELEMENTOS PRINCIPAIS
========================= */
const fileInput = document.getElementById('file');
const btnUpload = document.getElementById('btnUpload');
const btnAnalyze = document.getElementById('btnAnalyze');
const btnExportJSON = document.getElementById('btnExportJSON');
const btnExportCSV = document.getElementById('btnExportCSV');

const columnSelect = document.getElementById('column');
const ruleSelect = document.getElementById('rule');
const output = document.getElementById('output');
const previewContainer = document.getElementById('preview');
const historyList = document.getElementById('history');
const lgpdCheckbox = document.getElementById('lgpd');

/* =========================
   EVENTOS
========================= */
btnUpload.addEventListener('click', uploadFile);
btnAnalyze.addEventListener('click', analyzeData);

if (btnExportJSON) btnExportJSON.addEventListener('click', exportJSON);
if (btnExportCSV) btnExportCSV.addEventListener('click', exportCSV);

/* =========================
   FUNÇÕES
========================= */

async function uploadFile() {
  const file = fileInput.files[0];

  if (!file) {
    alert('Selecione um arquivo primeiro.');
    return;
  }

  setLoading(true);

  const formData = new FormData();
  formData.append('file', file);

  try {
    const res = await fetch('/upload', {
      method: 'POST',
      body: formData
    });

    if (!res.ok) throw new Error('Erro ao carregar arquivo');

    const data = await res.json();

    columnSelect.innerHTML = data.columns
      .map(col => `<option value="${col}">${col}</option>`)
      .join('');

    document.getElementById('controls').hidden = false;
    output.textContent = 'Arquivo carregado com sucesso.';

    await loadPreview();

  } catch (err) {
    output.textContent = 'Erro: ' + err.message;
  } finally {
    setLoading(false);
  }
}

async function analyzeData() {
  const column = columnSelect.value;
  const rule = ruleSelect.value;

  if (!column) {
    alert('Selecione uma coluna.');
    return;
  }

  setLoading(true);

  try {
    const res = await fetch('/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ column, rule })
    });

    if (!res.ok) throw new Error('Erro na análise');

    const data = await res.json();
    output.textContent = JSON.stringify(data, null, 2);

    addHistory(column, rule);

    if (rule === 'frequency') {
      renderChart(data);
    } else {
      clearChart();
    }

    if (lgpdCheckbox && lgpdCheckbox.checked) {
      output.textContent += '\n\n⚠️ Coluna marcada como DADO SENSÍVEL (LGPD)';
    }

  } catch (err) {
    output.textContent = 'Erro: ' + err.message;
  } finally {
    setLoading(false);
  }
}

/* =========================
   PREVIEW DA PLANILHA
========================= */
async function loadPreview() {
  const res = await fetch('/preview');
  const data = await res.json();

  const table = document.getElementById('previewTable');
  table.innerHTML = '';

  if (!data.length) return;

  const thead = document.createElement('thead');
  const headerRow = document.createElement('tr');

  Object.keys(data[0]).forEach(col => {
    const th = document.createElement('th');
    th.textContent = col;
    headerRow.appendChild(th);
  });

  thead.appendChild(headerRow);
  table.appendChild(thead);

  const tbody = document.createElement('tbody');

  data.forEach(row => {
    const tr = document.createElement('tr');

    Object.values(row).forEach(value => {
      const td = document.createElement('td');
      td.textContent = value;
      tr.appendChild(td);
    });

    tbody.appendChild(tr);
  });

  table.appendChild(tbody);
}

/* =========================
   HISTÓRICO
========================= */
function addHistory(column, rule) {
  if (!historyList) return;

  const li = document.createElement('li');
  li.textContent = `${column} • ${rule}`;
  historyList.prepend(li);
}

/* =========================
   EXPORTAÇÃO
========================= */
function exportJSON() {
  window.open('/export/json', '_blank');
}

function exportCSV() {
  window.open('/export/csv', '_blank');
}

/* =========================
   GRÁFICOS
========================= */
function renderChart(data) {
  const ctx = document.getElementById('chart');
  if (!ctx) return;

  if (chart) chart.destroy();

  chart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: Object.keys(data),
      datasets: [{
        label: 'Frequência',
        data: Object.values(data)
      }]
    }
  });
}

function clearChart() {
  if (chart) {
    chart.destroy();
    chart = null;
  }
}

/* =========================
   UX
========================= */
function setLoading(state) {
  document.body.classList.toggle('loading', state);
}