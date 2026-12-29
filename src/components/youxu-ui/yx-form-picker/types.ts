import type { WotPickerValue } from '@/utils/wot'

export interface YxFormPickerExpose {
  format: (value?: null | WotPickerValue | WotPickerValue[]) => string
}
