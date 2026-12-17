# Art still needed

The new build reuses every picture from the live artifact (`src/data/art-index.js`). These are missing; the game shows a drawn card in their colour until they exist.

| Who | Needed | Notes |
| --- | --- | --- |
| Kaede (46) | Full sprite set: 5 outfits × 14 poses, close-ups, face | Heroine. Keep her existing look from the cast card. |
| Saki (21) | Full sprite set, close-ups and face (she has no art yet) | Heroine. Keep the look on her cast card. |
| Haruka (36) | Standing poses (she has 16 close-ups and faces; the scene shows a close-up) | Heroine. |
| Seiji (71), Hiroshi (44), Kazuya (36), Daichi (23) | One standing pose and a face each (Ren already has art) | Rivals; they are never in intimate scenes. |
| Hayase (31) | One standing pose and a face | Story scenes in Act 3. |
| Rumi (27), Noa (26), Hayase (31) | Full sprite set and face | New side women for flings (adults). Looks on their cast cards. |
| Backgrounds `bg-lovehotel`, `bg-sleeper`, `bg-capsule`, `bg-onsen`, `bg-ren-flat`, `bg-daichi-flat` | New places | Until then those scenes show no background. |
| Background `bg-haveli` | The Verma Haveli, Jaipur: sandstone courtyard, stepwell | Act 5 and Year Two. Until then the scene shows no background. |
| Priya, Rika, Natsu, Miyu | Check their existing art matches the looks now written on their cast cards; an undressed outfit (o5) for each | Side women for one-off flings (adults). |

Naming: `<id>-o<outfit>-p<pose>.webp`, `<id>-e<n>.webp` (close-up), `<id>-f<n>.webp` (face); register them in `art-index.js`. Outfits: o1 everyday, o2 beach, o3 festival, o4 night at home, o5 undressed/intimate (private places only).
