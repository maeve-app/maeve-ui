/**
 * Application-wide constants
 */

export const APP_NAME = 'Maeve AI';
export const APP_DESCRIPTION = 'Critical legal thinking using Socratic questioning';

export const ROUTES = {
  HOME: '/',
  ABOUT: '/about',
  LEARN: '/learn',
  PROFILE: '/profile',
  SETTINGS: '/settings',
} as const;

export const LEGAL_CATEGORIES = [
  { value: 'constitutional-law', label: 'Constitutional Law' },
  { value: 'contracts', label: 'Contracts' },
  { value: 'torts', label: 'Torts' },
  { value: 'criminal-law', label: 'Criminal Law' },
  { value: 'property', label: 'Property Law' },
  { value: 'civil-procedure', label: 'Civil Procedure' },
  { value: 'evidence', label: 'Evidence' },
  { value: 'other', label: 'Other' },
] as const;

export const DIFFICULTY_LEVELS = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
] as const;
