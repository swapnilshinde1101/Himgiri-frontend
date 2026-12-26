import 'axios';

declare module 'axios' {
  export interface AxiosRequestConfig {
    skipGlobalToast?: boolean;
    skipAuthRefresh?: boolean;
    skipTenantHeader?: boolean;
    _retriedAfterRefresh?: boolean;
  }
}
