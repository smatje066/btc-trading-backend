export interface UserSettings {
  tradeType: 'LONG' | 'SHORT' | 'BOTH';
  riskRewardRatio: number;
  notificationsEnabled: boolean;
}

const defaultSettings: UserSettings = {
  tradeType: 'BOTH',
  riskRewardRatio: 3,
  notificationsEnabled: true,
};

// In-memory storage (replace with database in production)
let userSettings: UserSettings = { ...defaultSettings };

export function getSettings(): UserSettings {
  return { ...userSettings };
}

export function updateSettings(settings: Partial<UserSettings>): UserSettings {
  userSettings = { ...userSettings, ...settings };
  return userSettings;
}

export function resetSettings(): UserSettings {
  userSettings = { ...defaultSettings };
  return userSettings;
}
