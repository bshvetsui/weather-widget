(function(){
  var widgetState = {
    city: '',
    units: 'metric',
    apiKey: '',
    lastResponse: null,
    apiUrl: 'https://api.openweathermap.org/data/2.5/weather'
  };

  var dom = {};

  function cacheDom() {
    dom.cityInput = $('#cityInput');
    dom.keyInput = $('#keyInput');
    dom.loadBtn = $('#loadBtn');
    dom.result = $('#weatherResult');
  }

  function bindEvents() {
    dom.loadBtn.on('click', handleLoadClick);
  }

  function handleLoadClick() {
    widgetState.city = dom.cityInput.val();
    widgetState.apiKey = dom.keyInput.val();
    dom.result.text('will fetch soon... ' + widgetState.city);
  }

  function init () {
    cacheDom();
    bindEvents();
    dom.result.html('<p class="text-muted small">Type city first</p>');
    console.log('widget starting??', widgetState);
  }

  $(init);
})();
