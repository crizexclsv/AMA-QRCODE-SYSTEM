const resultElement = document.getElementById('result');
let lastScanned = "";
let lastScanTime = 0;
const COOLDOWN_MS = 3000;

const html5QrCodeScanner = new Html5QrcodeScanner(
  'reader',
  { fps: 10, qrbox: { width: 450, height: 405 } },
  false
);

function onScanSuccess(decodedText, decodedResult) {
  const now = Date.now();

  if (decodedText === lastScanned && (now - lastScanTime) < COOLDOWN_MS) return;

  lastScanned = decodedText;
  lastScanTime = now;

  let qrData;
  try {
    qrData = JSON.parse(decodedText);
  } catch (e) {
    resultElement.innerHTML = '<span style="color: red;">Invalid QR code❗</span>';
    return;
  }

  resultElement.innerHTML = `Scanning: <strong>${qrData.name}</strong>`;

  fetch('conntolog.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ qr: decodedText })
  })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        const statusText = data.message === 'OUT recorded' ? 'You are Logged Out' : 'You are Logged In';
        resultElement.innerHTML = `<span style="color: green; font-size: 1.4em;">${statusText}</span>`;
      } else {
        resultElement.innerHTML = `<span style="color: red; font-size: 1.4em;">${data.message}</span>`;
      }
    })
    .catch(err => {
      console.error('Backend error:', err);
      resultElement.innerHTML = '<span style="color: red;">Network error❗</span>';
    });
}

function onScanFailure() {}

// ✅ MutationObserver BEFORE render
const observer = new MutationObserver(() => {
  const scanRegion = document.getElementById('reader__scan_region');
  if (scanRegion) {
    scanRegion.style.removeProperty('height');
    scanRegion.style.removeProperty('padding');
    scanRegion.style.removeProperty('margin');
    scanRegion.style.lineHeight = '0';
    scanRegion.style.overflow = 'hidden';

    const video = scanRegion.querySelector('video');
    if (video) {
      video.style.removeProperty('margin');
      video.style.display = 'block';
      observer.disconnect();
    }
  }
});

observer.observe(document.getElementById('reader'), {
  childList: true,
  subtree: true,
  attributes: true,
  attributeFilter: ['style']
});

// ✅ Only ONE render call
html5QrCodeScanner.render(onScanSuccess, onScanFailure, {
  showTorchButtonIfSupported: true,
  showFlipCameraButtonIfSupported: true
});

setTimeout(() => {
  const scanRegion = document.getElementById('reader__scan_region');
  if (scanRegion) {
    scanRegion.style.padding = '0';
    scanRegion.style.margin = '0';
    scanRegion.style.lineHeight = '0';
    [...scanRegion.children].forEach(child => {
      child.style.margin = '0';
      child.style.padding = '0';
      child.style.lineHeight = '0';
    });
  }
}, 800);
