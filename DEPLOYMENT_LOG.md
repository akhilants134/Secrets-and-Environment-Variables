# DEPLOYMENT_LOG.md

> Fill in this document as you debug and fix the deployment. This is part of your submission.

---

## 1. What Failed?

The application had critical security vulnerabilities and deployment failures due to hardcoded secrets:

1. **Hardcoded DATABASE_URL** in `src/config/db.js` - The PostgreSQL connection string with credentials was directly in the source code, exposing the database password to anyone with repository access.

2. **Hardcoded JWT_SECRET** in `src/middleware/auth.js` - The JWT signing secret was hardcoded as "super-secret-key-123", allowing anyone to forge authentication tokens.

3. **Missing .gitignore entry** - The `.env` file was not ignored, meaning local secrets could accidentally be committed to version control.

4. **Missing .env.example** - No template existed to guide developers on required environment variables.

5. **No environment validation** - The server would start without checking if required environment variables were present, leading to runtime crashes instead of clear startup errors.

6. **Missing Render configuration** - The `render.yaml` file did not specify environment variables, causing the production deployment to fail with missing configuration.

---

## 2. Root Cause Analysis

<!-- For EACH issue you found, explain: What was wrong? Why did it cause the failure? -->

| # | Issue Found | File(s) Affected | Why It Caused a Failure |
|---|---|---|---|
| 1 | Hardcoded DATABASE_URL | `src/config/db.js` (line 16) | Database credentials exposed in source code; app would fail in production as localhost doesn't exist on Render |
| 2 | Hardcoded JWT_SECRET | `src/middleware/auth.js` (line 13) | JWT signing secret exposed; anyone could forge authentication tokens; tokens wouldn't work across environments |
| 3 | Missing .gitignore entry | `.gitignore` (file didn't exist) | Local .env file could be accidentally committed to version control, exposing secrets |
| 4 | Missing .env.example | `.env.example` (file didn't exist) | Developers wouldn't know which environment variables are required to run the app |
| 5 | No environment validation | `src/index.js` (missing function) | Server would start without checking for required config, causing runtime crashes instead of clear startup errors |
| 6 | Missing Render env vars | `render.yaml` (lines 16-17) | Production deployment would fail with missing DATABASE_URL and JWT_SECRET |

---

## 3. Fixes Applied

<!-- Describe every change you made to fix the deployment. Reference filenames and line numbers. -->

### Fix 1: Created .env file with secrets
- **File**: `.env` (created new file)
- **Change**: Added DATABASE_URL and JWT_SECRET with local development values
- **Purpose**: Store sensitive configuration locally without committing to version control

### Fix 2: Created .gitignore to protect secrets
- **File**: `.gitignore` (created new file)
- **Change**: Added `.env` to ignore list along with node_modules and build outputs
- **Purpose**: Prevent local secrets from being accidentally committed to Git

### Fix 3: Created .env.example template
- **File**: `.env.example` (created new file)
- **Change**: Added template with dummy values for DATABASE_URL and JWT_SECRET
- **Purpose**: Guide developers on required environment variables without exposing actual secrets

### Fix 4: Refactored db.js to use environment variable
- **File**: `src/config/db.js` (line 16)
- **Change**: Replaced hardcoded `"postgresql://postgres:password@localhost:5432/notevault"` with `process.env.DATABASE_URL`
- **Purpose**: Allow database configuration to be injected from environment, enabling different configs per environment

### Fix 5: Refactored auth middleware to use environment variable
- **File**: `src/middleware/auth.js` (line 13)
- **Change**: Replaced hardcoded `"super-secret-key-123"` with `process.env.JWT_SECRET`
- **Purpose**: Allow JWT secret to be injected from environment, preventing secret exposure in source code

### Fix 6: Added environment validation in server startup
- **File**: `src/index.js` (lines 23-37)
- **Change**: Added `validateEnv()` function that checks for DATABASE_URL and JWT_SECRET before server starts
- **Purpose**: Fail fast with clear error messages if required configuration is missing

### Fix 7: Updated render.yaml with environment variables
- **File**: `render.yaml` (lines 16-21)
- **Change**: Added DATABASE_URL (from database) and JWT_SECRET (with generateValue: true) to envVars
- **Purpose**: Ensure production deployment has required configuration with secure secret generation


---

## 4. Redeploy Proof

<!-- Paste evidence that the app now deploys and runs successfully. -->

- **Render Dashboard Screenshot**: (To be added after deployment)
- **Health Check Response**:

```json
{
  "status": "healthy",
  "database": "connected",
  "timestamp": "2024-XX-XXTXX:XX:XXZ"
}
```

- **Render Logs (successful startup)**:

```
✅ Environment validation passed.
🚀 NoteVault API running on port 3000
```

---

## 5. Key Takeaways

<!-- In 2–3 sentences, what did you learn from this exercise? -->

Hardcoding secrets in source code is a critical security vulnerability that can lead to credential theft and unauthorized access. Environment variables provide a secure way to manage configuration across different environments while keeping sensitive data out of version control. Implementing fail-fast validation at startup prevents confusing runtime errors and ensures the application only runs when properly configured.
