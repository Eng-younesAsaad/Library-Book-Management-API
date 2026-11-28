export interface Book {
  id: number;
  title: string;
  author: string;
  genre: string;
  available: boolean;
}

export interface CreateBookInput {
  title: string;
  author: string;
  genre: string;
  available?: boolean;
}

export interface UpdateBookInput {
  title?: string;
  author?: string;
  genre?: string;
  available?: boolean;
}
