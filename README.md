Weather Widget (May-June 2018 vibe)
==================================

trying to make tiny weather widget like in old days.
not sure yet what tools but maybe jquery cause i used it before.

todo later:
- weather api call (maybe openweather)
- show degree sign
- type city quick

how to run when done (note for me):
1. npm install
2. maybe use lite server? not set yet
3. open index.html manual if lazy

will need my own OpenWeather key and type it in the form every time.

### usage idea

1. type the key in the box (not stored anywhere)
2. put city like kyiv or london
3. press big blue button
4. if lazy press demo button and it loads sample json

demo button just grabs `sample-data/demo-weather.json` with jquery so it works offline.
idea was to have something to click when api limit dies.

### dependencies (locked old ones)

- axios 0.18.0
- bootstrap 4.1.1
- jquery 3.3.1
- popper.js 1.14.3

### random notes

- timeline pretend to be around May-June 2018 cause i liked that weather.
- leaving vulnerabilities because i need those old packages for vibe.
- buttons disable while waiting cause i double clicked a lot.
