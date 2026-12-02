# meetingmap

Paste a keyword list with volume, difficulty and intent. MeetingMap ranks topics by the qualified meetings they could realistically book and shows the traffic needed to hit a target.

Search growth is only worth doing if it ends in meetings with the right buyers. Paste your keyword list (volume, difficulty and intent) and your funnel rates, and MeetingMap estimates the visits each topic could win, the leads and meetings those turn into, ranks the topics, and tells you how much traffic you need to book your target number of meetings. Runs in your browser.

## Run it

Open `index.html`. No build step, nothing leaves the browser.

## Tests

```bash
node test.js
```

The tests load the same logic the page runs (`core.js`, embedded in `index.html`) and check it against hand-computed cases, edge cases and the built-in sample.

## Scope

Estimates from the rates you set. Replace the defaults with your own conversion data as you collect it.
