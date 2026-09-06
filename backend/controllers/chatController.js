const { generateResponse } = require('../services/chatService');

const MAX_MESSAGE_LENGTH = 4000;

const handleChat = async (req, res) => {
  try {
    const { message } = req.body;

    if (typeof message !== 'string' || message.trim() === '') {
      return res.status(400).json({ error: 'Message content is required.' });
    }

    if (message.length > MAX_MESSAGE_LENGTH) {
      return res.status(400).json({ error: `Message must be at most ${MAX_MESSAGE_LENGTH} characters.` });
    }

    const reply = await generateResponse(message.trim());
    res.json({ reply });
  } catch (error) {
    console.error('Error handling chat request:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

module.exports = { handleChat };
