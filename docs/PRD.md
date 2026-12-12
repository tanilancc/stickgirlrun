# The Long Run Home PRD

## Problem
Kids, and the teens and adults who play with them, want a running game that is calm, fair and
beautiful to look at. Most browser runners are ad-filled, look machine-made, or end in a
frustrating game over. This one should feel hand-made, never cheat the player, and work on a phone
or a laptop with nothing to install.

## Target users
- **Kids** of around 5 to 12, in a gentle mode (slower, wider gaps): three crashes are forgiven and the fourth restarts the stage.
- **Teens and adults** in a faster mode with one crash of grace: the second hit or fall ends the run and the stage starts again, with moving hazards and stars to chase.
- **Two players** side by side on one device (duo).

**Under-13 flag:** children are a core audience. The game therefore collects nothing, sends nothing,
shows no ads, has no accounts and no chat (see SECURITY.md). Keep it that way.

## Goals / success metric
Every stage can be finished by a player who reacts in time: the autopilot clears all 147 stages on
both difficulties with **zero hits and zero falls** (`npm test`, run on every push).

## Non-goals
- Accounts, cloud saves, leaderboards or anything that needs a server.
- Ads, in-app purchases, analytics or tracking.
- Multiplayer over the network (duo is on one device only).
- Photos or likenesses of the cast in the public repo: the figures are redrawn in code, and only the first names the owner chose are used.

## Slices
1. Core: seeded level generator, runner physics, autopilot, fairness tests. Status: done
2. Chapter one, six stages from a meadow to the cabin, kids and adult modes, duo. Status: done
3. Endless mode, The Long Way Round. Status: done
4. Publish to GitHub Pages, with tests run on every push. Status: done
5. Chapter two, Postcards from Away (6 stages). Status: done
6. Playable cast of eight runners, renamable on the device. Status: done
7. Chapter three, Under Open Skies (9 stages, including the way down after the summit). Status: done
8. Chapter four, Down to the Sea (6 stages). Status: done
9. Chapter five, Home Again (6 stages). Status: done
10. Chapter six, The Harvest Fair (6 stages). Status: done
11. Chapter seven, First Snow (6 stages). Status: done
12. Chapter eight, Where the Kites Fly (6 stages). Status: done
13. Chapter nine, The Desert Road (6 stages). Status: done
14. Chapter ten, Into the Green (6 stages). Status: done
15. `?unlock=all` to try any stage without playing through. Status: done
16. Privacy policy and terms of use pages, linked from the title screen. Status: done
17. Chapter eleven, The Blue Coast (6 stages). Status: done
18. Chapter twelve, Night Train (6 stages). Status: done
19. Chapter thirteen, Big City (6 stages). Status: done
20. Chapter fourteen, Polar Expedition (6 stages). Status: done
21. Chapter fifteen, Castle Country (6 stages). Status: done
22. Chapter sixteen, The Outback (6 stages). Status: done
23. Chapter seventeen, Island Hopping (6 stages). Status: done
24. Chapter eighteen, Fairground (6 stages). Status: done
25. Chapter nineteen, Two Wheels (6 stages): the runners ride a bicycle, then a motorbike with a sidecar. Status: done
26. Chapter twenty, Ocean Deep (6 stages): the runners ride a little yellow submarine from the harbour to a station on the sea floor. Status: done
27. Chapter twenty-one, To the Moon (6 stages): the runners ride a little rocket from a launch pad to a moon base. Status: done
28. Chapter twenty-two, Dinosaur Valley (6 stages): the runners ride a baby long-neck dinosaur through a hidden valley to the volcano at sunset. Status: done
29. Chapter twenty-three, Candy Land (6 stages), on foot, from a lollipop wood to a cake castle. Status: done
30. Chapter twenty-four, Toy Town (6 stages), on foot and toy-sized, across a giant bedroom to a party by the night-light. Status: done

## Open questions
- A lawyer's review of `privacy.html` and `terms.html` (governing law is settled: Virginia, USA).
