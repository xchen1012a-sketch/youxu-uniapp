import type { WotPickerValue } from '@/utils/wot'

export interface YxSearchPickerExpose {
  format: (value?: null | WotPickerValue | WotPickerValue[]) => string
}
