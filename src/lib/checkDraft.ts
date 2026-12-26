const key = 'waiwai.check.inquiry.v1';

// Only the editable, non-financial summary crosses into a consultation form.
export function setCheckDraft(message?: string) {
  try {
    if (message) sessionStorage.setItem(key, message);
    else sessionStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}
export function checkDraft() {
  try {
    return sessionStorage.getItem(key)?.slice(0, 500);
  } catch {
    return null;
  }
}
