/**
 * Sample answers for the guide screenshots: one made-up company ("Harvest Line Agro"), no real vendor.
 * capture.mjs answers every /v1 call of the portal from here, so no backend is called. Shapes follow
 * src/features/<feature>/types.ts. Dates are relative to today.
 */
const DAY = 86_400_000;
const NOW = Date.now();
const at = (days, h = 10, m = 0) => {
  const d = new Date(NOW + days * DAY);
  d.setHours(h, m, 0, 0);
  return d.toISOString();
};
const inMin = (m) => new Date(NOW + m * 60_000).toISOString();
const day = (days) => at(days, 12).slice(0, 10);
const month = (back = 0) => {
  const d = new Date(NOW);
  d.setDate(15);
  d.setMonth(d.getMonth() - back);
  return d.toISOString().slice(0, 7);
};

const ITEMS = [
  { id: 'P1', v: 'V1', sku: 'HLA-BSC-50', name: 'Broiler Starter Crumble', pack: '50 kg bag', cat: 'feed', catName: 'Poultry feed', brand: 'Harvest Line', price: '2150.00', rate: '1840.00', unit: 'bag' },
  { id: 'P2', v: 'V2', sku: 'HLA-LMP-50', name: 'Layer Mash Premium', pack: '50 kg bag', cat: 'feed', catName: 'Poultry feed', brand: 'Harvest Line', price: '1890.00', rate: '1610.00', unit: 'bag' },
  { id: 'P3', v: 'V3', sku: 'HLA-NDV-1K', name: 'ND Lasota Vaccine', pack: '1,000 doses', cat: 'vaccine', catName: 'Vaccines', brand: 'HL Vet', price: '310.00', rate: '245.00', unit: 'vial' },
  { id: 'P4', v: 'V4', sku: 'HLA-VIT-1L', name: 'Vitamin AD3E Liquid', pack: '1 L bottle', cat: 'supplement', catName: 'Supplements', brand: 'HL Vet', price: '640.00', rate: '520.00', unit: 'bottle' },
  { id: 'P5', v: 'V5', sku: 'HLA-CAL-5L', name: 'Calcium Booster Gel', pack: '5 L can', cat: 'supplement', catName: 'Supplements', brand: 'HL Vet', price: '1180.00', rate: '960.00', unit: 'can' },
];
const NODES = [
  { nodeId: 'N1', code: 'ELR', name: 'Eluru Mother Warehouse' },
  { nodeId: 'N2', code: 'VJA', name: 'Vijayawada Depot' },
  { nodeId: 'N3', code: 'RJY', name: 'Rajahmundry Depot' },
];
const position = (a, b, c, d) => [
  { state: 'settled', value: `${a}.00`, units: Math.round(a / 1500) },
  { state: 'soldNotSettled', value: `${b}.00`, units: Math.round(b / 1500) },
  { state: 'unsoldInDate', value: `${c}.00`, units: Math.round(c / 1500) },
  { state: 'flagged', value: `${d}.00`, units: Math.round(d / 1500) },
];

// ── People ──
const ROLE = { admin: 'Vendor Administrator', marketing: 'Marketing', viewer: 'Viewer', field: 'Field Executive' };
const user = { id: 'U1', fullName: 'Priya Rao', userType: 'VENDOR', roles: [ROLE.admin], mustChangePassword: false };
const me = {
  id: 'U1', fullName: 'Priya Rao', displayName: null, email: 'priya@harvestline.example', phone: null, employeeCode: null, avatarUrl: null,
  roles: [{ roleKey: 'VENDOR_ADMIN', roleName: ROLE.admin, scopeType: 'VENDOR', scopeId: null }],
  permissions: [], mfaEnabled: true, mfaRequired: true, mustChangePassword: false,
};
const REPS = [['R1', 'Anil Kumar'], ['R2', 'Sana Begum'], ['R3', 'Ravi Teja']];

// ── Supply ──
const rateCard = ITEMS.map((i, n) => ({
  rateId: `AG-2026-014/${n + 1}`, agreementId: 'A1', agreementNo: 'AG-2026-014', variantId: i.v, sku: i.sku, item: i.name, pack: i.pack, rate: i.rate, unit: i.unit,
  effectiveFrom: day(-120), effectiveTo: null, inForce: true, quotable: true,
}));
const quotation = (id, no, source, status, lines, value, created, extra = {}) => ({
  quotationId: id, number: no, source, status, lineCount: lines, value, validUntil: day(14), warehouseId: 'N1', requiredBy: day(10), createdAt: at(created),
  submittedAt: status === 'DRAFT' ? null : at(created + 1), decidedAt: ['ACCEPTED', 'RETURNED'].includes(status) ? at(created + 2) : null,
  poId: null, poRequestNo: null, poPending: false, version: 1, ...extra,
});
const quotations = [
  quotation('Q1', 'VQ-2612-0031', 'FORECAST', 'DRAFT', 3, '612400.00', -1),
  quotation('Q2', 'VQ-2612-0027', 'MANUAL', 'SUBMITTED', 2, '348000.00', -4),
  quotation('Q3', 'VQ-2612-0019', 'MANUAL', 'ACCEPTED', 4, '905500.00', -11, { poId: 'PO1', poRequestNo: 'RR-2612-0088' }),
  quotation('Q4', 'VQ-2611-0102', 'FORECAST', 'RETURNED', 1, '96000.00', -19),
];
const qLine = (n, i, suggestedQty, quantity, state, ladder) => ({
  lineId: `L${n}`, variantId: i.v, sku: i.sku, item: i.name, pack: i.pack, unit: i.unit, suggestedQty, quantity, saleOrReturn: true, ladder,
  rate: i.rate, amount: `${Number(i.rate) * quantity}.00`, state,
});
const quotationDetail = (q) => ({
  ...q, note: q.status === 'RETURNED' ? 'Please lower the quantity: the depot has 5 weeks of stock.' : null, vendorNote: null, ladders: ['STANDARD'],
  lines: [qLine(1, ITEMS[0], 180, 200, 'AMENDED', 'STANDARD'), qLine(2, ITEMS[1], 140, 140, 'ACCEPTED', 'STANDARD'), qLine(3, ITEMS[3], 40, 40, 'SUGGESTED', null)],
});
const po = (poId, number, status, a, docs, next, match, value, o, d, r, created) => ({
  poId, number, requestNo: `RR-${number.slice(3)}`, node: 'Eluru Mother Warehouse', status, approvalsDone: a, approvalsNeeded: 2, docsReady: docs, docsNeeded: 3,
  nextBlocker: next, match, value, orderedUnits: o, dispatchedUnits: d, acceptedUnits: r, requiredBy: day(8), createdAt: at(created),
});
const pos = [
  po('PO1', 'PO-2612-0088', 'APPROVED', 2, 2, 'Upload the e-way bill', 'WAITING', '905500.00', 520, 100, 99, -8),
  po('PO2', 'PO-2612-0071', 'DISPATCHED', 2, 3, null, 'WAITING', '412000.00', 240, 240, 0, -12),
  po('PO3', 'PO-2611-0964', 'RECEIVED', 2, 3, null, 'VARIANCE', '368000.00', 200, 200, 196, -26),
  po('PO4', 'PO-2612-0093', 'AWAITING_APPROVAL', 1, 0, 'Waiting for FarmX approval', 'WAITING', '148000.00', 92, 0, 0, -2),
];
const poLine = (n, i, qty, sent, got) => ({
  lineId: `PL${n}`, variantId: i.v, sku: i.sku, item: i.name, pack: i.pack, batchExpectation: 'At least 75% shelf life left', qty, dispatchedQty: sent, remainingQty: qty - sent,
  receivedQty: got, acceptedQty: got, rate: i.rate, taxPct: i.cat === 'feed' ? 0 : 5, amount: `${Number(i.rate) * qty}.00`, saleOrReturn: true, coldChain: i.cat === 'vaccine',
});
const poDetail = (p) => ({
  ...p, deliveryFrom: at(5), deliveryTo: day(8), coldChain: '2–8 °C for vaccines', approver: 'FarmX Buying', note: null,
  lines: [poLine(1, ITEMS[0], 300, 100, 99), poLine(2, ITEMS[2], 220, 0, 0)],
  dispatches: [{ dispatchId: 'D1', dispatchNo: 'DSP-2612-0041', status: 'SENT', vehicleNo: 'AP 39 TX 0000', driverName: 'Sample Driver', driverMobile: '9000000000', loggerId: null, etaAt: at(1, 15), units: 100, value: '184000.00', createdAt: at(-1), sentAt: at(-1, 11), problem: null }],
});
const doc = (type, label, status, extra = {}) => ({ documentId: status === 'MISSING' ? null : `DOC-${type}`, type, label, status, required: true, docNo: null, amount: null, validUntil: null, fileName: status === 'MISSING' ? null : `${type.toLowerCase()}.pdf`, uploadedAt: status === 'MISSING' ? null : at(-1), reason: null, ...extra });
const poDocs = {
  items: [doc('PROFORMA', 'Proforma invoice', 'UPLOADED', { docNo: 'HL/26-27/0187', amount: '184000.00' }), doc('CHALLAN', 'Delivery challan', 'UPLOADED', { docNo: 'DC-0912' }), doc('EWAY_BILL', 'E-way bill', 'MISSING'), doc('GOODS_ON_APPROVAL', 'Goods-on-approval note', 'ACCEPTED')],
  complete: false, missing: ['EWAY_BILL'], hint: 'The e-way bill is needed at ₹50,000 or more.',
  dispatches: [{ dispatchId: 'D1', dispatchNo: 'DSP-2612-0041', status: 'SENT', items: [doc('CHALLAN', 'Delivery challan', 'ACCEPTED', { docNo: 'DC-0898' })] }],
};
const match = {
  tolerancePct: 2, state: 'WITHIN_TOLERANCE', amounts: { proforma: '184000.00', expected: '184000.00', variance: '0.00', state: 'MATCHED' },
  lines: [
    { lineId: 'PL1', variantId: 'V1', item: 'Broiler Starter Crumble', poQty: 100, grnQty: 99, invoiceQty: 100, poRate: '1840.00', invoiceRate: '1840.00', tolerancePct: 2, variance: '1840.00', state: 'WITHIN_TOLERANCE' },
    { lineId: 'PL2', variantId: 'V3', item: 'ND Lasota Vaccine', poQty: 220, grnQty: null, invoiceQty: null, poRate: '245.00', invoiceRate: null, tolerancePct: 2, variance: null, state: 'WAITING' },
  ],
};

const consignment = (id, n, node, back, a, b, c, d, flags = []) => ({
  consignmentId: id, number: `GRN-26${n}`, poNo: `PO-26${n}`, node, receivedAt: at(-back), status: 'open', value: `${a + b + c + d}.00`,
  units: Math.round((a + b + c + d) / 1500), position: position(a, b, c, d), flags, settlement: 'OK',
});
const consignments = [
  consignment('C1', '12-0417', NODES[0].name, 6, 120000, 64000, 240000, 18000, [{ kind: 'new', label: 'New' }]),
  consignment('C2', '11-0964', NODES[1].name, 26, 210000, 42000, 96000, 20000, [{ kind: 'damaged', label: '4 damaged' }]),
  consignment('C3', '10-0331', NODES[0].name, 71, 305000, 12000, 38000, 44000, [{ kind: 'expiry', label: 'Near expiry' }]),
  consignment('C4', '07-0120', NODES[2].name, 152, 168000, 0, 0, 52000, [{ kind: 'day150', label: 'Day 150' }]),
];
const consignmentDetail = {
  ...consignments[1], risk: '4 units arrived damaged and wait for your choice',
  lines: [
    { lineId: 'X1', item: ITEMS[0].name, pack: ITEMS[0].pack, batch: 'BSC-2610-A', expiresOn: day(70), received: 120, settled: 80, notSettled: 18, unsold: 22, flagged: 0, value: '220800.00', state: 'settled' },
    { lineId: 'X2', item: ITEMS[1].name, pack: ITEMS[1].pack, batch: 'LMP-2609-C', expiresOn: day(28), received: 80, settled: 46, notSettled: 8, unsold: 0, flagged: 26, value: '128800.00', state: 'flagged' },
  ],
};
const receipt = {
  number: 'GRN-2611-0964', poNo: 'PO-2611-0964', postedAt: at(-26), expected: 200, received: 196, damaged: 4, short: 0,
  lines: [
    { lineId: 'X1', item: ITEMS[0].name, batch: 'BSC-2610-A', expected: 120, received: 117, damaged: 3, short: 0 },
    { lineId: 'X2', item: ITEMS[1].name, batch: 'LMP-2609-C', expected: 80, received: 79, damaged: 1, short: 0 },
  ],
  photos: [], photosStatus: 'NOT_AVAILABLE', grnUrl: null,
  damage: { incidentId: 'DM1', units: 4, returnFreight: '1200.00', destructionFee: '600.00', election: null, settlementEffect: 'Debited from the next payout' },
};
const incident = (id, n, item, units, value, responsibility, effect, status, back) => ({
  incidentId: id, incidentNo: `DMG-26${n}`, consignmentId: 'C2', item: item.name, batch: 'BSC-2610-A', value, units, responsibility, settlementEffect: effect, status, cancelled: false,
  electedAt: status === 'AWAITING_ELECTION' ? null : at(-back + 1), dispositionNo: null, executedAt: null, reportedAt: at(-back), version: 1,
});
const incidents = [
  incident('DM1', '12-0012', ITEMS[0], 4, '7360.00', 'VENDOR', 'Debited ₹7,360 from the next payout', 'AWAITING_ELECTION', 3),
  incident('DM2', '11-0087', ITEMS[3], 6, '3120.00', 'FARMX', 'Paid to you by FarmX', 'RETURN_CHOSEN', 21),
  incident('DM3', '11-0052', ITEMS[2], 12, '2940.00', 'CARRIER', 'Claimed from the carrier', 'DESTROY_CHOSEN', 34),
];
const incidentDetail = { ...incidents[0], returnFreight: '1200.00', destructionFee: '600.00', election: null, photos: [], logger: [], evidenceCount: 3, evidenceStatus: 'NOT_AVAILABLE', note: 'Bags torn at the bottom row of the truck.' };

// ── Stock ──
const inventory = [
  [ITEMS[0], 'BSC-2610-A', 70, 'A1-R02-S1-B03', 'BIN3', 140, 18, 'AVAILABLE'], [ITEMS[1], 'LMP-2609-C', 28, 'A1-R04-S2-B01', 'BIN7', 86, 10, 'AVAILABLE'],
  [ITEMS[2], 'NDV-2611-02', 160, 'C1-R01-S1-B02', 'BIN9', 420, 60, 'AVAILABLE'], [ITEMS[3], 'VIT-2608-D', 12, 'Q1-R01-S1-B01', 'BIN12', 24, 0, 'QUARANTINED'],
].map(([i, batch, exp, location, binId, onHand, reserved, status], n) => ({ rowId: `IR${n}`, nodeId: 'N1', item: i.name, pack: i.pack, sku: i.sku, batch, expiry: day(exp), location, binId, onHand, reserved, available: status === 'QUARANTINED' ? 0 : onHand - reserved, status }));
const bins = ['A', 'B', 'C'].flatMap((aisle) =>
  ['1', '2', '3'].flatMap((rack) =>
    ['1', '2', '3', '4', '5', '6'].map((shelf, n) => {
      const k = (aisle.charCodeAt(0) + Number(rack) * 3 + n) % 7;
      const state = ['GREEN', 'OTHER', 'AMBER', 'OTHER', 'GREEN', 'EMPTY', 'RED'][k];
      return { binId: `BIN-${aisle}${rack}${shelf}`, aisle, rack, shelf, code: `${aisle}${rack}-S${shelf}`, state, units: ['GREEN', 'AMBER', 'RED'].includes(state) ? 20 + k * 6 : 0 };
    }),
  ),
);

// ── Expiry, demand ──
const expiryBatch = (id, i, batch, exp, pct, tier, step, off, weekly, wo, units) => ({ batchId: id, item: i.name, pack: i.pack, batch, node: NODES[0].name, nodeId: 'N1', expiresOn: day(exp), units, shelfLifeLeftPct: pct, daysLeft: exp, tier, ladderStep: step, discountPct: off, weeklyOfftake: weekly, projectedWriteOff: wo });
const expiryBatches = [
  expiryBatch('B1', ITEMS[1], 'LMP-2609-C', 28, 24, 'RED', 2, 20, 9, '41860.00', 86), expiryBatch('B2', ITEMS[0], 'BSC-2610-A', 70, 58, 'AMBER', 1, 10, 24, '0.00', 140),
  expiryBatch('B3', ITEMS[4], 'CAL-2607-B', 52, 41, 'AMBER', 1, 10, 4, '19200.00', 52), expiryBatch('B4', ITEMS[2], 'NDV-2611-02', 160, 88, 'GREEN', null, null, 38, '0.00', 420),
];
const weeks = Array.from({ length: 24 }, (_, i) => {
  const base = 120 + Math.round(30 * Math.sin(i / 3)) + i * 2;
  const future = i >= 16;
  return { period: day((i - 16) * 7), actual: future ? null : base, forecast: future ? base + 6 : null, low: future ? base - 18 : null, high: future ? base + 30 : null };
});
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// ── Liquidation ──
const flagged = (id, i, batch, exp, age, weekly, tier, wo, tool, locked = null, next = null) => ({ batchId: id, batch, sku: i.sku, item: i.name, pack: i.pack, category: i.cat, units: 86, daysToExpiry: exp, daysSinceReceipt: age, offtakePerWeek: weekly, tier, projectedWriteOff: wo, recommendedTool: tool, locked, nextTierOn: next });
const batches = [
  flagged('B1', ITEMS[1], 'LMP-2609-C', 28, 96, 9, 2, '41860.00', 'FLASH_SALE', null, day(4)), flagged('B3', ITEMS[4], 'CAL-2607-B', 52, 121, 4, 1, '19200.00', 'COMBO', null, day(6)),
  flagged('B5', ITEMS[3], 'VIT-2606-A', 88, 152, 3, 0, '12480.00', 'BXGY'), flagged('B6', ITEMS[3], 'VIT-2608-D', 12, 77, 0, 3, '12480.00', null, 'QUARANTINED'),
];
const ladder = [['feed', 'Poultry feed', [60, 30, 15], [10, 20, 35]], ['supplement', 'Supplements', [90, 60, 30], [10, 20, 30]]].map(([category, label, d, p]) => ({
  category, label, pendingApproval: false, tiers: [1, 2, 3].map((tier, n) => ({ tier, daysToExpiry: d[n], discountPct: p[n], minPct: p[n] - 5, maxPct: p[n] + 5 })),
}));
const programme = (id, name, tool, state, from, to, sold) => ({ programmeId: id, name, tool, state, from: day(from), to: day(to), unitsSold: sold });
const programmes = [
  programme('LP1', 'Layer Mash weekend sale', 'FLASH_SALE', 'LIVE', -2, 5, 64), programme('LP2', 'Broiler starter flash', 'FLASH_SALE', 'PENDING_APPROVAL', 3, 8, 0), programme('LP3', 'Calcium + Vitamin combo', 'COMBO', 'PAUSED', -9, 12, 31),
];
const simulation = { farmerPrice: '1512.00', farmxFee: '75.60', floor: '1400.00', vendorReceipt: '1288.00', belowFloor: false, insideGuardrail: true, separately: { farmerPrice: '1820.00', vendorReceipt: '1480.00' } };
const lot = (id, i, batch, units, received, decision, status) => ({ lotId: id, item: i.name, batch, units, receivedAt: at(-received), graceEndsAt: at(195 - received, 23), decision, decisionStatus: status });
const lots = [lot('LOT-0412', ITEMS[4], 'CAL-2606-A', 44, 182, null, null), lot('LOT-0398', ITEMS[3], 'VIT-2606-A', 30, 178, 'RETURN', 'SUBMITTED')];
const doc180 = (kind) => ({ kind, url: null });

// ── Ads ──
const wallet = { advertiserId: 'ADV1', cash: '42500.00', cashPaise: 4250000, bonus: '3000.00', bonusPaise: 300000, closed: false, closedAt: null, updatedAt: at(-1) };
const PLACE = ['Home hero banner', 'Category banner', 'Sponsored product', 'Feed card', 'Interstitial', 'Clearance strip', 'Messaging'];
const P = ['P1_HOME_HERO', 'P2_CATEGORY_BANNER', 'P3_SPONSORED_PRODUCT', 'P4_FEED_CARD', 'P5_INTERSTITIAL', 'P6_CLEARANCE', 'P7_MESSAGING'];
const audience = { territoryCodes: ['T1', 'T2'], mandalKeys: [], pinCodes: [], ageBands: ['AGE_31_45'], productionTypes: ['BROILER'], includeB2c: false };
const money = { subtotal: '12600.00', launchDiscount: '1260.00', bonusUsed: '1000.00', taxable: '10340.00', cgst: '930.60', sgst: '930.60', igst: '0.00', total: '12201.20', totalPaise: 1220120 };
const booking = (id, no, placementCode, status, from, extra = {}) => ({
  id, bookingNo: no, campaignId: 'CM1', objective: 'PRODUCT_PROMOTION', productId: 'P1', variantId: 'V1', categoryId: 'feed', brandId: 'BR1', audience: { ...audience, farms: 1240, seatMandals: ['M1', 'M2'] },
  placementCode, days: [day(from), day(from + 1), day(from + 2)], startDate: day(from), endDate: day(from + 2), creativeId: 'CR1', needsClinical: false, destination: 'PRODUCT_PAGE', status, statusReason: null,
  holdExpiresAt: null, review: { returnCodes: [], returnCount: 0, slaDueAt: null }, serving: { pauseCauses: [], dateChangeUsed: false, liveAt: null },
  money: { ...money, refunded: '0.00', bonusRefunded: '0.00' }, paidVia: 'WALLET', paidAt: at(-2), invoiceId: 'INV1', version: 2, createdAt: at(-3), updatedAt: at(-1), ...extra,
});
const bookings = [
  booking('BK1', 'ADB-2612-0044', P[0], 'SCHEDULED', 9), booking('BK2', 'ADB-2612-0039', P[2], 'LIVE', -1), booking('BK3', 'ADB-2612-0035', P[3], 'PENDING_VALIDATION', 5),
  booking('BK4', 'ADB-2612-0021', P[1], 'RETURNED', 7, { review: { returnCodes: ['TEXT_DENSITY'], returnCount: 1, slaDueAt: null } }), booking('BK5', 'ADB-2611-0102', P[2], 'COMPLETED', -20),
];
const draft = booking('BKD', 'ADB-2612-0051', P[0], 'DRAFT', 9, { paidAt: null, invoiceId: null });
const held = { ...draft, status: 'HELD', holdExpiresAt: inMin(13) };
const slots = (b) => ({ ...b, slotDays: b.days.map((d) => ({ day: d, fare: '4200.00', discount: '420.00', status: b.paidAt ? 'SOLD' : 'HELD', credited: false })), timeline: [
  { id: 'T1', at: at(-2, 9), action: 'PAID', fromStatus: 'HELD', toStatus: 'PENDING_AUTHORIZATION', note: null, codes: [], suggestedText: null },
  { id: 'T2', at: at(-2, 15), action: 'AUTHORIZED', fromStatus: 'PENDING_AUTHORIZATION', toStatus: 'PENDING_VALIDATION', note: null, codes: [], suggestedText: null },
  { id: 'T3', at: at(-1, 11), action: 'VALIDATED', fromStatus: 'PENDING_VALIDATION', toStatus: 'SCHEDULED', note: null, codes: [], suggestedText: null },
], documents: [{ id: 'INV1', number: 'ADS/26-27/00412', kind: 'INVOICE', total: money.total, issuedAt: at(-2), reason: null }] });
const svg = (w, h, title, sub) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><linearGradient id="g" x1="0" x2="1"><stop stop-color="#14532d"/><stop offset="1" stop-color="#65a30d"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#g)"/><text x="6%" y="48%" fill="#fff" font-family="Arial" font-weight="700" font-size="${Math.round(h / 7)}">${title}</text><text x="6%" y="68%" fill="#ecfccb" font-family="Arial" font-size="${Math.round(h / 12)}">${sub}</text></svg>`)}`;
const rendition = (w, h) => ({ url: svg(w, h, 'Broiler Starter Crumble', 'Strong chicks from day one'), key: 'k', width: w, height: h, bytes: 84000 });
const check = (c, passed = true, fix = null) => ({ check: c, passed, code: c, fix, detail: null, matches: [] });
const creative = (id, name, status, precheck) => ({
  id, name, source: 'STUDIO', templateCode: 'HERO_PRODUCT', format: 'IMAGE', productId: 'P1', variantId: 'V1',
  layers: { headline: 'Broiler Starter Crumble', subline: 'Strong chicks from day one', cta: 'VIEW_PRODUCT', textBoxes: [{ x: 0.06, y: 0.2, w: 0.7, h: 0.25 }, { x: 0.06, y: 0.5, w: 0.7, h: 0.15 }, { x: 0.06, y: 0.72, w: 0.3, h: 0.15 }] },
  renditions: { [P[0]]: rendition(1080, 540), [P[2]]: rendition(600, 600) }, precheck, precheckAt: at(-1), status, needsClinical: false, version: 3, createdAt: at(-6), updatedAt: at(-1),
});
const creatives = [
  creative('CR1', 'Broiler starter hero', 'READY', [check('FILE_SIZE'), check('TEXT_DENSITY'), check('BANNED_WORDS'), check('PRICE_MATCH')]),
  creative('CR2', 'Layer mash January', 'DRAFT', [check('FILE_SIZE'), check('TEXT_DENSITY', false, 'Use fewer words on the picture')]),
];
const campaign = (id, name, objective, n, spend, imp, orders, gmv, roas) => ({ id, name, objective, bookings: n, statuses: { LIVE: 1, SCHEDULED: n - 1 }, spend, impressions: imp, orders, gmv, roas, createdAt: at(-30) });
const campaigns = [campaign('CM1', 'Broiler starter, December', 'PRODUCT_PROMOTION', 3, '36600.00', 48200, 61, '214500.00', 5.9), campaign('CM2', 'HL Vet brand', 'BRAND_AWARENESS', 2, '18400.00', 31900, 18, '52200.00', 2.8)];
const ledger = (id, kind, bucket, amount, cash, bonus, reason, d) => ({ id, kind, bucket, amount, cashAfter: cash, bonusAfter: bonus, bookingId: null, invoiceId: kind === 'BOOKING' ? 'INV1' : null, reason, createdAt: at(d) });
const slice = { impressions: 14200, farms: 410, ctr: 0.024, salesCalls: 9, orders: 22, gmv: '78400.00', spend: '11200.00', roas: 7 };
const performance = {
  from: day(-30), to: day(0), impressions: 80100, uniqueFarms: 1840, frequency: 3.1, frequencyCap: 4, clicks: 1922, ctr: 0.024, leads: 64, orders: 79, gmv: '266700.00', roas: 4.8, spend: '55000.00', creditedDays: 1, credited: '4200.00',
  change: { impressionsPct: 12, ctrPoints: 0.3 }, steps: [['Impressions', 80100], ['Clicks', 1922], ['Leads', 64], ['Orders', 79]].map(([step, count]) => ({ step, count })),
  weekly: [-28, -21, -14, -7].map((d, i) => ({ weekStart: day(d), gmv: `${48000 + i * 12000}.00`, spend: `${12000 + i * 1200}.00`, orders: 14 + i * 4, roas: 4 + i * 0.4 })),
  minFarms: 25, mandals: [['M1', 'Pedavegi'], ['M2', 'Denduluru'], ['M3', 'Gannavaram']].map(([mandalKey, mandal], i) => ({ ...slice, impressions: 14200 - i * 2600, mandalKey, territoryCode: 'T1', mandal })), hiddenMandals: 2,
  productionTypes: [{ ...slice, productionType: 'BROILER' }, { ...slice, impressions: 8800, productionType: 'LAYER' }], hiddenProductionTypes: 1,
};
const territoriesAds = [['T1', 'Eluru'], ['T2', 'Krishna'], ['T3', 'East Godavari']].map(([code, name], i) => ({ code, name, districtName: name, mandals: [0, 1].map((m) => ({ mandalKey: `M${i * 2 + m + 1}`, name: [['Pedavegi', 'Denduluru'], ['Gannavaram', 'Nuzvid'], ['Kadiam', 'Anaparthi']][i][m] })) }));

// ── Leads ──
const lead = (id, n, score, band, product, terr, slot, rep, status, due) => ({ leadId: id, leadNo: `LD-26${n}`, score, farmBand: band, product, territory: terr, slot: at(slot, 11), repId: rep?.[0] ?? null, rep: rep?.[1] ?? null, status, slaDueAt: due });
const leads = [
  lead('LD1', '12-0211', 86, '5,000–10,000 birds', ITEMS[2].name, 'Eluru', 1, null, 'NEW', inMin(74)), lead('LD2', '12-0208', 78, '1,000–5,000 birds', ITEMS[0].name, 'Krishna', 1, REPS[0], 'ACKNOWLEDGED', null),
  lead('LD3', '12-0203', 64, '10,000+ birds', ITEMS[1].name, 'East Godavari', 2, REPS[1], 'CALL_DONE', null), lead('LD4', '12-0198', 51, 'Under 1,000 birds', ITEMS[3].name, 'Eluru', 0, REPS[2], 'ESCALATED', inMin(-25)),
];
const leadDetail = (id) => {
  const l = leads.find((x) => x.leadId === id) ?? leads[1];
  return {
    ...l, enquiry: 'Wants a price and delivery time for 60 bags before the next flock.', scoreParts: [['Flock size', 35], ['Bought from FarmX before', 25], ['Near a depot', 18]].map(([label, points]) => ({ label, points })),
    consent: { calls: true, recording: true, whatsapp: false }, timeline: [{ at: at(-1, 17), title: 'Farmer booked a call', by: null }, ...(l.slaDueAt === null ? [{ at: at(0, 9), title: 'Acknowledged', by: l.rep }] : [])],
    escalation: [{ level: 'Vendor Administrator', at: inMin(60), done: false }, { level: 'FarmX Sales Lead Desk', at: inMin(120), done: false }],
    call: null, productId: 'P1', pack: ITEMS[0].pack, priceTiers: [{ minQty: 1, price: '2150.00' }, { minQty: 25, price: '2080.00' }, { minQty: 100, price: '1990.00' }],
  };
};
const monday = (q) => new Date(`${q.weekStart ?? day(-((new Date(NOW).getDay() + 6) % 7))}T00:00:00`);
const repWeek = (q) => ({
  reps: REPS.map(([repId, name], r) => ({
    repId, name, dailyCap: 8 - r, callTypes: r === 2 ? ['VOICE', 'FARM_VISIT'] : ['VOICE', 'VIDEO'], pinCodes: ['534001', '534002', '521101'], backupRepId: REPS[(r + 1) % 3][0], backupRep: REPS[(r + 1) % 3][1],
    windows: [1, 2, 3, 4, 5].map((weekday) => ({ weekday, start: '09:30', end: '13:00' })),
    slots: [0, 1, 2, 3, 4].flatMap((d) => ['09:30', '10:30', '11:30'].map((start, s) => {
      const date = new Date(monday(q).getTime() + d * DAY + DAY / 2).toISOString().slice(0, 10);
      const state = ['BOOKED', 'OPEN', 'OPEN', 'VISIT', 'BLOCKED'][(d + s + r) % 5];
      return { slotId: `${repId}-${d}-${s}`, date, start, end: start.replace(':30', ':59'), state, label: state === 'BOOKED' ? 'Call' : state === 'VISIT' ? 'Farm visit' : null };
    })),
  })),
});

// ── Account ──
const agreement = (id, no, kind, title, status, from, to, extra = {}) => ({ agreementId: id, agreementNo: no, kind, title, status, termStart: day(from), termEnd: day(to), renewalDate: day(to - 60), renewalDue: false, acceptBy: status === 'SENT' ? day(9) : null, ...extra });
const agreements = [
  agreement('A2', 'AG-2026-031', 'DISTRIBUTION', 'Distribution agreement 2027', 'SENT', 12, 377), agreement('A1', 'AG-2026-014', 'CONSIGNMENT', 'Consignment (sale-or-return) agreement', 'ACTIVE', -120, 245),
  agreement('A3', 'AG-2025-090', 'EXCLUSIVITY', 'Exclusivity: ND Lasota Vaccine', 'ACTIVE', -330, 35, { renewalDue: true }),
];
const agreementDetail = (id) => {
  const a = agreements.find((x) => x.agreementId === id) ?? agreements[0];
  return {
    ...a, contentSha256: 'a1b2c3', acceptedAt: a.status === 'ACTIVE' ? at(-121) : null, acceptedName: a.status === 'ACTIVE' ? 'Priya Rao' : null, acceptedPhone: null, countersignedAt: a.status === 'ACTIVE' ? at(-120) : null, declineReason: null, terminationReason: null,
    clauses: [
      { clauseId: '1', heading: 'Supply', text: 'The vendor supplies the listed items against FarmX purchase orders.', risk: false },
      { clauseId: '2', heading: 'Ownership and risk', text: 'Stock stays the property of the vendor until each unit is sold. The vendor bears expiry risk.', risk: true },
      { clauseId: '3', heading: 'Unsold stock', text: 'At 180 days the vendor takes the stock back, extends the term or has it destroyed.', risk: false },
    ],
    rates: ITEMS.slice(0, 3).map((i, n) => ({ rateId: String(n + 1), item: `${i.name}, ${i.pack}`, rate: i.rate, unit: i.unit, effectiveFrom: day(-120), effectiveTo: null })),
  };
};
const licence = (id, label, number, d, band, listings, ads, renewal = 'NONE') => ({ licenceId: id, type: id, label, number, expiresOn: day(d), daysLeft: d, band, categoryIds: ['vaccine'], dependentListings: listings, listingsAtRisk: band === 'D30' ? 1 : 0, dependentAds: ads, suspended: false, renewal, renewalNote: null });
const licences = [licence('DRUG', 'Drug licence (wholesale)', 'SAMPLE-DL-01', 26, 'D30', 1, 1), licence('FSSAI', 'Feed quality certificate (BIS)', 'SAMPLE-BIS-07', 74, 'D90', 2, 0, 'SUBMITTED'), licence('GMP', 'GMP certificate', 'SAMPLE-GMP-22', 310, 'OK', 3, 0)];
const measure = (key, label, value, target, unit, higherIsBetter, trend) => ({ key, label, value, target, unit, higherIsBetter, trend });
const scorecard = {
  period: new Date(`${month(1)}-15`).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }), month: month(1), grade: 'B', score: 82,
  measures: [
    measure('on_time', 'On-time delivery', 94, 95, '%', true, [88, 90, 91, 93, 92, 94]), measure('fill', 'Fill rate', 98, 97, '%', true, [95, 96, 96, 97, 97, 98]), measure('docs', 'Papers right first time', 89, 95, '%', true, [80, 84, 86, 85, 88, 89]),
    measure('damage', 'Damaged on receipt', 1.4, 1, '%', false, [2.2, 2, 1.8, 1.9, 1.6, 1.4]), measure('shelf', 'Shelf life on receipt', 81, 75, '%', true, [76, 78, 79, 80, 80, 81]), measure('variance', 'Invoice variance', 0.6, 1, '%', false, [1.2, 1.1, 0.9, 0.8, 0.7, 0.6]), measure('reply', 'Reply time', 9, 24, 'hours', false, [20, 18, 14, 12, 10, 9]),
  ],
  actions: [{ actionId: '1', measure: 'Papers right first time', action: 'Add the e-way bill number before you dispatch', impact: 'Up to +4 points', link: '/purchasing?tab=orders' }, { actionId: '2', measure: 'Damaged on receipt', action: 'Use pallets for the bottom row of bags', impact: 'Up to +3 points', link: null }],
};
const vUser = (id, name, role, mfa, status, seen) => ({ userId: id, name, email: `${name.split(' ')[0].toLowerCase()}@harvestline.example`, mobileMasked: '••••••0000', role, mfa, status, lastSeenAt: seen === null ? null : inMin(seen) });
const users = [vUser('U1', 'Priya Rao', 'admin', 'ON', 'ACTIVE', -4), vUser('U2', 'Meera Nair', 'marketing', 'ON', 'ACTIVE', -220), vUser('R1', 'Anil Kumar', 'field', 'ON', 'ACTIVE', -35), vUser('U4', 'Kiran Das', 'viewer', 'OFF', 'INVITED', null)];
const MODULES = [['home', 'Home'], ['catalogue', 'Catalogue'], ['supply', 'Purchase orders & stock'], ['money', 'Settlements'], ['ads', 'Ads'], ['leads', 'Leads'], ['team', 'Team']];
const access = (full, read = []) => Object.fromEntries(MODULES.map(([k]) => [k, full.includes(k) ? 'FULL' : read.includes(k) ? 'READ' : 'NONE']));
const upload = (id, fileName, status, total, good, waiting, approved, d) => ({ uploadId: id, fileName, format: 'XLSX', uploadedAt: at(d), uploadedBy: 'Priya Rao', status, failReason: null, ignoredColumns: ['MRP'], rowsTotal: total, rowsGood: good, rowsWaiting: waiting, rowsApproved: approved, rowsRejected: 0, version: 1 });
const uploads = [upload('UP1', 'harvest-line-products-dec.xlsx', 'DONE', 12, 9, 3, 0, -1), upload('UP2', 'harvest-line-products-sep.xlsx', 'DONE', 5, 5, 0, 5, -84)];
const uRow = (n, product, state, errors = []) => ({ rowId: `RW${n}`, rowNo: n, product, state, values: { name: product, pack: n === 3 ? '' : '50 kg', hsn: n === 5 ? '23' : '2309' }, errors, decisionNote: null, decidedAt: null, version: 1 });
const reports = [
  ['sales-by-sku', 'Sales by SKU', 'Units sold, orders and sales value per pack', 'Weekly'], ['settlement-statement', 'Settlement statement', 'Opening to closing for one month, with sales by product', 'Monthly'], ['payouts', 'Payout runs', 'Daily payout runs with status and UTR', 'On demand'],
  ['deductions', 'Deductions', 'Ads, storage and other amounts taken from payouts', 'On demand'], ['quotations', 'Quotations and POs', 'Your quotations and the PO each became', 'On demand'], ['scorecard', 'Scorecard', 'The latest monthly scorecard', 'On demand'],
].map(([reportKey, name, description, frequency], i) => ({ reportKey, name, description, frequency, lastRunAt: i < 3 ? at(-i - 1) : null, formats: ['XLSX', 'PDF'], period: 'NONE' }));

// ── Catalogue ──
const row = (i, state, listing, d, open = 0) => ({ itemId: i.v, productId: i.id, name: i.name, pack: i.pack, brand: i.brand, categoryId: i.cat, category: i.catName, listing, state, changedAt: at(d), openCorrections: open });
const catalogue = [row(ITEMS[0], 'NEW', 'DRAFT', -1), row(ITEMS[4], 'CHANGED', 'PUBLISHED', -2), row(ITEMS[3], 'WAITING', 'DRAFT', -3, 1), row(ITEMS[1], 'VERIFIED', 'PUBLISHED', -40), row(ITEMS[2], 'VERIFIED', 'PUBLISHED', -62)];
const field = (key, label, value, state, source = 'Your product file') => ({ key, label, value, source, state });
const catalogueItem = (id) => ({
  ...(catalogue.find((c) => c.itemId === id) ?? catalogue[0]), verifiedAt: null,
  fields: [field('name', 'Product name', 'Broiler Starter Crumble', 'VERIFIED'), field('pack', 'Pack size', '50 kg bag', 'VERIFIED'), field('protein', 'Crude protein', '22%', 'WAITING'), field('use', 'Use', 'Day 1 to day 14', 'WAITING', 'FarmX content team'), field('shelf', 'Shelf life', '90 days', 'CHANGED', 'FarmX content team')],
  priceTiers: [{ label: '1+', minQty: 1, price: '2150.00' }, { label: '25+', minQty: 25, price: '2080.00' }],
});

// ── Money ──
const run = (id, d, orders, units, gross, ded, net, status, extra = {}) => ({ runId: id, runNo: `PR-${day(d).replaceAll('-', '').slice(2)}`, runDate: day(d), orders, units, gross, deductions: ded, tds: null, tcs: null, net, rail: null, status, utr: null, heldReason: null, paidAt: null, ...extra });
const runs = [
  run('RN1', 0, 18, 46, '81400.00', '2200.00', '79200.00', 'SCHEDULED'), run('RN2', -1, 22, 58, '104300.00', '0.00', '104300.00', 'PROCESSING'),
  run('RN3', -2, 15, 37, '64900.00', '1400.00', '63500.00', 'HELD', { heldReason: 'Invoice HL/26-27/0187 does not match: 2 units more than sold' }), run('RN4', -3, 27, 71, '128600.00', '3100.00', '125500.00', 'PAID', { utr: 'SAMPLEUTR0001', paidAt: at(-3, 17) }),
];
const invoice = (id, number, status, units, amount, mismatch, held = []) => ({ invoiceId: id, invNo: `VIN-2612-000${id.slice(2)}`, number, invoiceDate: day(-3), from: day(-10), to: day(-4), units, amount, fileName: `${number.replaceAll('/', '-')}.pdf`, uploadedAt: at(-2), status, resolved: false, mismatch, sold: status === 'MATCHED' ? { units, amount, unpriced: 0 } : { units: 37, amount: '64900.00', unpriced: 0 }, heldRuns: held });
const statement = (m) => ({ statementId: `statement-${m}`, month: m, opening: '182000.00', sales: '1264000.00', reversals: '-18600.00', deductions: '-31400.00', tds: null, tcs: null, payouts: '-1204000.00', closing: '192000.00', byProduct: ITEMS.map((i, n) => ({ product: i.name, sales: `${460000 - n * 92000}.00` })), creditNoteId: null, gstDocumentId: null });

const territories = [['T1', 'Eluru'], ['T2', 'Krishna'], ['T3', 'East Godavari'], ['T4', 'West Godavari']].map(([code, label]) => ({ code, label, parent: null, district: label }));
const REASONS = { LEAD_DISPUTE: [['WRONG_PRODUCT', 'Wrong product'], ['DUPLICATE', 'Duplicate lead'], ['NOT_A_FARMER', 'Not a farmer']] };

// ── Onboarding (public pages) ──
const docTypes = [['CIN', 'Certificate of Incorporation (CIN)'], ['GST', 'GST certificate'], ['PAN', 'PAN'], ['TAN', 'TAN']].map(([code, label]) => ({ code, label, kind: 'DOCUMENT', categoryIds: [], mandatory: true, requiresExpiry: false }))
  .concat([{ code: 'DRUG', label: 'Drug licence (wholesale)', kind: 'LICENCE', categoryIds: ['vaccine'], mandatory: true, requiresExpiry: true }, { code: 'GMP', label: 'GMP certificate', kind: 'CERTIFICATION', categoryIds: [], mandatory: false, requiresExpiry: true }]);
const appDoc = (docId, type, label, status) => ({ docId, type, label, fileName: `${type.toLowerCase()}.pdf`, status, problem: null, returnReason: status === 'RETURNED' ? 'Page 2 is missing' : null, uploadedAt: at(-1) });
const application = {
  applicationId: 'APP1', applicationNo: 'VA-2612-0007', status: 'DRAFT', companyName: 'Harvest Line Agro', registeredAddress: 'Plot 12, Sample Industrial Estate, Eluru', companyEmail: 'office@harvestline.example', gstin: '', contactName: 'Priya Rao', contactEmail: 'priya@harvestline.example', mobile: '9000000000',
  categories: ['feed', 'vaccine'], signatoryName: 'Priya Rao', aadhaarMasked: 'XXXX XXXX 0000', mobileVerified: true, mobileVerifiedAt: at(-1), documents: [appDoc('AD1', 'CIN', 'Certificate of Incorporation (CIN)', 'UPLOADED'), appDoc('AD2', 'GST', 'GST certificate', 'UPLOADED')],
  certifications: [{ certId: 'CE1', type: 'GMP', label: 'GMP certificate', number: 'SAMPLE-GMP-22', fileName: 'gmp.pdf', validUntil: day(310), verified: false, status: 'UPLOADED', returnReason: null }],
  required: docTypes.filter((d) => d.mandatory).map((d) => ({ key: d.code, label: d.label, kind: d.kind, requiresExpiry: d.requiresExpiry })), missing: ['PAN', 'TAN', 'Drug licence (wholesale)'], canSubmit: false, returnNote: null, submittedAt: null, previousId: null, version: 3,
};
const track = {
  applicationId: 'APP1', applicationNo: 'VA-2612-0007', status: 'PAUSED', rawStatus: 'RETURNED', returnNote: 'Please upload a complete PAN scan.', decisionReason: null,
  stages: [['Submitted', 'done', -6], ['Documents & KYC', 'paused', -2], ['Registry checks', 'todo', null], ['Decision', 'todo', null], ['Account set up', 'todo', null]].map(([label, state, d]) => ({ label, state, at: d === null ? null : at(d), note: state === 'paused' ? 'One document sent back' : null })),
  registryChecks: [['CIN', 'MCA', 'PASS'], ['GSTIN', 'GST portal', 'PASS'], ['Drug licence', 'State licensing', 'PENDING']].map(([c, source, result]) => ({ check: c, source, result, checkedAt: result === 'PASS' ? at(-3) : null })),
  returned: [{ docId: 'AD3', document: 'PAN', reason: 'Page 2 is missing' }],
};

const inbox = [
  ['LEADS', 'HIGH', 'New lead waiting', 'Acknowledge LD-2612-0211 within two working hours.', -12], ['SETTLEMENTS', 'HIGH', 'Payout run on hold', 'Invoice HL/26-27/0187 does not match the sales.', -95],
  ['PURCHASING', 'NORMAL', 'PO-2612-0088 approved', 'Upload the papers to dispatch.', -240], ['COMPLIANCE', 'HIGH', 'Drug licence expires in 26 days', 'Upload the renewed licence.', -1800],
].map(([category, priority, title, body, m], i) => ({ id: `NT${i}`, category, priority, title, body, data: null, read: i > 2, readAt: i > 2 ? inMin(m + 5) : null, createdAt: inMin(m) }));

const dashboard = {
  asOf: inMin(-2), position: position(803000, 118000, 374000, 134000),
  settlement: { settledToday: '79200.00', inTodaysRun: '81400.00', deductions: '2200.00', nextPayout: { at: at(1, 16), amount: '79200.00', account: '••0000' }, runClosesAt: at(0, 16) },
  ads: { walletBalance: '42500.00', liveBookings: 1, nextPremium: [4, 5, 6].map((d, i) => ({ date: day(d), placement: 'Home hero', fare: `${4200 + i * 300}.00`, free: i !== 1 })) },
  flagged: batches.slice(0, 3).map((b) => ({ batchId: b.batchId, sku: b.item, batch: b.batch, daysToExpiry: b.daysToExpiry, tool: { FLASH_SALE: 'Flash sale', COMBO: 'Combo', BXGY: 'Buy X get Y' }[b.recommendedTool] })),
  leads: leads.filter((l) => l.slaDueAt !== null).map((l) => ({ leadId: l.leadId, farm: l.farmBand, score: String(l.score), territory: l.territory, slaDueAt: l.slaDueAt })),
  licences: licences.slice(0, 2).map((l) => ({ licenceId: l.licenceId, name: l.label, expiresOn: l.expiresOn, daysLeft: l.daysLeft })),
  stockByNode: NODES.map((n, i) => ({ nodeId: n.nodeId, node: n.name, units: 640 - i * 180, value: `${420000 - i * 130000}.00`, fillPercent: 72 - i * 14, cold: i === 0 })),
  expiry: [['safe', 310000], ['tier1', 62000], ['tier2', 41800], ['tier3', 12400]].map(([tier, v]) => ({ tier, value: `${v}.00` })), projectedWriteOff: '61060.00',
  offtake: MONTHS.map((m, i) => ({ month: m, thisYear: 180 + Math.round(60 * Math.sin(i / 2)) + i * 6, lastYear: 160 + Math.round(50 * Math.sin(i / 2)) })), counts: { catalogueChecks: 3, flaggedBatches: 4, openLeads: 2 }, unavailable: {},
};

const list = (data) => ({ data, meta: { nextCursor: null, total: data.length } });
const ok = (data) => ({ data });
const has = (q, k, v) => q[k] === undefined || q[k] === '' || String(v) === q[k];

/** The signed-in user before the temporary password is changed (first sign-in pictures). */
export const setFirstSignIn = (on) => {
  me.mustChangePassword = on;
  user.mustChangePassword = on;
};

/** [method, path pattern (* = one part), answer(params, query, body)]. First match wins. */
const ROUTES = [
  ['POST', '/auth/auth/vendor/session/refresh', () => ok({ accessToken: 'guide', expiresIn: 3600, user })],
  ['GET', '/auth/me', () => ok(me)],
  // First sign-in, resume link: only the pages before the sign-in call these.
  ['POST', '/auth/auth/vendor/session', () => ok({ status: 'mfa_enrollment_required', accessToken: 'guide', expiresIn: 600, user })],
  ['POST', '/auth/me/mfa/totp/enroll', () => ok({ secret: 'SAMPLE KEY ONLY', otpauthUrl: 'otpauth://totp/FarmX:sample?secret=SAMPLEKEYONLY&issuer=FarmX' })],
  ['POST', '/vendor-applications/resume/start', () => ok({ sentTo: '••••••0000' })],
  ['POST', '/vendor-applications/resume/verify', () => ok(application)],
  ['GET', '/notifications', () => ok(inbox)],
  ['GET', '/notifications/unread-count', () => ok({ unreadCount: 3 })],
  ['GET', '/vendor/search', () => ok([{ kind: 'SKU', id: 'V1', title: ITEMS[0].name, subtitle: ITEMS[0].sku }, { kind: 'BATCH', id: 'B2', title: 'BSC-2610-A', subtitle: ITEMS[0].name }, { kind: 'PO', id: 'PO1', title: 'PO-2612-0088', subtitle: 'Approved' }])],
  ['GET', '/vendor/inventory/nodes', () => ok(NODES.map((n, i) => ({ ...n, status: i === 2 ? 'DEGRADED' : 'OK', zones: [{ zoneId: 'Z1', code: 'COLD', name: 'Cold room 2–8 °C' }, { zoneId: 'Z2', code: 'DRY', name: 'Dry store' }] })))],
  ['GET', '/vendor/master/product-categories', () => ok([['feed', 'Poultry feed'], ['vaccine', 'Vaccines'], ['supplement', 'Supplements']].map(([code, label]) => ({ code, label, parent: null, depth: 0 })))],
  ['GET', '/vendor/master/document-types', () => ok(docTypes)],
  ['GET', '/vendor/master/territories', () => ok(territories)],
  ['GET', '/vendor/master/reason-codes', (_p, q) => ok((REASONS[q.type] ?? [['VALUE_WRONG', 'The value is wrong']]).map(([code, label]) => ({ code, label })))],
  ['GET', '/vendor-applications/track', () => ok(track)],
  ['GET', '/vendor-applications/*', () => ok(application)],
  ['GET', '/vendor/dashboard', () => ok(dashboard)],
  ['GET', '/vendor/agreements', () => ok(agreements)],
  ['GET', '/vendor/agreements/*', ([id]) => ok(agreementDetail(id))],
  ['GET', '/vendor/product-info/uploads', () => list(uploads)],
  ['GET', '/vendor/product-info/uploads/*', ([id]) => ok({ ...(uploads.find((u) => u.uploadId === id) ?? uploads[0]), rows: [uRow(2, 'Broiler Finisher Pellet', 'GOOD'), uRow(3, 'Chick Booster Mash', 'WAITING', [{ field: 'pack', message: 'Pack size is missing' }]), uRow(4, 'Layer Mash Premium', 'GOOD'), uRow(5, 'Grower Mash', 'WAITING', [{ field: 'hsn', message: 'HSN code needs 4 to 8 digits' }])] })],
  ['GET', '/vendor/catalogue/items', (_p, q) => list(catalogue.filter((c) => has(q, 'state', c.state)))],
  ['GET', '/vendor/catalogue/items/*', ([id]) => ok(catalogueItem(id))],
  ['GET', '/vendor/catalogue/items/*/storefront-preview', () => ok({ title: ITEMS[0].name, subtitle: ITEMS[0].pack, imageUrl: null, badges: ['GMP'], highlights: ['22% crude protein', 'For day 1 to day 14', 'Crumble form: less waste'], priceText: 'From ₹2,080', status: 'DRAFT' })],
  ['GET', '/vendor/catalogue/items/*/corrections', () => ok([{ correctionId: 'CO1', fieldKey: 'shelf', fieldLabel: 'Shelf life', currentValue: '90 days', requested: '120 days', reasonCode: 'VALUE_WRONG', reason: 'The value is wrong', comment: 'See the new label', hasEvidence: true, status: 'OPEN', createdAt: at(-1), decidedAt: null, note: null }])],
  ['GET', '/vendor/catalogue/items/*/versions', () => ok([{ version: 2, by: 'FarmX content team', what: 'Shelf life changed', source: 'FarmX content team', at: at(-2), fields: 1 }, { version: 1, by: 'FarmX content team', what: 'Item created', source: 'Your product file', at: at(-9), fields: 5 }])],
  ['GET', '/vendor/catalogue/items/*/versions/*/diff', () => ok({ version: 2, what: 'Shelf life changed', at: at(-2), changes: [{ field: 'Shelf life', before: '120 days', after: '90 days' }] })],
  ['GET', '/vendor/rate-card', () => ok(rateCard)],
  ['GET', '/vendor/quotations', (_p, q) => list(quotations.filter((x) => has(q, 'status', x.status)))],
  ['GET', '/vendor/quotations/*', ([id]) => ok(quotationDetail(quotations.find((x) => x.quotationId === id) ?? quotations[0]))],
  ['GET', '/vendor/purchase-orders', () => list(pos)],
  // PO-READY: the same order with every paper in, so its dispatch form is open.
  ['GET', '/vendor/purchase-orders/*', ([id]) => ok(poDetail(pos.find((x) => x.poId === id) ?? { ...pos[0], docsReady: 3, nextBlocker: null }))],
  ['GET', '/vendor/purchase-orders/*/documents', ([id]) => ok(id !== 'PO-READY' ? poDocs : { ...poDocs, complete: true, missing: [], items: poDocs.items.map((d) => (d.status === 'MISSING' ? doc(d.type, d.label, 'UPLOADED', { docNo: 'SAMPLE-EWB-01', validUntil: at(3) }) : d)) })],
  ['GET', '/vendor/purchase-orders/*/three-way-match', () => ok(match)],
  ['GET', '/vendor/consignments/summary', () => ok({ openCount: 4, position: position(803000, 118000, 374000, 134000), settlement: 'OK', capped: false })],
  ['GET', '/vendor/consignments', () => list(consignments)],
  ['GET', '/vendor/consignments/*', () => ok(consignmentDetail)],
  ['GET', '/vendor/consignments/*/receipt', () => ok(receipt)],
  ['GET', '/vendor/inventory/summary', () => ok({ nodes: NODES.map((n, i) => ({ nodeId: n.nodeId, name: n.name, units: 640 - i * 180, value: `${420000 - i * 130000}.00`, status: i === 2 ? 'DEGRADED' : 'OK', note: i === 2 ? 'Orders move to Vijayawada Depot for now' : null })) })],
  ['GET', '/vendor/inventory', (_p, q) => list(inventory.filter((r) => has(q, 'status', r.status)))],
  ['GET', '/vendor/inventory/nodes/*/zones/*/bin-map', () => ok({ bins })],
  ['GET', '/vendor/inventory/bins/*', ([id]) => ok({ binId: id, code: 'A1-S3', batches: [{ batch: 'BSC-2610-A', item: ITEMS[0].name, expiry: day(70), units: 32, reserved: 6 }], scans: [{ at: at(-1, 14), by: 'Warehouse team', units: 32, type: 'COUNT' }, { at: at(-6, 10), by: 'Warehouse team', units: 40, type: 'PUT_AWAY' }], lastScanAt: at(-1, 14), stale: false })],
  ['GET', '/vendor/settlements/summary', () => ok({ month: month(), settled: '803000.00', pending: '118000.00', inTransit: '104300.00', creditNotes: '18600.00', deductions: '31400.00', nextPayout: { date: day(1), amount: '79200.00', rail: null, accountMasked: '••0000', ifsc: null } })],
  ['GET', '/vendor/settlements/payout-runs', (_p, q) => list(runs.filter((r) => has(q, 'status', r.status)))],
  ['GET', '/vendor/settlements/payout-runs/*', ([id]) => ok({ ...(runs.find((r) => r.runId === id) ?? runs[0]), timeline: [{ at: at(-2, 2), status: 'SCHEDULED', note: null }, { at: at(-2, 16), status: 'HELD', note: 'Waiting for a matching invoice' }] })],
  ['GET', '/vendor/settlements/statement', (_p, q) => ok(statement(q.month ?? month()))],
  ['GET', '/vendor/settlements/deductions', () => ok([['DE1', 'STORAGE', 'Storage', 'SOR storage after day 180', '13400.00', '2412.00'], ['DE2', 'OTHER', 'Other', 'Damaged units DMG-2611-0087', '18000.00', null]].map(([deductionId, type, label, reason, amount, gst], i) => ({ deductionId, dedNo: `DED-2612-000${i + 1}`, type, label, reason, amount, gst, status: 'APPLIED', at: at(-5 - i), documentId: null })))],
  ['GET', '/vendor/settlements/invoices', () => list([invoice('IV1', 'HL/26-27/0187', 'MISMATCH', 39, '68400.00', '2 units more than sold', ['PR-261217']), invoice('IV2', 'HL/26-27/0181', 'MATCHED', 71, '128600.00', null)])],
  ['GET', '/vendor/expiry/summary', () => ok({ tiers: [['GREEN', 310000, 420, 6], ['AMBER', 103800, 192, 2], ['RED', 41860, 86, 1], ['EXPIRED', 12480, 24, 1]].map(([tier, v, units, n]) => ({ tier, value: `${v}.00`, units, batches: n })), projectedWriteOff: '61060.00', quarter: 'Q3 FY 2026-27', basis: 'Units left after the weekly off-take until expiry' })],
  ['GET', '/vendor/expiry/batches', (_p, q) => list(expiryBatches.filter((b) => has(q, 'tier', b.tier)))],
  ['GET', '/vendor/expiry/six-month-unsold', () => list([['LOT-0412', ITEMS[4], 'CAL-2606-A', 158, 44, '42240.00', '0.00'], ['LOT-0398', ITEMS[3], 'VIT-2606-A', 183, 30, '15600.00', '540.00']].map(([lotId, i, batch, ageDays, units, value, storageAccrued]) => ({ lotId, item: i.name, sku: i.sku, batch, node: NODES[0].name, receivedAt: at(-ageDays), ageDays, windowDays: 180, day150At: day(150 - ageDays), day180At: day(180 - ageDays), units, value, storageAccrued, storageRateSet: true })))],
  ['GET', '/vendor/expiry/expired', () => list([{ batchId: 'B9', item: ITEMS[3].name, batch: 'VIT-2506-C', node: NODES[1].name, expiredOn: day(-9), units: 18, value: '9360.00', status: 'AWAITING_DISPOSITION' }])],
  ['GET', '/vendor/demand/skus', () => list(ITEMS.map((i, n) => ({ sku: i.sku, item: i.name, pack: i.pack, monthsOfHistory: n === 4 ? 7 : 20, confidence: n === 4 ? 'LOW' : n === 2 ? 'MEDIUM' : 'HIGH' })))],
  ['GET', '/vendor/demand/skus/*/forecast', ([sku]) => ok({ sku, status: 'OK', weeksAvailable: 80, weeksNeeded: 52, basis: 'Same weeks last year, adjusted for recent sales', accuracyPct: 86, weeksOfCover: 3.4, points: weeks })],
  ['GET', '/vendor/demand/skus/*/territory-offtake', () => ok({ months: MONTHS.slice(6), rows: [['Eluru', 1], ['Krishna', 0.7], ['East Godavari', 0.5], ['West Godavari', 0.2]].map(([territory, k], r) => ({ territory, values: [60, 72, 80, 94, 110, 98].map((v, i) => (r === 3 && i < 2 ? null : Math.round(v * k))) })) })],
  ['GET', '/vendor/demand/skus/*/seasonal-index', () => ok({ status: 'OK', monthsAvailable: 20, months: MONTHS.map((m, i) => ({ month: m, index: 100 + Math.round(22 * Math.sin((i - 2) / 2)) })) })],
  ['GET', '/vendor/demand/replenishment-suggestions', () => list([['S1', NODES[0].name, ITEMS[0], 180, 'Cover is 1.6 weeks; 3 weeks are expected to sell before the next delivery', 'OPEN', null], ['S2', NODES[1].name, ITEMS[2], 260, 'Winter vaccination season starts', 'ACCEPTED', 'Q1']].map(([suggestionId, node, i, suggestedQty, reason, status, quotationId]) => ({ suggestionId, node, sku: i.sku, item: i.name, suggestedQty, reason, status, quotationId })))],
  ['GET', '/vendor/damage-incidents', (_p, q) => list(incidents.filter((i) => has(q, 'status', i.status)))],
  ['GET', '/vendor/damage-incidents/*', () => ok(incidentDetail)],
  ['GET', '/vendor/reports', () => ok(reports)],
  ['GET', '/vendor/reports/schedules', () => ok([{ scheduleId: 'SC1', reportKey: 'sales-by-sku', reportName: 'Sales by SKU', frequency: 'WEEKLY', format: 'XLSX', recipients: ['priya@harvestline.example', 'accounts@harvestline.example'], bounced: [], nextRunAt: at(3, 8) }])],
  ['GET', '/vendor/scorecard', () => ok(scorecard)],
  ['GET', '/vendor/licences', () => ok(licences)],
  ['GET', '/vendor/licences/registry-checks', () => ok([['GSTIN active', 'GST portal', 'PASS'], ['Company status', 'MCA', 'PASS'], ['Drug licence', 'State licensing', 'PASS']].map(([c, source, result], i) => ({ checkId: `RC${i}`, check: c, source, result, checkedAt: at(-14) })))],
  ['GET', '/vendor/users', (_p, q) => list(users.filter((u) => has(q, 'role', u.role) && has(q, 'status', u.status)))],
  ['GET', '/vendor/roles/matrix', () => ok({ modules: MODULES.map(([key, label]) => ({ key, label })), access: { admin: access(MODULES.map(([k]) => k)), marketing: access(['ads']), viewer: access([], ['supply']), field: access(['leads']) } })],
  ['GET', '/vendor/reps/availability', (_p, q) => ok(repWeek(q))],
  ['GET', '/vendor/ads/overview', () => ok({ month: month(), spend: '36600.00', bookings: { total: 5, live: 1, paused: 0, inReview: 1, returned: 1, scheduled: 1 }, wallet, averageDailySpend: '1830.00', runwayDays: 23, nextOpenDays: [] })],
  ['GET', '/vendor/ads/objectives', () => ok([['BRAND_AWARENESS', ['BRAND_STORE']], ['PRODUCT_PROMOTION', ['PRODUCT_PAGE']], ['CLEARANCE_PUSH', ['CLEARANCE_OFFER']], ['SALES_CALL', ['SALES_CALL']]].map(([objective, destinations]) => ({ objective, available: objective !== 'CLEARANCE_PUSH', reason: objective === 'CLEARANCE_PUSH' ? 'Needs a live clearance offer' : null, needs: [], destinations })))],
  ['GET', '/vendor/ads/eligible-products', () => ok(ITEMS.map((i) => ({ id: i.id, name: i.name, categoryId: i.cat, brand: { id: i.brand === 'HL Vet' ? 'BR2' : 'BR1', name: i.brand }, isPrescriptionRequired: i.cat === 'vaccine', imageUrl: null, variants: [{ id: i.v, name: i.pack, isB2cEligible: false, isActive: true, availability: { inStock: true } }] })))],
  ['GET', '/vendor/ads/territories', () => ok(territoriesAds)],
  ['POST', '/vendor/ads/audience/estimate', () => ok({ farms: 1240, minimum: 25, fewerThanMinimum: false, bookable: true, mandals: [['M1', 'Pedavegi', 460], ['M2', 'Denduluru', 390], ['M3', 'Gannavaram', 390]].map(([mandalKey, name, farms]) => ({ mandalKey, name, farms })), startingFare: { placementCode: P[2], fare: '1200.00' }, suggestions: [], b2c: { allowed: false, reason: 'This product is not sold to home buyers' } })],
  ['GET', '/vendor/ads/placements', () => ok(P.map((code, i) => ({ code, name: PLACE[i], description: ['Top of the app home page', 'Top of a category page', 'First in search results', 'Between posts in the feed', 'Full screen, once a day', 'Clearance strip', 'Message to the farmer'][i], scope: i === 1 ? 'CATEGORY' : 'MANDAL', formats: ['IMAGE'], status: i === 6 ? 'LATER' : 'ACTIVE', statusReason: i === 6 ? 'Opens later' : null, baseFare: i === 6 ? null : `${[4200, 2600, 1200, 1500, 5200, 1800][i]}.00`, capacityPerDay: i === 6 ? null : 3 })))],
  ['GET', '/vendor/ads/placements/*/calendar', ([code], q) => {
    const m = q.month ?? month();
    const days = new Date(Number(m.slice(0, 4)), Number(m.slice(5)), 0).getDate();
    return ok({ placementCode: code, month: m, audienceFarms: 1240, mandals: 3, days: Array.from({ length: days }, (_, i) => {
      const d = `${m}-${String(i + 1).padStart(2, '0')}`;
      const past = d <= day(1);
      const full = i % 11 === 4;
      return { day: d, available: !past && !full, reason: past ? 'PAST' : full ? 'FULL' : null, seatsLeft: past || full ? 0 : 1 + (i % 3), fillTag: ['SAVER', 'STANDARD', 'FLEX', 'LAST_SLOTS'][i % 4], fare: past ? null : `${3900 + (i % 5) * 200}.00`, launchDiscount: null };
    }) });
  }],
  ['POST', '/vendor/ads/fare-quote', (_p, _q, b) => ok({ placementCode: P[0], audienceFarms: 1240, fullDays: [], days: (b?.days ?? draft.days).map((d) => ({ day: d, fare: '4200.00', launchDiscount: '420.00', fillTag: 'STANDARD', season: 'NORMAL', leadDays: 9, lastMinute: false })), money })],
  ['GET', '/vendor/ads/bookings', (_p, q) => list(bookings.filter((b) => has(q, 'status', b.status)))],
  ['GET', '/vendor/ads/bookings/*', ([id]) => ok(slots(id === 'BKD' ? draft : id === 'BKH' ? held : (bookings.find((b) => b.id === id) ?? bookings[0])))],
  ['GET', '/vendor/ads/bookings/*/destinations', () => ok([['PRODUCT_PAGE', true, null], ['SALES_CALL', true, null], ['BRAND_STORE', true, null], ['CLEARANCE_OFFER', false, 'Needs a live clearance offer']].map(([destination, available, reason], i) => ({ destination, selected: i === 0, available, reason, needs: null })))],
  ['GET', '/vendor/ads/bookings/*/review', () => ok({ booking: held, wallet: { cash: wallet.cash, bonus: wallet.bonus }, payFromWallet: { possible: true, shortBy: '0.00' }, problems: [] })],
  ['GET', '/vendor/ads/bookings/*/refund-quote', () => ok({ refund: '12201.20', bonusBack: '1000.00', to: 'WALLET', allowed: true, tier: 'EARLY', percent: 100, releaseDays: [] })],
  ['GET', '/vendor/ads/creatives/templates', () => ok({
    templates: [['HERO_PRODUCT', 'Hero product', 'One product, big picture'], ['COLD_CHAIN_VACCINE', 'Cold-chain vaccine', 'Shows the 2–8 °C promise'], ['NEW_PACK_SIZE', 'New pack size', 'Tell farms about a new pack'], ['TIER_PRICE', 'Tier price', 'Live price tiers'], ['BOOK_A_CALL', 'Book a call', 'Invites a sales call']].map(([code, name, description]) => ({ code, name, description, ctas: ['VIEW_PRODUCT', 'SHOP_NOW'] })),
    placements: P.slice(0, 6).map((placementCode) => ({ placementCode, upload: true, width: 1080, height: 540, video: placementCode === P[0] })), limits: { imageMaxBytes: 512000, videoMaxBytes: 8388608, videoMaxSeconds: 15, textDensityMax: 20 }, returnCodes: [{ code: 'TEXT_DENSITY', label: 'Too much text on the picture' }],
  })],
  ['GET', '/vendor/ads/brand-kit', () => ok({ logoUrl: null, colors: ['#14532D', '#65A30D', '#F97316'], fonts: ['Noto Sans'] })],
  ['GET', '/vendor/ads/creatives', () => list(creatives)],
  ['GET', '/vendor/ads/creatives/*', ([id]) => ok(creatives.find((c) => c.id === id) ?? creatives[0])],
  ['GET', '/vendor/ads/campaigns', () => list(campaigns)],
  ['GET', '/vendor/ads/campaigns/*', () => ok({ ...campaigns[0], bookings: bookings.slice(0, 2).map((b) => ({ ...b, serving: { ...b.serving, conditions: { authorized: true, paid: true, inStock: true, audience: true, creative: true, listed: true, licence: true, placement: true } } })) })],
  ['GET', '/vendor/ads/wallet', () => ok(wallet)],
  ['GET', '/vendor/ads/wallet/ledger', () => list([ledger('W1', 'BOOKING', 'CASH', '-12201.20', '42500.00', '3000.00', 'ADB-2612-0044', -2), ledger('W2', 'TOP_UP', 'CASH', '50000.00', '54701.20', '4000.00', 'Razorpay', -5), ledger('W3', 'BONUS', 'BONUS', '4000.00', '54701.20', '4000.00', 'Top-up bonus', -5), ledger('W4', 'CREDIT', 'CASH', '4200.00', '4701.20', '0.00', 'A day was not served', -12)])],
  ['GET', '/vendor/ads/performance/*', () => ok(performance)],
  ['GET', '/vendor/liquidation/batches', (_p, q) => list(batches.filter((b) => has(q, 'tier', b.tier)))],
  ['GET', '/vendor/liquidation/ladder', () => ok(ladder)],
  ['GET', '/vendor/liquidation/programmes', (_p, q) => list(programmes.filter((p) => has(q, 'state', p.state)))],
  ['GET', '/vendor/liquidation/programmes/*', ([id]) => ok({ ...(programmes.find((p) => p.programmeId === id) ?? programmes[0]), batches: [{ batch: 'LMP-2609-C', item: ITEMS[1].name, units: 86 }], discountPct: 20, territories: ['Eluru'], approver: 'Category Manager', note: null })],
  ['POST', '/vendor/liquidation/simulate', (_p, _q, b) => ok({ ...simulation, insideGuardrail: !(b?.discountPct > 25) })],
  ['GET', '/vendor/liquidation/combos/suggestions', () => ok([{ suggestionId: 'CS1', slow: { batchId: 'B3', item: ITEMS[4].name, pack: ITEMS[4].pack, daysToExpiry: 52, price: ITEMS[4].price }, fast: { sku: ITEMS[3].sku, item: ITEMS[3].name, pack: ITEMS[3].pack, offtakePerWeek: 32, price: ITEMS[3].price } }, { suggestionId: 'CS2', slow: { batchId: 'B1', item: ITEMS[1].name, pack: ITEMS[1].pack, daysToExpiry: 28, price: ITEMS[1].price }, fast: { sku: ITEMS[0].sku, item: ITEMS[0].name, pack: ITEMS[0].pack, offtakePerWeek: 41, price: ITEMS[0].price } }])],
  ['POST', '/vendor/liquidation/territory-events/pool-preview', () => ok({ rows: [{ batchId: 'B1', item: ITEMS[1].name, batch: 'LMP-2609-C', units: 86, valueAtEventPrice: '130032.00' }, { batchId: 'B3', item: ITEMS[4].name, batch: 'CAL-2607-B', units: 52, valueAtEventPrice: '49088.00' }], totalValue: '179120.00', vendorFundedCost: '22400.00' })],
  ['GET', '/vendor/liquidation/year-end-calendar', () => ok([['YE1', 'December 2026', 'CALENDAR', -4, 12, 'BOOKED', -30], ['YE2', 'March 2027', 'FISCAL', 80, 102, 'OPEN', 50], ['YE3', 'December 2027', 'CALENDAR', 350, 377, 'OPEN', 320]].map(([periodId, label, kind, from, to, state, planBy]) => ({ periodId, label, kind, from: day(from), to: day(to), state, planBy: day(planBy), flaggedStockValue: '64000.00', skus: ITEMS.slice(3).map((i) => ({ sku: i.sku, item: i.name, pack: i.pack, units: 60, stackingCapPct: 30 })) })))],
  ['GET', '/vendor/liquidation/day180-decisions', () => list(lots)],
  ['GET', '/vendor/liquidation/day180-decisions/*', ([id]) => ok({ ...(lots.find((l) => l.lotId === id) ?? lots[0]), options: [{ choice: 'RETURN', fee: null, detail: 'Return freight' }, { choice: 'EXTEND', fee: '0.00', detail: 'Storage after the grace period' }, { choice: 'DESTROY', fee: null, detail: 'Destruction fee' }], storagePerDay: '36.00', documents: [doc180('RETURN_PROPOSAL'), doc180('DEBIT_NOTE'), doc180('EWAY_BILL')], reason: null, documentNo: null })],
  ['GET', '/vendor/liquidation/report', () => ok({ unitsCleared: 412, valueCleared: '486200.00', realisedDiscountPct: 17.5, writeOffAvoided: '212400.00', fees: '24300.00', byTool: [['FLASH_SALE', 248000], ['COMBO', 121000], ['BXGY', 71200], ['TERRITORY_EVENT', 46000]].map(([tool, v]) => ({ tool, value: `${v}.00` })), feeRows: [{ type: 'Clearance fee', amount: '19300.00' }, { type: 'Event banner', amount: '5000.00' }] })],
  ['POST', '/vendor/leads/*/assisted-orders', (_p, _q, b) => ok({ assistedOrderId: 'AO1', quantity: b.quantity, unitPrice: '2080.00', total: `${2080 * b.quantity}.00`, rxCovered: true, rxNote: 'No prescription needed', node: NODES[0].name, deliveryWindow: 'Tomorrow, 9 am to 1 pm' })],
  ['GET', '/vendor/leads/funnel', () => ok({ stages: [['New', 64], ['Acknowledged', 58], ['Called', 49], ['Converted', 21]].map(([label, value]) => ({ label, value })), reps: REPS.map(([repId, rep], i) => ({ repId, rep, leads: 26 - i * 5, ackInSla: 24 - i * 5, converted: 9 - i * 2, slaRate: 0.92 - i * 0.04 })), dispositions: [['CONVERTED', 0.33], ['FOLLOW_UP_BOOKED', 0.27], ['PRICE_OBJECTION', 0.16], ['NEEDS_SAMPLE', 0.12], ['NOT_REACHABLE', 0.12]].map(([disposition, share]) => ({ disposition, share })), callTypes: [{ type: 'VOICE', count: 38 }, { type: 'VIDEO', count: 6 }, { type: 'FARM_VISIT', count: 5 }] })],
  ['GET', '/vendor/leads/disputes', () => list([{ disputeId: 'DP1', leadNo: 'LD-2612-0160', reason: 'Duplicate lead', status: 'UNDER_REVIEW', raisedAt: at(-3) }, { disputeId: 'DP2', leadNo: 'LD-2611-0911', reason: 'Wrong product', status: 'ACCEPTED', raisedAt: at(-18) }])],
  ['GET', '/vendor/leads/digest', () => ok({ enabled: true })],
  ['GET', '/vendor/leads', (_p, q) => list(leads.filter((l) => has(q, 'repId', l.repId)))],
  ['GET', '/vendor/leads/*', ([id]) => ok(leadDetail(id))],
];
const compiled = ROUTES.map(([method, path, fn]) => [method, new RegExp(`^/v1${path.replaceAll('*', '([^/]+)')}$`), fn]);

/** The sample answer of one call, or null when there is none (capture.mjs then answers 404 and reports it). */
export function answer(method, path, query, body) {
  for (const [m, re, fn] of compiled) {
    const hit = m === method && re.exec(path);
    if (hit) return fn(hit.slice(1).map(decodeURIComponent), query, body);
  }
  return null;
}
