# 🧪 Testing Your CI/CD Setup

## 🎯 **Testing Strategy**

We'll test in this order:
1. ✅ **Local validation** - Make sure all scripts work
2. ✅ **Production branch setup** - Create production branch
3. ✅ **Initial CI/CD trigger** - Push the setup and see it run
4. ✅ **Branch protection** - Verify both branches are protected  
5. ✅ **PR workflow** - Test feature → main (staging)
6. ✅ **Production workflow** - Test main → production
7. ✅ **Full deployment cycle** - End-to-end testing

## 🔧 **Step 1: Local Validation (2 minutes)**

First, let's make sure all your npm scripts work locally:

```bash
# Test each validation step individually
npm run lint           # Should pass (no errors)
npm run type-check     # Should pass (no errors)  
npm test -- --run      # Should pass (tests green)
npm run build          # Should create dist/ folder

# Test the combined precommit script
npm run precommit      # Should pass all checks

# Test CI-specific script
npm run test:ci        # Should run tests with coverage
```

**Expected Results:**
- ✅ All commands should complete without errors
- ✅ `dist/` folder should be created with your built app
- ✅ Test coverage report should appear

## 🌿 **Step 2: Create Production Branch (1 minute)**

Set up your production branch for the two-tier deployment:

```bash
# Create production branch from current main
git checkout main
git pull origin main
git checkout -b production
git push origin production

# Switch back to main for development
git checkout main
```

**Expected Results:**
- ✅ Production branch created and pushed to GitHub
- ✅ Both `main` and `production` branches visible in GitHub

## 🚀 **Step 3: Initial CI/CD Push (3 minutes)**

Now let's commit your CI/CD setup and trigger the workflow:

```bash
# Add all CI/CD files
git add .github/ *.md package.json

# Commit the CI/CD setup  
git commit -m "feat: add comprehensive CI/CD pipeline"

# Push to main (this will trigger the workflow!)
git push origin main
```

**What to watch for:**
1. Go to your GitHub repo → **Actions** tab
2. You should see a new workflow run called "CI/CD Pipeline"
3. Click on it to watch the progress
4. **Expected result:** ✅ Green checkmark (workflow passes)

**If it fails:** Click on the failed step to see the error and debug.

## 🛡️ **Step 4: Test Branch Protection (5 minutes)**

Set up branch protection for both branches, then verify it works:

### **Setup Branch Protection:**

**For MAIN branch (Staging):**
1. GitHub repo → **Settings** → **Branches**
2. **Add rule** for `main` branch
3. Enable:
   - ✅ **Require a pull request before merging** (1 approval)
   - ✅ **Require status checks to pass before merging**
   - ✅ **Status checks:** `validate / Validate Code (20)` and `validate / Validate Code (18)`
   - ✅ **Include administrators**

**For PRODUCTION branch (Live Site):**
1. **Add rule** for `production` branch
2. Enable (stricter rules):
   - ✅ **Require a pull request before merging** (2 approvals)
   - ✅ **Require status checks to pass before merging**
   - ✅ **Status checks:** `validate / Validate Code (20)` and `validate / Validate Code (18)`
   - ✅ **Require signed commits**
   - ✅ **Include administrators**

### **Test Protection:**
```bash
# Try to push directly to main (should be rejected!)
echo "# Test direct push to main" >> README.md
git add README.md
git commit -m "test: direct push to main"
git push origin main

# Try to push directly to production (should also be rejected!)
git push origin production
```

**Expected result:** ❌ **Both pushes should be REJECTED** with branch protection messages.

```bash
# Clean up the test commit
git reset HEAD~1
git checkout -- README.md
```

## 🔄 **Step 5: Test Feature → Main PR Workflow (5 minutes)**

Test the full Pull Request validation cycle:

### **Create Test Feature Branch:**
```bash
# Create and switch to feature branch
git checkout -b test/ci-cd-validation

# Make a small, safe change
echo "// CI/CD Pipeline Working! ✅" >> src/App.tsx

# Commit the change
git add src/App.tsx
git commit -m "test: verify CI/CD pipeline works"

# Push feature branch
git push origin test/ci-cd-validation
```

### **Create Pull Request:**
1. Go to your GitHub repo
2. You should see a banner to **"Compare & pull request"**
3. Click it and create a PR to `main` branch
4. Add title: "Test: Verify CI/CD Pipeline"

### **Watch CI/CD Run:**
1. **Immediately:** You should see "Some checks haven't completed yet"
2. **Click "Details"** to watch the workflow run
3. **Expected:** 
   - ✅ `validate / Validate Code (18)` - PASSED
   - ✅ `validate / Validate Code (20)` - PASSED
   - 📊 Build analysis shows in the logs
   - 🚫 **No deployment step** (only runs for main branch)

### **Verify Protection:**
- **Before validation completes:** Merge button should be **disabled/blocked**
- **After validation passes:** Merge button should be **enabled/green**

## 🚀 **Step 6: Test Main → Production PR Workflow (5 minutes)**

Test the production deployment workflow:

### **Create Production PR:**
1. After your feature is merged to main and tested in staging
2. Go to your GitHub repo
3. Click **"New pull request"**
4. Set **base: production** ← **compare: main**
5. Add title: "Release: Deploy tested features to production"

### **Watch Production Validation:**
1. **Immediately:** You should see "Some checks haven't completed yet"
2. **Click "Details"** to watch the workflow run
3. **Expected:** 
   - ✅ `validate / Validate Code (18)` - PASSED
   - ✅ `validate / Validate Code (20)` - PASSED
   - 📊 Production build with production environment variables
   - 🚫 **No deployment step yet** (only runs after merge)

### **Verify Production Protection:**
- **Before validation completes:** Merge button should be **disabled/blocked**
- **After validation passes:** Merge button should be **enabled** but **requires 2 approvals**
- **Single approval:** Not sufficient for production merge

### **Test Production Deployment:**
1. **Get 2 approvals** (or adjust to 1 for testing)
2. **Merge the PR**
3. **Watch Actions tab** - should see deployment to production environment

## 🚀 **Step 7: Test Full Deployment Cycle (3 minutes)**

Verify the complete two-tier deployment system:

### **Check Staging Deployment:**
1. After merging feature → main, check **Actions** tab
2. Should see **deploy-staging** job completed successfully
3. Staging environment should have your changes

### **Check Production Deployment:**
1. After merging main → production, check **Actions** tab
2. Should see **deploy-production** job completed successfully
3. Production environment should have your changes

### **Verify Branch States:**
```bash
# Check all branches have your changes
git checkout main
git pull origin main
cat src/App.tsx | grep "CI/CD Pipeline Working"

git checkout production  
git pull origin production
cat src/App.tsx | grep "CI/CD Pipeline Working"

# Verify production is in sync with main
git diff main production
# Should show no differences
```

## 📊 **Step 6: Platform Integration Test**

Once you tell me your deployment platform, we'll add platform-specific testing:

```bash
# Example commands (will vary by platform):
# For Railway: railway status
# For Render: Check Render dashboard
# For others: Platform-specific verification
```

## ✅ **Success Checklist**

After testing, you should have:

- [ ] **Local scripts work:** All npm commands pass
- [ ] **Production branch exists:** Both main and production branches set up
- [ ] **CI/CD triggers:** Workflow runs on push to both branches
- [ ] **Branch protection active:** Direct pushes to both branches blocked
- [ ] **PR validation works:** PRs to both branches get validated automatically
- [ ] **Merge protection:** Can't merge until validation passes
- [ ] **Staging deployment:** Feature → main triggers staging deployment
- [ ] **Production deployment:** Main → production triggers production deployment
- [ ] **Two-tier approval:** Production requires 2 approvals, main requires 1
- [ ] **Clean git history:** Complete feature branch workflow working

## 🚨 **Troubleshooting Common Issues**

### **Workflow Fails:**
```bash
# Check the workflow logs in GitHub Actions
# Common fixes:
npm ci                 # Fix dependency issues
npm run lint -- --fix # Fix linting errors
npm run type-check     # Fix TypeScript errors
```

### **Branch Protection Not Working:**
- Check that status check names match exactly: `validate / Validate Code (20)`
- Ensure "Include administrators" is checked
- Wait a few minutes for GitHub to propagate the settings

### **PR Checks Don't Run:**
- Verify the workflow file is in `.github/workflows/ci.yml`
- Check that the `on.pull_request` trigger is configured
- Ensure the feature branch is pushed to origin

## 🎉 **Testing Complete!**

Once all steps pass, your CI/CD pipeline is **production-ready**! 

Your development workflow is now:
1. **Create feature branch** → **Make changes** → **Push branch**
2. **Create PR to main** → **Automatic validation** → **Get 1 approval** → **Merge**
3. **Auto-deploy to STAGING** → **Test in staging environment**
4. **Create PR main → production** → **Validation** → **Get 2 approvals** → **Merge**
5. **Auto-deploy to PRODUCTION** → **Live site updated**

**No more broken deployments!** 🛡️

---

*Need help with any step? Check the logs in GitHub Actions for detailed error messages.* 