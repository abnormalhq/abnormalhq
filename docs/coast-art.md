# Coast artwork

The coast is the background of the home page's first screen (day and night), the Mail page (day), the Doppel page (night) and the footer (day in the light theme, night in the dark one), and of the promotional film. `src/components/Coast.tsx` places it on the site. The images were encoded with cwebp using sharp YUV conversion at quality 94 for the day scene, 93 for night and 92 for portrait. Each description below is the final prompt used with the indicated reference.

## Framing

The 16∶9 film and posters use a centered crop of the 2∶1 landscape. Regenerate the film and posters after changing the artwork or its framing. Phones get the portrait versions on the site. The day and night versions of each have the same framing: the home page lays one over the other, so a new version must keep it.

## Files for the site

`public/coast/web/` holds the four images again at quality 80, about half the size, which is what the pages load. The film uses the originals. After changing an original, encode its copy:

```sh
for name in day night day-mobile night-mobile; do
  cwebp -q 80 -m 6 -sharp_yuv "public/coast/$name.webp" -o "public/coast/web/$name.webp"
done
```

## public/coast/day.webp

Create a single absolutely gorgeous panoramic 2:1 wide pixel-art landscape illustration, full bleed to all edges. This is the background art only for a premium email homepage, no text, no UI. A bright idyllic summer day by the sea, seen from a grassy hillside footpath. Hand-composed chunky 16-bit pixel art, like an exquisite Japanese indie pixel artist made a seaside wallpaper. Vibrant, cozy and sunny. Visible precise stepped pixels, clustered blocks of color, subtle pixel dithering, crisp intentional silhouettes, no blurry or painted textures, no outlines around clouds, no bloom. Carefully controlled palette, airy atmosphere, rich greens, warm red, luminous azure water dotted with tiny glints.
COMPOSITION MATTERS: The sky fills the top 70 percent! Big expanse of peaceful, clear, even, LIGHT powder sky blue (#acdfff) fading to very pale cyan towards the horizon. ENTIRE TOP 25% IS UNINTERRUPTED, CLEAR, LIGHT BLUE SKY edge to edge. Keep the entire middle 55% of the canvas width free of all objects and clouds down to 64% height. Gorgeous tall, luminous ivory white billowing pixel cumulus clouds with light periwinkle pixel shadows rise from the horizon on the OUTER left and right edges only, leaving a very large calm central negative space. A couple tiny distant dark flying seagull silhouettes near the clouds.
Bottom third: A storybook coastal headland glowing in sunlight. The unmistakable focal point: a medium-large, charming, detailed bright vermilion RED classic rounded-top American rural mailbox with raised red flag and a small pale letter peeking out its front, fixed on a wooden post standing among the blowing grasses and a few daisies on the RIGHT hill, 82 percent across the canvas and centered vertically at 76 percent height. Shown in three quarter view, front towards left. Beside a few wooden fence posts. The little flag is the highest point of this object at 55 percent of canvas height. Beautiful depth. On the LEFT, much further away on a green rocky cliff reaching into the sea underneath the clouds, a SMALL white lighthouse with red cap and a cluster of cream cottages with orange tile roofs, trees. More distant layered blue headlands. Across the middle between the hills, a calm expanse of sparkling deep turquoise-blue ocean, a single tiny white sailboat. In foreground at bottom some curving hills of lush sunlit lime green and darker emerald grass with small white and yellow wildflowers and a narrow winding warm sandy path leading downhill toward the bay. No people, no words, no letters of the alphabet, no symbols, no borders, no watermarks. One unified landscape illustration.

## public/coast/night.webp

Reference image is the daytime landscape.

Make a beautiful NIGHT version of this precise 2:1 pixel art landscape background. Maintain the exact framing, the same composition and placement, shapes, proportions and pixel texture of every element, especially the red mailbox, lighthouse, horizon and clouds. Only change the time of day. Gorgeous clear mid-summer night, deep inky navy blue sky at the top, smoothly grading to a softer dusky cobalt blue at the horizon. A scattering of tiny individual pixel stars throughout, very sparse in the central portion. A small warm ivory crescent moon high on the far left, around 18 percent across and 26 percent down. Cool blue moonlit grassy hills with a few golden pixels of fireflies in the foreground, rich sea with glittering moonlight. Warm lights in the lighthouse lantern and little house windows. The red mailbox is still red, with moonlit rim light. Keep the large clear negative space of the sky, no Milky Way, no large stars, no text, no UI, no borders, no wordmarks. Keep the sharp, detailed retro pixel art style.

## public/coast/day-mobile.webp

Reference image is the daytime landscape.

Recompose this same beautiful retro pixel-art landscape for a tall 9:16 portrait phone wallpaper. Full bleed, no UI. The top 65% of the canvas must be completely EMPTY light powder blue (#9edcff) sky with gentle gradient down to very pale cyan. IMPORTANT: extend the empty sky to take the top TWO THIRDS, leaving all elements small and low. Keep only a couple of small white wisps of pixel cloud on the far edges, and a few tiny seagulls in the distance. Keep the scene of this illustration in the BOTTOM THIRD, the small red US mailbox and post in the lower right corner against a beautiful billowing white cloud only along the right edge, small houses and lighthouse on the far left, sparkling blue sea, tiny sailboat, wildflowers and winding path. Keep the old-fashioned charming mailbox small, 19 percent of the image width, fully visible, mailbox flag tip 62 percent down the image and post foot 91 percent down. Same sharp hand-designed pixels, color palette and mood, same details. No text, no borders, no people.

## public/coast/night-mobile.webp

Reference images are the daytime portrait and the night landscape, in that order.

Make a beautiful night version of the FIRST reference image, keeping exactly the same tall portrait framing, scene placement and scale. Recolor it to match the moonlit night in the SECOND reference image, deep navy sky at the top transitioning to a dusky blue horizon, tiny delicate stars, reflective sea and glowing windows. Small warm crescent moon near the lower left just above the lighthouse and clouds, 19 percent across, 72 percent down. Leave the top two thirds of the tall frame almost empty dark navy sky with a few tiny stars. The same intricate crisp nostalgic pixel art, no text, no UI or borders. Do not crop.
