// Organization-related type definitions

export interface Permission {
  _id: string;
  name: string;
  key: string;
  description?: string;
  resource: string;
  action: string;
}

export interface RoleTemplate {
  _id: string;
  templateName: string;
  description: string;
  permissions: (string | Permission)[];
  category: 'operations' | 'finance' | 'support' | 'management' | 'admin' | 'custom';
  isActive: boolean;
  employeeCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Staff {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  department?: string;
  role: 'staff' | 'operations' | 'admin' | 'internal' | 'super-admin';
  roleTemplate?: RoleTemplate | string;
  permissions: (string | Permission)[];
  status: 'active' | 'inactive' | 'blocked';
  branch?: string;
  createdAt: string;
  updatedAt: string;
}

export interface MasterData {
  _id: string;
  category:
    | 'truck-type'
    | 'material-type'
    | 'charge-type'
    | 'body-type'
    | 'document-type'
    | 'location'
    | 'lane'
    | 'supplier'
    | 'cost-center';
  key: string;
  displayName: string;
  description?: string;
  imageUrl?: string;
  metadata?: Record<string, unknown>;
  displayOrder: number;
  isActive: boolean;
  usageCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Account {
  _id: string;
  accountNumber: string;
  ifscCode: string;
  accountHolderName: string;
  bankName: string;
  branchName: string;
  accountType: 'savings' | 'current' | 'od';
  isPrimary: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface OrgAddress {
  _id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  country?: string;
  gstin?: string;
  pan?: string;
  series?: string;
  accountNo?: string;
  isPrimary: boolean;
  isActive: boolean;
}

export type DeletionPolicyResource =
  | 'driver'
  | 'vehicle'
  | 'customer'
  | 'staff'
  | 'branch'
  | 'supplier'
  | 'master-data'
  | 'account'
  | 'route'
  | 'document';

export interface DeletionPolicy {
  requireApprovalFor: DeletionPolicyResource[];
}

export interface OrganizationSettings {
  _id: string;
  companyName: string;
  gstNumber?: string;
  panNumber?: string;
  bookingSeriesPrefix: string;
  podMandatory: boolean;
  advancePaymentPercentage: number;
  deletionPolicy?: DeletionPolicy;
  updatedAt: string;
  updatedBy?: string;
  // Master Tab Settings
  noPodAttached?: boolean;
  noPodMarket?: boolean;
  serviceChargesEnabled?: boolean;
  partnerCode?: string;
  eximEnabled?: boolean;
  customerBudgetLimitEnabled?: boolean;
  additionPointCharge?: number;
  bmAccess?: 'none' | 'read' | 'full';
  paymentMamul?: 'none' | 'custom' | 'slab';
  documentsMandatory?: boolean;
  documentsMandatoryFor?: string[];
  deleteTripTimeRoles?: string[];
  processSupplierAdvance?: boolean;
  tripConfirmationEnabled?: boolean;
  lrMandatory?: { lrNo: boolean; lrImage: boolean; ewayBill: boolean };
  lrMandatoryFields?: string[];
  supplierAdvanceEditMode?: 'price' | 'percent';
  deleteTripRoles?: string[];
  deleteLrRoles?: string[];
  kycDocsMandatoryEnabled?: boolean;
  kycDocsMandatoryFor?: string[];
  taxSettings?: {
    gstEnabled?: boolean;
    cgstRate?: number;
    sgstRate?: number;
    igstRate?: number;
  };
}

export interface Branch {
  _id: string;
  branchCode: string;
  branchName: string;
  assignedCities: string[];
  region: string;
  branchManager?: Staff | string;
  trafficCoordinator?: Staff | string;
  employees: (Staff | string)[];
  vehicles: string[];
  metrics: {
    bookingsCount: number;
    revenue: number;
    completionRate: number;
  };
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface FieldPermission {
  _id: string;
  resource: string; // e.g., 'booking', 'customer', 'payment'
  field: string; // e.g., 'price', 'creditLimit', 'refund'
  action: 'read' | 'write' | 'update';
  permissionKey: string; // e.g., 'booking.update.price'
  description: string;
  category: string;
  isActive: boolean;
}

// Filter types
export interface StaffFilters {
  search?: string;
  department?: string;
  roleTemplate?: string;
  status?: string;
  branch?: string;
}

export interface MasterDataFilters {
  category?: string;
  isActive?: boolean;
  search?: string;
}

export interface DeleteRequest {
  _id: string;
  resource: DeletionPolicyResource;
  resourceId: string;
  resourceModel: string;
  resourceSnapshot: Record<string, unknown>;
  requestedBy: { _id: string; name: string; email: string; role: string } | string;
  reason?: string;
  status: 'pending' | 'approved' | 'rejected';
  approvedBy?: { _id: string; name: string; email: string } | string;
  approvedAt?: string;
  rejectionReason?: string;
  expiresAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface DeleteRequestPagination {
  items: DeleteRequest[];
  pagination: { page: number; limit: number; total: number; pages: number };
}

export interface BranchFilters {
  region?: string;
  isActive?: boolean;
  search?: string;
}

// Form data types
export interface CreateStaffData {
  name: string;
  email: string;
  phone?: string;
  department?: string;
  roleTemplate?: string;
  permissions?: string[];
  password: string;
}

export interface UpdateStaffData {
  name?: string;
  email?: string;
  phone?: string;
  department?: string;
  roleTemplate?: string;
  permissions?: string[];
  status?: 'active' | 'inactive' | 'blocked';
  isActive?: boolean;
  branch?: string;
}

export interface CreateRoleTemplateData {
  templateName: string;
  description: string;
  permissions: string[];
  category: RoleTemplate['category'];
}

export interface CreateMasterDataData {
  category: string;
  key: string;
  displayName: string;
  description?: string;
  metadata?: Record<string, unknown>;
}

export interface CreateAccountData {
  accountNumber: string;
  ifscCode: string;
  accountHolderName: string;
  bankName: string;
  branchName: string;
  accountType: 'savings' | 'current';
  isPrimary?: boolean;
}

export interface CreateBranchData {
  branchCode: string;
  branchName: string;
  assignedCities: string[];
  region: string;
  branchManager?: string;
}

export interface City {
  name: string;
  state?: string;
}

export interface AgentContact {
  _id: string;
  state: string;
  phone: string;
  isActive: boolean;
  updatedAt?: string;
}

export interface VehicleRateUser {
  _id: string;
  phone: string;
  email: string;
}

export interface VehicleRate {
  truckType: string;
  displayName: string;
  description?: string;
  imageUrl?: string;
  displayOrder: number;
  masterDataActive: boolean;
  ratePerKm: number | null;
  /** ₹ floor: a trip is billed at distance x rate, but never less than this. */
  minimumFare: number | null;
  isActive: boolean;
  updatedBy: VehicleRateUser | null;
  updatedAt: string | null;
}

export interface UpsertVehicleRate {
  truckType: string;
  ratePerKm: number;
  minimumFare: number;
  isActive: boolean;
  createdBy: VehicleRateUser | null;
  updatedBy: VehicleRateUser | null;
  createdAt: string | null;
  updatedAt: string | null;
}
