import express from 'express';
import { HtmlConverter } from './converters/html.js';
import { TxtConverter } from './converters/txt.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static('public'));

const htmlConverter = new HtmlConverter();
const txtConverter = new TxtConverter();

app.post('/api/convert', (req, res) => {
  const { markdown } = req.body;
  if (typeof markdown !== 'string') {
    return res.status(400).json({ error: 'markdown field is required and must be a string' });
  }
  const html = htmlConverter.convert(markdown);
  const txt = txtConverter.convert(markdown);
  res.json({ html, txt });
});

app.listen(PORT, () => {
  console.log(`md-convert running at http://localhost:${PORT}`);
});
