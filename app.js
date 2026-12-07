const byId = (id) => document.getElementById(id);
const input = byId('image-input');
const dropZone = byId('drop-zone');
const upload = byId('upload');
const uploadError = byId('upload-error');
const caseView = byId('case');
const preview = byId('preview');
const ready = byId('ready');
const processing = byId('processing');
const report = byId('report');
const run = byId('run');
const progress = byId('progress');
const steps = Array.from(byId('steps').children);

let imageUrl;
let demoTimer;

function clearImage() {
  if (imageUrl) URL.revokeObjectURL(imageUrl);
  imageUrl = undefined;
  preview.removeAttribute('src');
}

function showError(message) {
  uploadError.textContent = message;
  uploadError.hidden = false;
}

async function openImage(files) {
  if (!files.length) return;

  uploadError.hidden = true;
  clearImage();
  const [file] = files;
  if (files.length !== 1) {
    showError('Choose one image per case.');
    return;
  }
  if (file.type && !file.type.startsWith('image/')) {
    showError('Choose an image file, such as a JPEG, PNG, or WebP.');
    return;
  }

  const url = URL.createObjectURL(file);
  imageUrl = url;
  preview.src = url;
  try {
    await preview.decode();
  } catch {
    if (imageUrl === url) {
      clearImage();
      showError('This image could not be opened. Try a JPEG, PNG, or WebP.');
    }
    return;
  }
  if (imageUrl !== url) return;

  byId('file-name').textContent = file.name;
  byId('resolution').textContent = `${preview.naturalWidth} × ${preview.naturalHeight} px`;
  byId('file-size').textContent = file.size < 1024
    ? `${file.size} B`
    : `${(file.size / 1024).toLocaleString(undefined, { maximumFractionDigits: 1 })} KB`;
  upload.hidden = true;
  caseView.hidden = false;
  run.focus();
}

dropZone.addEventListener('click', () => input.click());
input.addEventListener('change', () => {
  openImage(Array.from(input.files));
  input.value = '';
});
dropZone.addEventListener('dragover', (event) => {
  event.preventDefault();
  dropZone.classList.add('dragging');
});
dropZone.addEventListener('dragleave', (event) => {
  if (!dropZone.contains(event.relatedTarget)) dropZone.classList.remove('dragging');
});
dropZone.addEventListener('drop', (event) => {
  event.preventDefault();
  dropZone.classList.remove('dragging');
  openImage(Array.from(event.dataTransfer.files));
});

byId('new-case').addEventListener('click', () => {
  window.clearInterval(demoTimer);
  clearImage();
  caseView.hidden = true;
  processing.hidden = true;
  report.hidden = true;
  ready.hidden = false;
  upload.hidden = false;
  dropZone.focus();
});

function updateDemo(completed) {
  progress.value = completed;
  byId('percent').textContent = `${Math.round(completed / steps.length * 100)}%`;
  steps.forEach((step, index) => {
    step.classList.toggle('done', index < completed);
    step.removeAttribute('aria-current');
  });
  const current = steps[completed];
  if (current) current.setAttribute('aria-current', 'step');
  byId('stage-status').textContent = current ? `Demo stage: ${current.textContent}` : '';
}

run.addEventListener('click', () => {
  let completed = 0;
  updateDemo(completed);
  ready.hidden = true;
  processing.hidden = false;
  byId('processing-heading').focus();

  demoTimer = window.setInterval(() => {
    completed += 1;
    updateDemo(completed);
    if (completed < steps.length) return;

    window.clearInterval(demoTimer);
    processing.hidden = true;
    byId('report-date').textContent = new Date().toLocaleString();
    report.hidden = false;
    byId('report-heading').focus();
  }, 400);
});

byId('export').addEventListener('click', () => window.print());
document.querySelectorAll('[data-dialog]').forEach((button) => {
  button.addEventListener('click', () => byId(button.dataset.dialog).showModal());
});
