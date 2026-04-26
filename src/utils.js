export function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    
    reader.onload = () => {
      const base64String = reader.result.split(',')[1]
      resolve(base64String)
    }
    
    reader.onerror = () => {
      reject(new Error('Failed to read file'))
    }
    
    reader.readAsDataURL(file)
  })
}

export function generateCSV(results) {
  const headers = [
    'File Name',
    'Vendor Name',
    'Invoice Number',
    'Invoice Date',
    'Due Date',
    'Subtotal',
    'Tax Amount',
    'Total Amount',
    'Currency'
  ]

  const rows = results.map(result => {
    const data = result.data
    return [
      result.fileName,
      data.vendor_name || '',
      data.invoice_number || '',
      data.invoice_date || '',
      data.due_date || '',
      data.subtotal || '',
      data.tax_amount || '',
      data.total_amount || '',
      data.currency || ''
    ]
  })

  const escapeCsvValue = (value) => {
    const stringValue = String(value)
    if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
      return `"${stringValue.replace(/"/g, '""')}"`
    }
    return stringValue
  }

  const csvContent = [
    headers.map(escapeCsvValue).join(','),
    ...rows.map(row => row.map(escapeCsvValue).join(','))
  ].join('\n')

  return csvContent
}
