```text
You are a senior full-stack developer. Extend an existing e-commerce app built with ONLY this stack:

FRONTEND (only):
- HTML
- CSS
- JavaScript
- jQuery

BACKEND (only):
- Node.js
- Express.js
- MongoDB
- Mongoose

ABSOLUTE RULES
- Do NOT use EJS or any template engine.
- Do NOT use React/Vue/Angular/Next, TypeScript, Bootstrap/Tailwind, or any other libraries/frameworks.
- Pages must be plain HTML served from Express (static) and populated via jQuery (AJAX + DOM rendering).
- Keep the cart session-based (reuse the existing session cart structure).

GOAL
Add post-cart and admin operations:
1) Order Preview + Finalize Order
2) Coupon/Discount Middleware
3) Customer Order History (by email)
4) Order Status Lifecycle with admin step-by-step updates (no skipping)

DELIVERABLES (must provide code)
- Mongoose Order model
- Express middleware + routes + controllers
- Static HTML/CSS/JS pages (public/) powered by jQuery:
  - Order Preview page
  - Order Success page
  - My Orders page (email input + results)
  - Admin Orders page (list + “advance status” action)
- Minimal integration steps (how to mount routes, serve static files)
- Example requests (URLs / payloads) to test each feature

DATA MODEL (Mongoose)
Create Order schema with:
- customerEmail (required)
- items: [{ productId, name, unitPrice, quantity, lineTotal }]
- subtotal
- couponCode (optional)
- discountPercent (0 or 10)
- discountAmount
- total (after discount)
- status: "Placed" | "Processing" | "Delivered"
- timestamps (createdAt, updatedAt)

TASK 1 — Order Preview & Finalize Order
A) GET /order/preview
- Shows cart items pulled from session:
  - product name, unit price, quantity, line totals
  - subtotal + discount breakdown + grand total
- Two buttons:
  - Confirm Order
  - Go Back to Cart

B) Confirm Order (POST /order/confirm)
- Validations:
  - cart must not be empty
  - customerEmail must be provided (from form input on preview)
- Must run discount logic BEFORE saving the order
- Save Order in MongoDB with status = "Placed"
- Clear cart session after successful save
- Redirect to success page:
  - GET /order/success?orderId=...
- Success page shows order summary (ID, date, items, totals, status)

TASK 2 — Coupon/Discount Middleware (reusable, runs before save)
Create middleware: applyDiscount
- Reads coupon code from:
  - query (e.g., /order/preview?coupon=SAVE10)
  - OR form input (POST body) named couponCode
- If couponCode === "SAVE10":
  - Apply 10% discount on subtotal
- Middleware must compute and attach a pricing object to req (e.g., req.pricing):
  - subtotal, discountPercent, discountAmount, total, couponCode
- Reuse middleware on BOTH:
  - GET /order/preview
  - POST /order/confirm
- Preview must display discounted total when applicable
- Persist coupon selection from preview → confirm using ONLY:
  - hidden input in the confirm form OR session fields (choose one and implement clearly)

TASK 3 — Customer Order History
A) GET /my-orders (static HTML page)
- Page asks for email address
- On submit, jQuery calls backend to fetch orders

B) API endpoint
- GET /api/my-orders?email=...
- Returns all matching orders sorted newest first
- Frontend displays a table with:
  - Order ID, Date, Total, Status

TASK 4 — Order Status Lifecycle + Admin step-by-step updates
Order status progression must be strictly:
- Placed → Processing → Delivered
Rules:
- Admin can only move an order to the NEXT state (no skipping)
- If a request attempts an invalid transition, return 400 with a clear message

Admin functionality:
A) GET /admin/orders (static HTML page)
- jQuery fetches order list from backend and renders it
- Each order row includes a single action button: “Advance to Next Status”
  - If status is Delivered, disable button

B) API endpoints
- GET /api/admin/orders  (list all orders)
- PATCH /api/admin/orders/:id/advance (advance only to next valid status)

Admin guard (simple, no extra libraries):
- Protect admin API routes using a middleware that checks a hardcoded token:
  - Require header: x-admin-token === process.env.ADMIN_TOKEN
- Explain how to set ADMIN_TOKEN and how to call endpoints from jQuery (include header).

IMPLEMENTATION REQUIREMENTS
- Use async/await everywhere
- Proper error handling + JSON errors for API endpoints
- Clean folder structure:
  - models/
  - middleware/
  - routes/
  - controllers/ (optional)
  - public/ (html, css, js)
- Output format:
  1) File tree
  2) Then each file in its own code block, with a comment at top showing the filename
  3) Include minimal “how to run” and “how to test” steps at the end

Now produce the full implementation following the rules above, with complete code for every file and the frontend pages using jQuery AJAX + DOM rendering.
```
