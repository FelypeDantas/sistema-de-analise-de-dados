const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');

const parseFile = require('./parser');
const analyze = require('./analyzer');

const app = express();
const upload = multer({ dest: 'uploads/' });

/* =========================
   MIDDLEWARES
========================= */
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

/* =========================
   ESTADO EM MEMÓRIA
========================= */
let currentData = [];

/* =========================
   ROTAS FRONT
========================= */
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

/* =========================
   UPLOAD DE ARQUIVO
========================= */
app.post('/upload', upload.single('file'), (req, res) => {
  try {
    currentData = parseFile(req.file.path);
    fs.unlinkSync(req.file.path);

    if (!currentData.length) {
      return res.status(400).json({ error: 'Arquivo vazio ou inválido' });
    }

    const columns = Object.keys(currentData[0]);
    res.json({ columns });

  } catch (err) {
    res.status(500).json({ error: 'Erro ao processar arquivo' });
  }
});

/* =========================
   PREVIEW DOS DADOS
========================= */
app.get('/preview', (req, res) => {
  res.json(currentData.slice(0, 10));
});

/* =========================
   ANÁLISE DINÂMICA
========================= */
app.post('/analyze', (req, res) => {
  const { column, rule } = req.body;

  if (!column || !rule) {
    return res.status(400).json({ error: 'Parâmetros inválidos' });
  }

  try {
    const result = analyze(currentData, column, rule);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: 'Erro na análise' });
  }
});

/* =========================
   EXPORTAÇÃO
========================= */

// Exporta base completa em JSON
app.get('/export/json', (req, res) => {
  if (!currentData.length) {
    return res.status(400).json({ error: 'Nenhum dado carregado' });
  }

  res.json(currentData);
});

// Exporta base completa em CSV
app.get('/export/csv', (req, res) => {
  if (!currentData.length) {
    return res.status(400).send('Nenhum dado carregado');
  }

  const worksheet = XLSX.utils.json_to_sheet(currentData);
  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(workbook, worksheet, 'Dados');

  const buffer = XLSX.write(workbook, {
    type: 'buffer',
    bookType: 'csv'
  });

  res.setHeader('Content-Disposition', 'attachment; filename="dados.csv"');
  res.setHeader('Content-Type', 'text/csv');
  res.send(buffer);
});

/* =========================
   SERVER
========================= */
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`📊 Data Analyzer rodando em http://localhost:${PORT}`);
});
