/**
 * Shared Rafay Platform API response types (from `api.json` Swagger 2.0 spec).
 * Add new resource interfaces here as more modules are integrated.
 */

export interface RafayListResponse<T> {
  count: number;
  next?: string | null;
  previous?: string | null;
  results: T[];
}

export interface RafayProject {
  id: string;
  name: string;
  description?: string;
}

export interface RafayCluster {
  id: string;
  name: string;
  display_name?: string;
  description?: string;
  status?: string;
  reason?: string;
  cluster_type?: string;
  created_at?: string;
  modified_at?: string;
  provision_status?: string;
  cname?: string;
  gpu_enabled?: boolean;
  gpu_vendor?: string;
  metro?: {
    name?: string;
  };
  project_id?: string;
  nodes?: Array<{
    name?: string;
    private_ip?: string;
    public_ip?: string;
    status?: string;
  }>;
  cluster?: {
    metadata?: {
      labels?: Record<string, string>;
    };
  };
}
