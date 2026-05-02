# Parsify - Architecture & Functionality Diagram

## High-Level System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER INTERFACE                          │
│                    (React + Vite Web App)                       │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                      APPLICATION FLOW                           │
│                                                                 │
│  ┌──────────┐      ┌──────────┐      ┌──────────┐             │
│  │  Upload  │ ───▶ │Processing│ ───▶ │ Results  │             │
│  │  State   │      │  State   │      │  State   │             │
│  └──────────┘      └──────────┘      └──────────┘             │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                     CLAUDE API (Anthropic)                      │
│              Model: claude-sonnet-4-20250514                    │
└─────────────────────────────────────────────────────────────────┘
```

## Detailed Functionality Flow

```
┌──────────────────────────────────────────────────────────────────────┐
│ STEP 1: FILE UPLOAD                                                  │
├──────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  User Action: Drag & drop PDF or click to browse                    │
│       │                                                              │
│       ├─ Validate: Must be PDF file                                 │
│       ├─ Display: File name & size                                  │
│       └─ Enable: "Extract Data" button                              │
│                                                                      │
└──────────────────────────────────────────────────────────────────────┘
                              ▼
┌──────────────────────────────────────────────────────────────────────┐
│ STEP 2: DATA PROCESSING                                              │
├──────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  [File] ──▶ Convert to Base64 ──▶ Send to Claude API               │
│                                          │                           │
│                                          ├─ Status: "Reading PDF"    │
│                                          ├─ Status: "Analyzing..."   │
│                                          └─ Status: "Extracting..."  │
│                                                                      │
│  API Request Structure:                                              │
│  {                                                                   │
│    model: "claude-sonnet-4-20250514",                               │
│    max_tokens: 2000,                                                │
│    messages: [{                                                      │
│      role: "user",                                                   │
│      content: [                                                      │
│        { type: "document", source: { base64_data } },               │
│        { type: "text", text: "Extract invoice data..." }            │
│      ]                                                               │
│    }]                                                                │
│  }                                                                   │
│                                                                      │
└──────────────────────────────────────────────────────────────────────┘
                              ▼
┌──────────────────────────────────────────────────────────────────────┐
│ STEP 3: DATA EXTRACTION (Claude Response)                            │
├──────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  Claude extracts structured JSON:                                    │
│                                                                      │
│  {                                                                   │
│    "vendor_name": "ABC Corp",                                        │
│    "invoice_number": "INV-2024-001",                                │
│    "invoice_date": "2024-04-26",                                    │
│    "due_date": "2024-05-26",                                        │
│    "subtotal": "1000.00",                                           │
│    "tax_amount": "100.00",                                          │
│    "total_amount": "1100.00",                                       │
│    "currency": "USD",                                               │
│    "line_items": [                                                  │
│      {                                                               │
│        "description": "Service A",                                   │
│        "quantity": "10",                                             │
│        "unit_price": "100.00",                                       │
│        "amount": "1000.00"                                          │
│      }                                                               │
│    ]                                                                 │
│  }                                                                   │
│                                                                      │
└──────────────────────────────────────────────────────────────────────┘
                              ▼
┌──────────────────────────────────────────────────────────────────────┐
│ STEP 4: DISPLAY RESULTS                                              │
├──────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌─────────────────────────────────────────────────────────┐        │
│  │  SUMMARY METRICS (4 Cards)                              │        │
│  │  ┌──────┐  ┌──────┐  ┌──────┐  ┌──────┐               │        │
│  │  │Vendor│  │Inv No│  │ Date │  │Total │               │        │
│  │  └──────┘  └──────┘  └──────┘  └──────┘               │        │
│  └─────────────────────────────────────────────────────────┘        │
│                                                                      │
│  ┌─────────────────────────────────────────────────────────┐        │
│  │  LINE ITEMS TABLE                                        │        │
│  │  ┌──────────┬──────┬──────────┬────────┐               │        │
│  │  │Description│ Qty  │Unit Price│ Amount │               │        │
│  │  ├──────────┼──────┼──────────┼────────┤               │        │
│  │  │Service A │  10  │  100.00  │1000.00 │               │        │
│  │  └──────────┴──────┴──────────┴────────┘               │        │
│  │  ├────────────────────────────────────┤                │        │
│  │  │ Subtotal              1000.00      │                │        │
│  │  │ Tax                    100.00      │                │        │
│  │  │ Total                 1100.00      │                │        │
│  │  └────────────────────────────────────┘                │        │
│  └─────────────────────────────────────────────────────────┘        │
│                                                                      │
│  Actions Available:                                                  │
│  ├─ Export CSV: Download all data as CSV file                       │
│  └─ Extract Another: Reset to upload state                          │
│                                                                      │
└──────────────────────────────────────────────────────────────────────┘
```

## Component Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                          App.jsx                                │
│                    (Main Application)                           │
│                                                                 │
│  State Management:                                              │
│  ├─ state: 'upload' | 'processing' | 'results'                │
│  ├─ file: PDF file object                                      │
│  ├─ extractedData: JSON response from Claude                   │
│  └─ error: Error messages                                      │
│                                                                 │
│  Event Handlers:                                                │
│  ├─ handleDrag/Drop: File upload via drag & drop               │
│  ├─ handleFileChange: File upload via browse                   │
│  ├─ handleExtract: Process PDF through API                     │
│  ├─ handleExportCSV: Generate and download CSV                 │
│  └─ handleReset: Return to upload state                        │
└─────────────────────────────────────────────────────────────────┘
              │                    │                    │
              ▼                    ▼                    ▼
    ┌─────────────┐      ┌─────────────┐      ┌─────────────┐
    │   api.js    │      │  utils.js   │      │  App.css    │
    │             │      │             │      │             │
    │ - Claude    │      │ - Base64    │      │ - Dark      │
    │   API       │      │   convert   │      │   theme     │
    │   calls     │      │ - CSV       │      │ - Premium   │
    │             │      │   export    │      │   styling   │
    └─────────────┘      └─────────────┘      └─────────────┘
```

## Technology Stack

```
┌─────────────────────────────────────────────────────────────────┐
│                        FRONTEND                                 │
├─────────────────────────────────────────────────────────────────┤
│  Framework:     React 18                                        │
│  Build Tool:    Vite 5.4.11                                     │
│  Language:      JavaScript (JSX)                                │
│  Styling:       Pure CSS (No libraries)                         │
│  Fonts:         Fraunces (serif), IBM Plex Mono (monospace)    │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                         API                                     │
├─────────────────────────────────────────────────────────────────┤
│  Service:       Anthropic Claude API                            │
│  Model:         claude-sonnet-4-20250514                        │
│  Auth:          API Key (VITE_ANTHROPIC_API_KEY)               │
│  Protocol:      REST (HTTPS)                                    │
│  Data Format:   JSON                                            │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                      DEPLOYMENT                                 │
├─────────────────────────────────────────────────────────────────┤
│  Platform:      Netlify                                         │
│  Repository:    GitHub                                          │
│  Build Command: npm run build                                   │
│  Output Dir:    dist/                                           │
│  Auto Deploy:   Yes (on push to main)                          │
└─────────────────────────────────────────────────────────────────┘
```

## Data Flow Sequence

```
User                Browser              API Module          Claude API
 │                     │                     │                    │
 │  Upload PDF        │                     │                    │
 ├───────────────────▶│                     │                    │
 │                     │                     │                    │
 │  Click Extract     │                     │                    │
 ├───────────────────▶│                     │                    │
 │                     │  Convert to Base64 │                    │
 │                     ├───────────────────▶│                    │
 │                     │                     │  POST /messages   │
 │                     │                     │  (PDF + prompt)   │
 │                     │                     ├───────────────────▶│
 │                     │                     │                    │
 │                     │                     │   Processing...    │
 │                     │                     │                    │
 │                     │                     │  JSON Response    │
 │                     │                     │◀───────────────────┤
 │                     │  Parsed Data        │                    │
 │                     │◀───────────────────┤                    │
 │  Display Results   │                     │                    │
 │◀───────────────────┤                     │                    │
 │                     │                     │                    │
 │  Export CSV        │                     │                    │
 ├───────────────────▶│                     │                    │
 │                     │  Generate CSV      │                    │
 │                     │  Download File     │                    │
 │◀───────────────────┤                     │                    │
 │                     │                     │                    │
```

## Key Features Summary

✅ **Drag & Drop Upload** - Intuitive PDF file upload
✅ **Real-time Processing** - Visual progress indicators
✅ **AI-Powered Extraction** - Claude Sonnet 4 intelligence
✅ **Structured Data Output** - Clean JSON format
✅ **Interactive Results** - Expandable line items table
✅ **CSV Export** - One-click data download
✅ **Error Handling** - Graceful failure management
✅ **Responsive Design** - Works on all devices
✅ **Dark Theme** - Premium aesthetic
✅ **Zero Dependencies** - Pure CSS, no UI libraries

## Security & Best Practices

```
┌─────────────────────────────────────────────────────────────────┐
│  Security Measures:                                             │
│  ├─ API key stored in environment variables (not in code)      │
│  ├─ .env file excluded from git (.gitignore)                   │
│  ├─ Client-side API calls with browser access header           │
│  └─ File type validation (PDF only)                            │
│                                                                 │
│  Performance:                                                   │
│  ├─ Single-page application (SPA) - fast navigation            │
│  ├─ Minimal bundle size (no heavy libraries)                   │
│  ├─ Optimized build with Vite                                  │
│  └─ Lazy loading where applicable                              │
│                                                                 │
│  Deployment:                                                    │
│  ├─ Continuous deployment via Netlify                          │
│  ├─ Automatic builds on git push                               │
│  ├─ Environment variables managed in Netlify dashboard         │
│  └─ CDN distribution for global access                         │
└─────────────────────────────────────────────────────────────────┘
```

## Error Handling Flow

```
┌─────────────────────────────────────────────────────────────────┐
│  Error Type                  │  Handling Strategy               │
├──────────────────────────────┼──────────────────────────────────┤
│  Invalid file type           │  Show error, prevent upload      │
│  Missing API key             │  Display config error message    │
│  API request failed          │  Show error, offer retry         │
│  JSON parse error            │  Attempt extraction, show error  │
│  Network timeout             │  Show error, return to upload    │
│  Large file (slow)           │  Progress indicator, cancellable │
└─────────────────────────────────────────────────────────────────┘
```

## Future Enhancement Possibilities

- 📊 Batch processing (multiple PDFs)
- 💾 Data history/storage
- 🔍 Search within extracted data
- 📧 Email integration
- 🔗 Webhook notifications
- 📱 Mobile app version
- 🌍 Multi-language support
- 🔐 User authentication
- 📈 Analytics dashboard
