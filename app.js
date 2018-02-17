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
    if (!widgetState.city || !widgetState.apiKey) {
      dom.result.html('<div class="alert alert-warning">need city + key</div>');
      return;
    }
    showLoading();
    fetchWeather();
  }

  function showLoading() {
    dom.result.html('<div class="alert alert-info">loading...</div>');
  }

  function fetchWeather() {
    console.log('should call api', widgetState);
  }

  function renderResult(data) {
    dom.result.html('<pre class="small">'+ JSON.stringify(data, null, 2) +'</pre>');
  }

  function init () {
    cacheDom();
    bindEvents();
    dom.result.html('<p class="text-muted small">Type city first</p>');
    console.log('widget starting??', widgetState);
  }

  $(init);
})();
