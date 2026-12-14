# Third-Party Notices

The offline debug harness redistributes React and ReactDOM 18.3.1 in:

- `vendor/react.production.min.js`
- `vendor/react-dom.production.min.js`

These files retain their upstream license headers and are excluded from the npm package. React is licensed as follows:

```text
MIT License

Copyright (c) Meta Platforms, Inc. and affiliates.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

Upstream project: <https://github.com/facebook/react>

## Completion sound

`assets/sounds/deep-ding.mp3` is converted from `ding_deep.wav` in the CC0 release
"UI Sound Effects (Button Clicks, User Feedback, Notifications)" by Robin Lamb.
The MP3 bytes are embedded in `lib/client.js` for runtime playback.

Source: <https://opengameart.org/content/ui-sound-effects-button-clicks-user-feedback-notifications>

License: Creative Commons CC0 1.0 Universal
<https://creativecommons.org/publicdomain/zero/1.0/>

## YAML parser

The runtime depends on `yaml` by Eemeli Aro, licensed under ISC. Its license is
distributed with the dependency. It is used only to parse legacy settings as data.

Upstream project: <https://github.com/eemeli/yaml>

## Pomodoro calendar

The local calendar and heatmap in `lib/client.js` adapt the day-key and
Monday-first grid calculations from
[@yongfanbeta/dsh-pomodoro 0.2.0](https://github.com/yongfanbeta/dsh-pomodoro/blob/be222250b9be77522adfa8f3916672f03eb30435/lib/core/stats.js).
The following license applies to that material.

```text
MIT License

Copyright (c) 2026 dsh-pomodoro contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
