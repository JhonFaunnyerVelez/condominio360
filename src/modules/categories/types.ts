import { Timestamp } from 'firebase/firestore';

export interface Category {
  id: string;
  name: string;
  description?: string;
  active: boolean;
  order?: number;
  color?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface CategoryFormData {
  name: string;
  description?: string;
  active: boolean;
  order?: number;
  color?: string;
}
