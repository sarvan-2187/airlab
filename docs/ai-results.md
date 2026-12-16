# AI results on the phone

Measured with `packages/ai/playground` over HTTPS. Copy the playground log into the raw log section, then fill in the tables. B2.1 and B3.3 decide the Lite and Full tiers from these numbers.

Phone: OPPO K13 Turbo Pro, 12 GB. Chrome 158 (Android). Date: Dec 16, 2026.

## Device

| Check | Result |
| --- | --- |
| WebGPU adapter | Found |
| `navigator.deviceMemory` | 8 GB (Chrome's maximum) |
| Tier picked by "Check tier" | Lite (speed test 27 tok/s) |

## Models

Run "Load" once to download the model, then reload the page and load again to get the time from cache.

| Model | File size | First load (download included) | Load from cache | Tab survived |
| --- | --- | --- | --- | --- |
| Gemma 3 1B (Lite) | 700 MB | 86.2 s | not measured yet | Yes |
| Gemma 4 E2B (Full) | 2.0 GB | 347.0 s | not measured yet | Yes |

## Speed and quality

Default prompt: the 45° release explanation. Full needs 8 tok/s or more (CONTEXT.md section 9).

| Model | Language | First token (ms) | tok/s | Reads well? |
| --- | --- | --- | --- | --- |
| Gemma 3 1B | English | 1809 | 19.5 | No: the answer is wrong (see below) |
| Gemma 3 1B | Hindi | | | |
| Gemma 3 1B | Telugu | | | |
| Gemma 3 1B | Tamil | | | |
| Gemma 4 E2B | English | 620 | 19.9 | Yes: correct and plain (see below) |
| Gemma 4 E2B | Hindi | | | |
| Gemma 4 E2B | Telugu | | | |
| Gemma 4 E2B | Tamil | | | |

Gemma 3 1B, English, asked to explain the low g from a 45° release: "A wide release pendulum releases the swing at a higher angle than a short release pendulum." It is fast enough but does not explain the physics. B2.1 must give it the finished template sentence and ask only for a plainer rewrite, as CONTEXT.md section 9 says, never ask it to explain on its own.

Gemma 4 E2B, English, same prompt: "The wide release of the pendulum caused the acceleration due to gravity to appear lower because the longer swing required more time to complete one cycle. This longer time made the calculated period value larger, which in turn affected the final calculation of the gravitational acceleration." Correct, 49 tokens, about 2.5 s after the first token. At 19.9 tok/s it clears the 8 tok/s bar for Full with room to spare. B3.3 still needs Hindi, Telugu and Tamil quality before Full is turned on.

## Voices

All voices on the phone are offline (92 in total, including Kannada `kn_IN`). Android names them with an underscore (`hi_IN`), which `pickVoice` handles.

| Language | Voice found | Works offline | Sounds right |
| --- | --- | --- | --- |
| en-IN | English India (`en_IN`) | Yes | Spoke |
| hi-IN | Hindi India (`hi_IN`) | Yes | Spoke |
| te-IN | Telugu India (`te_IN`) | Yes | Spoke |
| ta-IN | Tamil India (`ta_IN`) | Yes | Spoke |

The first "speak" after the page opened said "no voice": Android Chrome filled the voice list after more than 1.5 s. Later, with the list already loaded, hi-IN and te-IN each failed once and worked on the next tap: Android briefly blanks the list between utterances. Fixed by polling the list for up to 4 s and reusing the last full list.

## Raw log

```
- Secure context: true
- WebGPU: adapter found
- deviceMemory: 8 GB
- User agent: Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36
Checking tier (loads Lite for the speed test)…
- Gemma 3 1B: loaded in 86.2 s (download included), tab survived
- Gemma 3 1B, English: first token 1809 ms, 19.5 tok/s, 17 tokens
  > A wide release pendulum releases the swing at a higher angle than a short release pendulum.
- Tier: lite (speed test 27 tok/s, 8 GB)
- speak en-IN: no voice, text shown instead
Voices (92): (full list trimmed; all marked offline)
- en-IN: English India (en_IN)
- hi-IN: Hindi India (hi_IN)
- te-IN: Telugu India (te_IN)
- ta-IN: Tamil India (ta_IN)
- speak en-IN: spoke
- speak en-IN: spoke
- speak en-IN: spoke
- speak hi-IN: spoke
- speak te-IN: spoke
- Gemma 4 E2B: loaded in 347.0 s (download included), tab survived
- Gemma 4 E2B, English: first token 620 ms, 19.9 tok/s, 49 tokens
  > The wide release of the pendulum caused the acceleration due to gravity to appear lower because the longer swing required more time to complete one cycle. This longer time made the calculated period value larger, which in turn affected the final calculation of the gravitational acceleration.
- speak en-IN: spoke
- speak hi-IN: no voice, text shown instead
- speak hi-IN: spoke
- speak te-IN: no voice, text shown instead
- speak ta-IN: spoke
- speak ta-IN: spoke
- speak ta-IN: spoke
```
