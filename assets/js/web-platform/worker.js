/**
 * ES Module Web Worker (Baseline 2026: modules in Dedicated/Shared/Service Workers)
 * Demonstrates off-main-thread compute, Uint8Array hex/base64 encoding, and structured timing.
 */
function toHexSafe(bytes) {
  if (typeof bytes.toHex === 'function') {
    return { value: bytes.toHex(), nativeApi: true };
  }
  let out = '';
  for (let i = 0; i < bytes.length; i++) {
    out += bytes[i].toString(16).padStart(2, '0');
  }
  return { value: out, nativeApi: false };
}

function toBase64Safe(bytes) {
  if (typeof bytes.toBase64 === 'function') {
    return { value: bytes.toBase64(), nativeApi: true };
  }
  let bin = '';
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return { value: btoa(bin), nativeApi: false };
}

self.addEventListener('message', async (event) => {
  const { limit = 50000, text = 'Baseline 2026 Web Platform Lab' } = event.data || {};
  const t0 = performance.now();

  let primes = 0;
  for (let n = 2; n <= limit; n++) {
    let ok = true;
    for (let d = 2; d * d <= n; d++) {
      if (n % d === 0) { ok = false; break; }
    }
    if (ok) { primes += 1; }
  }

  const encoded = new TextEncoder().encode(text);
  let digestHex = '';
  let base64 = '';
  let nativeUint8 = false;

  if (self.crypto && self.crypto.subtle) {
    const hashBuf = await self.crypto.subtle.digest('SHA-256', encoded);
    const hashBytes = new Uint8Array(hashBuf);
    const hexRes = toHexSafe(hashBytes);
    const b64Res = toBase64Safe(hashBytes);
    digestHex = hexRes.value;
    base64 = b64Res.value;
    nativeUint8 = hexRes.nativeApi && b64Res.nativeApi;
  }

  self.postMessage({
    primes,
    limit,
    digestHex,
    base64,
    nativeUint8,
    durationMs: +(performance.now() - t0).toFixed(2),
    isModuleWorker: true
  });
});
