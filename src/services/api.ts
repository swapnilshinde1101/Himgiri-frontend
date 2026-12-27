import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store/authStore';
import { useTenantStore } from '../store/tenantStore';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'https://localhost:62313/api',
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
});

// Attach JWT token and tenant context headers automatically
api.interceptors.request.use((config) => {
  const { token, user } = useAuthStore.getState();
  const skipTenantHeader = config.skipTenantHeader;

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
    // Cross-check header — backend validates this matches the signed JWT org_id claim
    if (!skipTenantHeader && user?.activeOrganizationId) {
      config.headers['X-Organization-Id'] = user.activeOrganizationId;
    }
  }

  // Public storefront resolution hint (dual routing: subdomain or /s/:slug)
  const storefrontSlug = useTenantStore.getState().storefrontSlug;
  if (!skipTenantHeader && storefrontSlug && !config.headers['X-Tenant-Slug']) {
    config.headers['X-Tenant-Slug'] = storefrontSlug;
  }

  return config;
});

let isForceLoggingOut = false;

function forceLogoutToLogin() {
  useAuthStore.getState().logout();

  const { pathname } = window.location;
  const isProtectedArea = pathname.startsWith('/admin') || pathname.startsWith('/platform');
  const isAlreadyOnLogin = pathname === '/admin/login';

  if (isProtectedArea && !isAlreadyOnLogin && !isForceLoggingOut) {
    isForceLoggingOut = true;
    toast.error('Session expired. Please login again.');
    setTimeout(() => {
      window.location.href = '/admin/login';
    }, 1500);
  }
}

// Access tokens are short-lived (15 min) by design — this makes that invisible to the
// user by silently exchanging the refresh token for a new pair on the first 401 and
// retrying the original request, instead of forcing a re-login every 15 minutes.
// A single in-flight refresh is shared across any requests that 401 concurrently,
// rather than each one triggering its own refresh call.
let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  if (!useAuthStore.getState().user) {
    return null;
  }

  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        // Lazy import avoids a circular dependency (authService imports this module).
        const { authService } = await import('./authService');
        const result = await authService.refresh();
        useAuthStore.getState().updateTokens(result.token, result.expiresAt);
        return result.token;
      } catch {
        return null;
      } finally {
        refreshPromise = null;
      }
    })();
  }

  return refreshPromise;
}

// Professional Response Interceptor
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status;
    const originalRequest = error.config;

    // Attempt a silent refresh-and-retry BEFORE the skipGlobalToast short-circuit below —
    // this must be reachable independent of that flag (which login/refresh/logout also
    // set, for the unrelated reason of suppressing their own toasts). skipAuthRefresh is
    // the actual, dedicated guard against a nested refresh attempting to refresh itself.
    if (status === 401 && originalRequest && !originalRequest._retriedAfterRefresh && !originalRequest.skipAuthRefresh) {
      originalRequest._retriedAfterRefresh = true;
      const newToken = await refreshAccessToken();
      if (newToken) {
        originalRequest.headers = originalRequest.headers ?? {};
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      }
    }

    // If the request explicitly requests to skip the global toast error, skip it
    if (error.config?.skipGlobalToast) {
      return Promise.reject(error);
    }

    const data = error.response?.data;
    let message = data?.message;

    // If message is missing, inspect standard validation errors dictionary or ProblemDetails title
    if (!message && data?.errors && typeof data.errors === 'object') {
      const firstKey = Object.keys(data.errors)[0];
      const errorVal = data.errors[firstKey];
      message = Array.isArray(errorVal) ? errorVal[0] : String(errorVal);
    } else if (!message && data?.title) {
      message = data.title;
    }
    message = message || 'Something went wrong';

    switch (status) {
      case 401:
        // Either the refresh attempt above failed, this request already retried once,
        // or it was excluded from refreshing entirely — the session is genuinely over.
        forceLogoutToLogin();
        break;

      case 403:
        // Forbidden — no access to this specific resource
        toast.error('Access denied. You do not have permission for this action.');
        break;

      case 400:
      case 404:
      case 409:
      case 422:
        // Client-side and business logic errors
        toast.error(message);
        break;

      case 429: {
        // Transient, self-resolving — the backend's OnRejected handler already supplies a
        // friendly `message`; only build our own if an older deployment returns an empty body.
        if (message !== 'Something went wrong') {
          toast.error(message);
        } else {
          const retryAfterSeconds = Number(error.response?.headers?.['retry-after']);
          toast.error(
            Number.isFinite(retryAfterSeconds) && retryAfterSeconds > 0
              ? `You're doing that too quickly. Please wait ${retryAfterSeconds}s and try again.`
              : "You're doing that too quickly. Please wait a moment and try again."
          );
        }
        break;
      }

      case 500:
        // Server Error — include Trace ID if available for diagnostic reference
        const errorId = data?.appError;
        const serverMsg = errorId && errorId.length > 5
          ? `Server error (Ref: ${errorId}). Please contact support.`
          : (message !== 'Something went wrong' ? message : 'Server error. Please try again later.');
        toast.error(serverMsg);
        break;

      default:
        // Network or unknown error (Backend is disconnected or transient offline)
        if (!error.response) {
            toast.error('Network connection issue. Please check your internet connection.');
        } else {
            toast.error(message);
        }
        break;
    }

    return Promise.reject(error);
  }
);

export default api;
