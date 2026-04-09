export const PERMISSIONS = {
  // Users
  VIEW_USERS: 'view_users',
  MANAGE_USERS: 'manage_users',
  DELETE_USERS: 'delete_users',
  
  // Products
  VIEW_PRODUCTS: 'view_products',
  CREATE_PRODUCTS: 'create_products',
  UPDATE_PRODUCTS: 'update_products',
  DELETE_PRODUCTS: 'delete_products',
  
  // Points
  AWARD_POINTS: 'award_points',
  DEDUCT_POINTS: 'deduct_points',
  
  // Auctions
  CREATE_AUCTIONS: 'create_auctions',
  END_AUCTIONS: 'end_auctions',
  
  // Competitions
  CREATE_COMPETITIONS: 'create_competitions',
  MANAGE_COMPETITIONS: 'manage_competitions',
  
  // Store
  MANAGE_STORE: 'manage_store',
  REFUND_PURCHASES: 'refund_purchases',
};

export const ROLE_PERMISSIONS = {
  student: [
    PERMISSIONS.VIEW_PRODUCTS,
  ],
  
  teacher: [
    PERMISSIONS.VIEW_PRODUCTS,
    PERMISSIONS.VIEW_USERS,
    PERMISSIONS.CREATE_COMPETITIONS,
    PERMISSIONS.MANAGE_COMPETITIONS,
  ],
  
  moderator: [
    PERMISSIONS.VIEW_PRODUCTS,
    PERMISSIONS.CREATE_PRODUCTS,
    PERMISSIONS.UPDATE_PRODUCTS,
    PERMISSIONS.VIEW_USERS,
    PERMISSIONS.MANAGE_STORE,
  ],
  
  admin: [
    PERMISSIONS.VIEW_USERS,
    PERMISSIONS.MANAGE_USERS,
    PERMISSIONS.CREATE_PRODUCTS,
    PERMISSIONS.UPDATE_PRODUCTS,
    PERMISSIONS.DELETE_PRODUCTS,
    PERMISSIONS.AWARD_POINTS,
    PERMISSIONS.DEDUCT_POINTS,
    PERMISSIONS.CREATE_AUCTIONS,
    PERMISSIONS.END_AUCTIONS,
    PERMISSIONS.CREATE_COMPETITIONS,
    PERMISSIONS.MANAGE_COMPETITIONS,
    PERMISSIONS.MANAGE_STORE,
    PERMISSIONS.REFUND_PURCHASES,
  ],
  
  superadmin: Object.values(PERMISSIONS),  // كل الصلاحيات
};

export const hasPermission = (role: string, permission: string): boolean => {
  const permissions = ROLE_PERMISSIONS[role as keyof typeof ROLE_PERMISSIONS] || [];
  return permissions.includes(permission);
};