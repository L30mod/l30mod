/* Camera barcode scanner.
   Uses the phone's built-in BarcodeDetector where available (Android Chrome),
   otherwise loads the bundled ZXing library (iPhone Safari and others). */
(function () {
  let stream = null, timer = null, zxReader = null, active = false, lastCode = "", lastAt = 0;

  function loadZXing() {
    if (window.ZXing) return Promise.resolve();
    return new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = "vendor/zxing.min.js"; s.onload = res; s.onerror = rej;
      document.head.appendChild(s);
    });
  }

  function emit(code, onCode) {
    const now = Date.now();
    if (code === lastCode && now - lastAt < 2500) return; // ignore repeats of the same tag
    lastCode = code; lastAt = now;
    if (navigator.vibrate) navigator.vibrate(60);
    onCode(code);
  }

  async function start(video, onCode) {
    await stop();
    active = true;
    const constraints = { video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false };
    let detector = null;
    if ("BarcodeDetector" in window) {
      try {
        const formats = await window.BarcodeDetector.getSupportedFormats();
        if (formats && formats.length) detector = new window.BarcodeDetector({ formats });
      } catch (e) { detector = null; }
    }
    if (detector) {
      stream = await navigator.mediaDevices.getUserMedia(constraints);
      video.srcObject = stream;
      await video.play();
      const tick = async () => {
        if (!active) return;
        try {
          if (video.readyState >= 2) {
            const found = await detector.detect(video);
            if (found && found[0] && found[0].rawValue) emit(found[0].rawValue, onCode);
          }
        } catch (e) { /* keep trying */ }
        timer = setTimeout(tick, 200);
      };
      tick();
    } else {
      await loadZXing();
      zxReader = new window.ZXing.BrowserMultiFormatReader();
      await zxReader.decodeFromConstraints(constraints, video, (result) => {
        if (active && result) emit(result.getText(), onCode);
      });
    }
  }

  async function stop() {
    active = false;
    clearTimeout(timer); timer = null;
    if (zxReader) { try { zxReader.reset(); } catch (e) {} zxReader = null; }
    if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; }
  }

  function resetRepeat() { lastCode = ""; }

  window.L30Scanner = { start, stop, resetRepeat };
})();
