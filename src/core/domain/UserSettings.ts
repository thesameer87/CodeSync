export interface GitHubSettings {
  token: string;
  repository: string;
}

export interface AISettings {
  enabled: boolean;
  provider: 'gemini' | 'openai';
  token: string;
}

export interface NotificationSettings {
  onSuccess: boolean;
  onFailure: boolean;
}

export interface UserSettings {
  github: GitHubSettings;
  ai: AISettings;
  notifications: NotificationSettings;
}
