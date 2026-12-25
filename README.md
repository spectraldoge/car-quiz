# Car Quiz

A hands-free quiz for the car. It asks about places as you drive past them, leaves a gap for shouting, then gives the answer. No scores, no server, no accounts.

- `questions.js`: handwritten place questions, general knowledge, and the pretend drive
- `people.js`: famous people by birthplace, from Wikidata (CC0)
- `quiz.js`: decides what to ask and reads it aloud
- `sw.js`: keeps it working without signal

It's plain HTML and JavaScript, so any static host over HTTPS will run it.
