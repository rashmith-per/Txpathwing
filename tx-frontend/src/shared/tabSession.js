/**
 * A sign-in belongs to the tab it was made in. sessionStorage survives reloads
 * of that tab, but a URL pasted into a new tab starts empty and must sign in.
 */
const KEY = "tx_tab_signed_in";

// The value is the account id, which picks that account's own refresh cookie.
export const tabAccount = () => globalThis.sessionStorage?.getItem(KEY) ?? "";
export const hasTabSession = () => Boolean(tabAccount());
export const startTabSession = (accountId) => globalThis.sessionStorage?.setItem(KEY, String(accountId));
export const endTabSession = () => globalThis.sessionStorage?.removeItem(KEY);
