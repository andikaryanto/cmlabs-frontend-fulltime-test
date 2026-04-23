const targetGrid = document.querySelector('#target-grid');
const crawlerForm = document.querySelector('#crawler-form');
const resultCard = document.querySelector('#result-card');
const resultMessage = document.querySelector('#result-message');
const crawlButton = document.querySelector('.crawl-button');
const customUrlField = document.querySelector('#custom-url-field');
const customUrlInput = document.querySelector('#custom-url');

function updateCustomUrlField() {
  const selectedTarget = document.querySelector('input[name="target"]:checked');
  const shouldShowCustomUrl = selectedTarget?.value === 'custom';

  customUrlField.hidden = !shouldShowCustomUrl;
  customUrlInput.required = shouldShowCustomUrl;

  if (!shouldShowCustomUrl) {
    customUrlInput.value = '';
  }
}

function renderTargets(targets) {
  targetGrid.innerHTML = targets
    .map(
      (target, index) => `
        <label class="target-option" for="target-${target.id}">
          <input
            id="target-${target.id}"
            type="radio"
            name="target"
            value="${target.id}"
            ${index === 0 ? 'checked' : ''}
          />
          <span class="option-content">
            <strong>${target.label}</strong>
            <small>${target.type}</small>
            <span>${target.url || 'Masukkan URL manual'}</span>
          </span>
        </label>
      `,
    )
    .join('');

  targetGrid.addEventListener('change', updateCustomUrlField);
  updateCustomUrlField();
}

function showResult(message, status = 'pending') {
  resultCard.hidden = false;
  resultCard.className = `result-card result-card--${status}`;
  resultMessage.innerHTML = message;
}

async function loadTargets() {
  const response = await fetch('/targets');
  const data = await response.json();
  renderTargets(data.targets);
}

crawlerForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const formData = new FormData(crawlerForm);
  crawlButton.disabled = true;
  crawlButton.textContent = 'Crawling...';

  try {
    const response = await fetch('/crawl', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        target: formData.get('target'),
        customUrl: formData.get('customUrl'),
      }),
    });
    const data = await response.json();

    if (data.result.file) {
      showResult(
        `${data.result.message}<br /><a href="/${data.result.file.relativePath.replace(/\\/g, '/')}" target="_blank" rel="noreferrer">Buka file HTML</a>`,
        data.result.status,
      );
      return;
    }

    showResult(data.result.message, data.result.status);
  } catch (error) {
    showResult('Gagal menghubungi server crawler.', 'error');
  } finally {
    crawlButton.disabled = false;
    crawlButton.textContent = 'Crawl Website';
  }
});

loadTargets().catch(() => {
  showResult('Gagal memuat daftar target website.', 'error');
});
