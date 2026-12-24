// Hidden test page for ad wiring (v2). Served byte-for-byte as delivered; it is
// not linked from the site, not in the sitemap, and carries noindex, nofollow.
const HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer-when-downgrade">
<title>adtest</title>
<style>
  body{font-family:system-ui,sans-serif;max-width:680px;margin:40px auto;padding:0 16px;color:#111}
  button{font-size:16px;padding:10px 18px;margin-right:10px;cursor:pointer}
  #log{font-family:ui-monospace,monospace;font-size:12px;background:#f4f4f4;padding:10px;min-height:60px;white-space:pre-wrap}
</style>
</head>
<body>
<h1>Ad wiring test v2 — Direct URL + local daily cap</h1>
<p>Test-only page. Not linked from the site. noindex, nofollow.</p>
<p>
  <button id="dl" type="button">Download</button>
  <button id="other" type="button">Other</button>
</p>
<h2>Log</h2>
<ol id="log"></ol>
<script>
(function () {
  // HilltopAds zone 7771689 — Direct URL code
  var AD_URL = "https://motionless-bus.com/bY3.VQ0oP/3-pAvibjm/VrJaZUDS0/3zNDzCcFxvNajxg_5DLFTTcz3LNDzhEv2OOJTqMP";
  var KEY = "adtest_ad_date";   // stores the last day an ad was opened

  var logEl = document.getElementById('log');
  function log(msg) {
    var li = document.createElement('li');
    li.textContent = new Date().toISOString() + '  ' + msg;
    logEl.appendChild(li);
    console.log('[adtest]', msg);
  }
  function today() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  log('page loaded · today=' + today() + ' · cap key stored=' + (localStorage.getItem(KEY) || 'none'));

  document.getElementById('other').addEventListener('click', function () {
    log('Other clicked — nothing opened');
  });

  document.getElementById('dl').addEventListener('click', function () {
    // 1) the real download must still work, every time
    var blob = new Blob(['vidluno adtest download ' + new Date().toISOString()], { type: 'text/plain' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'adtest-download.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    log('download started (file handed to the browser)');

    // 2) ad: at most once per calendar day, opened behind the current tab
    var t = today();
    if (localStorage.getItem(KEY) === t) {
      log('ad skipped — already shown today (' + t + ')');
      return;
    }
    var w = window.open(AD_URL, '_blank');
    if (w) {
      try { w.blur(); window.focus(); } catch (e) {}
      localStorage.setItem(KEY, t);
      log('ad opened in a new tab (background attempted), capped for ' + t);
    } else {
      log('ad not opened — browser blocked window.open');
    }
  });
})();
</script>
</body>
</html>
`;

export function GET() {
  return new Response(HTML, {
    status: 200,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "x-robots-tag": "noindex, nofollow",
      "cache-control": "no-store",
    },
  });
}
