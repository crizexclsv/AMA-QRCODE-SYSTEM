const resultElement = document.getElementById('result');
let lastScanned = "";
let lastScanTime = 0;
const COOLDOWN_MS = 3000;

const html5QrCodeScanner = new Html5QrcodeScanner(
  'reader',
  { fps: 10, qrbox: { width: 450, height: 320 } },
  false
);

function onScanSuccess(decodedText, decodedResult) {
  const now = Date.now();

  // Block duplicate scans within cooldown
  if (decodedText === lastScanned && (now - lastScanTime) < COOLDOWN_MS) {
    return;
  }

  lastScanned = decodedText;
  lastScanTime = now;

  // Parse QR JSON to get name
  let qrData;
  try {
    qrData = JSON.parse(decodedText);
  } catch (e) {
    resultElement.innerHTML = '<span style="color: red;">✗ Invalid QR code</span>';
    return;
  }

  // Show name while waiting for server
  resultElement.innerHTML = `Scanning: <strong>${qrData.name}</strong>`;

  fetch('attendance.php', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({qr: decodedText})
  })
  .then(response => response.json())
  .then(data => {
    if (data.success) {
      // ✓ John Cris Javier — IN recorded
      resultElement.innerHTML = `
        <span style="color: green; font-size: 1.4em;">
          ✓ ${qrData.name} — ${data.message}
        </span>`;
    } else {
      // ✗ Error message
      resultElement.innerHTML = `
        <span style="color: red; font-size: 1.4em;">
          ✗ ${data.message}
        </span>`;
    }
  })
  .catch(err => {
    console.error('Backend error:', err);
    resultElement.innerHTML = '<span style="color: red;">✗ Network error</span>';
  });
}

function onScanFailure() {
  // Continuous scan, no failure msg needed
}

html5QrCodeScanner.render(onScanSuccess, onScanFailure, {
  showTorchButtonIfSupported: true,
  showFlipCameraButtonIfSupported: true
});