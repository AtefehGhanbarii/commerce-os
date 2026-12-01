export interface Address {
  id: number;
  userId: number;
  title: string;
  recipientName: string;
  phone: string;
  province: string;
  city: string;
  postalCode: string;
  address: string;
  plaque: string | null;
  unit: string | null;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AddressInput {
  title: string;
  recipientName: string;
  phone: string;
  province: string;
  city: string;
  postalCode: string;
  address: string;
  plaque?: string;
  unit?: string;
  isDefault?: boolean;
}

export type UpdateAddressInput = Partial<AddressInput>;

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface DeleteAddressResult {
  deletedAddressId: number;
  newDefaultAddress: Address | null;
}
