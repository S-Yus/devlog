export const PROJECT_STATUS_VALUES = [
  'planning',
  'ongoing',
  'paused',
  'completed',
  'archived',
] as const;

export const PROJECT_STATUS_OPTIONS = [
  { value: 'planning', label: '計画中' },
  { value: 'ongoing', label: '開発中' },
  { value: 'paused', label: '休止中' },
  { value: 'completed', label: '完了' },
  { value: 'archived', label: '終了' },
] as const;

export const getProjectStatusLabel = (value: string) =>
  PROJECT_STATUS_OPTIONS.find((option) => option.value === value)?.label ?? value;
