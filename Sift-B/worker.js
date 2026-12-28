importScripts("model.js", "releases.js");
chrome.action.onClicked.addListener(async () => {
  const {preferences} = await chrome.storage.local.get("preferences");
  chrome.tabs.create({url: SiftModel.link(SiftModel.normalise(preferences))});
});

// Coalesce simultaneous requests when more than one feed tab is open.
let checking;
chrome.runtime.onMessage.addListener((message, sender, respond) => {
  if (message !== 'check-release' || sender.id !== chrome.runtime.id) return;
  checking ??= SiftReleases.check(chrome.storage.local).finally(() => { checking = null; });
  checking.then(() => respond(true), () => respond(false));
  return true;
});
