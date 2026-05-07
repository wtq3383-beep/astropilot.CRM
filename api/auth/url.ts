export default function handler(req: any, res: any) {
  const provider = req.query.provider || "linkedin";
  const host = req.headers["x-forwarded-host"] || req.headers.host;
  const proto = req.headers["x-forwarded-proto"] || "https";
  const baseUrl = process.env.APP_URL || `${proto}://${host}`;

  res.status(200).json({
    url: `${baseUrl}/auth/mock-login?provider=${provider}`,
  });
}
