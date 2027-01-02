# Writing guide

How to write a post that feels like [How warp drive works, from dilithium to Einstein](src/content/posts/science-of-warp-drive/index.md). Reread that post before starting a new one.

## The idea

A fellow fan gives a tour. The show's invention is one marvel, and the real science is a second marvel. The science is never there to correct the show.

## The reader

Someone who loves the show and has high school physics and astronomy, but is new to the science behind the story.

## The shape

1. **Open inside a scene** from the show, told as if it happened. End the post on the same image. The warp post starts with Zefram Cochrane's flight on April 5, 2063, and closes on that date with "Engage."
2. **Give the writers a puzzle.** Introduce the real-world limit as the problem they had to solve, such as nothing outrunning light. It makes the invention look as clever as it is.
3. **Part one: their world.** Explain the fictional technology on its own terms, in the present tense, in the order it works. Use the show's real names and some lore that fans enjoy.
4. **Part two: the real science.** Walk the same path in the same order, with one real echo for each step. Open each section with something delightful, like "Antimatter is real, and it has been on a truck."
5. **Save the best connection for late.** Look for a place where real science came back to the show, like the Star Trek fan who found the equations.
6. **End with what's left to invent.** Treat limits as a to-do list. Include one honest line about what nature may not allow, then close with hope.

## The voice

- Warm, playful and plain. Use short sentences, "we" and "you."
- At most one light joke per section, like "the Sun is a very large, very lazy warp coil."
- Credit the show's creators by name, and praise a specific choice they made.
- First-person opinions and memories come from Jeff. Never invent them.

**Avoid** "what the show got wrong," verdicts, debunking and "it's only fiction." A limit becomes a puzzle, a missing piece or a next step. The facts stay accurate. Only the framing changes.

## Clarity

- Never use an idea before explaining it. Define a term where it first appears.
- Give each hard idea one everyday comparison, and reuse it later: the strip of squares, the stretched sheet, the airport walkway. If a comparison stops working somewhere, say so briefly.
- Explain how a thing works, not only that it does.
- Give numbers something to stand next to, like a banana or a paper clip.
- Write headings that are fun and still say something.
- Aim for about 11 minutes of reading.

## Graphics

- Plan about one graphic for each big idea.
- Draw simple line diagrams in `scripts/art.mjs`: pale grey background, one blue, an amber accent, and labels that are readable on a phone.
- Repeat a visual idea, so that later pictures build on earlier ones.
- Use captions to add a thought, not to repeat the label.

## Headline images

The cover should look like a frame from the show, not a diagram. Our first covers were line drawings, and they looked elementary. The covers to match are [the weapons post's](src/content/posts/star-trek-weapons/cover.jpg) and [the warp drive post's](src/content/posts/science-of-warp-drive/cover.jpg).

**Plan the scene**

- Show the post's subject in action, in one moment a fan knows at a glance: phasers firing, a ship at warp.
- Put the science in the scene. The ripples on the shield show where the beam lands. The grid under the warp ship follows Alcubierre's equations, with amber where space expands and blue where it contracts.
- If the post says the picture comes from real math, keep that true. When a cover changes, check the post for sentences about the old one.
- Model our own ships and props in the spirit of the show. Never use studio artwork, stills or logos.

**Make it cinematic**

- Look over the ship's shoulder, from behind and above, so the viewer is flying along.
- Build one strong diagonal from the lower left to the upper right, and let the ship fill a good part of the frame.
- Keep the background dark and deep blue. Save the bright light for the subject.
- Use two colors of light, warm amber against cool blue, and let them fall on the hull.
- Add small details that give a sense of size, like lit windows, hull panels and distant stars.
- Hold back. Too many streaks, a bubble that's too solid or too much light flattens the picture.

**Build it**

- `scripts/covers-3d.mjs` renders the covers in code as 3D scenes. The ship, the stars and the nebula are shared, so a new Star Trek cover only needs its own scene. Another show needs its own ships and props.
- Work small and look often. Render at 1400 pixels wide, fix what looks wrong, and repeat. Change one thing at a time, and zoom in on odd details.
- Finish at 2400 × 1260 as a JPG, `cover.jpg`, in the post's folder. The script smooths the edges by drawing at twice that size.
- Write alt text that describes the action.
- Check the cover on the post and on the home page, at desktop and phone sizes. It has to read clearly as a small card too.

## Research and links

- Start with the show's lore: fan wikis, technical manuals, and articles by the people who made it. Then research the science.
- Look for recent news, odd facts, and scientists who were fans.
- Link every real concept to a source. Mix original papers with gentle articles and short videos, and choose free ones when possible.
- Open each source and check that it supports its sentence.

## Before publishing

1. Reread the post as the reader, and fix every place where you get lost.
2. Check it on a phone and on a desktop.
3. Share the preview link, and revise.
4. Publish only when Jeff says so.
