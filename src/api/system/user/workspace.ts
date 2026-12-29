import { http } from '@/http/http'

export interface WorkspacePrefs {
  favorites?: string[]
  recent?: string[]
  stars?: number[]
}

const url = '/system/user/profile/workspace'

export function getWorkspace() {
  return http.get<WorkspacePrefs | null>(url, undefined, undefined, { hideErrorToast: true })
}

export function updateWorkspace(data: WorkspacePrefs) {
  return http.put<boolean>(url, data, undefined, undefined, { hideErrorToast: true })
}
