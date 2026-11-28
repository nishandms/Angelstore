const fs = require('fs');
const path = require('path');

const svgPath = path.resolve(__dirname, '../apps/mobile/assets/expo-qr.svg');
const svg = fs.readFileSync(svgPath, 'utf8');
const ip = '10.148.219.93';
const expUrl = `exp://${ip}:8081`;

const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>AngelStore Expo Go Connection</title>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-[#0b0d0c] text-white antialiased p-4 flex justify-center items-center min-h-[500px]">
  <div class="bg-[#161a19] text-[#E8ECE9] border border-[#2d3330] rounded-2xl p-6 shadow-2xl max-w-sm w-full text-center">
    <!-- Header Badge -->
    <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C5A059]/15 border border-[#C5A059]/40 text-[#DFC08A] text-xs font-semibold uppercase tracking-wider mb-3">
      <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
      Expo SDK 58 Online
    </div>

    <h2 class="text-xl font-bold text-white mb-1">Scan with Expo Go</h2>
    <p class="text-xs text-[#9aa29e] mb-4">Point your phone's camera or Expo Go scanner below</p>

    <!-- QR Code Box -->
    <div class="flex justify-center mb-4">
      <div class="p-3 bg-white rounded-2xl shadow-xl border-2 border-[#DFC08A] inline-block">
        ${svg}
      </div>
    </div>

    <!-- Direct URL Box -->
    <div class="bg-[#202523] border border-[#2d3330] rounded-xl p-3 mb-4 text-left">
      <div class="text-[11px] font-medium text-[#C5A059] uppercase tracking-wider mb-1">Direct Expo URL</div>
      <div class="flex items-center justify-between gap-2">
        <code class="text-sm font-mono font-semibold text-white truncate">${expUrl}</code>
        <button id="copyBtn" onclick="navigator.clipboard.writeText('${expUrl}'); this.innerText='Copied!'; setTimeout(()=>this.innerText='Copy', 1500)" class="px-3 py-1 bg-[#111413] hover:bg-[#C5A059] hover:text-black border border-[#3d4440] rounded-lg text-xs font-medium transition-all shadow-sm">
          Copy
        </button>
      </div>
    </div>

    <!-- Quick Actions -->
    <div class="grid grid-cols-2 gap-2 text-xs">
      <a href="http://localhost:8081" target="_blank" class="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#C5A059] text-black font-semibold hover:bg-[#DFC08A] transition-all">
        <span>🌐 Open Metro</span>
      </a>
      <a href="http://localhost:3000" target="_blank" class="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-[#3d4440] bg-[#202523] text-white font-medium hover:bg-[#2a302e] transition-all">
        <span>🛍️ Web Store (3000)</span>
      </a>
    </div>

    <!-- Step Instructions -->
    <div class="mt-4 pt-4 border-t border-[#2d3330] text-left text-xs text-[#9aa29e] space-y-1.5">
      <div>🤖 <strong>Android:</strong> Open Expo Go app & tap <em>Scan QR Code</em>.</div>
      <div>🍎 <strong>iOS:</strong> Open Camera app & scan the QR code to open in Expo Go.</div>
      <div>📶 Phone and PC must be connected to the same Wi-Fi / LAN network (<code>${ip}</code>).</div>
    </div>
  </div>
</body>
</html>`;

const targetPath = 'C:/Users/nisha/.gemini/antigravity/brain/3ce98745-79c9-4be7-881c-f5c1db9a7a27/expo-qr.html';
fs.writeFileSync(targetPath, html);
console.log('Successfully wrote expo-qr.html');
