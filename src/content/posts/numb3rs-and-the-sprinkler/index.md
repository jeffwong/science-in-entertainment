---
title: How Numb3rs caught a criminal with a sprinkler
description: The first episode hides a real crime-solving method behind a lawn sprinkler.
date: 2026-12-29
show: Numb3rs
topics: [Mathematics]
cover: ./cover.svg
coverAlt: A grid of city blocks shaded by score, brightest in the middle of twelve marked incidents
draft: true
---

In the first episode of Numb3rs, the FBI has a map of crime scenes and no suspect. Mathematician Charlie Eppes looks at the map and talks about a lawn sprinkler.

You can't predict where the next drop of water will land, he says. But if you look at where all the drops have landed, you can work out where the sprinkler is.

## The math is real

The method is called geographic profiling. Criminologist Kim Rossmo turned it into [a formula](https://en.wikipedia.org/wiki/Rossmo%27s_formula) in the 1990s, and police have used software based on it.

It balances two habits:

1. **People don't travel further than they need to.** The farther a place is from home, the less likely an offender is to go there.
2. **People avoid their own doorstep.** Very close to home, the chance drops again, because someone might recognize them.

![Chart of the chance of a crime against distance from home: low on the doorstep, highest a little way out, then falling](./distance.svg)
*The two habits together. The chance peaks a short distance from home, then fades.*

Score every block on the map against every crime scene, add up the scores, and a hot spot appears. It doesn't name anyone. It tells the police which doors to knock on first. The map at the top of this post was scored this way, using twelve made-up incidents.

## The part the show got most right

Charlie's first answer is wrong. His model assumes that the criminal has one base, and the search comes up empty. He then tries [a model with two hot zones](https://pi.math.cornell.edu/~numb3rs/luthy/num101.html), one for home and one for work, and that one fits.

That's how modeling usually goes. The equations were fine, but an assumption wasn't, and the failure showed him which one to change.
