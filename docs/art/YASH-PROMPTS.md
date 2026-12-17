# YASH · PROMPTS (outfit-agnostic)

Order: masters (once) → for each outfit P0 → S1–S7. For S1–S7 attach **image 1 = that outfit's P0**, **image 2 = YASH-MASTER-FACE**, **image 3 = YASH-MASTER-TURN**, one prompt per message.

## Masters (once)
```
YASH-MASTER-FACE. Photorealistic adult Indian man, 21, 178 cm. Lean athletic sprinter-and-fast-bowler build: long arms and forearms, narrow waist, lean defined chest. Warm medium-brown skin. Short black wavy hair that sticks up a little, untamed. Dark brown expressive eyes, thick straight black brows, a small scar through his RIGHT eyebrow (viewer's left). Crooked grin with a dimple in his LEFT cheek (viewer's right). Light stubble. Cheap black wristwatch on his left wrist. Head and shoulders, plain grey crew-neck tee, facing camera, easy half-smile. Soft studio light, 85mm lens, plain flat mid-grey background, vertical 2:3.
```
```
YASH-MASTER-BODY. Face exactly as in the attached YASH-MASTER-FACE. Photorealistic adult Indian man, 21, 178 cm. Lean athletic sprinter-and-fast-bowler build: long arms and forearms, narrow waist, lean defined chest. Warm medium-brown skin. Short black wavy hair that sticks up a little, untamed. Dark brown expressive eyes, thick straight black brows, a small scar through his RIGHT eyebrow (viewer's left). Crooked grin with a dimple in his LEFT cheek (viewer's right). Light stubble. Cheap black wristwatch on his left wrist. Full body front, standing straight, arms relaxed, plain grey crew-neck tee, dark shorts, white sneakers. Menswear catalog reference photo, plain flat mid-grey background, vertical 2:3.
```
```
YASH-MASTER-TURN. Character reference sheet: the man in the attached YASH-MASTER-BODY, identical face, build and outfit, shown three times side by side: front, left side, back. Standing straight, arms relaxed, neutral expression. Plain flat mid-grey background, same scale, no text.
```

## P0 (outfit reference)
Attach YASH-MASTER-TURN (image 1) and YASH-MASTER-FACE (image 2).
```
YASH-O<n>-P0. Menswear catalog reference sheet: the same man shown twice side by side, front view and back view, plain flat mid-grey background.

Face: exactly as in YASH-MASTER-FACE (image 2).
Build, height and proportions: exactly as in YASH-MASTER-TURN (image 1).
Pose in both views: standing straight, arms relaxed at his sides, feet together, easy half-smile in the front view.
Outfit: <outfit line from the key>.

Full body head to feet in both views, same scale, no props, no text.
```

## Sheets S1–S7
Every sheet uses this frame; fill `<…>` per sheet from the table below.
```
YASH-O<n>-S<k>. One landscape 3:2 image: two equal panels side by side, thin white gutter between them, each panel vertical 2:3. Menswear catalog photography.
Image 1 is the locked reference: same man, outfit, hair, watch, skin and lighting (use its front view). Image 2 is the face, exact: scar through his RIGHT eyebrow (viewer's left), dimple in his LEFT cheek (viewer's right). Image 3 is his build from every side: match it.
Change only pose and expression. <direction>

Left (P<left>): <pose line>
Right (P<right>): <pose line>

Both panels: full body head to shoes with a little space above his head and below his feet, same scale, same camera, plain flat mid-grey background, no props, no text. Maximum detail and sharpness on face, hair and skin.
```

| Sheet | Direction | Left | Right |
|---|---|---|---|
| S1 neutral + happy | Natural, confident posing; big, clear expressions. | P1: Relaxed stance, weight on one leg, hands in his jeans pockets, shoulders loose, easy half-smile, direct friendly gaze. | P2: Standing tall, arms loose, big crooked grin showing his left dimple, eyes bright. |
| S2 laugh + shy | Natural, confident posing; big, clear expressions. | P3: Head tipped back laughing, one hand on his chest, the other on his hip, eyes squeezed shut, wide crooked grin. | P4: Rubbing the back of his neck with one hand, looking down and to the side, sheepish lopsided smile. |
| S3 excited + think | Natural, confident posing; big, clear expressions. | P5: Leaning forward, both hands raised mid-gesture as if explaining something, eyes wide and lit up, open grin. | P6: Arms folded, one hand raised to rub his stubbled jaw, brows drawn together, eyes narrowed in thought. |
| S4 hurt + sad | Emotion first: his body language shows the feeling. | P7: Hands shoved deep in his pockets, shoulders hunched, jaw tight, eyes looking away, forced small smile. | P8: Shoulders dropped, head bowed, one hand pressed over his eyes, the other arm hanging loose. |
| S5 tease + tender | Left is a three-quarter back view, right is a side profile: match his back and side to image 3. | P9: Three-quarter back view, standing with his weight on one leg, looking back over his shoulder at camera with a crooked grin and one brow raised. | P10: Side profile view, standing side-on to camera, hands loosely in his pockets, head turned toward camera, warm soft smile, gentle eyes. |
| S6 want + leave | Right is a back view: match his back to image 3. | P11: Standing close to camera, shoulders squared, one hand reaching out low at waist height, heavy-lidded intent gaze, slight smile. | P12: Back view, walking away mid-step, one hand raised in a backward wave over his shoulder, head half turned. |
| S7 afterglow + upset | Right: emotion first, he is squaring up. | P13: Relaxed loose stance, hair messier than usual, one hand pushing it back, sleepy contented crooked smile. | P14: Squared up facing camera, fists clenched at his sides, jaw set, thick brows drawn down hard, eyes blazing. |

## Expressions (E1–E16)
Attach YASH-MASTER-FACE.
```
YASH-E<n>. Same man as the attached image, identical face, hair, skin and lighting; scar through his RIGHT eyebrow (viewer's left), dimple in his LEFT cheek (viewer's right). Head and shoulders, plain grey crew-neck tee, plain flat mid-grey background.
Expression: <expression from the key>.
```

## Fix lines
```
fix: Keep this image exactly. In the <left / right> panel, change only <what's wrong>.
```
```
fix: The scar and dimple are mirrored. Scar through his RIGHT eyebrow (viewer's left), dimple in his LEFT cheek (viewer's right). Change nothing else.
```
```
fix: The outfit changed. Make it identical to image 1.
```
