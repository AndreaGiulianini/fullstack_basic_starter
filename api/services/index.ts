// =============================================================================
// SERVICES INDEX - DIRECT ACCESS PATTERN
// Centralized exports for all service functionality
// =============================================================================

// User service functions
export {
  createUser,
  deleteUser,
  findAllUsers,
  findUserByEmail,
  findUserById,
  updateUser,
  userExists
} from './userService.ts'
