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

export interface NewUser {
  name: string;
  email: string;
  password: string;
}

export interface Credentials {
  email: string;
  password: string;
  rememberMe: boolean;
  /**
   * For the users who have enabled the two-factor authentication
   */
  code: string;
}
