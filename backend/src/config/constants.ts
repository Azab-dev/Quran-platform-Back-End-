export const CONSTANTS = {
  // Roles
  ROLES: {
    STUDENT: 'student',
    ADMIN: 'admin'
  },

  // Transaction Types
  TRANSACTION_TYPES: {
    PURCHASE: 'purchase',
    AUCTION_WIN: 'auction_win',
    POINTS_AWARD: 'points_award',
    POINTS_DEDUCT: 'points_deduct',
    REFUND: 'refund'
  },

  // Auction Status
  AUCTION_STATUS: {
    UPCOMING: 'upcoming',
    ACTIVE: 'active',
    ENDED: 'ended',
    CANCELLED: 'cancelled'
  },

  // Competition Status
  COMPETITION_STATUS: {
    UPCOMING: 'upcoming',
    REGISTRATION_OPEN: 'registration_open',
    ACTIVE: 'active',
    COMPLETED: 'completed',
    CANCELLED: 'cancelled'
  },

  // Competition Types
  COMPETITION_TYPES: {
    MEMORIZATION: 'memorization',
    RECITATION: 'recitation',
    TAJWEED: 'tajweed',
    OTHER: 'other'
  },

  // Pagination
  DEFAULT_PAGE_SIZE: 10,
  MAX_PAGE_SIZE: 100
};

export default CONSTANTS;