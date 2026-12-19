/**
 * Hand-written text of the Vendor Portal guide. The parts of each screen (numbered boxes) come from
 * src/config/screens.ts and the screenshots; this file adds purpose, how-to steps and the FarmX pages
 * on the other side. Text uses **bold**.
 */

/** Sidebar order (src/config/navigation.ts) with the screens each item opens, tabs included. */
export const CHAPTERS = [
  { group: 'Main menu', label: 'Home', screens: ['V-03'] },
  { group: 'Main menu', label: 'Catalogue check', screens: ['V-05'] },
  { group: 'Main menu', label: 'Purchase orders', screens: ['V-06a', 'V-06b'] },
  { group: 'Main menu', label: 'Consignments', screens: ['V-07a', 'V-07b'] },
  { group: 'Main menu', label: 'Live inventory', screens: ['V-08'] },
  { group: 'Main menu', label: 'Settlements', screens: ['V-09a', 'V-09b'] },
  { group: 'Main menu', label: 'Expiry', screens: ['V-10a', 'V-10b'] },
  { group: 'Main menu', label: 'Demand', screens: ['V-11'] },
  { group: 'Grow', label: 'Book Ad Slot', screens: ['V-15', 'V-16', 'V-17a', 'V-17b'] },
  { group: 'Grow', label: 'Creative Studio and Ads views', screens: ['V-19', 'V-18', 'V-20a', 'V-20b', 'V-21'] },
  { group: 'Grow', label: 'Liquidation', screens: ['V-22', 'V-23a', 'V-23b', 'V-24a', 'V-24b', 'V-25a', 'V-25b', 'V-26a', 'V-26b'] },
  { group: 'Grow', label: 'Leads', screens: ['V-27', 'V-28a', 'V-28b', 'V-29a', 'V-29b'] },
  { group: 'Account', label: 'Reports', screens: ['V-12b'] },
  { group: 'Account', label: 'Licences', screens: ['V-13b'] },
  { group: 'Account', label: 'Agreements', screens: ['V-04a'] },
  { group: 'Account', label: 'Product information', screens: ['V-04b'] },
  { group: 'Account', label: 'Damaged goods', screens: ['V-12a'] },
  { group: 'Account', label: 'Scorecard', screens: ['V-13a'] },
  { group: 'Account', label: 'Team & roles', screens: ['V-14a'] },
  { group: 'Account', label: 'Rep availability', screens: ['V-14b'] },
];

/** How to reach a nested screen (tab, button or row) from its sidebar item. */
export const REACH = {
  'V-06b': 'On **Purchase orders**, click a PO number in the **Purchase orders** list.',
  'V-07b': 'On **Consignments**, click a consignment in the list.',
  'V-09b': 'On **Settlements**, click **Statement** (top right).',
  'V-10b': 'On **Expiry**, click the **Six-month unsold** tab. The **Expired** tab is on the same page.',
  'V-16': 'Step 2 of the booking wizard: click **Continue** on step 1.',
  'V-17a': 'Step 3 of the booking wizard.',
  'V-17b': 'Step 4 (last) of the booking wizard.',
  'V-18': 'Under **Creative Studio**, click the **Bookings** tab.',
  'V-20a': 'Under **Creative Studio**, click the **Campaigns** tab.',
  'V-20b': 'Click the **Wallet** tab, or the wallet chip in the top bar.',
  'V-21': 'Under **Creative Studio**, click the **Performance** tab.',
  'V-23a': 'On **Liquidation**, click the **Flash sale** tab.',
  'V-23b': 'Opens from **Flash sale** when the discount is outside the agreed band.',
  'V-24a': 'On **Liquidation**, click the **Combo** tab.',
  'V-24b': 'On **Liquidation**, click the **Buy X get Y** tab.',
  'V-25a': 'On **Liquidation**, click the **Territory event** tab.',
  'V-25b': 'On **Liquidation**, click the **Year-end** tab.',
  'V-26a': 'On **Liquidation**, click the **Day 180** tab.',
  'V-26b': 'On **Liquidation**, click the **Report** tab.',
  'V-28a': 'On **Leads**, open a lead and click **Call**.',
  'V-28b': 'On **Leads**, open a lead and click **Assisted order** (after a call).',
  'V-29a': 'On **Leads**, click the **Funnel** tab.',
  'V-29b': 'On **Leads**, click the **Availability & disputes** tab.',
};

/**
 * Per screen: purpose, steps (title → steps), links (FarmX page → what FarmX staff do there),
 * tips and warnings. Admin panel paths are written as Sidebar group › item › tab.
 */
export const TEXT = {
  // ── Getting started ──
  'C-01': {
    purpose:
      'The door to the portal. Every vendor user signs in with their own email and password, then a 2-step code. There is no shared company login.',
    steps: {
      'Sign in': [
        'Open the portal address FarmX gave you.',
        'Type your **Email or mobile** and **Password**, then click **Sign in**.',
        'Enter the 6-digit code from your authenticator app. No app? Click the SMS option and type the code sent to your registered mobile.',
        'The portal opens on your first screen. Vendor Administrators land on **Home**.',
      ],
    },
    tips: ['The 2-step code is required for every vendor user. Keep your phone with you when you sign in.'],
    warns: ['Never share your password or codes, not even with FarmX staff. FarmX will never ask for them.'],
  },
  'C-02': {
    purpose: 'Get back in when you forget your password.',
    steps: {
      'Reset your password': [
        'On the sign-in page, click **Forgot password?**',
        'Type your email and click **Send link**. For safety, the page always says "if the account exists, a link was sent".',
        'Open the email, click the link, type a new password twice and save. The link stops working after some time; ask for a new one if it has expired.',
      ],
    },
  },
  'V-02b': {
    purpose:
      'The first time you sign in with a temporary password (from an invite), the portal makes you set your own password, set up the 2-step code and accept the Listing Guide.',
    steps: {
      'First sign-in': [
        'Open the invite email and click the link (or **Accept the invitation** on the sign-in page). Set your password there.',
        'If you got a temporary password instead, sign in with it: the portal asks for a new password at once. The temporary one stops working after this.',
        'Scan the QR code with an authenticator app (Google Authenticator, Microsoft Authenticator and similar) and type the first code to confirm.',
        'Read the **Listing Guide** and verification terms and click to acknowledge. This step cannot be skipped; the time is recorded.',
      ],
    },
  },
  'C-03': {
    purpose:
      'Every signed-in screen has the same frame: the sidebar on the left (A) and the top bar (B). The sidebar shows only the screens your role may open.',
    steps: {
      'Use the top bar': [
        '**Search** (or press the **/** key): find a SKU, batch, consignment, PO, ad campaign or lead by number or name. You only ever see your own company\'s data.',
        '**Node** switcher: choose the FarmX warehouse (node) you are looking at. A yellow banner shows when a node is degraded, with the back-up node.',
        '**Ad wallet** chip: your ad wallet balance; click it to open the wallet.',
        '**Bell**: notifications from FarmX (PO approved, papers checked, goods received, damage found, payout done, lead assigned, approvals). Click one to open the right screen; mark one or all as read.',
        '**Your name** (bottom of the sidebar): your role, what you can open, and **Sign out**.',
      ],
    },
    tips: ['Numbers next to sidebar items (Catalogue check, Liquidation, Leads) are open jobs waiting for you.'],
  },

  // ── Onboarding ──
  'V-01a': {
    purpose:
      'A company that wants to supply FarmX applies here. No account is needed. The form has five steps and saves a draft as you go.',
    steps: {
      'Fill the application': [
        'Open the **Apply** page: on the sign-in page click **Apply to sell on FarmX**, or use the link from FarmX.',
        '**Company**: company name, registered address, company email, GSTIN. If the GSTIN is already registered, the page sends you to sign in instead.',
        '**Contact person**: full name, email, mobile.',
        '**What will you supply?**: tick the product categories.',
        '**Authorised signatory**: signatory name, the last 4 digits of their Aadhaar, and the one-time code sent to the mobile. Only the last 4 digits are kept.',
        'Click **Next** after each step. **Save draft** keeps your work.',
      ],
      'Continue later': [
        'Click **Email me a resume link**. FarmX emails a link that is valid for 72 hours. Open it to continue the same draft.',
      ],
    },
    tips: ['FarmX creates and prices every item on the store. You never set selling prices.'],
    links: [['Admin › Marketplace › Vendors › Applications', 'FarmX staff see the application once it is submitted (next screen).']],
  },
  'V-01b': {
    purpose: 'Upload the company documents and certifications FarmX needs to check you.',
    steps: {
      'Upload documents': [
        'Upload each mandatory document: Certificate of Incorporation (CIN), GST certificate, PAN, TAN, and a drug/fertiliser/seed licence where your categories need one.',
        'For each certification, choose the type, upload the file and type the **valid until** date.',
        'Check the storefront badge preview. Badges stay grey until FarmX verifies them.',
        'Tick the consent box and click **Submit**. The button stays off until every mandatory document is uploaded.',
      ],
    },
    warns: ['Upload clear, complete scans. If pages are missing, FarmX returns the document and the review pauses.'],
    links: [
      [
        'Admin › Marketplace › Vendors › Applications',
        'Staff click **Start review**, type the KYC details from your documents (**Type KYC**), a second person checks them (**Confirm identity**), and they record registry checks (MCA, GST portal, drug licence). Then **Approve**, **Return to applicant** or **Reject**. The person who typed the KYC cannot approve it.',
      ],
    ],
  },
  'V-02a': {
    purpose: 'See where your application is, fix returned documents, or apply again after a rejection.',
    steps: {
      'Track your application': [
        'Open the link from your email, or click **Track application** and enter your application number.',
        'The tracker shows the 5 stages with dates. **Paused** means FarmX is waiting for you.',
        'If a document was returned, its card shows the reason. Upload a new file on that card.',
        'If the application was rejected, click **Apply again**: the old data is filled in for you.',
      ],
    },
    links: [
      ['Admin › Marketplace › Vendors › Applications', 'Each FarmX action (return, registry result, approve, reject) updates this tracker.'],
      [
        'Admin › Marketplace › Vendors › Setup queue',
        'After approval, FarmX sets you up in every system (profile, warehouse vendor, advertiser) and invites your first Vendor Administrator by email.',
      ],
    ],
  },

  // ── Main menu ──
  'V-03': {
    purpose:
      'Your daily summary. One look tells you where your stock and money are, what needs action today (flagged batches, new leads, licences) and how sales compare with last year.',
    steps: {
      'Read the dashboard': [
        'Choose the date range at the top. The consignment donut and the numbers follow it.',
        'Click an arc of the **Consignment position** donut to open Consignments filtered to that state.',
        'Check **Leads**: each new lead has a timer. Acknowledge within 2 working hours.',
        'Check **Liquidation** and **Expiry traffic light**: red batches need a clearance plan.',
        'Check **Licences**: anything expiring in 90/60/30 days must be renewed before it lapses.',
      ],
    },
    tips: ['Only Vendor Administrators see Home. Other roles start on their first allowed screen.'],
  },
  'V-05': {
    purpose:
      'FarmX builds every product page from your product information. Here you check each item field by field before it goes live, and ask for corrections when something is wrong.',
    steps: {
      'Check an item': [
        'Pick a tab: **New**, **Changed**, **Waiting**, **Verified** or **Waived**. Use search or the category filter.',
        'Click an item. You see the storefront preview (what farmers will see) and the field table.',
        'Read each field and click **Verify** on the ones that are right. Prices are shown but locked: FarmX sets them.',
        'When every field is right, click **Verify item**.',
      ],
      'Ask for a correction': [
        'On a wrong field, click **Request correction**.',
        'Type the right value, choose a reason code and attach evidence (label photo, certificate, leaflet).',
        'Send it. The correction appears in the list with its status. **Verify item** stays off while a correction is open.',
      ],
      'See what changed': ['Open **Version history** to see who changed what, from which source and when, field by field.'],
    },
    links: [
      ['Admin › Marketplace › Vendors › Catalogue corrections', 'Staff open your evidence and **Approve** or **Reject** the correction. Approved values are then applied in Products.'],
      ['Admin › Marketplace › Vendors › Catalogue checks', 'Staff see every item waiting for your check and can **Waive check** with a reason.'],
      ['Admin › Marketplace › Products', 'Where FarmX creates the product pages and prices from your file.'],
    ],
  },
  'V-06a': {
    purpose:
      'Where buying happens. You see your locked rate card, send quotations to FarmX, and follow every purchase order (PO) FarmX raises with you.',
    steps: {
      'Send a quotation': [
        'Check the **Rate card**: these are the agreed, dated rates from your active agreement. You cannot change them here.',
        'In **Quotations**, click **New quotation** (or open a draft made from a Demand suggestion).',
        'Add lines: item, quantity, sale-or-return (SOR) or not, and the discount ladder. The rate fills in from the rate card.',
        'Click **Submit**. You can accept, amend or remove lines while it is a draft or when FarmX sends it back.',
      ],
      'Follow a PO': [
        'In **Purchase orders**, each row shows approvals done, paper readiness, the next blocker and the match result.',
        'Click a PO number to open its detail (next screen).',
      ],
    },
    warns: ['If a licence for a category has lapsed, new quotations and POs for that category are blocked until it is renewed.'],
    links: [
      ['Admin › Buying › Purchase Orders › Vendor Price Quotes', 'Staff **Accept**, **Return** (with notes) or **Reject** your quotation. Accepting creates a draft PO.'],
      ['Admin › Buying › Purchase Orders › Waiting Approval', 'The PO is approved by FarmX buyers; you get a notification.'],
      ['Admin › Buying › Purchase Orders › Vendor rate cards', 'Shows the same rates you see, taken from your agreement.'],
    ],
  },
  'V-06b': {
    purpose: 'Everything about one PO: lines, papers, dispatch, and the final match of PO, goods received and invoice.',
    steps: {
      'Upload papers': [
        'In **Document checklist**, upload each paper: proforma invoice, delivery challan, goods-on-approval note and e-way bill.',
        'Each paper shows its status. FarmX checks them at the gate.',
      ],
      'Dispatch the goods': [
        'When all papers are uploaded, the **Dispatch** form opens.',
        'Type the vehicle number, driver name and mobile, and the temperature logger ID for cold-chain goods.',
        'Submit. FarmX\'s warehouse sees the truck as expected (a shipping notice, ASN).',
        'Follow each dispatch in **Dispatches**: ETA, warehouse status and any refusal reason.',
      ],
      'Check the three-way match': [
        'After receipt, **Three-way match** compares PO vs goods received (GRN) vs your invoice per line, with the tolerance. A variance is flagged in red.',
      ],
    },
    warns: ['A PO cannot be cancelled once goods are on the way.'],
    links: [
      ['Admin › Warehouse › Gate Entry › Vendor Shipping Notices', 'The gate team sees your dispatch before the truck arrives.'],
      ['Admin › Warehouse › Gate Entry (Check vendor papers / Ask vendor)', 'At the gate, staff check your papers. If something is missing they ask you, and you get a notification.'],
      ['Admin › Buying › Receiving & Bills › Receiving', 'Goods are counted and a GRN is posted; the **Three-way match** tab is the same check you see.'],
      ['Admin › Buying › Purchase Orders › Vendor view of POs', 'Staff see the PO exactly as you see it (lines, dispatches, papers, match).'],
    ],
  },
  'V-07a': {
    purpose:
      'Every consignment of your goods that FarmX received, and what happened to it: settled (paid), sold but not yet settled, unsold and still in date, or flagged (expiry/damage risk).',
    steps: {
      'Find a consignment': [
        'Read the donut: value, share and units in each of the four states.',
        'Click an arc to show only that state in the list. Use search and the date range to narrow it.',
        'Each row has a bar with the four states. Click a row for details.',
      ],
    },
    links: [['Admin › Buying › Receiving & Bills › Goods Received', 'A consignment appears here when FarmX posts the goods receipt (GRN) for your SOR or JIT PO.']],
  },
  'V-07b': {
    purpose: 'One consignment line by line: batch, expiry, units by state, what was received, damaged or short, with photos.',
    steps: {
      'Read the receipt': [
        'The **Receipt summary** shows received, damaged and short units, with GPS- and time-stamped photos taken at receiving.',
        'Lines are split by batch and expiry. Filter by state.',
      ],
      'Decide on damaged units': [
        'If units are damaged and waiting for you, choose **Return** or **Certified destruction** in **Damaged units election**.',
        'Read the risk notice before you confirm.',
      ],
    },
    links: [['Admin › Marketplace › Vendors › Damage incidents', 'Staff record the damage and evidence; your choice comes back to them.']],
  },
  'V-08': {
    purpose:
      'Your stock inside FarmX warehouses, live: units per node, where each batch sits (bin map), and what is reserved or available. Look only: nobody can change stock from here.',
    steps: {
      'See your stock': [
        'Pick a node tab. A banner shows if a node is degraded.',
        'In the **bin map**, choose a zone. Bins with your stock are coloured by expiry state; other vendors\' bins are blank.',
        'Click a bin to see its batches, reserved units and latest scans. An amber last-scan time means it is old.',
        'Use the inventory table to search by item or batch. Click **Export** for XLSX or PDF.',
      ],
      'Report a discrepancy': [
        'If you think a number is wrong, click **Report a discrepancy**.',
        'Choose item, batch and bin; type the expected and the seen quantity, and a note. Send.',
      ],
    },
    tips: ['Also open to the **Viewer** role.', 'Only a FarmX Super Admin can adjust stock, after a count.'],
    links: [['Admin › Stock › Batches & Expiry', 'Warehouse staff investigate your discrepancy and count the bin.']],
  },
  'V-09a': {
    purpose:
      'Your money. FarmX pays you for what was sold, in daily payout runs, after deductions and TDS/TCS. You also upload your tax invoices here.',
    steps: {
      'Read your payouts': [
        'The six tiles show settled, pending, in transit, credit notes, deductions and the next payout (rail and bank account).',
        'In **Payout runs**, filter by date, status or rail. Click a run for orders, units, gross, deductions, TDS/TCS and net, plus any failure and retry.',
      ],
      'Upload a tax invoice': [
        'In **Tax invoice upload**, attach the invoice file, type the invoice number and amount, and send.',
        'The list shows each invoice with mismatch flags. A run whose invoice does not match is held until it is fixed.',
      ],
    },
    links: [
      ['Admin › Money › Vendor Payouts › Settlements / Payout Runs / Payables', 'Finance builds and releases the payout runs you see.'],
      ['Admin › Money › Vendor Payouts › Vendor Invoices', 'Finance checks your tax invoices, resolves mismatches and releases held runs.'],
      ['Admin › Money › Vendor Payouts › Deductions', 'Ad charges, liquidation fees and storage fees are recorded here.'],
    ],
  },
  'V-09b': {
    purpose: 'Your monthly statement: opening balance to closing balance, sales by product, and every deduction with its GST document.',
    steps: {
      'Get a statement': [
        'Choose the month.',
        'Read opening → sales → reversals → deductions → TDS/TCS → payouts → closing.',
        'Click **Download** for the statement, credit notes or GST documents.',
      ],
    },
    tips: ['Marketing users cannot see statements.'],
    links: [['Admin › Money › Vendor Payouts › Statements', 'The same statement as FarmX finance sees it.']],
  },
  'V-10a': {
    purpose: 'Which of your batches are getting close to expiry, how much value is at risk, and where each batch is on your discount ladder.',
    steps: {
      'Find risky batches': [
        'Read **Value at risk by tier** and the projected write-off for this quarter.',
        'In the batch table, filter by tier or node. Each batch shows shelf life left, a traffic light, ladder step, discount, weekly sales and projected write-off.',
        'Plan clearance in **Liquidation** for red and amber batches.',
      ],
    },
    tips: ['Expired stock is blocked from sale automatically.'],
    links: [['Admin › Stock › Batches & Expiry › Expiry', 'Warehouse staff see the same expiry data and block expired stock.']],
  },
  'V-10b': {
    purpose: 'Sale-or-return (SOR) lots that have not sold for six months, and expired stock waiting for a decision.',
    steps: {
      'Act before day 180': [
        'In **Six-month unsold**, each lot shows its age, the day-150 flag date, the day-180 return date, your three choices and storage accrual.',
        'Decide before day 180 in **Liquidation › Day 180**, otherwise storage fees keep adding up.',
        'The **Expired** tab lists blocked stock waiting for return or destruction.',
      ],
    },
    links: [
      ['Admin › Marketplace › Vendors › SOR returns due', 'FarmX tracks lots that reach the return date.'],
      ['Admin › Marketplace › Vendors › SOR storage charges', 'Storage fees after the grace period are charged from here.'],
    ],
  },
  'V-11': {
    purpose: 'What farmers will buy next: a forecast per SKU, sales by territory, the seasonal pattern, and refill suggestions you can turn into quotations.',
    steps: {
      'Read the forecast': [
        'Search and pick a SKU. A low-confidence label shows when there is less than a year of sales history.',
        'The chart shows actual sales, the forecast and the 80% band, with accuracy and weeks of cover.',
        'The territory table shows your own sales by territory and month. Territories with fewer than 25 farms are hidden for privacy.',
      ],
      'Use a refill suggestion': [
        'In **Replenishment suggestions**, check node, SKU, suggested quantity and reason.',
        'Click **Accept** to create a draft quotation in Purchase orders, or **Reject**.',
      ],
    },
    links: [['Your Purchase orders › Quotations', 'An accepted suggestion becomes a draft quotation you review and submit.']],
  },

  // ── Grow: Ads ──
  'V-15': {
    purpose: 'Advertise your products inside the FarmX farmer app. Step 1 of 4: choose the goal, the products and the audience.',
    steps: {
      'Step 1: objective and audience': [
        'Pick one of the four **objectives**. It decides where a click can lead and which templates you can use.',
        'Pick your listed products to advertise. The booking draft is saved after each step; you can discard it.',
        'Build the audience: territory, age band, production type, and B2C if allowed. The live farm count, mandal split and starting fare update as you choose.',
        'Click **Continue**.',
      ],
    },
    warns: ['An audience below 25 farms cannot be booked: widen it using the suggestions shown.'],
    links: [['Admin › Marketplace › Vendors › Unlinked advertisers', 'Your company must be linked as an advertiser. If Ads say "no permission", ask FarmX to link you.']],
  },
  'V-16': {
    purpose: 'Step 2 of 4: where the ad shows (placement) and on which days.',
    steps: {
      'Step 2: placement and dates': [
        'Pick a placement tile (P1–P7). Each shows capacity, formats and base fare.',
        'On the seat-map calendar, click the days you want. Each day shows the live fare, fare bucket and seats sold; sold-out days cannot be picked.',
        'Read the fare breakdown: base × reach × season × fill × lead time, within floor and ceiling.',
        'Click **Hold seats**: the seats are kept for you for 15 minutes.',
      ],
    },
    links: [['Admin › Engagement › Ads › Placements / Rate Cards', 'FarmX sets the placements, capacity and fares.']],
  },
  'V-17a': {
    purpose: 'Step 3 of 4: the ad picture or video and where a click goes.',
    steps: {
      'Step 3: creative and destination': [
        'Choose a creative from Creative Studio, or upload one.',
        'Check the preview with the **Sponsored** tag at the placement size.',
        'Choose the click destination. Destinations that are not allowed are greyed out with the reason.',
        'Watch the hold countdown: finish before the 15 minutes run out.',
      ],
    },
  },
  'V-17b': {
    purpose: 'Step 4 of 4: check the booking and pay.',
    steps: {
      'Step 4: review and pay': [
        'Check the slot-days, fare lines, discounts, CGST/SGST and your wallet balance after payment.',
        'Pay from your **ad wallet**, or by **Razorpay**. The GST tax invoice is made when the payment is captured.',
        'If the hold expired, the page asks you to re-quote. If Razorpay fails, try again.',
      ],
    },
    links: [
      ['Admin › Engagement › Ads › Review Queue', 'FarmX staff authorize the booking and validate the creative before it goes live.'],
      ['Admin › Engagement › Ads › Ad Bookings', 'Staff follow every booking.'],
    ],
  },
  'V-19': {
    purpose: 'Make ad creatives from FarmX templates with your brand kit. Pre-checks catch problems before review.',
    steps: {
      'Set your brand kit': ['In **Brand kit**, upload your logo and set colours and fonts.'],
      'Make a creative': [
        'Upload images or motion files in **Assets** (size and length limits apply).',
        'In **Creatives**, click **Create from template**. Product name, pack and price come from the catalogue.',
        'In the editor, change the unlocked text and image layers; watch the live preview; save.',
        'Read **Automated pre-checks**: file size, text density, banned words, price match, Rx flag, offer expiry, prohibited claims. Fix every failed check before you submit.',
        'See the auto-resized **Renditions** for each placement.',
      ],
    },
    tips: ['Ad text is English only.'],
    links: [
      ['Admin › Engagement › Ads › Banned & Claim Words', 'The banned-word and claim lists used by the pre-checks.'],
      ['Admin › Engagement › Ads › Review Queue', 'Staff approve the creative or return it with a coded reason.'],
    ],
  },
  'V-18': {
    purpose: 'All your ad bookings and where each one is, from waiting for authorization to completed or cancelled.',
    steps: {
      'Follow a booking': [
        'Filter by status, placement, dates or search.',
        'Open a booking to see its timeline: who authorized and validated it, and any coded return reason. Fix and **Resubmit** if returned.',
      ],
      'Cancel or change dates': [
        'Click **Cancel** to get a refund quote first, then confirm.',
        'Click **Change dates** (7 or more days before start); a fare difference may apply.',
        'Download the ad GST invoice from the booking.',
      ],
    },
    links: [['Admin › Engagement › Ads › Credits & Refunds', 'Refunds and credits for cancellations and missed slot-days.']],
  },
  'V-20a': {
    purpose: 'Results per campaign and why a campaign is paused.',
    steps: {
      'Check campaigns': [
        'Each row: bookings, spend, impressions, orders and ROAS. Filter by status and dates.',
        'Open **Serving conditions**: the 8 conditions an ad needs to serve. A paused campaign names the failing condition and the slot-days credited back.',
      ],
    },
    links: [['Admin › Engagement › Ads › Ad Health', 'FarmX watches the same serving conditions.']],
  },
  'V-20b': {
    purpose: 'Your prepaid ad wallet: balance, top-ups with bonus, and every movement.',
    steps: {
      'Top up': [
        'Pick an amount preset (a bonus shows when the amount qualifies) or type one.',
        'Pay by Razorpay. The balance updates after the payment is verified.',
        'The ledger lists top-ups, bookings, refunds and credits with a running balance and invoice links.',
      ],
    },
    links: [['Admin › Engagement › Ads › Ad Wallets', 'Finance sees and reconciles every wallet.']],
  },
  'V-21': {
    purpose: 'How your ads perform: reach, clicks, sales-call bookings, sales they brought (GMV) and return on spend.',
    steps: {
      'Read the report': [
        'Choose dates, placement, territory and production type.',
        'Read the KPI row, the funnel (impression → click → lead → order) and GMV vs spend by week.',
        'The territory table hides cells under 25 farms.',
        'Click **Export** for XLSX/PDF, or schedule it weekly.',
      ],
    },
    links: [['Admin › Engagement › Ads › Ad Results', 'The same numbers on the FarmX side.']],
  },

  // ── Grow: Liquidation ──
  'V-22': {
    purpose:
      'Clear slow or near-expiry stock before it becomes a loss. This tab lists flagged batches and your expiry discount ladder; the other tabs are the clearance tools.',
    steps: {
      'Pick batches to clear': [
        'Each flagged batch shows two clocks (days to expiry, days since receipt), sales, ladder tier, projected write-off and a recommended tool.',
        'Filter by recommended tool or tier, then open that tool\'s tab.',
      ],
      'Change the discount ladder': [
        'In the ladder editor, set the days and % for each tier per category, inside the agreed limits.',
        'Save. Every change waits for FarmX approval; Tier 3 (deepest discount) needs the Category Manager.',
      ],
    },
    links: [['Admin › Marketplace › Vendors › Liquidation ladders', 'Staff approve or reject your ladder change.']],
  },
  'V-23a': {
    purpose: 'Run a time-limited discount on a batch.',
    steps: {
      'Propose a flash sale': [
        'Pick the batch, set the discount % with the slider (the agreed band is shown), the window and territory.',
        'Read the margin impact: farmer price, FarmX fee, floor price and what you receive per unit.',
        'Submit. If the % is outside the band, it becomes a proposal (next screen).',
        'Pause or resume running programmes from **Running programmes**.',
      ],
    },
    links: [['Admin › Marketplace › Vendors › Liquidation programmes', 'Every programme is approved by FarmX; the offer then goes live in the farmer app.']],
  },
  'V-23b': {
    purpose: 'A flash sale outside the agreed discount band goes to FarmX as a proposal.',
    steps: { 'Send a proposal': ['Fill the same form; the page marks it out of range.', 'Submit. The summary shows the approver and status.'] },
    links: [['Admin › Marketplace › Vendors › Liquidation programmes', 'The Category Manager approves or rejects it.']],
  },
  'V-24a': {
    purpose: 'Sell a slow batch together with a fast-selling item as a combo.',
    steps: {
      'Build a combo': [
        'Start from a suggested pairing (slow batch + fast mover) or pick items.',
        'Set the combo price and compare the economics side by side.',
        'Check the customer card preview and submit for Category Manager approval.',
      ],
    },
    links: [['Admin › Marketplace › Vendors › Liquidation programmes', 'Approved combos become promotions in the farmer app.']],
  },
  'V-24b': {
    purpose: 'A buy-X-get-Y offer (for example buy 4 get 1 free).',
    steps: {
      'Create the offer': [
        'Type the buy quantity, free quantity and per-farm cap.',
        'Check what you receive per bundle and the preview, then submit.',
      ],
    },
    tips: ['The offer ends when the free pool runs out or the batch reaches Tier 3.'],
    links: [['Admin › Marketplace › Vendors › Liquidation programmes', 'FarmX approves the offer before it starts.']],
  },
  'V-25a': {
    purpose: 'A clearance event in chosen districts.',
    steps: {
      'Request an event': [
        'Pick the districts.',
        'Check the stock pool, its value at the event price and your vendor-funded cost.',
        'Choose the window (and the promotion option) and click **Request event**. It waits for the Category Manager.',
      ],
    },
    links: [['Admin › Marketplace › Vendors › Liquidation programmes', 'FarmX approves territory events.']],
  },
  'V-25b': {
    purpose: 'Plan clearance for the calendar and financial year-end.',
    steps: {
      'Book a year-end slot': [
        'Read the timeline: each period shows its state and the plan-by date, with forecast flagged stock.',
        'Pick SKUs (a stacking cap applies) and click **Book clearance** before the plan-by date.',
      ],
    },
  },
  'V-26a': {
    purpose: 'A sale-or-return lot that reaches day 180 needs your decision.',
    steps: {
      'Decide on a lot': [
        'Pick a lot from **Lots at day 180**; the grace clock shows the time left.',
        'Compare the three cards: **Accept return** (return freight), **Extend term**, or **Certified destruction**, with the fees and generated papers (return proposal, debit note, e-way bill).',
        'Submit your choice.',
      ],
    },
    warns: ['Storage fees start once the grace period is over.'],
    links: [['Admin › Marketplace › Vendors › Day-180 decisions', 'FarmX approves your decision and a different person executes it (with a document number).']],
  },
  'V-26b': {
    purpose: 'What liquidation achieved: units and value cleared, discount given, write-off avoided and fees.',
    steps: { 'Read the report': ['Read the five headline numbers, results by tool and the fees table. Export the table as CSV.'] },
  },

  // ── Grow: Leads ──
  'V-27': {
    purpose:
      'Farmers who want to talk about your products book a sales call in the FarmX app. Each booking becomes a lead here, scored and timed.',
    steps: {
      'Work the queue': [
        'Leads are sorted by score, then slot. Filter by status (new, acknowledged, breaching, escalated), rep, product or territory.',
        'Open a lead card: farm band, product, enquiry, score reasons, consent and timeline.',
        'Click **Acknowledge** within **2 working hours**. This stops the SLA clock.',
        'Assign a rep if needed.',
        'Export today\'s list (CSV/PDF) and switch the daily digest email on or off.',
      ],
    },
    tips: ['Also open to the **Field rep** role.'],
    links: [
      ['Admin › Marketplace › Sales Calls & Quotes › Lead Desk', 'FarmX watches all leads and can reassign them.'],
      ['Admin › Marketplace › Sales Calls & Quotes › Lead SLA Board', 'Breaching and escalated leads are tracked here.'],
    ],
  },
  'V-28a': {
    purpose: 'Call the farmer through FarmX and record the result.',
    steps: {
      'Make the call': [
        'Click **Start call**. The call goes through FarmX, so the farmer\'s number stays private; only the assigned rep can reveal it, and that is recorded.',
        'Watch the call state, timer and escalation ladder.',
        'After the call, choose one of the **seven dispositions** and type notes. The call cannot be closed without a disposition.',
      ],
    },
  },
  'V-28b': {
    purpose: 'Place an order for the farmer during or after the call.',
    steps: {
      'Place an assisted order': [
        'Type the quantity. The price comes from FarmX\'s locked tier (staircase); there is no price or discount box.',
        'Check the Rx cover, the delivery node and the window.',
        'Click **Send OTP**. The farmer reads the code to you; type it and confirm.',
        'FarmX creates the order and sends the farmer a UPI payment link. The lead becomes **Converted**. Orders are prepaid only.',
      ],
    },
    links: [['Admin › Marketplace › Orders', 'The order appears with FarmX like any app order.']],
  },
  'V-29a': {
    purpose: 'How leads turn into orders, per rep.',
    steps: {
      'Read the funnel': [
        'Choose month, rep, territory and product.',
        'Read leads by stage, the per-rep table (acknowledged in SLA, converted, SLA rate) and the disposition mix.',
      ],
    },
    links: [['Admin › Marketplace › Sales Calls & Quotes › Lead Results', 'The same results on the FarmX side.']],
  },
  'V-29b': {
    purpose: 'When farmers can book your reps, leave, and disputes about leads.',
    steps: {
      'Manage availability and disputes': [
        'Read the weekly view per rep: open slots, call types, daily cap.',
        'Block leave dates: leads go to the mapped back-up rep.',
        'To dispute a lead (wrong product, fake, duplicate), click **Raise dispute** and give the reason.',
      ],
    },
    links: [['Admin › Marketplace › Sales Calls & Quotes › Lead Disputes', 'The FarmX Sales Lead Desk decides each dispute.']],
  },

  // ── Account ──
  'V-12b': {
    purpose: 'Download standard reports and email them on a schedule.',
    steps: {
      'Export a report': [
        'Pick a report and click **Export** (XLSX or PDF).',
        'The file is made in the background; the download link works for 24 hours.',
      ],
      'Schedule a report': [
        'Click **New schedule**. Choose the report, frequency and recipients. Recipients must be portal users or on your company email domain (up to 20).',
        'Edit or delete schedules from the list. A bounced email is flagged.',
      ],
    },
  },
  'V-13b': {
    purpose: 'All your licences and certificates in one place, with expiry warnings and what depends on each.',
    steps: {
      'Renew a licence': [
        'Read the timeline: licences expiring in 90, 60 and 30 days.',
        'In the table, see each licence\'s band and the listings and ads that depend on it.',
        'Click **Renew**, upload the new licence and send. FarmX verifies it.',
      ],
    },
    warns: [
      'When a licence expires, the listings and ads of that category are suspended and new quotations, POs and dispatches for it are blocked. Stock already received can still be sold.',
    ],
    links: [
      ['Admin › Marketplace › Vendors › Licences', 'Staff enter licence details and **Verify** or **Reject** your renewal (a second person checks).'],
      ['Admin › Marketplace › Vendors › Profiles › Registry checks', 'FarmX records monthly GST / MCA / drug-licence checks; you see the results here.'],
      ['Admin › Marketplace › Products › Listing suspensions', 'Staff lift suspensions after renewal.'],
    ],
  },
  'V-04a': {
    purpose: 'Your agreements with FarmX (exclusivity, distribution, consignment): read, accept, and download them.',
    steps: {
      'Accept an agreement': [
        'Open a card marked **Waiting for you**.',
        'Read the document; risk clauses are highlighted and rates are dated.',
        'Tick the risk-clause box, click **Send code** and type the code sent to your verified mobile. Click **Accept** (or **Decline**).',
        'FarmX countersigns. The card becomes **Active**.',
        'Click **Download PDF** for the copy with the acceptance and countersign record.',
      ],
    },
    tips: ['You get reminders 60 and 30 days before an agreement expires.'],
    links: [['Admin › Marketplace › Vendors › Agreements', 'Staff **Send to vendor**, **Countersign**, **Withdraw** or **Terminate** agreements.']],
  },
  'V-04b': {
    purpose: 'Send FarmX your product data in a file. FarmX uses it to create the product pages you then check in Catalogue check.',
    steps: {
      'Upload product data': [
        'Download the **template** and the **Listing Guide**.',
        'Fill one row per product as the Listing Guide says. Price columns are ignored.',
        'Upload the file (CSV or XLSX, up to 2 MB).',
        'Open the upload in **Upload history**. Rows are checked one by one: good rows go ahead, rows with errors wait.',
        'Fix a waiting row\'s fields on screen and click **Re-validate**.',
      ],
    },
    links: [['Admin › Marketplace › Vendors › Product Info', 'Staff **Approve all good rows**, or approve/reject rows one by one.']],
  },
  'V-12a': {
    purpose: 'Damage to your goods found by FarmX (at receiving, in storage or on the way), and your decision on it.',
    steps: {
      'Handle an incident': [
        'Filter by status. **Awaiting election** needs you.',
        'Open the evidence: GPS- and time-stamped photos, logger readings and who captured them.',
        'Check responsibility and the effect on your settlement.',
        'Choose **Return** or **Certified destruction**.',
      ],
    },
    links: [
      ['Admin › Marketplace › Vendors › Damage incidents', 'Warehouse staff raise incidents (DMG-…) with evidence.'],
      ['Admin › Marketplace › Vendors › Dispositions', 'Staff carry out your choice: return to vendor or write-off.'],
    ],
  },
  'V-13a': {
    purpose: 'How FarmX rates you each month on seven measures, and what to fix.',
    steps: {
      'Read the scorecard': [
        'Each tile shows a measure, its value, the target and a 6-month trend. Below-target measures are highlighted.',
        'Read your overall grade and the **What to fix** list.',
      ],
    },
    links: [
      ['Admin › Marketplace › Vendors › Scorecards', 'Built monthly from warehouse data; staff can re-run a month.'],
      ['Admin › Buying › Receiving & Bills › Vendor Scorecard', 'Receiving results feed the scorecard.'],
    ],
  },
  'V-14a': {
    purpose: 'Who in your company can use the portal and with which role.',
    steps: {
      'Invite a user': [
        'Click **Invite**. Type name, email and mobile, and pick one of the four roles.',
        'The person gets an email to accept the invite and set up their password and 2-step code.',
      ],
      'Change or remove a user': [
        'Change a role, or activate / deactivate a user, from their row.',
        'Click **Remove**: their sessions end and their report schedules stop.',
      ],
    },
    warns: ['The last Vendor Administrator cannot be removed or demoted.'],
    links: [['Admin › Marketplace › Vendors › Profiles', 'FarmX invites your first Vendor Administrator (**Invite Vendor Admin**) and can suspend or reactivate the company.']],
  },
  'V-14b': {
    purpose: 'Set when each sales rep can take calls, so farmers can book them.',
    steps: {
      'Set availability': [
        'Pick the week and rep.',
        'In the editor, set 30-minute windows, call types, covered pin codes and the daily cap.',
        'Block leave: leads go to the back-up rep.',
      ],
    },
    tips: ['Farmers can book the first 3 working days ahead.'],
    links: [['Admin › Marketplace › Sales Calls & Quotes › Slots', 'Farmers book in these slots from the FarmX app.']],
  },
};

/** Roles of CRD §20.2 as the portal names them. */
export const ROLES = [
  ['admin', 'Vendor Administrator', 'Everything: money, supply, catalogue, agreements, team, ads and leads.'],
  ['marketing', 'Marketing', 'Ads: booking, Creative Studio, campaigns, wallet, performance.'],
  ['viewer', 'Viewer', 'Live inventory only (look, export, report a discrepancy).'],
  ['field', 'Field rep', 'Leads: queue, calls, assisted orders. Also the Android field app.'],
];

export const GLOSSARY = [
  ['ASN', 'Advance shipping notice: your dispatch, as the warehouse sees it before the truck arrives.'],
  ['Consignment', 'Goods FarmX received from you on one receipt (GRN).'],
  ['FEFO', 'First expiry, first out: FarmX picks the batch that expires first.'],
  ['GRN', 'Goods received note: what FarmX counted and accepted at the warehouse.'],
  ['Guardrail', 'The agreed range of discount you may offer without extra approval.'],
  ['JIT', 'Just in time: goods bought when needed, not stocked for long.'],
  ['Ladder', 'Discount steps (tiers) that apply as a batch gets closer to expiry.'],
  ['Node', 'A FarmX warehouse or depot.'],
  ['PO', 'Purchase order: FarmX\'s order to you.'],
  ['ROAS', 'Return on ad spend: sales from ads ÷ ad spend.'],
  ['SLA', 'Service level: the time you have to act (for leads, 2 working hours).'],
  ['SOR', 'Sale or return: FarmX pays for what sells; unsold stock can come back to you.'],
  ['TDS / TCS', 'Taxes FarmX deducts or collects under Indian tax law, shown on payouts and statements.'],
  ['Three-way match', 'PO vs goods received vs your invoice, line by line.'],
];

/** Where the design text of screens.ts differs from what was built: `code::section title` → better text. */
export const PART_FIX = {
  'V-01a::5-step stepper and draft': { shows: 'Steps: Company, Contact, Categories, Signatory, Documents. The draft is saved; a resume link can be emailed (valid 72 hours).' },
  'V-01a::Company and contact form': { shows: 'Company name, registered address, company email, GSTIN; contact full name, email, mobile.', rules: 'A GSTIN that is already registered sends you to sign in.' },
  'V-01a::Aadhaar OTP': { title: 'Authorised signatory', shows: 'Signatory name, last 4 digits of their Aadhaar, and the one-time code sent to the mobile. Only the last 4 digits are kept.', rules: '' },
  'V-01a::"FarmX creates and prices every item" notice': { shows: 'Reminder: you supply product facts and documents; FarmX sets listing and selling prices.' },
  'V-01b::Mandatory document checklist': { shows: 'Certificate of Incorporation (CIN), GST certificate, PAN, TAN, and a licence where your categories need one. FarmX staff type and check the numbers.', rules: 'Submit stays off until every mandatory document is in.' },
  'V-02a::Registry checks': { shows: 'CIN (MCA), GSTIN (GST portal) and licence checks recorded by FarmX staff, with result, source and date.' },
  'C-01::Two-step code': { shows: 'Authenticator code (6 digits), or a code by SMS to your registered mobile.' },
  'V-04a::Accept with mobile OTP': { rules: 'Tick the risk clause first; FarmX countersigns after you accept.' },
  'V-23a::Discount slider with guardrail band': { rules: 'Every flash sale is approved by FarmX before it starts.' },
};
