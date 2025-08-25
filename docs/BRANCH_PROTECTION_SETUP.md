# 🛡️ Branch Protection Setup Guide

## 🎯 **Goal: Two-Tier Deployment Protection**

Your new deployment strategy ensures **only validated code** reaches both staging and production:

- **Feature branches** → PR to `main` → **Staging/Development**
- **Main branch** → PR to `production` → **Production Deployment**

## ⚙️ **GitHub Branch Protection Rules**

You need to set up protection for **BOTH** branches:

### **Step 1: Protect MAIN Branch (Staging)**

1. Go to your GitHub repository
2. Click **Settings** tab → **Branches** (left sidebar)
3. Click **Add rule** for `main` branch

#### **Branch name pattern:**
```
main
```

#### **Main Branch Protection Settings:**

✅ **Require a pull request before merging**
- Require approvals: `1`
- Dismiss stale PR approvals when new commits are pushed

✅ **Require status checks to pass before merging**
- Require branches to be up to date before merging
- **Required status checks:**
  - `validate / Validate Code (20)`
  - `validate / Validate Code (18)`

✅ **Require conversation resolution before merging**

✅ **Require linear history** (keeps git history clean)

✅ **Include administrators**

### **Step 2: Protect PRODUCTION Branch (Live Site)**

1. Click **Add rule** for `production` branch

#### **Branch name pattern:**
```
production
```

#### **Production Branch Protection Settings:**

✅ **Require a pull request before merging**
- Require approvals: `2` (⚠️ **Higher approval requirement for production**)
- Dismiss stale PR approvals when new commits are pushed
- Require review from code owners (if you have CODEOWNERS file)

✅ **Require status checks to pass before merging**
- Require branches to be up to date before merging
- **Required status checks:**
  - `validate / Validate Code (20)`
  - `validate / Validate Code (18)`

✅ **Require conversation resolution before merging**

✅ **Require signed commits** ⚠️ **Recommended for production**

✅ **Require linear history**

✅ **Include administrators**

✅ **Restrict pushes that create files exceeding 100MB**

## 🔄 **Updated Git Workflow**

### **Development Process:**

#### **1. Feature Development:**
```bash
git checkout main
git pull origin main
git checkout -b feature/your-feature-name

# Develop your feature
npm run precommit  # Validate locally

git add .
git commit -m "feat: your feature description"
git push origin feature/your-feature-name
```

#### **2. Staging Deployment (Main Branch):**
```bash
# Create PR: feature-branch → main
# ✅ PR validation runs automatically
# ✅ Get approval & merge
# 🚀 Auto-deploy to STAGING environment
```

#### **3. Production Release (Production Branch):**
```bash
# After testing in staging, create PR: main → production
git checkout main
git pull origin main
git checkout production
git pull origin production

# Create PR from main to production via GitHub UI
# ✅ PR validation runs again with production config
# ✅ Get required approvals (2 reviewers)
# 🚀 Auto-deploy to PRODUCTION environment
```

## 🚨 **Required Status Checks Explained**

### **For Both Branches (`validate`):**
- ✅ **Cross-platform testing** (Node 18 & 20)
- ✅ **ESLint** code quality checks
- ✅ **TypeScript** type checking  
- ✅ **Test suite** with coverage
- ✅ **Production build** validation
- ✅ **Environment-specific** build artifacts

### **Environment Configuration:**
- **Main branch builds**: Use `development` Contentstack environment
- **Production branch builds**: Use `production` Contentstack environment

## 🎯 **Deployment Environments**

### **Staging (Main Branch):**
- **Purpose**: Testing, QA, stakeholder review
- **Contentstack**: `development` environment
- **Approvals**: 1 reviewer required
- **Auto-deploy**: On merge to `main`

### **Production (Production Branch):**
- **Purpose**: Live user-facing site
- **Contentstack**: `production` environment  
- **Approvals**: 2 reviewers required
- **Auto-deploy**: On merge to `production`
- **GitHub Environment**: Protected with production environment rules

## 📋 **Team Setup Checklist**

### **Repository Settings:**
- [ ] **Main branch protection** enabled
- [ ] **Production branch protection** enabled (stricter rules)
- [ ] **Required status checks** configured for both branches
- [ ] **Environment protection** set up for production
- [ ] **Code review requirements** appropriate for each branch

### **Team Guidelines:**
- [ ] **Feature development** always targets `main` branch
- [ ] **Production releases** only from tested `main` branch code
- [ ] **Staging testing** happens before production release
- [ ] **Emergency hotfixes** follow same PR process
- [ ] **Production approvals** require senior team members

### **Environment Variables:**
- [ ] **Development secrets** configured for staging
- [ ] **Production secrets** configured separately
- [ ] **GitHub Environment** set up with production URL

## 🚀 **Benefits of Two-Branch Strategy**

✅ **Staging Testing**: Catch issues before production

✅ **Controlled Releases**: Deliberate production deployments

✅ **Rollback Safety**: Production branch stays stable

✅ **Team Coordination**: Clear promotion path

✅ **Quality Gates**: Double validation (staging + production)

✅ **Zero Downtime**: Only thoroughly tested code reaches users

## 🔧 **Quick Verification Commands**

### **Test Protection Works:**
```bash
# These should be REJECTED:
git push origin main        # Direct push to main
git push origin production  # Direct push to production
```

### **Verify Workflow:**
```bash
# Check current branch setup
git branch -a

# Ensure production branch exists
git checkout production
git pull origin production
```

## 🎉 **Production-Ready Workflow!**

Once set up:

1. **Feature development** → **Staging validation** → **Production approval** → **Live deployment**
2. **Every deployment** is validated twice
3. **No surprises** in production
4. **Professional release management**

**Your users will thank you for this rock-solid deployment process!** 🛡️

---

*Remember: Production deployments require 2 approvals for maximum safety!* 