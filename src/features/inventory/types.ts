import type { Decimal, IsoDateTime } from '@/api/types';

/* V-08 from warehouse-service (D-79 P7): the vendor's own stock only. */

/** GET /v1/vendor/inventory/nodes (API #16): active / limited FarmX nodes with their zones. */
export interface NodeInfo {
  nodeId: string;
  code: string;
  name: string;
  status: 'OK' | 'DEGRADED';
  zones: { zoneId: string; code: string; name: string }[];
}

/** GET /v1/vendor/inventory/summary (API #73): nodes holding the vendor's stock. */
export interface InventorySummary {
  nodes: { nodeId: string; name: string; units: number; value: Decimal; status: 'OK' | 'DEGRADED'; note: string | null }[];
}

export type BinState = 'GREEN' | 'AMBER' | 'RED' | 'QUARANTINE' | 'EMPTY' | 'OTHER';

/** GET /v1/vendor/inventory/nodes/{nodeId}/zones/{zoneId}/bin-map (API #75). OTHER = no stock of yours (blank). */
export interface BinMap {
  bins: { binId: string; aisle: string; rack: string; shelf: string; code: string; state: BinState; units: number }[];
}

/** GET /v1/vendor/inventory/bins/{binId} (API #76). */
export interface BinDetail {
  binId: string;
  code: string;
  batches: { batch: string; item: string; expiry: string | null; units: number; reserved: number }[];
  scans: { at: IsoDateTime; by: string; units: number; type?: string }[];
  lastScanAt: IsoDateTime | null;
  /** Last scan older than the cycle-count window (30 days). */
  stale: boolean;
}

/** GET /v1/vendor/inventory (API #74). */
export interface InventoryRow {
  rowId: string;
  nodeId: string;
  item: string;
  pack: string | null;
  sku: string | null;
  batch: string;
  expiry: string | null;
  location: string;
  binId: string | null;
  onHand: number;
  reserved: number;
  available: number;
  status: 'AVAILABLE' | 'QUARANTINED' | 'EXPIRED';
}
