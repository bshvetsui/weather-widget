(function(){
  var widgetState = {
    city: '',
    units: 'metric',
    apiKey: '',
    lastResponse: null,
    apiUrl: 'https://api.openweathermap.org/data/2.5/weather',
    historyList: [],
    isBusy: false,
    requestStartedAt: null
  };
  var PREFS_KEY = 'ww:prefs:v1';

  var dom = {};

  function cacheDom() {
    dom.cityInput = $('#cityInput');
    dom.keyInput = $('#keyInput');
    dom.loadBtn = $('#loadBtn');
    dom.demoBtn = $('#demoBtn');
    dom.result = $('#weatherResult');
    dom.historyList = $('#historyList');
    dom.lastUpdate = $('#lastUpdate');
    dom.quickCityList = $('#quickCityList');
    dom.statusBar = $('#statusBar');
    dom.unitToggle = $('#unitToggle');
    dom.clearHistoryBtn = $('#clearHistoryBtn');
  }

  function bindEvents() {
    dom.loadBtn.on('click', handleLoadClick);
    dom.demoBtn.on('click', handleDemoClick);
    dom.cityInput.on('keypress', handleKeyPress);
    dom.keyInput.on('keypress', handleKeyPress);
    dom.cityInput.on('input', handleInputChange);
    dom.keyInput.on('input', handleInputChange);
    dom.quickCityList.on('click', '.quick-city-btn', handleQuickCityClick);
    dom.unitToggle.on('click', '.unit-btn', handleUnitToggle);
    dom.historyList.on('click', '.history-btn', handleHistoryClick);
    dom.clearHistoryBtn.on('click', handleClearHistory);
  }

  function handleLoadClick() {
    if (widgetState.isBusy) {
      return;
    }
    pullFormValues();
    if (!validateForm()) {
      return;
    }
    showLoading();
    fetchWeather();
  }

  function handleKeyPress(evt) {
    if (evt.which === 13) {
      evt.preventDefault();
      handleLoadClick();
    }
  }

  function handleInputChange(evt) {
    var input = $(evt.currentTarget);
    var value = (input.val() || '').trim();
    if (value && input.hasClass('is-invalid')) {
      input.removeClass('is-invalid');
    }
  }

  function handleQuickCityClick(evt) {
    evt.preventDefault();
    if (widgetState.isBusy) {
      return;
    }
    var button = $(evt.currentTarget);
    var city = button.data('city');
    if (!city) {
      return;
    }
    dom.cityInput.val(city);
    dom.cityInput.removeClass('is-invalid');
    widgetState.city = city;
    dom.cityInput.trigger('focus');
  }

  function handleUnitToggle(evt) {
    evt.preventDefault();
    var button = $(evt.currentTarget);
    var unit = button.data('unit');
    if (!unit || unit === widgetState.units) {
      return;
    }
    widgetState.units = unit;
    syncUnitButtons();
    var label = formatUnitLabel(unit);
    var cityReady = (dom.cityInput.val() || '').trim();
    var keyReady = (dom.keyInput.val() || '').trim();
    if (!widgetState.isBusy && cityReady && keyReady) {
      setStatus('Units switched to ' + label + '. Refreshing weather...');
      handleLoadClick();
    } else {
      setStatus('Units switched to ' + label + '. Ready for next request.');
    }
  }

  function handleHistoryClick(evt) {
    evt.preventDefault();
    if (widgetState.isBusy) {
      return;
    }
    var button = $(evt.currentTarget);
    var city = button.data('city');
    var unit = button.data('unit');
    if (city) {
      dom.cityInput.val(city);
      dom.cityInput.removeClass('is-invalid');
      widgetState.city = city;
    }
    if (unit && (unit === 'metric' || unit === 'imperial') && unit !== widgetState.units) {
      widgetState.units = unit;
      syncUnitButtons();
    }
    dom.cityInput.trigger('focus');
    var keyReady = (dom.keyInput.val() || '').trim();
    if (city && keyReady) {
      setStatus('Reloading ' + city + ' from history...');
      handleLoadClick();
    } else if (city) {
      setStatus('Loaded ' + city + ' from history. Add API key to fetch.');
    }
  }

  function handleClearHistory(evt) {
    evt.preventDefault();
    if (!widgetState.historyList.length) {
      setStatus('History already empty.');
      return;
    }
    widgetState.historyList = [];
    renderHistory();
    setStatus('History cleared.');
  }

  function showLoading() {
    startRequestTimer();
    dom.result.html('<div class="alert alert-info">loading...</div>');
    setUpdatedText('waiting for response...');
    setStatus('Requesting weather for ' + (widgetState.city || 'city') + '...');
    setBusy(true);
  }

  function pullFormValues() {
    widgetState.city = normalizeInput(dom.cityInput);
    widgetState.apiKey = normalizeInput(dom.keyInput);
  }

  function validateForm() {
    var missing = [];
    var hasCity = !!widgetState.city;
    var hasKey = !!widgetState.apiKey;
    if (!hasCity) {
      missing.push('city name');
    }
    if (!hasKey) {
      missing.push('API key');
    }
    setInputValidity(dom.cityInput, hasCity);
    setInputValidity(dom.keyInput, hasKey);
    if (missing.length) {
      var msg = 'need ' + missing.join(' and ');
      dom.result.html('<div class="alert alert-warning">'+ msg +'</div>');
      setUpdatedText('waiting for required fields');
      setStatus('Missing: ' + missing.join(', '));
      return false;
    }
    return true;
  }

  function normalizeInput(input) {
    var rawValue = input.val() || '';
    var trimmedValue = rawValue.trim();
    if (trimmedValue !== rawValue) {
      input.val(trimmedValue);
    }
    return trimmedValue;
  }

  function setInputValidity(input, isValid) {
    input.toggleClass('is-invalid', !isValid);
  }

  function fetchWeather() {
    var params = {
      q: widgetState.city,
      appid: widgetState.apiKey,
      units: widgetState.units
    };

    axios.get(widgetState.apiUrl, { params: params })
      .then(handleSuccess)
      .catch(handleError);
  }

  function handleSuccess(response) {
    widgetState.lastResponse = response.data;
    renderResult(response.data);
    saveHistory(widgetState.city);
    renderHistory();
    savePreferences(widgetState.city);
    setUpdatedText('Updated at ' + new Date().toLocaleTimeString());
    setStatusWithDuration('Weather loaded successfully');
    setBusy(false);
  }

  function handleError(err) {
    console.log('api error', err);
    var msg = 'could not load weather';
    if (err && err.response && err.response.data && err.response.data.message) {
      msg = err.response.data.message;
    }
    dom.result.html('<div class="alert alert-danger">'+ msg +'</div>');
    setUpdatedText('No data');
    setStatusWithDuration('Error: ' + msg);
    setBusy(false);
  }

  function renderResult(data) {
    if (!data || !data.main) {
      dom.result.html('<div class="alert alert-warning">no data back?</div>');
      return;
    }

    var html = '';
    html += '<div class="result-head">';
    html += '<h2 class="h4">'+ escapeText(data.name || widgetState.city) +'</h2>';
    if (data.weather && data.weather[0]) {
      html += '<p class="text-muted">'+ escapeText(data.weather[0].description) +'</p>';
    }
    html += '</div>';
    html += '<ul class="list-unstyled result-list">';
    html += buildStatRow('Temperature', formatTemp(data.main.temp));
    html += buildStatRow('Feels like', formatTemp(data.main.feels_like || data.main.temp));
    html += buildStatRow('Humidity', addPercent(data.main.humidity));
    html += buildStatRow('Pressure', addUnit(data.main.pressure, 'hPa'));
    if (typeof data.main.temp_min === 'number' || typeof data.main.temp_max === 'number') {
      html += buildStatRow('Min / Max', formatMinMax(data.main.temp_min, data.main.temp_max));
    }
    if (data.wind) {
      html += buildStatRow('Wind', formatWind(data.wind.speed, data.wind.deg));
    }
    if (typeof data.visibility === 'number') {
      html += buildStatRow('Visibility', formatVisibility(data.visibility));
    }
    if (data.coord) {
      html += buildStatRow('Coordinates', formatCoords(data.coord));
    }
    if (data.sys) {
      html += buildStatRow('Sunrise', formatSunTime(data.sys.sunrise, data.timezone));
      html += buildStatRow('Sunset', formatSunTime(data.sys.sunset, data.timezone));
    }
    html += '</ul>';
    dom.result.html(html);
  }

  function buildStatRow(label, value) {
    return '<li><span class="stat-label">'+ label +'</span><strong>'+ value +'</strong></li>';
  }

  function formatTemp(val) {
    if (typeof val !== 'number') {
      return '--';
    }
    return val.toFixed(1) + ' ' + getTempSuffix();
  }

  function formatMinMax(min, max) {
    var parts = [];
    if (typeof min === 'number') {
      parts.push(formatTemp(min));
    }
    if (typeof max === 'number') {
      parts.push(formatTemp(max));
    }
    if (!parts.length) {
      return '--';
    }
    return parts.join(' / ');
  }

  function addPercent(val) {
    if (typeof val !== 'number') {
      return '--';
    }
    return val + '%';
  }

  function addUnit(val, unit) {
    if (typeof val !== 'number') {
      return '--';
    }
    return val + ' ' + unit;
  }

  function formatWind(speed, deg) {
    var text = '--';
    if (typeof speed === 'number') {
      text = speed + ' m/s';
    }
    if (typeof deg === 'number') {
      text += ' @ ' + deg + '\u00B0';
    }
    return text;
  }

  function formatVisibility(value) {
    if (typeof value !== 'number') {
      return '--';
    }
    if (value >= 1000) {
      var km = value / 1000;
      return km.toFixed(1) + ' km';
    }
    return value + ' m';
  }

  function formatCoords(coord) {
    if (!coord) {
      return '--';
    }
    var lat = typeof coord.lat === 'number' ? coord.lat.toFixed(2) + '\u00B0' : null;
    var lon = typeof coord.lon === 'number' ? coord.lon.toFixed(2) + '\u00B0' : null;
    if (lat && lon) {
      return lat + ', ' + lon;
    }
    return lat || lon || '--';
  }

  function formatSunTime(timestamp, timezoneOffset) {
    if (typeof timestamp !== 'number') {
      return '--';
    }
    var offset = typeof timezoneOffset === 'number' ? timezoneOffset : 0;
    var date = new Date((timestamp + offset) * 1000);
    var hours = String(date.getUTCHours()).padStart(2, '0');
    var minutes = String(date.getUTCMinutes()).padStart(2, '0');
    var timeString = hours + ':' + minutes;
    var tz = formatTimezoneOffset(timezoneOffset);
    return tz ? timeString + ' ' + tz : timeString;
  }

  function formatTimezoneOffset(offsetSeconds) {
    if (typeof offsetSeconds !== 'number') {
      return '';
    }
    var offsetMinutes = offsetSeconds / 60;
    var sign = offsetMinutes >= 0 ? '+' : '-';
    var absolute = Math.abs(offsetMinutes);
    var hours = String(Math.floor(absolute / 60)).padStart(2, '0');
    var minutes = String(Math.floor(absolute % 60)).padStart(2, '0');
    return 'UTC' + sign + hours + ':' + minutes;
  }

  function escapeText(value) {
    return $('<div>').text(value).html();
  }

  function escapeAttr(value) {
    return escapeText(value).replace(/"/g, '&quot;');
  }

  function saveHistory(city, options) {
    var record = {
      name: city,
      date: new Date(),
      unit: widgetState.units,
      isDemo: options && options.isDemo
    };
    widgetState.historyList.unshift(record);
    if (widgetState.historyList.length > 5) {
      widgetState.historyList.pop();
    }
  }

  function renderHistory() {
    var items = widgetState.historyList.map(function(item) {
      if (item.isDemo || /^demo:/i.test(item.name)) {
        return '<li class="list-inline-item"><span class="badge badge-light history-pill history-pill-demo">'+ escapeText(item.name) +'</span></li>';
      }
      return '<li class="list-inline-item"><button type="button" class="btn btn-sm btn-outline-secondary history-btn" data-city="'+ escapeAttr(item.name) +'" data-unit="'+ escapeAttr(item.unit || 'metric') +'">'+ escapeText(item.name) +'</button></li>';
    });
    if (!items.length) {
      items = ['<li class="list-inline-item text-muted">empty yet</li>'];
    }
    dom.historyList.html(items.join(''));
  }

  function handleDemoClick(evt) {
    evt.preventDefault();
    if (widgetState.isBusy) {
      return;
    }
    showLoading();
    setStatus('Loading demo data...');
    $.getJSON('sample-data/demo-weather.json')
      .done(function(data) {
        widgetState.lastResponse = data;
        renderResult(data);
        saveHistory('demo:'+ (data.name || 'city'), { isDemo: true });
        renderHistory();
        setUpdatedText('Demo loaded at ' + new Date().toLocaleTimeString());
        setStatusWithDuration('Demo data displayed');
        setBusy(false);
      })
      .fail(function() {
        dom.result.html('<div class="alert alert-danger">demo file missing</div>');
        setUpdatedText('Demo failed');
        setStatusWithDuration('Demo request failed');
        setBusy(false);
      });
  }

  function setUpdatedText(text) {
    dom.lastUpdate.text(text || '');
  }

  function setBusy(flag) {
    widgetState.isBusy = !!flag;
    dom.loadBtn.prop('disabled', widgetState.isBusy);
    dom.demoBtn.prop('disabled', widgetState.isBusy);
  }

  function setStatus(text) {
    dom.statusBar.text(text || '');
  }

  function startRequestTimer() {
    widgetState.requestStartedAt = Date.now();
  }

  function setStatusWithDuration(text) {
    var suffix = '';
    if (widgetState.requestStartedAt) {
      var ms = Date.now() - widgetState.requestStartedAt;
      suffix = ' (' + (ms / 1000).toFixed(1) + 's)';
      widgetState.requestStartedAt = null;
    }
    setStatus(text + suffix);
  }

  function getTempSuffix() {
    return widgetState.units === 'imperial' ? '\u00B0F' : '\u00B0C';
  }

  function formatUnitLabel(unit) {
    return unit === 'imperial' ? 'Fahrenheit' : 'Celsius';
  }

  function syncUnitButtons() {
    dom.unitToggle.find('.unit-btn').each(function() {
      var btn = $(this);
      var isActive = btn.data('unit') === widgetState.units;
      btn.toggleClass('active', isActive);
    });
  }

  function savePreferences(cityValue) {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }
    var payload = {
      city: cityValue || widgetState.city || '',
      units: widgetState.units
    };
    try {
      window.localStorage.setItem(PREFS_KEY, JSON.stringify(payload));
    } catch (err) {
      console.log('prefs save failed', err);
    }
  }

  function loadPreferences() {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }
    try {
      var raw = window.localStorage.getItem(PREFS_KEY);
      if (!raw) {
        return;
      }
      var data = JSON.parse(raw);
      if (data.units && (data.units === 'metric' || data.units === 'imperial')) {
        widgetState.units = data.units;
      }
      if (data.city) {
        dom.cityInput.val(data.city);
        widgetState.city = data.city;
      }
    } catch (err) {
      console.log('prefs load failed', err);
    }
  }

  function init () {
    cacheDom();
    bindEvents();
    loadPreferences();
    syncUnitButtons();
    if (!dom.cityInput.val()) {
      dom.cityInput.val('Kyiv');
      widgetState.city = 'Kyiv';
    } else {
      widgetState.city = dom.cityInput.val();
    }
    dom.cityInput.trigger('focus');
    dom.keyInput.val('');
    dom.result.html('<p class="text-muted small">Type city first</p>');
    setStatus('Idle. Waiting for input.');
    renderHistory();
    console.log('widget starting??', widgetState);
  }

  $(init);
})();

