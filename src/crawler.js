const fs = require('fs/promises');
const path = require('path');
const puppeteer = require('puppeteer');

const OUTPUT_DIR = path.join(__dirname, '..', 'crawled');

function getLaunchOptions() {
  const launchOptions = {
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  };

  if (process.env.PUPPETEER_EXECUTABLE_PATH) {
    launchOptions.executablePath = process.env.PUPPETEER_EXECUTABLE_PATH;
  }

  return launchOptions;
}

function createFileName(target) {
  const host = new URL(target.url).hostname.replace(/^www\./, '');
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const safeLabel = target.id === 'custom' ? host : target.id;

  return `${safeLabel}-${timestamp}.html`;
}

async function autoScroll(page) {
  await page.evaluate(async () => {
    await new Promise((resolve) => {
      let totalHeight = 0;
      const distance = 500;
      const timer = setInterval(() => {
        const scrollHeight = document.body.scrollHeight;
        window.scrollBy(0, distance);
        totalHeight += distance;

        if (totalHeight >= scrollHeight) {
          clearInterval(timer);
          resolve();
        }
      }, 120);
    });
  });
}

async function crawlWebsite(target) {
  await fs.mkdir(OUTPUT_DIR, { recursive: true });

  const browser = await puppeteer.launch(getLaunchOptions());

  try {
    const page = await browser.newPage();

    await page.setViewport({ width: 1440, height: 1100, deviceScaleFactor: 1 });
    await page.setUserAgent(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ' +
        '(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    );

    const response = await page.goto(target.url, {
      waitUntil: 'networkidle2',
      timeout: 90000,
    });

    await autoScroll(page);
    await page.evaluate(() => window.scrollTo(0, 0));
    await new Promise((resolve) => setTimeout(resolve, 1200));

    const html = await page.content();
    const fileName = createFileName(target);
    const filePath = path.join(OUTPUT_DIR, fileName);

    await fs.writeFile(filePath, html, 'utf8');

    return {
      fileName,
      filePath,
      relativePath: path.join('crawled', fileName),
      statusCode: response ? response.status() : null,
      url: page.url(),
      bytes: Buffer.byteLength(html, 'utf8'),
    };
  } finally {
    await browser.close();
  }
}

module.exports = {
  crawlWebsite,
};
