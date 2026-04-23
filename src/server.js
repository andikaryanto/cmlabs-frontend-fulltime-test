const express = require('express');
const path = require('path');
const { crawlWebsite } = require('./crawler');

const app = express();
const PORT = process.env.PORT || 3100;

const crawlTargets = [
  {
    id: 'cmlabs',
    label: 'cmlabs.co',
    url: 'https://cmlabs.co',
    type: 'Company Website',
  },
  {
    id: 'sequence',
    label: 'sequence.day',
    url: 'https://sequence.day',
    type: 'Productivity Website',
  },
  {
    id: 'custom',
    label: 'Website bebas',
    url: '',
    type: 'Website Bebas',
  },
];

function normalizeUrl(input) {
  const value = String(input || '').trim();

  if (!value) {
    return null;
  }

  const normalizedValue = /^https?:\/\//i.test(value) ? value : `https://${value}`;

  try {
    const url = new URL(normalizedValue);

    if (!['http:', 'https:'].includes(url.protocol)) {
      return null;
    }

    return url.toString();
  } catch (error) {
    return null;
  }
}

app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/crawled', express.static(path.join(__dirname, '..', 'crawled')));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/targets', (req, res) => {
  res.json({ targets: crawlTargets });
});

app.post('/crawl', async (req, res) => {
  const selectedTarget = req.body.target;
  const target = crawlTargets.find((item) => item.id === selectedTarget);

  if (!target) {
    return res.status(400).json({
      result: {
        status: 'error',
        message: 'Target website tidak valid.',
      },
    });
  }

  const crawlTarget = { ...target };

  if (target.id === 'custom') {
    const customUrl = normalizeUrl(req.body.customUrl);

    if (!customUrl) {
      return res.status(400).json({
        result: {
          status: 'error',
          message: 'Masukkan URL website bebas yang valid.',
        },
      });
    }

    crawlTarget.url = customUrl;
    crawlTarget.label = customUrl;
  }

  try {
    const crawlResult = await crawlWebsite(crawlTarget);

    return res.json({
      result: {
        status: 'success',
        message: `Crawler selesai. HTML tersimpan di ${crawlResult.relativePath}.`,
        target: crawlTarget,
        file: crawlResult,
      },
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      result: {
        status: 'error',
        message: `Crawler gagal: ${error.message}`,
      },
    });
  }
});

app.listen(PORT, () => {
  console.log(`Crawler app running at http://localhost:${PORT}`);
});
