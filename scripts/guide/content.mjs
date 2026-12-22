/**
 * Hand-written text of the Vendor Portal guide: what each screen is for, its numbered parts, how-to
 * steps and the FarmX pages on the other side. Button names are the ones on the screen. **bold**.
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
  { group: 'Grow', label: 'Creative Studio', screens: ['V-19', 'V-18', 'V-20a', 'V-20b', 'V-21'] },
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
  'V-06b': 'On **Purchase orders**, open the **Purchase orders** tab (top right) and click a row.',
  'V-07b': 'On **Consignments**, click a row in the list.',
  'V-09b': 'On **Settlements**, click **Monthly statement** (top right).',
  'V-10b': 'On **Expiry**, click the **Six-month unsold** tab. The **Expired** tab is next to it.',
  'V-16': 'Step 2 of the booking: **Placement and dates** at the end of step 1.',
  'V-17a': 'Step 3 of the booking: **Creative and destination** at the end of step 2.',
  'V-17b': 'Step 4 of the booking: **Hold seats for 15 minutes and pay** at the end of step 3.',
  'V-18': 'Sidebar › Grow › **Creative Studio**, then the **Bookings** tab.',
  'V-20a': 'Sidebar › Grow › **Creative Studio**, then the **Campaigns** tab.',
  'V-20b': 'The **Wallet** tab in Creative Studio, or the **Ad wallet** button in the top bar.',
  'V-21': 'Sidebar › Grow › **Creative Studio**, then the **Performance** tab.',
  'V-23a': 'On **Liquidation**, click the **Flash sale** tab.',
  'V-23b': 'On **Flash sale**, set a discount outside the agreed band and click **Continue as a proposal**.',
  'V-24a': 'On **Liquidation**, click the **Combo** tab.',
  'V-24b': 'On **Liquidation**, click the **Buy X get Y** tab.',
  'V-25a': 'On **Liquidation**, click the **Territory event** tab.',
  'V-25b': 'On **Liquidation**, click the **Year-end** tab.',
  'V-26a': 'On **Liquidation**, click the **Day 180** tab.',
  'V-26b': 'On **Liquidation**, click the **Report** tab.',
  'V-28a': 'On **Leads**, open a lead and click **Call**.',
  'V-28b': 'On **Leads**, open a lead and click **Assisted order**.',
  'V-29a': 'On **Leads**, click the **Funnel** tab.',
  'V-29b': 'On **Leads**, click the **Availability & disputes** tab.',
};

/** What each red numbered box of the main picture shows, in order (build.mjs checks the count). */
export const PARTS = {
  'V-03': [
    'Value, share and units of your goods in four states: sold & settled, sold but not settled, unsold in date, unsold flagged. Click a colour to open Consignments with only that state.',
    'Settled today, what is in today\'s payout run, deductions, and the next payout with its date and the last digits of the bank account.',
    'Ad wallet balance, live bookings and the next good dates for the home banner. **Book a slot** starts an ad booking.',
    'Batches at risk, the days left and the tool FarmX suggests. Open **Liquidation** in the sidebar to act on them.',
    'New leads with score and the time left to acknowledge (2 working hours). Red = the time is over.',
    'Units sold per month, this year against last year.',
    'Licences that expire soon, with the days left.',
    'Units and value in each FarmX warehouse, and how full it is.',
    'Value of your stock by time left to expiry, and the loss expected if nothing changes.',
  ],
  'V-05': ['One row per item and pack. **Tabs**: New, Changed, Correction open, Verified, Waived, All. You can also pick a category or search by item or brand. Click a row to open the item.'],
  'V-06a': ['Each quotation: where it came from (by hand, or from a forecast), lines, value, status and the purchase request it became. Filter by status. Click a row to open it below.'],
  'V-06b': [
    'Warehouse, cold-chain need, FarmX approver and the next step. Per item: ordered, sent, accepted, rate, GST and amount.',
    'The papers of this order: proforma invoice, delivery challan, e-way bill, goods-on-approval note. Each has a status and an **Upload** or **Replace** button.',
    'The dispatch form. It stays locked until FarmX has approved the PO and every needed paper is uploaded.',
    'Every truck you sent: vehicle, units, value, arrival time and status (Sending to warehouse, With the warehouse, Refused).',
    'PO against goods received (GRN) against your invoice, line by line, with the allowed tolerance and the result.',
  ],
  'V-07a': [
    'All your open goods in four states. Click a colour or a name to filter the list below.',
    'One row per goods receipt (GRN): warehouse, date, value, a bar of the four states and flags such as New, Damaged, Near expiry or Day 150. Switch **Open / Closed**, search, or change the dates.',
  ],
  'V-07b': [
    'Each batch of this receipt with its expiry: received, settled, not settled, unsold and value.',
    'Units received, damaged and short, as counted by the warehouse. **Download GRN** shows when the file is ready.',
    'Shows only when units arrived damaged: your two choices and their cost.',
  ],
  'V-08': [
    'Units and value per FarmX warehouse. A warning sign means that warehouse has a problem and counts may be late.',
    'A map of the bins in one zone. Green = fresh, orange = ageing, red = near expiry, blue = quarantined, white = your empty bin, grey = not yours. Pick the zone at the top right of the box.',
    'The bin you clicked: batches, reserved units and the latest scans.',
    'All your batches: expiry, location, on hand, reserved, available, status. Filter by status or search. A locked row is quarantined.',
  ],
  'V-12a': [
    'Damage incidents: units, who is responsible, the effect on your payout, and the status. Switch **Awaiting choice / All** or change the dates.',
    'Details of the incident you clicked, with the warehouse note. Photos are kept by the FarmX warehouse; they are not shown here yet.',
    'Your choice: **Return** or **Certified destruction**, each with its cost.',
  ],
  'V-09a': [
    'This month: settled, pending, in transit to your bank, credit notes, deductions, and the next payout.',
    'One row per daily run: orders, units, gross, deductions, TDS/TCS, net, bank reference (UTR) and status. Filter by status or dates. Click a row to see its history.',
    'The form to upload a tax invoice and the list of invoices you sent, with the result of the check.',
  ],
  'V-09b': [
    'From the opening to the closing balance of the month: sales, reversals, deductions and payouts.',
    'Sales value per product in that month.',
    'Each amount FarmX took off, with its reason and GST.',
    'Download the statement. Credit note and GST document open when FarmX has made them.',
  ],
  'V-10a': [
    'Value by time left: green, amber, red and expired, and the loss expected this quarter.',
    'How many batches are on each discount step now.',
    'Each batch: days left, discount step, weekly sales and the expected loss. Filter by tier or warehouse, or search.',
  ],
  'V-10b': ['Sale-or-return lots: age, the day-150 flag date, the day-180 return date, value and the storage charge so far. The button **Return, extend or destroy** opens the decision.'],
  'V-11': [
    'Your products and how sure the forecast is (High, Medium, Low). Click one to load its charts.',
    'Past sales, the forecast and its 80% range, the accuracy and the weeks of stock left. It needs 52 weeks of sales.',
    'Your own sales per district and month. A blank cell means fewer than 25 farms bought.',
    'Which months sell above (over 100) or below an average month.',
    'What FarmX suggests you send, with the reason. **Accept** makes a draft quotation; **Reject** asks for a reason.',
  ],
  'V-15': [
    'Four goals: Brand awareness, Product promotion, Clearance push, Sales calls. A grey goal shows what is missing.',
    'The product and pack to advertise (for a brand goal: the brand).',
    'Districts and mandals, type of farm and age of the farmer. Home buyers (B2C) only where allowed.',
    'How many farms match, and the lowest fare per day.',
  ],
  'V-16': [
    'Where the ad shows in the farmer app. Each card: seats per day, picture or video, and the fare from which it starts.',
    'The calendar with fare and seats left for each day. Click days to add or remove them. Full days cannot be picked.',
    'The fare of each day you picked and why (season, days ahead, launch discount).',
    'Your total with GST and the button to the next step.',
  ],
  'V-17a': [
    'Your creatives that passed the checks in Creative Studio and fit this placement.',
    'How the ad looks to the farmer, with the **Sponsored** label.',
    'What opens when the farmer taps the ad. Grey choices say why they are not possible.',
  ],
  'V-17b': ['All fares, discounts, wallet bonus, GST and the total to pay.', 'Pay from your ad wallet, or by Razorpay (UPI, card, net banking).'],
  'V-18': [
    'Ad spend this month, number of bookings, ads live now and wallet balance.',
    'Every booking: placement, dates, status, total and the next step. Filter by status or placement. Click a row to open it.',
    'The history of the booking you clicked. A returned booking also shows the reason and **Resubmit**.',
    '**Cancel booking** and **Change dates**.',
    'The GST invoice and credit notes of this booking.',
  ],
  'V-19': [
    'FarmX layouts. **Use** starts a creative from that layout.',
    'Your logo, colours and up to 3 fonts for all your ads.',
    'All your creatives and whether they passed the checks. Click one to open the editor.',
  ],
  'V-20a': [
    'Each campaign: bookings, spend, times shown, orders and return on spend (ROAS).',
    'The campaign you clicked, and for a paused booking the condition that is not met.',
  ],
  'V-20b': ['Your cash and bonus. The bonus is used before cash.', 'Pick an amount or type one, then pay by Razorpay.', 'Every top-up, bonus, booking, refund and credit, with the balance after it and the invoice.'],
  'V-21': [
    'Times shown, farms reached, clicks, sales-call bookings, sales (GMV), spend and ROAS.',
    'How many farmers went from seeing the ad to ordering.',
    'Sales from ads against ad spend, week by week.',
    'Results per mandal and per type of farm. Groups under 25 farms are hidden for privacy.',
  ],
  'V-22': [
    'Batches at risk: days to expiry, days in stock, weekly sales, tier, expected loss and the suggested tool (a link). Filter by tier or tool, or search. Expired and quarantined rows are locked.',
    'Your automatic discount steps per category: days to expiry and discount for tiers 1, 2 and 3, with the agreed range under each box.',
    'Batches that move to the next tier this week.',
  ],
  'V-23a': [
    'The flash sale form: batch, discount slider with the agreed band, first and last day, territory.',
    'What the farmer pays, the FarmX fee, the floor price and what you receive per unit.',
    'All your programmes. **Pause** or **Resume** them here.',
  ],
  'V-23b': ['The same form for a discount outside the agreed band.', 'After sending: the approver, the discount and the status.'],
  'V-24a': ['Pairs that FarmX suggests: a slow batch and a product that sells fast. **Use** loads a pair.', 'Units of each product, the combo price, and what you receive.', 'The card farmers will see in the app.'],
  'V-24b': ['Batch, how many to buy, how many are free, and the most bundles per farm. On the right: what you receive per bundle.'],
  'V-25a': ['The districts of the event. Click to add or remove one.', 'Your flagged stock there, its value at the event price, and the part you pay for.', 'First and last day, an optional banner, and **Request event**.'],
  'V-25b': ['The next year-end periods with their state, the last day to plan and the value of flagged stock.', 'The products for the period you clicked. Type a discount for each one you want to clear.'],
  'V-26a': ['Lots that reached 180 days, the days left to decide, and the decision.', 'Three choices for the lot you clicked, with fees and the papers that will be made.', 'Send your choice.'],
  'V-26b': ['Units and value cleared, average discount, loss avoided and fees.', 'Value cleared per tool.', 'The fees charged. **CSV** downloads the table.'],
  'V-27': [
    'All leads, best score first. Filter by status (New, Acknowledged, Breaching, Escalated), field executive, product or territory, or search.',
    'The lead you clicked: the farmer\'s question, why it has this score, consents, history, and who handles it.',
    'Download today\'s leads as CSV or PDF.',
    'One email each morning with the day\'s leads: switch it on or off.',
  ],
  'V-28a': [
    'Shows the farmer\'s number to the assigned person and starts the timer. Below: who is told next if nobody acts.',
    'The result of the call (7 choices) and your notes.',
  ],
  'V-28b': ['The price steps and the quantity. After the check: total, prescription cover, warehouse and delivery time.', 'Send a code to the farmer, type it and confirm the order.'],
  'V-29a': ['Leads at each stage, from new to converted.', 'The share of each call result, and how many calls were voice, video or farm visits.', 'Leads, answers in time and orders per field executive.'],
  'V-29b': ['The week of each field executive: open slots, booked calls, farm visits and blocked time.', 'Block leave for one person. The back-up gets their leads.', 'Disputes you raised and the answer of FarmX.'],
  'V-13a': ['Seven measures with your value, the target and the last six months. Red = below target.', 'Your grade and points for the month.', 'The changes that lift your grade most, with a link to the right screen.'],
  'V-13b': ['Licences that are expired or run out within 30, 60 or 90 days.', 'Every licence: expiry, the listings and ads that depend on it, whether you may still sell, and **Upload renewal**.', 'The monthly checks by FarmX with the GST portal, MCA and licensing offices.'],
  'V-14a': ['Everyone with access: role, 2-step sign-in, status and last visit. Change a role, deactivate, or delete here.', 'What each role may do. It is fixed by FarmX.'],
  'V-14b': ['The week of each field executive. Farmers can book the first three working days.', 'A reminder: use the **Availability** button next to a person to change their times.'],
  'V-12b': ['Six reports. **XLSX** or **PDF** starts an export.', 'The files you asked for. Each download link works for 24 hours.', 'Reports that are emailed by themselves.'],
  'V-04a': ['Every agreement with its status, dates and, for a new one, the last day to accept.', 'The full text. Risk clauses are highlighted. Below: your agreed rates and their dates.', 'Accept with a code to your mobile, or decline.', 'Download your signed copy after you accept.'],
  'V-04b': ['The file to fill in, and the rules for filling it.', 'Send the filled file (XLSX or CSV).', 'Your earlier files with good and waiting rows. Click one to see its rows.', 'Every row of the file. **Fix** opens a row with errors.'],
};

const PROGRAMMES = 'Admin › Marketplace › Vendors › Liquidation programmes';

/** Per screen: purpose, steps (title → steps), links (FarmX page → what FarmX does there), tips and warnings. */
export const TEXT = {
  // ── Getting started ──
  'C-01': {
    purpose: 'The door to the portal. Every user signs in with their own email or mobile, a password and a 2-step code. There is no shared company login.',
    steps: {
      'Sign in': [
        'Open the portal address FarmX gave you.',
        'Type your **Email or mobile** and **Password** and click **Sign in**.',
        'Type the 6-digit code from your authenticator app.',
        'No phone app at hand? Click **Text me a code** to get it by SMS, or **Use a recovery code**.',
      ],
    },
    tips: ['The 2-step code is needed every time you sign in. Keep your phone with you.'],
    warns: ['Never share your password or codes, not even with FarmX staff.'],
  },
  'C-02': {
    purpose: 'Get back in when you forget your password.',
    steps: {
      'Reset your password': [
        'On the sign-in page, click **Forgot password?**',
        'Type your email or mobile and click **Send code**.',
        'Type the 6-digit code and your new password twice, then click **Reset password**.',
        'Sign in with the new password.',
      ],
    },
    tips: ['A password has 12 to 128 characters with at least 3 of: small letter, capital letter, digit, symbol. Recent and common passwords are refused.'],
  },
  'V-02b': {
    purpose: 'Three steps the first time you sign in: 2-step sign-in, your own password, and the Listing Guide. None can be skipped.',
    steps: {
      'If you have an invitation code': ['On the sign-in page click **Accept the invitation**. Type your email, the code from the email and a new password, then click **Accept and set password**. Now sign in.'],
      'Finish the three steps': [
        '**Two-factor sign-in**: scan the QR code with Google Authenticator, Microsoft Authenticator or a similar app. Type the 6-digit code and click **Verify and continue**.',
        'Save the **recovery codes** in a safe place. They are shown only once, and each works once.',
        '**Your own password**: type the temporary password from your welcome email and a new password twice, then **Save password and continue**. (Skipped when you already chose a password with an invitation.)',
        '**Listing Guide**: read it, tick the box and click **Acknowledge and continue**. The date and time are stored.',
      ],
    },
  },
  'C-03': {
    purpose: 'Every screen has the same frame: the sidebar on the left (A) and the top bar (B). You see only what your role may open.',
    steps: {
      'Use the top bar': [
        '**Search** (or press the **/** key): find a product, batch, consignment, purchase order, campaign or lead. You only ever see your own company\'s data.',
        '**All nodes**: the FarmX warehouses that hold your stock. Pick one to open Live inventory for it.',
        '**Ad wallet**: the balance of your ad wallet. Click it to open the wallet.',
        '**Moon / sun**: switch between the dark and the light look. The portal starts dark; the pictures here use the light look.',
        '**Bell**: messages from FarmX, such as a PO approved, a payout on hold or a new lead. **Mark all read** clears the red number.',
      ],
    },
    tips: ['Red numbers in the sidebar (Catalogue check, Liquidation, Leads) are open jobs for you.'],
  },

  // ── Becoming a vendor ──
  'V-01a': {
    purpose: 'A company that wants to supply FarmX applies here. No account is needed. It takes about 10 minutes, in five steps.',
    steps: {
      'Fill the application': [
        'On the sign-in page click **Apply to sell on FarmX**.',
        '**Company**: company name, registered address, company email and GSTIN, as on the GST certificate. The page tells you if the GSTIN is already registered or in review.',
        '**Contact**: full name, email and mobile of the person FarmX writes to.',
        '**Categories**: click everything you will supply. This decides which licences you need.',
        '**Signatory**: name of the authorised signatory and only the **last 4 digits** of their Aadhaar. Click **Send code**, type the code from the mobile and click **Verify**.',
        '**Documents**: click **Continue to documents** (next page of this guide).',
        'Click **Next** after each step. The line at the bottom says what is still missing.',
      ],
      'Stop and continue later': ['Click **Save draft**, then **Email me a resume link**. The link in the email opens the same draft and works for 72 hours.'],
    },
    tips: ['Save the draft before you ask for the mobile code: the code belongs to a saved application.', 'You never set selling prices. FarmX creates and prices every item.'],
    links: [['Admin › Marketplace › Vendors › Applications', 'Staff see your application once you submit it.']],
  },
  'V-01b': {
    purpose: 'Upload the company papers and licences that FarmX checks.',
    steps: {
      'Upload documents': [
        'Click **Upload** next to each paper marked **Required**: Certificate of Incorporation (CIN), GST certificate, PAN, TAN. PDF, JPG and PNG work.',
        'Under **Licences and certifications**, choose the type, type its number and the **Valid until** date, and click **Add file**. The yellow line names the licences your categories need.',
        'Tick the consent box and click **Submit application**. The button stays off while something is missing.',
      ],
    },
    tips: ['**Badges buyers will see** shows the badges of your certificates. They appear in the app only after FarmX has checked them.'],
    warns: ['Upload complete, clear scans. FarmX sends a paper back when a page is missing, and the review waits for you.'],
    links: [['Admin › Marketplace › Vendors › Applications', 'Staff read each paper, type the numbers and record the checks with MCA, the GST portal and licensing offices. A second person confirms. Then they approve, send back or reject.']],
  },
  'V-02a': {
    purpose: 'See how far your application is, replace a paper that was sent back, or apply again after a rejection.',
    steps: {
      'Open the tracker': [
        'Click **Track application** at the top of the Apply page.',
        'Type the mobile or contact email of the application and click **Email me a link**.',
        'Open the link from the email, type the code sent to your mobile and click **Open**.',
      ],
      'Act on it': [
        'The five stages are Submitted, Documents & KYC, Registry checks, Decision and Account set up. **Waiting on you** means you must act.',
        'Under **Documents sent back**, read the reason and click **Upload again**. Then click **Continue the application** and submit it once more.',
        'After a rejection, **Apply again** starts a new application with your old answers.',
      ],
    },
    links: [
      ['Admin › Marketplace › Vendors › Applications', 'Each decision by staff moves this tracker.'],
      ['Admin › Marketplace › Vendors › Setup queue', 'After approval, FarmX creates your company everywhere and emails the invitation to your first Vendor Administrator.'],
    ],
  },

  // ── Main menu ──
  'V-03': {
    purpose: 'One page that shows where your stock and money are, and what needs action today.',
    steps: {
      'Start your day here': [
        'Look at the red numbers first: leads with little time left, flagged batches and licences.',
        'Open the matching screen in the sidebar to act. In **Consignment position**, a click on a colour opens that list directly.',
        'Change the dates at the top right (the start is the last 30 days).',
        '**Export** downloads the numbers on this page as a CSV file.',
      ],
    },
    tips: ['Only Vendor Administrators see Home. Other roles start on the first screen they may open.'],
  },
  'V-05': {
    purpose: 'FarmX writes every product page from the facts you sent. Here you check each fact, and ask for a correction when something is wrong.',
    steps: {
      'Check an item': [
        'Start with the **New** tab, then **Changed**. Click an item.',
        'On the right you see the product as the farmer sees it. On the left is every fact with its source.',
        'Click **Verify** on each fact that is right.',
        'When all are right, click **Verify item** at the top.',
      ],
      'Ask for a correction': [
        'Click **Correct** next to the wrong fact (or **Request** in the Corrections box).',
        'Type the **Correct value**, pick a **Reason**, add a **Note for FarmX** and attach a label, certificate or letter.',
        'Click **Send correction**. Its status shows in the Corrections box.',
      ],
      'See what changed': ['Click a version in **Version history** to see the old and the new value.'],
    },
    tips: ['FarmX puts a product on sale after its own review, so check new items soon. **Waived** means FarmX accepted the item without your check and wrote down why.'],
    warns: ['**Verify item** waits until every open correction is answered.', 'Prices are shown but locked: FarmX sets them.'],
    links: [
      ['Admin › Marketplace › Vendors › Catalogue corrections', 'Staff read your correction and file, and approve or reject it.'],
      ['Admin › Marketplace › Vendors › Catalogue checks', 'Staff see which items wait for your check, and can waive a check with a reason.'],
      ['Admin › Marketplace › Products', 'Staff create the product pages and set the prices.'],
      ['Warehouse Panel › Warehouse Setup › SKU & Vendor Master - View', 'The warehouse reads the same product and pack data.'],
    ],
  },
  'V-06a': {
    purpose: 'Where FarmX buys from you. Send quotations at your agreed rates and follow each purchase order (PO). Three tabs: Quotations, Purchase orders, Rate card.',
    steps: {
      'Send a quotation': [
        'Open the **Rate card** tab to see your agreed rates. They come from your agreement and cannot be changed here.',
        'On **Quotations**, click **New quotation**. It opens with one line for each item on your rate card.',
        'Type a **Quantity** for each item you want to offer, and set **Sale or return** and **Ladder** where needed. Items left at 0 are not sent; ✕ removes an item.',
        'Click **Save** to keep a draft, or **Submit** to send it. Submit also saves your last changes.',
        '**Withdraw this quotation** takes it back; it asks for a reason.',
      ],
      'After you submit': [
        '**Returned to you**: read the note from FarmX, change the lines and submit again.',
        '**Accepted**: FarmX raises a purchase order. It shows in the **Purchase orders** tab.',
        'In that tab, **Next blocker** tells you what is missing. Click a row to open the order.',
      ],
    },
    tips: ['A quotation **From forecast** was made when you accepted a suggestion in Demand.'],
    warns: ['An expired licence blocks new quotations and orders for the products that need it.'],
    links: [
      ['Admin › Buying › Purchase Orders › Vendor Price Quotes', 'Staff accept, return or reject your quotation. Accepting starts a purchase order.'],
      ['Admin › Buying › Purchase Orders › Waiting Approval', 'FarmX buyers approve the purchase order.'],
      ['Warehouse Panel › Stock Refill & Procurement › Procurement Status / PO Tracking', 'The warehouse follows approval and arrival of each order.'],
    ],
  },
  'V-06b': {
    purpose: 'Everything about one purchase order: what to send, the papers, the truck, and the check after delivery.',
    steps: {
      'Upload the papers': [
        '**Proforma invoice**: type the invoice number and total, then upload the file.',
        '**Delivery challan** and **Goods-on-approval note**: upload the file.',
        '**E-way bill**: type the number and the date it is valid to, then upload. Not needed under ₹50,000.',
      ],
      'Send the goods': [
        'When all papers are in, fill the **Dispatch** form: vehicle number, driver name and driver mobile.',
        'For cold-chain goods also type the **Temperature logger ID**.',
        '**Expected arrival**: leave it empty for 24 hours from now.',
        'Check the units of each item. Lower them if you send only a part now.',
        'Click **Record dispatch**. The warehouse sees the truck before it arrives.',
      ],
      'After delivery': ['Read **Three-way match**. Within tolerance is fine; a variance means the numbers differ, and FarmX checks it.'],
    },
    tips: ['You can send one order in several trucks. Record one dispatch for each truck.'],
    links: [
      ['Warehouse Panel › Inbound Operations › Review ASN', 'Your dispatch arrives here as a shipping notice (ASN). Staff match it to the PO.'],
      ['Warehouse Panel › Inbound Operations › Gate Entry & Weighbridge', 'The gate checks vehicle and papers, weighs the truck, and can ask you for a missing paper.'],
      ['Warehouse Panel › Inbound Operations › Receiving Queue, GRN & Consignments', 'The goods are counted, checked and posted as a goods receipt (GRN).'],
      ['Admin › Warehouse › Gate Entry', 'FarmX head office sees the same shipping notices and papers.'],
      ['Admin › Buying › Receiving & Bills', 'The goods receipt and the same three-way match you see.'],
    ],
  },
  'V-07a': {
    purpose: 'All goods that FarmX received from you, and what happened to them. Sale-or-return stock stays yours until each unit is sold.',
    steps: {
      'Find a consignment': [
        'Click a colour in the ring to see only that state.',
        'Use **Open / Closed**, the search and the dates to narrow the list.',
        'Click a row to open it. **Export** downloads the list.',
      ],
    },
    links: [
      ['Warehouse Panel › Inbound Operations › GRN & Consignments', 'A consignment is born here, when the warehouse posts the goods receipt.'],
      ['Warehouse Panel › Vendor & Settlement › Consignment Ageing', 'The warehouse sees how old each lot is.'],
      ['Admin › Buying › Receiving & Bills', 'The goods receipts seen by head office.'],
    ],
  },
  'V-07b': {
    purpose: 'One goods receipt in detail: every batch, what was received, damaged or short, and your choice for damaged units.',
    steps: {
      'Read the receipt': ['Compare **Received**, **Damaged** and **Short** with what you sent.', 'Look at each batch: settled = paid to you, not settled = sold but not paid yet.'],
      'Decide on damaged units': ['Choose **Return** (you pay the freight) or **Certified destruction** (you pay the fee).', 'Confirm in the window that opens.'],
    },
    warns: ['Your choice for damaged units cannot be changed afterwards.'],
    links: [
      ['Warehouse Panel › Inbound Operations › Damage & Variance', 'Receiving staff record short and damaged units.'],
      ['Admin › Marketplace › Vendors › Damage incidents', 'Staff see your choice and carry it out.'],
    ],
  },
  'V-08': {
    purpose: 'Your stock inside FarmX warehouses, updated by every scan. You can look, download and report, but not change stock.',
    steps: {
      'Look at your stock': [
        'Click a warehouse at the top.',
        'In **Bin map**, choose a zone. Click one of your bins to see its batches and last scans.',
        'Use **Stock by batch** to search for an item or batch.',
        '**XLSX** and **PDF** download the list.',
      ],
      'Report a wrong number': ['Click **Report a discrepancy** (or **Report a discrepancy here** on a bin).', 'Type the item, batch, bin, **Units expected** and **Units seen**, and a note.', 'Click **Send report**. FarmX counts the bin and corrects the stock if needed.'],
    },
    tips: ['The **Viewer** role can only look here: downloads and reports are switched off.'],
    links: [
      ['Warehouse Panel › Inventory Management › Stock Overview, Batch & Location', 'The same stock, as the warehouse team works with it.'],
      ['Warehouse Panel › Inventory Management › Cycle Count', 'Where bins are counted.'],
      ['Admin › Stock › Batches & Expiry', 'Head office sees batches and follows your report.'],
    ],
  },
  'V-09a': {
    purpose: 'Your money. FarmX makes a payout run every day for what was sold, less deductions. You also upload your tax invoices here.',
    steps: {
      'Follow a payout': [
        'Find the run in **Payout runs** and read its status: Scheduled, Processing, Paid, **Held**, or **Not paid · moved to the next run**.',
        'Click a run to see what happened and when. A paid run shows the bank reference (UTR).',
      ],
      'Upload a tax invoice': [
        'Type the **Invoice number** and **Invoice date**.',
        'Type the first and last day of sales it covers (**Sales from**, **Sales to**).',
        'Type the **Units** (sold less returned) and the **Amount** with GST.',
        'Click **Choose file** and pick the invoice. It is sent and checked against your sales at once.',
      ],
      'Fix a mismatch': ['The **Check** column says what differs, and which run waits for it. Upload a corrected invoice, or talk to FarmX finance.'],
    },
    tips: ['FarmX pays by bank transfer, made by hand.', 'TDS and TCS show "—" until FarmX calculates them.'],
    links: [
      ['Admin › Money › Vendor Payouts › Settlements, Payout Runs', 'Finance checks and pays the runs you see.'],
      ['Admin › Money › Vendor Payouts › Vendor Invoices', 'Finance reviews your invoices and releases held runs.'],
      ['Admin › Money › Vendor Payouts › Deductions', 'Where ad, clearance, storage and other charges are recorded.'],
      ['Warehouse Panel › Vendor & Settlement › Settlement Status, Vendor Payables', 'The warehouse can look, but not pay.'],
    ],
  },
  'V-09b': {
    purpose: 'One month of your account, from opening to closing balance.',
    steps: { 'Get a statement': ['Choose the month at the top right.', 'Check sales, reversals (returns), deductions and payouts.', 'Click **Statement** under **Downloads**.'] },
    links: [
      ['Admin › Money › Vendor Payouts › Statements', 'The same statement as finance sees it.'],
      ['Warehouse Panel › Vendor & Settlement › Deductions & Statements', 'The warehouse view of deductions and their proof.'],
    ],
  },
  'V-10a': {
    purpose: 'Which batches get close to their expiry date, how much money is at risk, and which discount already runs.',
    steps: { 'Use it once a week': ['Read the red and amber value first.', 'In **Batches**, filter by tier and look at **Weekly off-take**: it shows if the batch can sell in time.', 'For a slow batch, open **Liquidation** and start a clearance offer.'] },
    tips: ['The discount steps start by themselves when a batch turns amber. Expired stock is blocked from sale by itself.'],
    links: [
      ['Warehouse Panel › Quality & Compliance › Quarantine & Expiry', 'The warehouse blocks and handles expired stock.'],
      ['Admin › Stock › Batches & Expiry', 'Head office sees the same dates.'],
    ],
  },
  'V-10b': {
    purpose: 'Sale-or-return stock that has not sold for about six months, and expired stock that waits for a decision.',
    steps: { 'Act before day 180': ['From day 150 a lot is flagged. Try a clearance offer now.', 'Click **Return, extend or destroy** to decide (see Day-180 decision).', 'The **Expired** tab lists blocked stock and its status.'] },
    warns: ['After day 180 and the grace days, FarmX charges storage for each day.'],
    links: [
      ['Admin › Marketplace › Vendors › SOR returns due', 'FarmX follows lots that reach the return date.'],
      ['Warehouse Panel › Vendor & Settlement › Consignment Ageing', 'The age of each lot in the warehouse.'],
    ],
  },
  'V-11': {
    purpose: 'What farmers are likely to buy next, and what you should send.',
    steps: {
      'Read a forecast': ['Click a product on the left.', 'Compare **Weeks of cover** with the time you need to deliver. Less cover than that means: send now.', 'Use the district table and the seasonal index to plan.'],
      'Use a suggestion': ['Read the quantity and the reason.', '**Accept** makes a draft quotation; click **Open draft quotation** to check and submit it.', '**Reject** asks why. FarmX uses the answer to plan better.'],
    },
    tips: ['New products show no forecast until there are 52 weeks of sales.'],
    links: [['Admin › Buying › Purchase Orders › Vendor Price Quotes', 'Your quotation arrives here after you submit it.']],
  },

  // ── Grow: ads ──
  'V-15': {
    purpose: 'Show ads for your products in the FarmX farmer app. Booking has four steps. Step 1: what the ad is for and who should see it.',
    steps: {
      'Step 1': [
        'Click a goal.',
        'Pick the product and pack (or the brand) and give the campaign a name.',
        'Pick districts or mandals, the type of farm and the age of the farmer. Leave a group empty to include everyone.',
        'Check **Reach** on the right, then click **Placement and dates**.',
      ],
    },
    tips: ['Your choices are saved as a draft. **Discard draft** deletes it.'],
    warns: ['Fewer than 25 farms cannot be booked. Add more districts.'],
    links: [['Admin › Marketplace › Vendors › Unlinked advertisers', 'FarmX must link your company as an advertiser once. If Ads does not open, ask FarmX for this.']],
  },
  'V-16': {
    purpose: 'Step 2: where the ad shows and on which days. Fares move with demand, like bus or flight seats.',
    steps: { 'Step 2': ['Click a placement.', 'Click the days you want. Green days are cheapest; red days have the last seats.', 'Check the total and click **Creative and destination**.'] },
    links: [['Admin › Engagement › Ads › Placements, Rate Cards', 'FarmX sets the places, seats and base fares.']],
  },
  'V-17a': {
    purpose: 'Step 3: the picture farmers see and the page that opens when they tap it.',
    steps: { 'Step 3': ['Click a creative. None there? Click **Open the Studio** and make one first.', 'Check the preview.', 'Choose where a tap goes: product page, sales call, brand store or clearance offer.', 'Click **Hold seats for 15 minutes and pay**.'] },
    warns: ['From now on a clock runs. After 15 minutes the seats are free for others again.'],
  },
  'V-17b': {
    purpose: 'Step 4: check the amount and pay.',
    steps: { 'Step 4': ['Read fares, discounts and GST.', 'Choose **Ad wallet** or **Razorpay** and click **Pay**.', 'The booking opens. FarmX now checks it.'] },
    tips: ['Time over? Click **Pick the dates again**.'],
    links: [
      ['Admin › Engagement › Ads › Review Queue', 'Staff allow the booking and check the picture. A vet checks medicine claims.'],
      ['Admin › Engagement › Ads › Ad Bookings', 'Staff follow every booking.'],
    ],
  },
  'V-19': {
    purpose: 'Make your ads, from a FarmX layout or from your own design, and test them before you book.',
    steps: {
      'Set your brand once': ['Upload your logo, choose colours and fonts, and click **Save brand kit**.'],
      'Make a creative': [
        'Click **New creative** (or **Use** on a layout).',
        'Choose **FarmX template** or **My own design**. Type a name, pick the product and pack, and write headline, sub-line and button. Click **Create creative**.',
        'In the editor, change the text and click **Save text**.',
        'Under **Sizes**, upload one picture for each place where you want to show it.',
        'Click **Run checks**. Fix each failed check and run them again until you read **Checks passed**.',
      ],
    },
    tips: ['Ad text is in English only.', 'Do not type a price. The app shows the live price by itself.'],
    links: [
      ['Admin › Engagement › Ads › Banned & Claim Words', 'The words that the checks look for.'],
      ['Admin › Engagement › Ads › Review Queue', 'Staff approve a creative or send it back with the reason.'],
    ],
  },
  'V-18': {
    purpose: 'All your ad bookings, from payment to the last day.',
    steps: {
      'Follow a booking': ['Click a row. The order is: waiting for authorization, creative check, scheduled, live, completed.', '**Returned to you**: read the reason, click **Open the creative**, fix it, then click **Resubmit**.'],
      'Cancel or move it': ['**Cancel booking** shows the refund first. Confirm only if you agree. The refund goes to your ad wallet.', '**Change dates** moves all days together, up to 7 days before the start. You pay or get back the fare difference.'],
    },
    links: [['Admin › Engagement › Ads › Credits & Refunds', 'Refunds, and credits for days your ad could not be shown.']],
  },
  'V-20a': {
    purpose: 'What each campaign cost and sold, and why a booking is paused.',
    steps: { 'Find a problem': ['Click a campaign.', 'A paused booking shows **Not serving** and the reason: for example out of stock, licence not valid, or audience too small.', 'Fix that reason (send stock, renew the licence). The ad starts again.'] },
    links: [['Admin › Engagement › Ads › Ad Health', 'FarmX watches the same conditions.']],
  },
  'V-20b': {
    purpose: 'Prepaid money for ads.',
    steps: { 'Add money': ['Click an amount or type one in whole rupees.', 'Click **Pay by Razorpay** and pay by UPI, card or net banking.', 'The new balance and any bonus show after the payment is confirmed.'] },
    tips: ['Closing the payment window charges nothing.'],
    links: [['Admin › Engagement › Ads › Ad Wallets', 'Finance sees and checks every wallet.']],
  },
  'V-21': {
    purpose: 'What your ads achieved.',
    steps: { 'Read the report': ['Choose the dates and a district.', 'Compare **Attributed GMV** (sales from ads) with **Ad spend**. ROAS 4.8× means ₹4.80 of sales for each rupee spent.', '**XLSX** or **PDF** downloads it. **Weekly schedule in Reports** emails it.'] },
    links: [['Admin › Engagement › Ads › Ad Results', 'The same numbers for FarmX.']],
  },

  // ── Grow: liquidation ──
  'V-22': {
    purpose: 'Sell slow or old stock before it becomes a loss. This tab shows the batches at risk and your automatic discount steps. The other tabs are the tools.',
    steps: {
      'Choose a tool': ['Start with the batch that has the highest **Projected write-off**.', 'Click its **Recommended** tool. The form opens with that batch.'],
      'Change your discount steps': ['In **Discount ladder**, change days or discount. Stay inside the agreed range under the box.', 'Click **Save ladder**. FarmX approves every change; tier 3 goes to the Category Manager.'],
    },
    links: [
      ['Admin › Marketplace › Vendors › Liquidation ladders', 'Staff approve or reject your ladder change.'],
      ['Warehouse Panel › Vendor & Settlement › Consignment Ageing', 'The warehouse sees the same ageing stock.'],
    ],
  },
  'V-23a': {
    purpose: 'A discount on one batch for a few days.',
    steps: { 'Start a flash sale': ['Choose the batch.', 'Move the slider. Green label = inside the agreed band. Yellow = outside: click **Continue as a proposal**.', 'Set the first and last day, and a territory if it should not run everywhere.', 'Check **You receive per unit**, then click **Send for approval**.'] },
    warns: ['FarmX approves every flash sale by hand before farmers see it, also inside the band.'],
    links: [[PROGRAMMES, 'Staff approve the sale. Only then does it start in the farmer app.']],
  },
  'V-23b': {
    purpose: 'A flash sale with a discount outside the agreed band.',
    steps: { 'Send a proposal': ['Check batch, discount, days and what you receive.', 'Click **Send proposal**.', 'Follow it under **Programmes** on the Flash sale tab.'] },
    links: [[PROGRAMMES, 'The Category Manager approves or rejects it.']],
  },
  'V-24a': {
    purpose: 'Sell a slow batch together with a product that farmers already buy.',
    steps: { 'Build a combo': ['Click **Use** on a pair.', 'Set the units of each product and the **Combo price**. It must be below the two prices together.', 'Check what you receive and the card farmers will see.', 'Click **Send for approval**.'] },
    links: [[PROGRAMMES, 'The Category Manager approves a combo before it goes live.']],
  },
  'V-24b': {
    purpose: 'Give free units, for example buy 2 get 1 free.',
    steps: { 'Create an offer': ['Choose the batch.', 'Type **Buy**, **Get free** and **Bundles per farm**. You cannot give more free than bought.', 'Check what you receive per bundle and click **Create offer**.'] },
    tips: ['The offer ends when the free units are gone or the batch reaches tier 3.'],
    links: [[PROGRAMMES, 'FarmX approves the offer before it starts.']],
  },
  'V-25a': {
    purpose: 'A short sale event in districts you choose. You pay a part of the discount.',
    steps: { 'Ask for an event': ['Click the districts.', 'Check the stock and **You fund**.', 'Set first and last day. Tick the box if a banner should show to farms there.', 'Click **Request event**.'] },
    links: [[PROGRAMMES, 'The Category Manager decides on the event.']],
  },
  'V-25b': {
    purpose: 'Plan the big clearances of March (financial year-end) and December.',
    steps: { 'Book a period': ['Click a period marked **Open to book**.', 'Type a discount for each product you want to clear. Stay at or below the cap shown.', 'Click **Book clearance** before the **Plan by** date.'] },
    links: [[PROGRAMMES, 'FarmX approves your booking.']],
  },
  'V-26a': {
    purpose: 'Sale-or-return stock that is unsold after 180 days needs your decision.',
    steps: {
      'Decide': [
        'Click the lot.',
        '**Accept return**: the stock comes back, you pay the freight. **Extend the term**: it stays on sale, storage is charged after the grace days. **Certified destruction**: destroyed with a certificate, you pay the fee.',
        'Click one choice, then **Submit decision**, and confirm.',
      ],
    },
    links: [
      ['Admin › Marketplace › Vendors › Day-180 decisions', 'One person approves your decision; another carries it out and adds the document number.'],
      ['Warehouse Panel › Returns & Reverse Logistics › Return to Vendor', 'The warehouse packs and sends the stock back to you.'],
    ],
  },
  'V-26b': {
    purpose: 'What clearance sales achieved and what they cost.',
    steps: { 'Read the report': ['Choose the dates (the start is this financial year).', 'See which tool cleared the most, and use it again.', 'Download the fees as **CSV**.'] },
  },

  // ── Grow: leads ──
  'V-27': {
    purpose: 'Farmers who want to talk about your products book a call in the FarmX app. Each one becomes a lead here.',
    steps: {
      'Work the queue': [
        'Click the lead at the top: it has the best score.',
        'Read the question and click **Acknowledge** within **2 working hours**. The clock stops.',
        'Choose a **Rep** and click **Assign** (or **Reassign**).',
        'Click **Call** at the booked time, or **Assisted order** when the farmer wants to buy.',
      ],
    },
    tips: ['The **Field Executive** role can open Leads too.'],
    links: [
      ['Admin › Marketplace › Sales Calls & Quotes › Lead Desk', 'FarmX sees all leads and can give them to someone else.'],
      ['Admin › Marketplace › Sales Calls & Quotes › Lead SLA Board', 'Late leads go to the FarmX Sales Lead Desk.'],
    ],
  },
  'V-28a': {
    purpose: 'Call the farmer and write down the result.',
    steps: {
      'Make the call': [
        'Click **Show number and start call**. The number shows only to the person the lead is assigned to, after it was acknowledged.',
        'Call from your own phone. The timer runs on the screen.',
        'Pick the result: Converted, Follow-up booked, Needs a sample, Needs a vet, Price objection, Not reachable or Not a fit.',
        'Type your notes and click **Save and close the call**.',
      ],
    },
    warns: ['Every look at a farmer\'s number is recorded. Use it only for this lead.', 'A call cannot be closed without a result.'],
    links: [['Admin › Marketplace › Sales Calls & Quotes › Lead Desk', 'The result and notes show there at once.']],
  },
  'V-28b': {
    purpose: 'Place the order for the farmer while you talk.',
    steps: {
      'Place an order': [
        'Type the quantity. The price step is chosen by itself; there is no price or discount field.',
        'Click **Check price, Rx and delivery** and tell the farmer the total and delivery time.',
        'Click **Send OTP to the farmer**. The farmer reads you the code.',
        'Type it and click **Confirm order**. The farmer gets a UPI link to pay, and the lead becomes **Converted**.',
      ],
    },
    tips: ['Assisted orders are prepaid only.'],
    links: [
      ['Admin › Marketplace › Orders', 'The order shows here like any app order.'],
      ['Warehouse Panel › Order Fulfilment › New Orders', 'The warehouse picks and sends it.'],
    ],
  },
  'V-29a': {
    purpose: 'How many enquiries become orders, and how fast each person answers.',
    steps: { 'Read the funnel': ['Choose the month, and one person, territory or product if you like.', 'Look for the stage where most leads stop.', 'In **Per rep**, a low **SLA rate** means leads are answered too late.'] },
    links: [['Admin › Marketplace › Sales Calls & Quotes › Lead Results', 'The same results for FarmX.']],
  },
  'V-29b': {
    purpose: 'When farmers can book your people, leave days, and leads you do not agree with.',
    steps: {
      'Block leave': ['Choose the person and the first and last day.', 'Click **Block these dates**. New leads go to the back-up.'],
      'Dispute a lead': ['Click **Raise dispute**.', 'Choose the lead and the reason, write what happened and send it.'],
    },
    links: [['Admin › Marketplace › Sales Calls & Quotes › Lead Disputes', 'The FarmX Sales Lead Desk accepts or rejects each dispute.']],
  },

  // ── Account ──
  'V-12b': {
    purpose: 'Download reports, or have them emailed to you.',
    steps: {
      'Download a report': ['Click **XLSX** or **PDF** next to it. It covers the last 30 days, or the last full month for the settlement statement and deductions.', 'The file is made in the background. Open it under **Your exports** within 24 hours.'],
      'Email a report': ['Click **New schedule**.', 'Choose the report, how often (daily, weekly, monthly) and the format.', 'Type one email per line, up to 10. Each must be a portal user or use your company\'s email domain.', 'Click **Save schedule**. The pencil changes it; the bin deletes it.'],
    },
  },
  'V-13b': {
    purpose: 'All your licences, when they end, and what stops if they do.',
    steps: { 'Renew a licence': ['Renew it with the office in good time. This screen warns you 90, 60 and 30 days before.', 'Click **Upload renewal** and pick the new file.', '**Renewal with FarmX** means it is being checked. If it was not accepted, read why and click **Upload again**.'] },
    warns: ['When a licence ends, the products and ads that need it stop, and new quotations and orders for them are blocked.'],
    links: [
      ['Admin › Marketplace › Vendors › Licences', 'One person enters the new details, a second one verifies them.'],
      ['Admin › Marketplace › Vendors › Profiles', 'FarmX records the monthly registry checks.'],
      ['Admin › Marketplace › Products › Listing suspensions', 'Staff put stopped products back on sale after the renewal.'],
    ],
  },
  'V-04a': {
    purpose: 'Your contracts with FarmX: exclusivity, distribution and consignment.',
    steps: {
      'Accept an agreement': [
        'Click the card **Waiting for your acceptance**.',
        'Read the text, above all the highlighted risk clause, and check the rates.',
        'Tick the box and click **Send code to my mobile**.',
        'Type the code and click **Accept agreement**. FarmX signs next; then the card turns **Active**.',
      ],
      'Do not agree?': ['Click **Decline this agreement** and write why. FarmX will contact you.'],
    },
    tips: ['FarmX reminds you 60 and 30 days before an agreement ends.', 'The rates here fill your rate card in Purchase orders.'],
    links: [['Admin › Marketplace › Vendors › Agreements', 'Staff send, countersign, withdraw or end agreements.']],
  },
  'V-04b': {
    purpose: 'Send the facts of your products in one file. FarmX builds the product pages from it.',
    steps: {
      'Send a product file': [
        'Click **Template** and **Listing Guide** to download both.',
        'Fill one row for each pack size, as the Listing Guide says.',
        'Click **Upload product file**. XLSX or CSV, up to 2 MB and 2,000 rows.',
        'Click the file in **Upload history** to see its rows. Good rows go to FarmX at once.',
      ],
      'Fix a row': ['Click **Fix** on a waiting row.', 'Correct the red fields and click **Save and validate**.'],
    },
    tips: ['Price columns are ignored: FarmX sets the prices.'],
    links: [['Admin › Marketplace › Vendors › Product Info', 'Staff approve or reject each good row, then build the product page.']],
  },
  'V-12a': {
    purpose: 'Goods of yours that were found damaged, who pays, and your decision.',
    steps: {
      'Handle an incident': [
        'Click an incident that says **Waiting for your choice**.',
        'Read the note, **Responsibility** and **Settlement effect**. You pay only when the vendor is responsible.',
        'Click **Return** or **Certified destruction** and confirm.',
      ],
    },
    warns: ['The choice cannot be changed afterwards.'],
    links: [
      ['Warehouse Panel › Inbound Operations › Damage & Variance', 'Staff record the damage when the goods arrive.'],
      ['Admin › Marketplace › Vendors › Damage incidents', 'Staff decide who is responsible and see your choice.'],
      ['Admin › Marketplace › Vendors › Dispositions', 'The return or destruction is carried out and documented.'],
    ],
  },
  'V-13a': {
    purpose: 'How FarmX rates your service each month.',
    steps: { 'Improve your grade': ['Look at the red measures.', 'Read **What to fix** and click **Open** to go to the right screen.', 'A new grade comes every month. The first one comes after your first full month of deliveries.'] },
    links: [
      ['Warehouse Panel › Inbound Operations › Vendor Debit Notes & Scorecard', 'Delivery, variance and quality results come from receiving.'],
      ['Admin › Marketplace › Vendors › Scorecards', 'The monthly grades of all vendors.'],
    ],
  },
  'V-14a': {
    purpose: 'Who in your company may use the portal, and with which role.',
    steps: {
      'Invite a colleague': ['Click **Invite**.', 'Type full name, work email and mobile (for sign-in codes), and choose a role.', 'Click **Send invitation**. They get an email and set up 2-step sign-in.'],
      'Change or remove someone': ['Pick a new role in their row, or click **Deactivate** to stop access for a while.', 'The bin removes them: they are signed out at once and their report schedules stop.'],
    },
    warns: ['Removing a person cannot be undone.', 'Your company always needs one Vendor Administrator: the last one cannot be removed.'],
    links: [['Admin › Marketplace › Vendors › Profiles', 'FarmX invites your first Vendor Administrator and can suspend or reopen the company.']],
  },
  'V-14b': {
    purpose: 'The hours when farmers can book a call or farm visit with your field executives.',
    steps: {
      'Set the hours': [
        'First invite the person with the **Field Executive** role in Team & roles.',
        'Click **Availability** next to their name.',
        'Set the times for each weekday in steps of 30 minutes. **+ Window** adds a second block.',
        'Choose the call types, type the pin codes they cover, the **Daily cap** and a **Back-up rep**.',
        'Click **Save availability**.',
      ],
    },
    tips: ['Leave days are blocked in Leads › Availability & disputes.'],
    links: [['Admin › Marketplace › Sales Calls & Quotes › Slots', 'Farmers book these times in the FarmX app.']],
  },
};

/** Roles (CRD §20.2) as the portal names them. */
export const ROLES = [
  ['admin', 'Vendor Administrator', 'Everything: money, supply, catalogue, agreements, team, ads and leads.'],
  ['marketing', 'Marketing', 'Ads: booking, Creative Studio, campaigns, wallet, performance.'],
  ['viewer', 'Viewer', 'Live inventory only, and only to look: every button that saves, sends or downloads is off.'],
  ['field', 'Field Executive', 'Leads: queue, calls, assisted orders.'],
];

export const GLOSSARY = [
  ['ASN', 'Advance shipping notice: your dispatch, as the warehouse sees it before the truck arrives.'],
  ['Batch', 'Units made together, with one expiry date.'],
  ['Consignment', 'Goods that FarmX received from you on one receipt (GRN).'],
  ['Creative', 'The picture or video of an ad, with its text.'],
  ['E-way bill', 'The government document for moving goods worth ₹50,000 or more.'],
  ['GMV', 'The value of the goods sold.'],
  ['Grace days', 'Extra days after day 180 before storage is charged.'],
  ['GRN', 'Goods received note: what FarmX counted and accepted at the warehouse.'],
  ['Guardrail (band)', 'The range of discount you agreed with FarmX.'],
  ['Ladder', 'Discount steps (tiers 1, 2, 3) that start as a batch gets closer to expiry.'],
  ['Mandal', 'A part of a district.'],
  ['Node', 'A FarmX warehouse or depot.'],
  ['Off-take', 'Units sold in a period, for example per week.'],
  ['PO', 'Purchase order: the order of FarmX to you.'],
  ['ROAS', 'Return on ad spend: sales from ads divided by what the ads cost.'],
  ['SKU', 'One product in one pack size.'],
  ['SLA', 'The time you have to act (for a lead: 2 working hours).'],
  ['SOR', 'Sale or return: FarmX pays for what sells; unsold stock can come back to you.'],
  ['TDS / TCS', 'Taxes deducted or collected under Indian tax law.'],
  ['Three-way match', 'PO against goods received against your invoice, line by line.'],
  ['UTR', 'The bank\'s reference number of a transfer.'],
  ['Write-off', 'Stock that can no longer be sold: a loss.'],
];
