console.info('[SaveToMD] service worker loaded');
chrome.commands.onCommand.addListener((command) => {
  if (command === 'save-post') {
    console.info('[SaveToMD] shortcut fired — handler in Task 26');
  }
});
