# The brown tabby before 2026-12-29

Mowzer as he was drawn before he got the marks of the photos of him (owner, 2026-12-29). Kept as a backup. Since the same day he is also
a cat of his own in the game, the ninth, without the collar. The pictures here are every pose as it was: `face`, `awake`, `drowsy`, `sit`, `sit-happy`, `side`, `asleep`, `rider`,
`top` and `arm`.

The drawing code still draws him: a coat whose `tabby` has no `own` marks gets this face, these stripes, this tail and this tag. The blue
collar with a tag is Mowzer's alone, so another brown tabby needs its collar left out or in another color.

    // src/ui/pets.ts, CAT_FACES
    {
      fur: '#9b866d',
      line: '#33291f',
      muzzle: '#fbf8f2',
      tabby: { stripe: '#41372f', white: '#fbf8f2', bridge: '#e6bd9c', collar: '#2f55c4', tag: '#d5d8dc' },
    }

    // src/ui/cat-arm.ts, CAT_COATS
    { id: 'brown-tabby', pattern: 'tabby', fur: '#9b866d', stripe: '#41372f', sock: '#fbf8f2', line: '#33291f', toeLine: '#8d7c66' }
