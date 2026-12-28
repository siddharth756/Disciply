# Proof — Operations Runbook (`RUNBOOK.md`)

## 1. Deployment Topology (Free Tier)
- **Server Project (Vercel)**: Root directory `server`, builds `@proof/shared` and `@proof/server`.
- **Client Project (Vercel)**: Root directory `client`, builds `@proof/shared` and `@proof/client`. `client/vercel.json` rewrites `/api/:path*` to the Server Vercel URL so cookies remain same-origin.
- **Database**: MongoDB Atlas Free (M0) cluster.

## 2. Environment Variables (Set in Vercel Dashboard — Never Commit)
- **Server**:
  - `NODE_ENV=production`
  - `MONGODB_URI=mongodb+srv://...`
  - `JWT_SECRET=<64-char random hex>`
  - `CLIENT_ORIGIN=https://<your-client-domain>.vercel.app`
  - `ALLOW_REGISTRATION=true` (set to `false` and redeploy after creating your personal account!)

## 3. Post-Signup Lockdown
1. Register your personal account on the live URL.
2. In Vercel Server project settings, change `ALLOW_REGISTRATION` to `false`.
3. Trigger a redeploy of the Server project.

## 4. Rollback Procedure
1. Open Vercel Dashboard → Project → **Deployments**.
2. Locate the previous known-good deployment from `main`.
3. Click **Promote to Production** (instant zero-downtime rollback).

## 5. Rotate `JWT_SECRET`
1. Generate a new 64-char random secret: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
2. Update `JWT_SECRET` in Vercel Server Environment Variables and redeploy.
3. Existing sessions will be invalidated; sign in again on your devices.

## 6. Backup & Restore
- **Quick user backup**: Settings → **Export CSV**.
- **Full DB backup**: `mongodump --uri="$MONGODB_URI" --out="./backups/$(date +%F)"`
- **Restore**: `mongorestore --uri="$MONGODB_URI" --drop "./backups/YYYY-MM-DD"`
