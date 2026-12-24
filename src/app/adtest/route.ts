// Hidden test page for ad wiring. Served byte-for-byte as delivered; it is not
// linked from the site, not in the sitemap, and carries noindex, nofollow.
const HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer-when-downgrade">
<title>adtest</title>
<style>
  body{font-family:system-ui,sans-serif;max-width:640px;margin:40px auto;padding:0 16px;color:#111}
  button{font-size:16px;padding:10px 18px;margin-right:10px;cursor:pointer}
  #log{font-family:ui-monospace,monospace;font-size:12px;background:#f4f4f4;padding:10px;min-height:60px;white-space:pre-wrap}
</style>
</head>
<body>
<h1>Ad wiring test</h1>
<p>Test-only page. Not linked from the site. noindex, nofollow.</p>
<p>
  <button id="dl" type="button">Download</button>
  <button id="other" type="button">Other</button>
</p>
<h2>Log</h2>
<ol id="log"></ol>
<script>
(function () {
  var AD_SRC = "//surefootedpause.com/ceD.9w6Rbc2/5/lHSmWfQ-9hNTzBck3/MTT_YE4bOFSh0y3mNczJccxSNejqkdzb";
  var logEl = document.getElementById('log');
  function log(msg) {
    var li = document.createElement('li');
    li.textContent = new Date().toISOString() + '  ' + msg;
    logEl.appendChild(li);
    console.log('[adtest]', msg);
  }
  log('page loaded, no ad script on page');

  document.getElementById('other').addEventListener('click', function () {
    log('Other clicked - no ad injected');
  });

  document.getElementById('dl').addEventListener('click', function () {
    log('Download clicked - injecting zone 7771689 popunder script');
    var d = document;
    var s = d.createElement('script');
    s.settings = {};
    s.src = AD_SRC;
    s.async = true;
    s.referrerPolicy = 'no-referrer-when-downgrade';
    d.body.appendChild(s);
    log('script injected at ' + new Date().toISOString());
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
