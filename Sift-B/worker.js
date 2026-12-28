importScripts("model.js");
chrome.action.onClicked.addListener(async () => {
  const {preferences} = await chrome.storage.local.get("preferences");
  chrome.tabs.create({url: SiftModel.link(SiftModel.normalise(preferences))});
});
