# Car Quiz

A hands-free quiz for car journeys: https://spectraldoge.github.io/car-quiz/

Press start, put the phone in its holder, and it asks a question about every 20 seconds, out loud: about the places you're passing, the people born there, nearby hills, rivers, football grounds and landmarks, and general knowledge. It leaves a gap for everyone to shout, plays a chime, then reads out the answer. There's no scoring and nothing to tap.

- **Knows where you're going.** It works out your direction of travel, prefers places ahead of you, says when something's coming up on the left or right, and asks which town is ahead.
- **Never repeats on the way home.** It remembers what it's asked on this phone.
- **Works without signal** once it's been opened, and your location never leaves the phone.
- **Copes with real phones.** If the screen locks it stops, then carries on from the same sentence. Repeat reads the question again and restarts the thinking time. It ignores rough or jumpy GPS fixes, clears speech that gets stuck, and says so if the phone has no voice installed. On its side in a dashboard mount, the buttons move beside the sign.
- **Children in the car** gets easier questions, famous people children know, spotting games more often, and questions meant only for children. Adults never get those.
- **Settings:** children in the car (easier questions), pace, thinking time, voice and speed, and an experimental option for steering-wheel buttons.

## Files

- `index.html`: the page
- `quiz.js`: picks questions and reads them aloud
- `questions.js`: about 610 handwritten place questions, each checked against Wikipedia, the Christmas round (104 questions, 1 December to 6 January), and the pretend drive
- `trivia.js`: general knowledge, about 900 from the Open Trivia Database, each read through by hand (and about 1,300 more were cut), plus about 530 written for this and about 200 built from Wikidata (capitals, films, books, paintings). This file is CC BY-SA 4.0
- `people.js`, `towns.js`, `extra.js`: people by birthplace, towns, rivers, football grounds, hills and landmarks, from Wikidata (CC0)
- `sw.js`: keeps it working offline

## Testing

`node test/unit.js` checks sentence splitting, how answers are read, and that 2,000 questions in a row never repeat or come out blank. `node test/simulate.js` drives eight routes and reports how many questions were local and whether anything repeated or came out malformed. `node test/simulate.js kids` does the same with the children setting.

It's plain HTML and JavaScript with no build step, so any static host over HTTPS will run it.
