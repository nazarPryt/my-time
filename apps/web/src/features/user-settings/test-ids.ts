export const USER_SETTINGS_TEST_IDS = {
	timeZone: 'user-settings-time-zone',
	timeZoneMode: (mode: string) => `user-settings-time-zone-mode-${mode}`,
	timeZonePicker: 'user-settings-time-zone-picker',
	timeZoneOption: (name: string) => `user-settings-time-zone-option-${name}`,
	timeZoneSaveError: 'user-settings-time-zone-save-error',
	timeZoneSuggestion: 'user-settings-time-zone-suggestion',
	timeZoneSuggestionSwitch: 'user-settings-time-zone-suggestion-switch',
	timeZoneSuggestionDismiss: 'user-settings-time-zone-suggestion-dismiss',
} as const
