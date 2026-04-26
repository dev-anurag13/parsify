import { useState, useRef } from 'react'
import { extractInvoiceData } from './api'
import { generateCSV } from './utils'
import './App.css'

function App() {
  const [state, setState] = useState('upload') // 'upload', 'processing', 'results'
  const [file, setFile] = useState(null)
  const [dragActive, setDragActive] = useState(false)
  const [error, setError] = useState('')
  const [progress, setProgress] = useState('')
  const [extractedData, setExtractedData] = useState(null)
  const fileInputRef = useRef(null)

  const handleDrag = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    setError('')

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0]
      if (droppedFile.type === 'application/pdf') {
        setFile(droppedFile)
      } else {
        setError('Please upload a PDF file')
      }
    }
  }

  const handleFileChange = (e) => {
    setError('')
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0]
      if (selectedFile.type === 'application/pdf') {
        setFile(selectedFile)
      } else {
        setError('Please upload a PDF file')
      }
    }
  }

  const handleBrowseClick = () => {
    fileInputRef.current?.click()
  }

  const handleRemoveFile = () => {
    setFile(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
  }

  const handleExtract = async () => {
    if (!file) {
      setError('Please select a PDF file')
      return
    }

    setError('')
    setState('processing')
    setProgress('Reading PDF...')

    try {
      await new Promise(resolve => setTimeout(resolve, 500))
      setProgress('Analyzing document...')
      
      const data = await extractInvoiceData(file)
      
      setProgress('Extracting data...')
      await new Promise(resolve => setTimeout(resolve, 300))
      
      setExtractedData(data)
      setState('results')
    } catch (err) {
      setState('upload')
      setError(err.message || 'Failed to extract data')
    }
  }

  const handleExportCSV = () => {
    const results = [{ fileName: file.name, success: true, data: extractedData }]
    const csv = generateCSV(results)
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `invoice-data-${new Date().toISOString().split('T')[0]}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(url)
  }

  const handleReset = () => {
    setState('upload')
    setFile(null)
    setExtractedData(null)
    setError('')
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <div className="app">
      <nav className="navbar">
        <div className="navbar-brand">
          <h1 className="logo">Parsify</h1>
          <p className="tagline">Invoice data extraction, automated</p>
        </div>
      </nav>

      <main className="main">
        {/* Upload Card - Always visible but minimized in results state */}
        <div className={`upload-card ${state === 'results' ? 'minimized' : ''}`}>
          {state === 'upload' && (
            <>
              <div
                className={`upload-zone ${dragActive ? 'drag-active' : ''}`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf"
                  onChange={handleFileChange}
                  style={{ display: 'none' }}
                />
                <svg className="upload-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <p className="upload-text">Drop invoice PDF here</p>
                <button type="button" className="browse-link" onClick={handleBrowseClick}>
                  or browse files
                </button>
              </div>

              {file && (
                <div className="file-selected">
                  <div className="file-info">
                    <span className="file-name">{file.name}</span>
                    <span className="file-size">{formatFileSize(file.size)}</span>
                  </div>
                  <button className="remove-file" onClick={handleRemoveFile}>×</button>
                </div>
              )}

              <button className="extract-button" onClick={handleExtract} disabled={!file}>
                Extract Data →
              </button>

              {error && <div className="error-message">{error}</div>}
            </>
          )}

          {state === 'processing' && (
            <div className="processing-content">
              {file && <p className="processing-filename">{file.name}</p>}
              <div className="progress-bar">
                <div className="progress-fill" />
              </div>
              <p className="progress-text">{progress}</p>
              <button className="cancel-link" onClick={handleReset}>Cancel</button>
            </div>
          )}
        </div>

        {/* Results Section */}
        {state === 'results' && extractedData && (
          <div className="results-section">
            <div className="results-header">
              <span className="results-filename">{file.name}</span>
              <button className="export-button" onClick={handleExportCSV}>
                Export CSV
              </button>
            </div>

            <div className="metrics-grid">
              <div className="metric-card">
                <span className="metric-label">Vendor</span>
                <span className="metric-value">{extractedData.vendor_name || '—'}</span>
              </div>
              <div className="metric-card">
                <span className="metric-label">Invoice No</span>
                <span className="metric-value">{extractedData.invoice_number || '—'}</span>
              </div>
              <div className="metric-card">
                <span className="metric-label">Date</span>
                <span className="metric-value">{extractedData.invoice_date || '—'}</span>
              </div>
              <div className="metric-card">
                <span className="metric-label">Total</span>
                <span className="metric-value">
                  {extractedData.currency || ''} {extractedData.total_amount || '—'}
                </span>
              </div>
            </div>

            {extractedData.line_items && extractedData.line_items.length > 0 && (
              <div className="table-container">
                <table className="line-items-table">
                  <thead>
                    <tr>
                      <th>Description</th>
                      <th>Qty</th>
                      <th>Unit Price</th>
                      <th>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {extractedData.line_items.map((item, idx) => (
                      <tr key={idx}>
                        <td>{item.description || '—'}</td>
                        <td>{item.quantity || '—'}</td>
                        <td>{item.unit_price || '—'}</td>
                        <td>{item.amount || '—'}</td>
                      </tr>
                    ))}
                    <tr className="summary-row">
                      <td colSpan="3">Subtotal</td>
                      <td>{extractedData.subtotal || '—'}</td>
                    </tr>
                    <tr className="summary-row">
                      <td colSpan="3">Tax</td>
                      <td>{extractedData.tax_amount || '—'}</td>
                    </tr>
                    <tr className="summary-row total-row">
                      <td colSpan="3">Total</td>
                      <td>{extractedData.total_amount || '—'}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}

            <button className="reset-button" onClick={handleReset}>
              Extract Another
            </button>
          </div>
        )}
      </main>
    </div>
  )
}

export default App
