# EcoCycle Platform - Migration & Bug Fix TODO

## Phase 1: Environment & Auth Configuration
- [x] Fix server/_core/env.ts to use correct Manus env vars (VITE_APP_ID, OAUTH_SERVER_URL, JWT_SECRET)
- [x] Remove hardcoded Google credentials and use Manus OAuth instead
- [x] Update server/_core/cookies.ts to use SameSite='lax' instead of 'none' for localhost HTTP
- [x] Fix server/_core/oauth.ts to use single, clean Manus OAuth callback (remove double-handshake)
- [x] Fix server/_core/index.ts to remove conflicting /api/oauth/callback routes
- [x] Ensure post-login redirect goes to /dashboard, not home page

## Phase 2: Database Schema Migration
- [x] Migrate drizzle/schema.ts with all tables (users, listings, bids, chatMessages, collectionPoints, resourceTracking, userStats)
- [ ] Run drizzle-kit generate to create migration SQL
- [ ] Apply migration via webdev_execute_sql

## Phase 3: Server Routers Migration
- [x] Migrate server/routers.ts with all procedures (marketplace, bidding, chat, maps, resourceTracking, aiAssistant)
- [x] Migrate server/db.ts with all query helpers
- [x] Verify all protected procedures use protectedProcedure correctly
- [x] Ensure all tRPC procedures are properly typed

## Phase 4: Client Routing & Pages
- [x] Register all missing routes in client/src/App.tsx (/dashboard, /stats, /marketplace, /maps, /chat)
- [x] Migrate client/src/pages/Dashboard.tsx
- [x] Migrate client/src/pages/ResourceStats.tsx (wire to /stats route)
- [x] Migrate client/src/pages/Marketplace.tsx (wire to /marketplace route)
- [x] Migrate client/src/pages/Maps.tsx (wire to /maps route)
- [x] Migrate client/src/pages/Chat.tsx (wire to /chat route)
- [x] Migrate client/src/components/DashboardLayout.tsx with correct sidebar navigation
- [x] Fix DashboardLayout sidebar links to match registered routes
- [x] Preserve Home.tsx landing page with green eco-themed design

## Phase 5: Testing & Verification
- [ ] Test Google OAuth sign-in flow end-to-end
- [ ] Verify session cookie is set correctly on localhost
- [ ] Verify post-login redirect to /dashboard works
- [ ] Test all dashboard navigation links
- [ ] Verify all protected routes require authentication
- [ ] Test all tRPC procedures with authenticated context
- [ ] Verify database queries work correctly
- [ ] Check for console errors and fix any remaining issues

## Phase 6: Final Cleanup
- [ ] Remove any duplicate or conflicting code
- [ ] Ensure all env vars are used correctly
- [ ] Verify green eco-themed design is preserved
- [ ] Create final checkpoint before delivery
