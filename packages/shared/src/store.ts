export interface StoreDTO {
  id: string;
  ownerId: string;
  name: string;
  slug: string;
  description?: string | null;
  logoUrl?: string | null;
  currency: string;
  createdAt: string;
  updatedAt: string;
  activeDomain?: string | null;
}

export interface StoreOnboardingInput {
  name: string;
  slug: string;
  description?: string;
  themeId?: string;
  currency?: string;
}

export interface UserDTO {
  id: string;
  email: string;
  name?: string | null;
  createdAt: string;
}
