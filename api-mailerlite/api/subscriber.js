export default async function handler(req, res) {

  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ message: 'Method not allowed' });

  try {
    const { email, fields } = req.body ?? {};
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: 'Email inválido' });
    }

    const apiKey = process.env.MAILERLITE_API_KEY;
    const groupId = process.env.MAILERLITE_GROUP_ID; // opcional

    if (!apiKey) return res.status(500).json({ message: 'API key not configured' });

    const payload = { email, fields: fields || {} };
    if (groupId) payload.groups = [groupId];

    const mlRes = await fetch('https://connect.mailerlite.com/api/subscribers', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'Accept': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const mlData = await mlRes.json();

    if (!mlRes.ok) {
      const msg = mlData?.message || 'Erro na API MailerLite';
      return res.status(mlRes.status || 500).json({ message: msg });
    }

    return res.status(200).json(mlData);
  } catch (err) {
    console.error('subscribe error:', err);
    return res.status(500).json({ message: 'Erro interno' });
  }
}
