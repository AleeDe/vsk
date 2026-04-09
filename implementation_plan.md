# VSK Marketplace: Phase 2 - Supabase Integration Plan

This phase will transition the VSK platform from pure frontend interactions to utilizing a real backend infrastructure powered by Supabase. We will implement user authentication, design the relational schema for our unified marketplace, and establish row-level security (RLS).

## User Review Required

> [!IMPORTANT]  
> **Supabase Project Requirement:** You will need an active Supabase project (either local or clouded). Once created, you will need to provide the `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to be placed in an `.env.local` file. 

## Proposed Changes

### 1. Database Schema & RLS (Supabase SQL)
We will create a comprehensive SQL migration file that sets up our primary tables and policies based on the established `mockData.ts` architecture.

#### [NEW] `supabase/migrations/001_initial_schema.sql`
- **Enums**: `user_role` (`CUSTOMER`, `PARTNER`, `ADMIN`), `listing_type` (`SERVICE`, `PHYSICAL_PRODUCT`), `order_status` (`PENDING`, `CONFIRMED`, `DISPATCHED`, `COMPLETED`, `CANCELLED`).
- **Tables**:
  - `profiles`: Extends `auth.users` with basic details, `avatar_url`, and the `user_role`.
  - `listings`: The unified table for both services and products holding shared fields (`title`, `price`, `images`) and nullable specific fields (`stock`, `cash_on_delivery`, `location_details`).
  - `orders` & `order_items`: For cart fulfillment and historical tracking.
- **Policies (RLS)**:
  - Profiles: Users can edit their own profiles; public can read basic info.
  - Listings: Anyone can read active listings. Only `PARTNER` roles can insert/manage their own listings.
  - Orders: Customers can see their orders; Partners can see order items associated with their vendor IDs.

### 2. Client Setup & Environment
#### [NEW] `.env.local.example`
- Environment variables boilerplate.
#### [NEW] `src/lib/supabase.ts`
- Initializes and exports the strict-typed `@supabase/supabase-js` client.

### 3. State Management Evolution 
#### [MODIFY] `src/store/authStore.ts`
- Replace dummy authentication logic with a robust Supabase event listener (`supabase.auth.onAuthStateChange`).
- Ensure session persistence and automatic UI updates when the user registers or logs in.
#### [NEW] `src/hooks/useRole.ts`
- A utility hook leveraging the auth store to easily restrict frontend component access to Customer vs Partner vs Admin.

### 4. Auth UI Integration
#### [MODIFY] `src/components/layout/Navbar.tsx`
- Connect the "Login" block to trigger a real Supabase Auth modal.

### 5. Payment Gateway Integration
#### [NEW] Local & Card Payment Support
- **Card Payments:** Integrate a secure payment gateway (e.g., Stripe, Payfast, or Safepay) to process credit and debit card transactions during the checkout flow.
- **Local Payment Systems:** Implement popular local payment methods (e.g., JazzCash, EasyPaisa, Kuickpay, or direct bank transfers) tailored for the regional user base.
- **Transaction Tracking:** Update the `orders` table to include `payment_method`, `payment_status`, and `transaction_id` for accurate accounting and status updates.

---

## Open Questions
1. **Database Mode:** Do you already have a remote Supabase project created, or will you be running Supabase via Docker locally? Regardless, I will need you to provide the `.env.local` keys once we execute this plan.
2. **Authentication:** Are we starting exclusively with regular Email/Password authentication, or would you like to configure Providers (e.g., Google OAuth) right away?
3. **Payment Providers:** Which specific local payment gateways (e.g., JazzCash, EasyPaisa) and card processors are you planning to use so we can set up the correct SDKs?

## Verification Plan

### Automated/Manual Testing
1. Configure `.env.local`.
2. Execute the provided SQL into the Supabase SQL editor.
3. Successfully register a new account via the frontend application.
4. Verify the `profiles` table automatically populates using PostgreSQL triggers (which I will include in the SQL plan).
5. Verify the `authStore` recognizes the active session after page reloads.
