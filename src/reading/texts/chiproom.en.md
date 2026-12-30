Play the phrase once. Next, choose “Fork B”, select its final cell, insert a rest and listen again.

On the first pass, the melody settles cleanly from B back to A; on the second, that closing A is gone while the drums and bass keep rolling forward. What felt like a finished sentence suddenly hangs open, waiting for an answer. Half the pleasure of building Chiproom lies in toggling that single note back and forth.

## How many phrases live inside two As?

When scoring a small game or a short reel, I rarely want a full-blown DAW with dozens of mixer channels—I want a browser sketchpad where I can audition an eight-second loop right away, adjust one ending note and walk away with files I can actually drop into a project.

Loop writing quickly hits an awkward snag: the second pass usually needs just a tiny variation at the end. Duplicate the whole phrase and every edit to the opening has to be made twice; keep both bars permanently linked and you can never write a second ending.

I decoupled each musical phrase from its position on the timeline. Every track keeps a table of patterns while timeline slots store only pattern IDs: two slots pointing at A share every edit, and forking B allocates an independent pitch sequence only when you ask for one. Even if you relink the second bar back to A, B stays preserved in page state so you can compare the two at any time.

::melody

This embedded page locks the note onsets and lengths of First Encounter onto a thirty-two-step sixteenth-note grid, so clearing a note leaves musical space intact instead of pulling later notes forward. Whenever you want to stretch a sustain or nudge the drums half a beat early, you can carry the project straight into the full editor.

## Which clock does the playhead trust?

At 120 BPM, one sixteenth-note step lasts just 125 milliseconds. Asking a regular browser timer to trigger sound every 125 ms leaves rhythm at the mercy of scrolling, layout work and background scripts—and a listener never blames the browser, they simply hear a hesitant drummer.

Instead, I gave the page timer a lighter job: wake roughly every 25 ms and hand the next 120 ms of notes ahead to Web Audio’s hardware audio clock, each stamped with its exact start time. When the screen repaints, it reads that same audio clock against scheduled events to decide which cell should light up.

::clock

Looking further ahead absorbs occasional frame drops, though a last-second edit is less likely to land on the current pass. Returning after leaving the tab in the background is harsher still: once the next step falls too far behind the audio clock, I reschedule it cleanly just ahead of now, preferring a brief breath before resuming over dumping a burst of overdue notes into the speaker.

## Rendering an extra pass—and taking the loop out

Exporting an eight-second loop that actually loops in eight seconds raises one classic question: where does the final note’s decay go? Chop it at the boundary and beat one sounds unnaturally dry; leave the whole tail hanging off the end and the rhythm stumbles every time the game repeats it.

To solve that, Chiproom runs at least two consecutive passes through an offline audio context—more when an instrument carries a longer tail—and slices out only the final round. Beat one already carries the natural resonance arriving from the pass before it, landing cleanly on 352,800 samples per channel in a 44,100 Hz stereo file with no audible seam.

::loop

Export MIDI whenever you want to swap instruments—writing note-on and note-off events on a 480-ticks-per-quarter-note grid so another synthesiser can supply its own envelopes and room. Export WAV when you want Chiproom’s exact sound carried out untouched.

I kept the project file alongside the eight-second loop of First Encounter. If I ever change my mind about that unresolved A, I can open Chiproom and pick up at that exact step.
