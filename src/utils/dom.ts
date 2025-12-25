export function waitForBody(): Promise<void> {
  return new Promise((resolve) => {
    if (document.body) return resolve();

    const obs = new MutationObserver(() => {
      if (document.body) {
        obs.disconnect();
        resolve();
      }
    });

    obs.observe(document.documentElement, {
      childList: true,
      subtree: true
    });
  });
};