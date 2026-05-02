# Parsify - Visual Flowchart

## Main Application Flow (Mermaid Diagram)

Copy this into any Mermaid-compatible viewer (GitHub, GitLab, Notion, etc.):

```mermaid
flowchart TD
    Start([User Opens Parsify]) --> Upload[Upload Screen]
    
    Upload -->|Drag & Drop or Browse| FileSelect{Valid PDF?}
    FileSelect -->|No| Error1[Show Error: Invalid File Type]
    Error1 --> Upload
    FileSelect -->|Yes| FileLoaded[Display File Name & Size]
    
    FileLoaded --> BtnEnabled[Enable Extract Button]
    BtnEnabled -->|User Clicks Extract| Processing[Processing State]
    
    Processing --> Status1[Status: Reading PDF...]
    Status1 --> Convert[Convert PDF to Base64]
    Convert --> Status2[Status: Analyzing document...]
    Status2 --> APICall[Send to Claude API]
    
    APICall -->|POST Request| Claude[Claude Sonnet 4 Model]
    Claude -->|Processing| Status3[Status: Extracting data...]
    Claude -->|Success| Response[Receive JSON Response]
    
    Response --> Parse{Parse JSON}
    Parse -->|Success| Results[Results Screen]
    Parse -->|Error| Error2[Show Parse Error]
    Error2 --> Upload
    
    APICall -->|API Error| Error3[Show API Error with Retry]
    Error3 --> Upload
    
    Results --> Display[Display Summary Cards]
    Display --> Table[Show Line Items Table]
    Table --> Actions{User Action?}
    
    Actions -->|Export CSV| CSV[Generate & Download CSV]
    CSV --> Actions
    Actions -->|Extract Another| Upload
    
    style Start fill:#e07b39
    style Upload fill:#1a1a17
    style Processing fill:#2563EB
    style Claude fill:#10b981
    style Results fill:#1a1a17
    style Error1 fill:#ef4444
    style Error2 fill:#ef4444
    style Error3 fill:#ef4444
```

## System Architecture (Mermaid Diagram)

```mermaid
graph TB
    subgraph Browser["🌐 Browser (Client-Side)"]
        UI[React Application<br/>Vite + JSX]
        State[State Management<br/>upload | processing | results]
        UI --> State
    end
    
    subgraph Components["📦 Components"]
        AppJSX[App.jsx<br/>Main Component]
        API[api.js<br/>Claude API Integration]
        Utils[utils.js<br/>Base64 & CSV Utils]
        CSS[App.css<br/>Dark Theme Styling]
    end
    
    subgraph External["☁️ External Services"]
        Claude[Claude API<br/>Anthropic Sonnet 4]
        Netlify[Netlify<br/>Hosting & CDN]
        GitHub[GitHub<br/>Source Control]
    end
    
    UI --> AppJSX
    AppJSX --> API
    AppJSX --> Utils
    AppJSX --> CSS
    API --> Claude
    
    GitHub -->|Auto Deploy| Netlify
    Netlify -->|Serves| UI
    
    style Browser fill:#0f0f0d
    style Components fill:#1a1a17
    style External fill:#2e2e2a
    style Claude fill:#e07b39
```

## Data Flow Sequence (Mermaid Diagram)

```mermaid
sequenceDiagram
    participant U as User
    participant B as Browser/UI
    participant A as API Module
    participant C as Claude API
    
    U->>B: Upload PDF File
    B->>B: Validate file type
    B->>U: Show file details
    
    U->>B: Click "Extract Data"
    B->>A: Send PDF for processing
    
    A->>A: Convert PDF to Base64
    Note over A: Status: Reading PDF...
    
    A->>C: POST /messages<br/>(base64 PDF + prompt)
    Note over C: Status: Analyzing document...
    
    C->>C: Process with AI Model
    Note over C: Status: Extracting data...
    
    C->>A: Return JSON data
    A->>A: Parse JSON response
    
    A->>B: Send structured data
    B->>U: Display results<br/>(cards + table)
    
    U->>B: Click "Export CSV"
    B->>B: Generate CSV file
    B->>U: Download CSV
    
    U->>B: Click "Extract Another"
    B->>U: Reset to upload screen
```

## Component Structure (Mermaid Diagram)

```mermaid
graph LR
    subgraph App["App.jsx - Main Application"]
        States[Three States:<br/>1. Upload<br/>2. Processing<br/>3. Results]
        Handlers[Event Handlers:<br/>- File upload<br/>- Extract<br/>- Export CSV<br/>- Reset]
    end
    
    subgraph Modules["Supporting Modules"]
        API[api.js<br/>extractInvoiceData]
        Utils1[utils.js<br/>fileToBase64]
        Utils2[utils.js<br/>generateCSV]
    end
    
    subgraph Styling["Styling"]
        CSS[App.css<br/>Dark Theme]
        Fonts[Fonts:<br/>- Fraunces serif<br/>- IBM Plex Mono]
    end
    
    States --> Handlers
    Handlers --> API
    Handlers --> Utils1
    Handlers --> Utils2
    App --> CSS
    CSS --> Fonts
    
    style App fill:#1a1a17
    style Modules fill:#2e2e2a
    style Styling fill:#0f0f0d
```

## State Management Flow (Mermaid Diagram)

```mermaid
stateDiagram-v2
    [*] --> Upload: App Loads
    
    Upload --> Upload: Drag/Drop File
    Upload --> Upload: Browse & Select
    Upload --> Upload: Remove File
    Upload --> Processing: Click Extract
    
    Processing --> Processing: Show Progress
    Processing --> Results: Extraction Success
    Processing --> Upload: Extraction Error
    Processing --> Upload: User Cancels
    
    Results --> Results: View Line Items
    Results --> Results: Export CSV
    Results --> Upload: Extract Another
    
    note right of Upload
        - File selection UI
        - Validation
        - Extract button
    end note
    
    note right of Processing
        - Progress indicators
        - Status messages
        - Cancel option
    end note
    
    note right of Results
        - Summary metrics
        - Line items table
        - Export/Reset actions
    end note
```

---

## How to Use These Diagrams

### 1. **In GitHub/GitLab READMEs**
Simply paste the mermaid code blocks - they render automatically!

### 2. **Convert to Images**
Use online tools:
- https://mermaid.live - Paste code, download as PNG/SVG
- https://mermaid.ink - Generate image URLs

### 3. **In Documentation Tools**
Most modern tools support Mermaid:
- Notion
- Confluence
- GitBook
- Docusaurus
- MkDocs

### 4. **In Presentations**
Export as PNG/SVG from mermaid.live and insert into:
- PowerPoint
- Google Slides
- Keynote

---

## Quick Summary for Documentation

**Parsify** is an AI-powered invoice data extraction tool that:

1. **Accepts** PDF invoice uploads via drag-and-drop or file browser
2. **Processes** PDFs using Claude Sonnet 4 AI model
3. **Extracts** structured data (vendor, amounts, line items, etc.)
4. **Displays** results in an interactive table with summary cards
5. **Exports** data to CSV format for further analysis

**Tech Stack:** React + Vite + Pure CSS + Claude API  
**Deployment:** Netlify with continuous deployment from GitHub  
**Theme:** Premium dark UI with amber accent (#e07b39)
