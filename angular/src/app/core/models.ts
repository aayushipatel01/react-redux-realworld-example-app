export interface User {
  email: string;
  token: string;
  username: string;
  bio?: string | null;
  image?: string | null;
}

export interface UserResponse {
  user: User;
}

export interface Profile {
  username: string;
  bio?: string | null;
  image?: string | null;
  following?: boolean;
}

export interface Article {
  slug: string;
  title: string;
  description: string;
  body: string;
  tagList: string[];
  createdAt: string;
  updatedAt: string;
  favorited: boolean;
  favoritesCount: number;
  author: Profile;
}

export interface ArticleResponse {
  article: Article;
}

export interface Comment {
  id: number;
  body: string;
  createdAt: string;
  updatedAt: string;
  author: Profile;
}

export interface CommentResponse {
  comment: Comment;
}

export interface CommentsResponse {
  comments: Comment[];
}

export interface ErrorResponse {
  errors: { [key: string]: string[] };
}
