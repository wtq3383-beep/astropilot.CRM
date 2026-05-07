export default function handler(req: any, res: any) {
  const provider = req.query.provider;
  const providerNames: Record<string, string> = {
    facebook: "Facebook",
    x: "X (Twitter)",
    line: "Line",
    wechat: "WeChat",
    linkedin: "LinkedIn",
    pinterest: "Pinterest",
    whatsapp: "WhatsApp",
    kakaotalk: "KakaoTalk",
    snapchat: "Snapchat",
    telegram: "Telegram",
  };
  const name = providerNames[provider as string] || provider;

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.status(200).send(`
    <html>
      <head>
        <title>Authorize ${name}</title>
        <script src="https://cdn.tailwindcss.com"></script>
      </head>
      <body class="bg-slate-50 flex items-center justify-center h-screen">
        <div class="bg-white p-8 rounded-xl shadow-xl border border-slate-200 max-w-md w-full text-center">
          <h1 class="text-2xl font-bold mb-4">Authorize GlobalTrade CRM</h1>
          <p class="text-slate-600 mb-6">GlobalTrade CRM Pro would like to access your ${name} account to automate lead generation and marketing.</p>
          <div class="space-y-3">
            <a href="/auth/callback?provider=${provider}&code=mock_code_123" class="block w-full bg-orange-600 text-white py-3 rounded-lg font-bold hover:bg-orange-700">Allow Access</a>
            <button onclick="window.close()" class="block w-full bg-slate-100 text-slate-600 py-3 rounded-lg font-bold hover:bg-slate-200">Cancel</button>
          </div>
        </div>
      </body>
    </html>
  `);
}
