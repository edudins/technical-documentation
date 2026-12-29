// The portfolio exists in four languages; "Back to portfolio" returns to the one
// the visitor came from. Without that knowledge the link stays on the default, Latvian.
const PROJECTS = /^\/(?:(?:en|de|ru)\/)?projects\/$/;

// The portfolio's projects page that `referrer` points to, or null.
export function projectsPath(referrer, origin) {
    if (!URL.canParse(referrer)) return null;
    const url = new URL(referrer);
    return url.origin === origin && PROJECTS.test(url.pathname) ? url.pathname : null;
}

if (typeof document !== 'undefined') {
    const path = projectsPath(document.referrer, location.origin);
    const link = document.querySelector('[data-back]');
    if (path) link.href = new URL(path, link.href).href;
}
