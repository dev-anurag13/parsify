# Invoice PDF Data Extractor

A React + Vite web application that extracts structured data from PDF invoices using Claude AI. Upload one or more PDF invoices, and the app will automatically extract vendor information, invoice details, line items, and amounts.

## Features

- **Multiple PDF Upload**: Drag and drop or browse to select multiple PDF invoices
- **AI-Powered Extraction**: Uses Claude Sonnet 4 to intelligently extract structured data
- **Real-time Processing**: Visual progress indicators for each file being processed
- **Interactive Results Table**: View all extracted invoices with expandable rows for line items
- **CSV Export**: Export all extracted data to CSV format
- **Error Handling**: Graceful error handling with retry functionality for failed extractions
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Tech Stack

- **React 18** - UI framework
- **Vite** - Build tool and dev server
- **Claude API** - AI-powered data extraction
- **Pure CSS** - No external UI libraries

## Prerequisites

- Node.js (v20.19.0 or higher, or v22.12.0 or higher)
- npm (v10 or higher)
- Anthropic API key (get one at https://console.anthropic.com/)

## Setup and Installation

### 1. Clone or Download the Project

```bash
cd pdf-data-extractor
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure API Key

Create a `.env` file in the project root:

```bash
cp .env.example .env
```

Edit the `.env` file and add your Anthropic API key:

```
VITE_ANTHROPIC_API_KEY=your_actual_api_key_here
```

**Important**: Never commit your `.env` file to version control. It's already included in `.gitignore`.

### 4. Run the Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## Usage

1. **Upload PDFs**: Drag and drop PDF invoice files onto the upload zone, or click to browse and select files
2. **Review Selection**: See the list of selected files with their names and sizes
3. **Process**: Click "Process Files" to start the extraction
4. **View Progress**: Watch real-time progress as each PDF is processed
5. **Review Results**: See all extracted data in a table format
6. **Expand Details**: Click any row to view line items and additional details
7. **Export**: Click "Export CSV" to download all data as a CSV file
8. **Start Over**: Click "Start Over" to process more invoices

## Extracted Data Fields

The app extracts the following information from each invoice:

- Vendor Name
- Invoice Number
- Invoice Date
- Due Date
- Subtotal
- Tax Amount
- Total Amount
- Currency
- Line Items (Description, Quantity, Unit Price, Amount)

## Building for Production

To create a production build:

```bash
npm run build
```

The optimized files will be in the `dist` folder.

To preview the production build locally:

```bash
npm run preview
```

## Deployment on Netlify

### Option 1: Deploy via Netlify CLI

1. Install Netlify CLI:

```bash
npm install -g netlify-cli
```

2. Build and deploy:

```bash
npm run build
netlify deploy --prod
```

3. When prompted:
   - Choose "Create & configure a new site" or select an existing site
   - Set publish directory to: `dist`

4. Set environment variable:

```bash
netlify env:set VITE_ANTHROPIC_API_KEY your_api_key_here
```

### Option 2: Deploy via Netlify Dashboard

1. **Push your code to GitHub** (create a new repository and push your code)

2. **Connect to Netlify**:
   - Go to [https://app.netlify.com](https://app.netlify.com)
   - Click "Add new site" → "Import an existing project"
   - Choose "GitHub" and select your repository

3. **Configure build settings**:
   - Build command: `npm run build`
   - Publish directory: `dist`

4. **Set environment variable**:
   - Go to Site settings → Environment variables
   - Click "Add a variable"
   - Key: `VITE_ANTHROPIC_API_KEY`
   - Value: Your Anthropic API key
   - Click "Create variable"

5. **Deploy**:
   - Click "Deploy site"
   - Your site will be live in a few minutes!

### Option 3: Deploy via Netlify UI (Drag & Drop)

1. Build your project:

```bash
npm run build
```

2. Go to [https://app.netlify.com/drop](https://app.netlify.com/drop)

3. Drag and drop your `dist` folder

4. Once deployed, add your environment variable:
   - Go to Site settings → Environment variables
   - Add `VITE_ANTHROPIC_API_KEY` with your API key

5. Redeploy the site for the environment variable to take effect

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `VITE_ANTHROPIC_API_KEY` | Your Anthropic API key for Claude access | Yes |

**Note**: In Vite, environment variables must be prefixed with `VITE_` to be exposed to the client-side code.

## API Rate Limits and Costs

- The app uses Claude Sonnet 4 model
- Each PDF extraction uses approximately 1,500-2,000 tokens
- Check Anthropic's pricing page for current rates: https://www.anthropic.com/pricing
- Consider implementing rate limiting for production use

## Error Handling

The app handles various error scenarios:

- **Invalid file type**: Files that aren't PDFs are rejected during upload
- **API errors**: Network or API failures show error messages with retry option
- **Parse errors**: If Claude returns malformed JSON, a parse error is shown
- **Missing API key**: Clear error message if API key is not configured

## Browser Compatibility

The app works in all modern browsers that support:
- ES6+ JavaScript
- Fetch API
- FileReader API
- CSS Grid and Flexbox

Tested on:
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Security Considerations

- The API key is used directly from the browser (enabled via `anthropic-dangerous-direct-browser-access` header)
- For production applications, consider implementing a backend proxy to protect your API key
- Never commit your `.env` file to version control
- The `.gitignore` file already excludes `.env` files

## Troubleshooting

### API Key Not Working

- Ensure your `.env` file is in the project root
- Verify the variable name is exactly `VITE_ANTHROPIC_API_KEY`
- Restart the dev server after creating/modifying `.env`
- Check that your API key is valid at https://console.anthropic.com/

### Build Errors

- Clear node_modules and reinstall: `rm -rf node_modules && npm install`
- Clear Vite cache: `rm -rf node_modules/.vite`
- Ensure Node.js version meets requirements

### PDF Not Processing

- Verify the PDF is not password-protected
- Check file size (very large PDFs may take longer)
- Check browser console for detailed error messages

## Project Structure

```
pdf-data-extractor/
├── public/
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── App.jsx              # Main app component with state management
│   ├── App.css              # App component styles
│   ├── Uploader.jsx         # File upload and drag-drop component
│   ├── Uploader.css         # Uploader styles
│   ├── Processor.jsx        # Handles API calls and progress display
│   ├── Processor.css        # Processor styles
│   ├── Results.jsx          # Results table with expandable rows
│   ├── Results.css          # Results styles
│   ├── api.js               # Claude API integration
│   ├── utils.js             # Utility functions (base64, CSV generation)
│   ├── main.jsx             # React entry point
│   └── index.css            # Global styles
├── .env.example             # Example environment variables
├── .gitignore               # Git ignore rules
├── index.html               # HTML template
├── package.json             # Project dependencies
├── vite.config.js           # Vite configuration
└── README.md                # This file
```

## License

This project is provided as-is for educational and commercial use.

## Support

For issues related to:
- **Claude API**: Visit https://docs.anthropic.com/
- **Vite**: Visit https://vitejs.dev/
- **React**: Visit https://react.dev/

## Future Enhancements

Potential improvements for this application:

- Backend proxy for API key security
- Batch processing optimization
- Support for other document formats (images, Word docs)
- Data validation and field mapping customization
- Integration with accounting software
- User authentication and document history
- OCR for scanned PDFs
