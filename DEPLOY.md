# Parsify - Netlify Deployment Guide

## Quick Deploy to Netlify

### Prerequisites
- GitHub account
- Netlify account (free tier is perfect)
- Your Anthropic API key

### Step 1: Push to GitHub ✓ (Already done!)

Your code is ready in git. Just need to push to GitHub:

```bash
# Create repo on GitHub first, then:
git remote add origin https://github.com/YOUR-USERNAME/parsify.git
git branch -M main
git push -u origin main
```

### Step 2: Deploy on Netlify

#### Method 1: Netlify Dashboard (Easiest)

1. **Go to Netlify**: https://app.netlify.com
2. **Sign up/Login** (can use your GitHub account)
3. **Click "Add new site"** → **"Import an existing project"**
4. **Choose GitHub** and authorize Netlify
5. **Select your `parsify` repository**
6. **Configure build settings**:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
   - Leave other settings as default
7. **Add environment variable** (IMPORTANT):
   - Click "Add environment variables"
   - **Key**: `VITE_ANTHROPIC_API_KEY`
   - **Value**: Your Anthropic API key (starts with `sk-ant-`)
   - Click "Add"
8. **Click "Deploy site"**

Your site will build in 1-2 minutes and you'll get a URL like:
`https://random-name-123.netlify.app`

#### Method 2: Netlify CLI (Alternative)

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login to Netlify
netlify login

# Build your site
npm run build

# Deploy
netlify deploy --prod

# Follow prompts:
# - Create & configure new site
# - Publish directory: dist

# Set environment variable
netlify env:set VITE_ANTHROPIC_API_KEY your_api_key_here
```

### Step 3: Configure Custom Domain (Optional)

1. In Netlify dashboard, go to **Site settings** → **Domain management**
2. Click **Add custom domain**
3. Follow instructions to configure DNS

### Step 4: Test Your Deployment

1. Visit your Netlify URL
2. Upload a test PDF invoice
3. Click "Extract Data →"
4. Verify the extraction works

### Troubleshooting

**Build Failed?**
- Check the build logs in Netlify dashboard
- Ensure `VITE_ANTHROPIC_API_KEY` is set correctly

**App loads but extraction fails?**
- Environment variable might be missing
- Go to Site settings → Environment variables
- Verify `VITE_ANTHROPIC_API_KEY` exists
- Click "Trigger deploy" to rebuild

**CORS errors?**
- The API uses `anthropic-dangerous-direct-browser-access: true`
- This is intended for client-side apps
- No backend proxy needed

### Continuous Deployment

Every time you push to GitHub main branch:
```bash
git add .
git commit -m "Update feature"
git push
```

Netlify will automatically rebuild and deploy! 🚀

### Environment Variables Needed

Only one:
- `VITE_ANTHROPIC_API_KEY` - Your Anthropic API key

### Build Settings Summary

```
Build command: npm run build
Publish directory: dist
Node version: 18 or higher (auto-detected)
```

---

## Need Help?

- Netlify Docs: https://docs.netlify.com
- Vite Docs: https://vitejs.dev/guide/static-deploy.html#netlify
