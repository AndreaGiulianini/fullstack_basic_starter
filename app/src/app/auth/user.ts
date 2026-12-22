export interface User {
  id: string;
  email: string;
  emailConfirmed: boolean;
  name: string | null;
  image: string | null;
  createdAt: string;
}

/**
 * The part of a user that its owner can edit
 */
export type UserProfile = Pick<User, 'name' | 'image'>;
