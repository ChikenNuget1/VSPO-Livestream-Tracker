browser.action.onClicked.addListener(function() {
  browser.tabs.create({url: 'index.html'});
});
