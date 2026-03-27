import express from 'express';
import axios from 'axios';
import { requireApiKey } from '../middleware/auth.js';

const router = express.Router();
router.use(requireApiKey);

// Image generation endpoint - uses same /chat/completions endpoint with image models
router.post('/generate', async (req, res) => {
  try {
    const { prompt, model, negativePrompt, width, height } = req.body;
    
    if (!prompt) {
      return res.status(400).json({ error: 'Prompt required' });
    }
    
    const modelId = model || req.config.defaultModel;
    const provider = req.providerContext.provider;
    const apiKey = req.apiKey;
    const apiBaseUrl = provider.apiBaseUrl;
    const timeout = provider.timeout?.image || 120000;
    
    // Blackbox AI uses the chat completions endpoint for image generation
    // The prompt goes in the messages array
    const fullPrompt = negativePrompt 
      ? `${prompt}. Avoid: ${negativePrompt}`
      : prompt;
    
    const requestData = {
      model: modelId,
      messages: [
        {
          role: 'user',
          content: fullPrompt
        }
      ],
      // Some image models support these parameters
      ...(width && { width }),
      ...(height && { height })
    };
    
    const response = await axios.post(
      `${apiBaseUrl}/chat/completions`,
      requestData,
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        timeout
      }
    );
    
    // The image URL is returned in the message content
    const result = response.data;
    
    // Transform response to a more standard format
    if (result.choices && result.choices[0]?.message?.content) {
      const content = result.choices[0].message.content;
      
      // Check if content is an image URL
      if (content.startsWith('http')) {
        res.json({
          success: true,
          data: [{
            url: content,
            revised_prompt: prompt
          }]
        });
      } else {
        // Content might be text or contain an image URL
        res.json({
          success: true,
          data: [{
            url: content,
            revised_prompt: prompt
          }]
        });
      }
    } else {
      res.json(result);
    }
  } catch (error) {
    console.error('Image generation error:', error.response?.data || error.message);
    res.status(error.response?.status || 500).json({
      error: error.response?.data?.error?.message || error.response?.data?.detail || 'Image generation failed'
    });
  }
});

// Image editing endpoint
router.post('/edit', async (req, res) => {
  try {
    const { image, prompt, model, provider: requestedProvider } = req.body;
    
    if (!image || !prompt) {
      return res.status(400).json({ error: 'Image and prompt required' });
    }
    
    const modelId = model || req.config.defaultModel;
    const provider = req.providerContext?.provider;

    if (!provider || (requestedProvider && req.providerContext.providerId !== requestedProvider)) {
      return res.status(400).json({ error: 'Invalid provider context for image editing' });
    }

    const apiKey = req.apiKey;
    const apiBaseUrl = provider.apiBaseUrl;
    const timeout = provider.timeout?.image || 120000;
    
    // For image editing, we might need to send the image in messages
    const requestData = {
      model: modelId,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: prompt
            },
            {
              type: 'image_url',
              image_url: {
                url: image
              }
            }
          ]
        }
      ]
    };
    
    const response = await axios.post(
      `${apiBaseUrl}/chat/completions`,
      requestData,
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        timeout
      }
    );
    
    const result = response.data;
    
    if (result.choices && result.choices[0]?.message?.content) {
      res.json({
        success: true,
        data: [{
          url: result.choices[0].message.content,
          revised_prompt: prompt
        }]
      });
    } else {
      res.json(result);
    }
  } catch (error) {
    console.error('Image edit error:', error.response?.data || error.message);
    res.status(error.response?.status || 500).json({
      error: error.response?.data?.error?.message || 'Image edit failed'
    });
  }
});

export default router;
