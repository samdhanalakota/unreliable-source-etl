// Raw data from chaos server
export interface RawDataRow {
  id: string | number;
  name: string;
  currency: string | null;
  price: number | string;
  website: string | null;
  last_updated: string;
  category?: string;
  commission_rate?: number;
  status?: string | number;
  contact_email?: string;
  tags?: string[] | string;
  country_code?: string;
  created_at?: string;
  provider_metadata: {
    node_id: string;
    checksum: string;
  };
}

// Normalized data after transformation
export interface CleanDataRow {
  id: string;
  name: string;
  currency: string;
  price: number;
  website: string | null;
  last_updated: Date;
  category: string | null;
  commission_rate: number | null;
  status: 'active' | 'inactive' | 'suspended' | null;
  contact_email: string | null;
  tags: string[];
  country_code: string | null;
  created_at: Date | null;
  provider_metadata: {
    node_id: string;
    checksum: string;
  };
}

// Chaos server response structure
export interface ChaosResponse {
  metadata: {
    total: number;
    page: number;
    has_more: boolean;
  };
  data: RawDataRow[];
}

export interface FetchResult {
  records: RawDataRow[];
  hasMore: boolean | null;
}