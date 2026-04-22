export interface IgPost {
  id: string;
  username: string;
  caption: string | null;
  mediaUrl: string;
  mediaType: "image" | "video" | "carousel";
  likeCount: number;
  commentCount: number;
  timestamp: string;
  url: string;
}

export interface IgComment {
  id: string;
  username: string;
  text: string;
  likeCount: number;
  timestamp: string;
}

export interface IgUser {
  username: string;
  fullName: string | null;
  bio: string | null;
  followerCount: number;
  followingCount: number;
  postCount: number;
  isPrivate: boolean;
  isVerified: boolean;
  profilePicUrl: string;
}

export interface IgDmConversation {
  username: string;
  lastMessage: string;
  timestamp: string;
}

export interface IgDmMessage {
  id: string;
  sender: string;
  text: string;
  timestamp: string;
}

export interface IgSearchResult {
  type: "user" | "hashtag";
  username?: string;
  name?: string;
  hashtag?: string;
  postCount?: number;
}

export interface IgFeedOptions {
  limit?: number;
}

export interface IgPostCreateOptions {
  mediaPath: string;
  caption?: string;
}

export interface IgCliConfig {
  headed: boolean;
  pretty: boolean;
  delay: number;
}
