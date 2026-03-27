module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const { system, input } = req.body || {};

    const apiRes = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1024,
        system: system || '',
        messages: [
          {
            role: 'user',
            content: JSON.stringify(input || {})
          }
        ]
      })
    });

    const raw = await apiRes.json();

    if (!apiRes.ok) {
      return res.status(apiRes.status).json({
        error: 'Anthropic API Error',
        detail: raw
      });
    }

    const txt = (raw.content || [])
      .map(block => block.text || '')
      .join('')
      .replace(/```json|```/g, '')
      .trim();

    return res.status(200).send(txt);
  } catch (err) {
    return res.status(500).json({
      error: 'Server Error',
      detail: String(err)
    });
  }
};