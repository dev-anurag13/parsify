import { fileToBase64 } from './utils'

const API_KEY = import.meta.env.VITE_ANTHROPIC_API_KEY
const API_URL = 'https://api.anthropic.com/v1/messages'

export async function extractInvoiceData(file) {
  if (!API_KEY) {
    throw new Error('API key not configured. Please set VITE_ANTHROPIC_API_KEY in your .env file')
  }

  try {
    const base64Data = await fileToBase64(file)

    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': API_KEY,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true'
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 2000,
        messages: [{
          role: 'user',
          content: [
            {
              type: 'document',
              source: {
                type: 'base64',
                media_type: 'application/pdf',
                data: base64Data
              }
            },
            {
              type: 'text',
              text: 'Extract all invoice data from this PDF. Respond ONLY with a JSON object with these fields: vendor_name, invoice_number, invoice_date, due_date, subtotal, tax_amount, total_amount, currency, line_items (array of: description, quantity, unit_price, amount). No markdown, no explanation, pure JSON only.'
            }
          ]
        }]
      })
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.error?.message || `API request failed with status ${response.status}`)
    }

    const data = await response.json()
    
    if (!data.content || !data.content[0] || !data.content[0].text) {
      throw new Error('Invalid response format from API')
    }

    const responseText = data.content[0].text.trim()
    
    let jsonData
    try {
      jsonData = JSON.parse(responseText)
    } catch (parseError) {
      const jsonMatch = responseText.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        jsonData = JSON.parse(jsonMatch[0])
      } else {
        throw new Error('Failed to parse JSON from Claude response. Response was not valid JSON.')
      }
    }

    return jsonData
  } catch (error) {
    if (error.message.includes('JSON')) {
      throw new Error(`Parse error: ${error.message}`)
    }
    throw error
  }
}
