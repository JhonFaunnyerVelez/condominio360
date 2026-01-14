import { Timestamp } from 'firebase/firestore';

export interface ProductImage {
  url: string;
  path: string;
  isPrimary: boolean;
  order: number;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  active: boolean;
  categoryIds: string[];
  images: ProductImage[];
  technicalSheet?: {
    url: string;
    path: string;
  };
  createdAt: Timestamp;
  updatedAt: Timestamp;
  searchKeywords?: string[];
}

export interface ProductFormData {
  name: string;
  description: string;
  price: number;
  active: boolean;
  categoryIds: string[];
  imageFiles?: File[];
  deletedImagePaths?: string[];
  technicalSheetFile?: File;
  deleteTechnicalSheet?: boolean;
  searchKeywords: string[];
}

export interface ProductFilters {
  searchText: string;
  active: boolean | null;
  categoryIds: string[];
}
