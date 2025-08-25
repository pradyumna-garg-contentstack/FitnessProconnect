# 🚀 Deployment Guide - Fitness ProConnect

## 📋 **Prerequisites**

- ✅ Git repository connected to your deployment platform
- ✅ Contentstack CMS credentials
- ✅ Node.js 18+ in production environment

## 🔄 **CI/CD Pipeline Overview**

Our GitHub Actions workflow automatically:

1. **Tests** your code on Node.js 18 & 20
2. **Runs** ESLint, TypeScript checking, and unit tests
3. **Builds** the production application
4. **Deploys** to production on push to `main` branch

## 🛠️ **Platform-Specific Setup**

### **Railway**

1. **Connect Repository** and add environment variables:
   ```bash
   railway login
   railway link [your-project-id]
   
   # Set environment variables
   railway variables set VITE_CONTENTSTACK_API_KEY=your_api_key
   railway variables set VITE_CONTENTSTACK_DELIVERY_TOKEN=your_delivery_token
   railway variables set VITE_CONTENTSTACK_ENVIRONMENT=production
   railway variables set VITE_CONTENTSTACK_REGION=US
   ```

2. **railway.json** (auto-generated):
   ```json
   {
     "build": {
       "builder": "NIXPACKS"
     },
     "deploy": {
       "startCommand": "npm run preview",
       "healthcheckPath": "/"
     }
   }
   ```

## 🔐 **GitHub Secrets Setup**

For automated deployment, add these secrets to your GitHub repository:

### **Required Secrets:**
```
VITE_CONTENTSTACK_API_KEY
VITE_CONTENTSTACK_DELIVERY_TOKEN  
VITE_CONTENTSTACK_ENVIRONMENT
VITE_CONTENTSTACK_REGION
```

### **Platform-Specific Secrets:**
```bash
# For Vercel
VERCEL_TOKEN=your_vercel_token

# For Netlify  
NETLIFY_AUTH_TOKEN=your_netlify_token
NETLIFY_SITE_ID=your_site_id

# For Railway
RAILWAY_TOKEN=your_railway_token
```

### **Adding Secrets:**
1. Go to your GitHub repository
2. Settings → Secrets and variables → Actions
3. Click "New repository secret"
4. Add each secret with its value

## 🎯 **Deployment Commands**

### **Manual Deployment:**
```bash
# Build locally
npm run build

# Preview build
npm run preview

# Deploy with platform CLI
npx vercel --prod           # Vercel
npx netlify deploy --prod   # Netlify  
railway deploy              # Railway
```

### **Automatic Deployment:**
- ✅ **Push to `main`** → Auto-deploy to production
- ✅ **Pull Request** → Auto-build and test
- ✅ **Push to `develop`** → Auto-test only

## 🔍 **Build Verification**

Before deployment, ensure these commands pass:

```bash
npm run lint         # ESLint checks
npm run type-check   # TypeScript validation
npm test -- --run    # All tests pass
npm run build        # Production build succeeds
```

## 📊 **Performance Optimization**

### **Vite Build Optimizations:**
- ✅ **Code Splitting** - Automatic chunking
- ✅ **Tree Shaking** - Dead code elimination  
- ✅ **Asset Optimization** - Images and CSS minification
- ✅ **Caching** - Long-term caching headers

### **Bundle Analysis:**
```bash
# Analyze bundle size
npm run build -- --analyze

# Preview build locally
npm run preview
```

## 🚨 **Troubleshooting**

### **Common Issues:**

1. **Build Fails:**
   ```bash
   # Check TypeScript errors
   npm run type-check
   
   # Check for missing dependencies
   npm ci
   ```

2. **Environment Variables:**
   ```bash
   # Verify variables are prefixed with VITE_
   echo $VITE_CONTENTSTACK_API_KEY
   ```

3. **Routing Issues:**
   - ✅ SPA rewrites configured in `vercel.json` and `netlify.toml`
   - ✅ All routes redirect to `index.html`

### **Debug Deployment:**
```bash
# Check build output
ls -la dist/

# Test production build locally
npm run preview
```

## 🎉 **Deployment Checklist**

### **Pre-Deployment:**
- [ ] All tests passing
- [ ] TypeScript checks clean
- [ ] Environment variables set
- [ ] Build succeeds locally
- [ ] Preview works correctly

### **Post-Deployment:**
- [ ] Site loads correctly
- [ ] Contentstack data displays
- [ ] All routes work
- [ ] Mobile responsive
- [ ] Performance optimized

## 📈 **Monitoring**

### **Recommended Tools:**
- **Vercel Analytics** - Built-in performance monitoring
- **Netlify Analytics** - Traffic and performance insights
- **Google PageSpeed Insights** - Performance scoring
- **Contentstack Logs** - API usage monitoring

---

## 🚀 **Ready to Deploy!**

Your Fitness ProConnect project is configured for professional CI/CD deployment across multiple platforms. Choose your preferred platform and follow the setup guide above.

**Happy Deploying!** 🎯 