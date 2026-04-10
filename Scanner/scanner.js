const resultElement = document.getElementById('result');
let lastScanned   = "";
let lastScanTime  = 0;
let isProcessing  = false;
const COOLDOWN_MS = 3000;

const html5QrCodeScanner = new Html5QrcodeScanner(
  'reader',
  { fps: 10, qrbox: { width: 450, height: 405 } },
  false
);

function onScanSuccess(decodedText) {
  const now = Date.now();
  if (isProcessing) return;
  if (decodedText === lastScanned && (now - lastScanTime) < COOLDOWN_MS) return;

  isProcessing = true;
  lastScanned  = decodedText;
  lastScanTime = now;

  let qrData;
  try {
    qrData = JSON.parse(decodedText);
  } catch (e) {
    resultElement.innerHTML = '<span style="color:red;">Invalid QR code</span>';
    isProcessing = false;
    return;
  }

  resultElement.innerHTML = `Scanning: <strong>${qrData.student_id ?? 'student'}</strong>`;

  fetch('conntolog.php', {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({ qr: decodedText })
  })
    .then(res => {
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.url}`);
      return res.json();
    })
    .then(data => {
      if (data.success) {
        const isOut = data.message.includes('OUT');
        const color = isOut ? '#e53935' : '#2e7d32';
        const label = isOut
          ? `You are Logged Out, ${data.name}`
          : `You are Logged In, ${data.name}`;
        resultElement.innerHTML =
          `<span style="color:${color}; font-size:1.4em;"><strong>${label}</strong></span>`;
      } else {
        const isAlreadyDone = data.message.includes('Already completed') ||
                              data.message.includes('Already logged');
        const color   = '#e65100';
        const message = isAlreadyDone
          ? `You are already In and Out  ${data.name ?? ''}`
          : data.message;
        resultElement.innerHTML =
          `<span style="color:${color}; font-size:1.4em;"><strong>${message}</strong></span>`;
      }
    })
    .catch(err => {
      console.error('Backend error:', err);
      resultElement.innerHTML =
        `<span style="color:red;">Network error: ${err.message}</span>`;
    })
    .finally(() => {
      setTimeout(() => {
        resultElement.innerHTML = 'Point QR code at the camera';
        lastScanTime = Date.now();
        isProcessing = false;
      }, COOLDOWN_MS);
    });
}

function onScanFailure() {}

const observer = new MutationObserver(() => {
  const scanRegion = document.getElementById('reader__scan_region');
  if (scanRegion) {
    scanRegion.style.removeProperty('height');
    scanRegion.style.removeProperty('padding');
    scanRegion.style.removeProperty('margin');
    scanRegion.style.lineHeight = '0';
    scanRegion.style.overflow   = 'hidden';

    const video = scanRegion.querySelector('video');
    if (video) {
      video.style.removeProperty('margin');
      video.style.display = 'block';
      observer.disconnect();
    }
  }
});

observer.observe(document.getElementById('reader'), {
  childList: true, subtree: true,
  attributes: true, attributeFilter: ['style']
});

html5QrCodeScanner.render(onScanSuccess, onScanFailure, {
  showTorchButtonIfSupported:      true,
  showFlipCameraButtonIfSupported: true
});

setTimeout(() => {
  const scanRegion = document.getElementById('reader__scan_region');
  if (scanRegion) {
    scanRegion.style.padding    = '0';
    scanRegion.style.margin     = '0';
    scanRegion.style.lineHeight = '0';
    [...scanRegion.children].forEach(child => {
      child.style.margin     = '0';
      child.style.padding    = '0';
      child.style.lineHeight = '0';
    });
  }
}, 800);