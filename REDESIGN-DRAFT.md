# The Observing Book

Design proposal for Sumukha Upadhyaya’s engineering portfolio. Awaiting selection. The current working tree is the baseline and DESIGN.md remains in force until a direction is chosen.

## Revised opening proposal — Free Fall

This option replaces the lunar opening below. Keep the illustrated catalogue and the rest of the content plan. The original concepts remain for comparison.

**Two treatments.** In the cinematic version, use a fine amber disk against black, with white type in the quiet left third. In the Principia version, use copperplate linework on warm paper. Let the ink fill the page as the shadow grows. Prefer the cinematic opening with engraved figures in project entries.

**Camera path.** Start with a freely falling observer approaching a nonrotating supermassive black hole. Use an inclined view of a thin luminous disk. Treat the disk as a light source for illustration and ignore its physical hazards. Time and camera framing are editorial choices.

1. **Outside.** Show the full shadow, name, role, résumé and Skip to work. Preserve a generous gap between the name and the bright disk.
2. **Approach.** As the camera falls, light from the far side of the disk bends into view. Thin secondary images crowd the shadow edge. Track a distinctive patch of sky through the distortion so depth reads as motion through space.
3. **Crossing.** Let the arc grow past the frame. The visible shadow edge is distinct from the event horizon. Keep movement continuous across the horizon. No impact, flash or hard cut.
4. **Inside.** Turn the view sideways to watch the external sky concentrate into a bright band transverse to the fall. Dim the regions above and below. Shift the brightest light toward cool white.
5. **Classical limit.** End the physical depiction before the singularity. Match the band to the top divider of Selected work, then reveal ChipCheck directly beneath. This last transition is a graphic metaphor. No view through the singularity is implied.

**Delivery.** Use a short, offline ray-traced sequence with a lightweight poster, driven by native scrolling within the opening only. Do not trap wheel, touch or keyboard input. Keep the title and links in HTML. Skip to work jumps directly to the first project. Reduced motion and constrained devices get the still and immediate content. Avoid a live landing-page 3D scene. Prototype and measure seeking on phones before choosing the final encoding. The concept images are storyboards, never production animation frames.

**References.** [NASA Goddard plunge visualization](https://svs.gsfc.nasa.gov/14585/) for disk lensing and [Andrew Hamilton’s Schwarzschild journey](https://jila.colorado.edu/~ajsh/courses/insidebh/schw.html) for the freely falling observer’s sky. The concept sketches are artistic approximations.

## What a visitor should learn

In ten seconds, a recruiter should see Sumukha’s role, Bengaluru, two Auxia internships, résumé and a project worth opening. In a minute, an engineer should be able to explain one design decision, what Sumukha contributed and where the result stops holding. A returning reader should be able to go straight to Writing.

## Three possible openings

**Principia.** A modern scientific frontispiece. Set the name and role opposite a finely engraved lunar disk. Carry the same ink line into explanatory diagrams. This has the strongest visual identity in light mode. Keep the illustration compact enough for the first project to appear on a laptop.

**Cosmos.** A low lunar horizon runs under a large name in open black space. The page changes scale as the reader moves from the landscape to a circuit and finally a measured result. A striking dark opening, with the greatest risk of burying the work. Crop the horizon to a shallow band on phones.

**Observatory catalogue.** A slim author column beside a ruled project index. Small technical plates make each entry identifiable. This gets visitors to the work fastest. Astronomy is subtler here, carried by the illustration style and the personal story on About.

## Recommended composition

Use the Principia opening and the catalogue below it. Quiet, precise, curious. Borrow the change of scale from Cosmos. Use one lunar illustration in both modes, with the lit edge preserved against carbon. No second landscape or animated sky.

- Keep Projects, Writing, About and Résumé plainly labelled. Use a compact home link so the full name appears once in the opening. Keep email, profile links and theme switch easy to find.
- Proposed introduction — “I build backend systems and tools for testing hardware. At Auxia, I worked on access control and data ingestion across two internships.” Keep “Software & AI Systems Engineer” visible above it.
- Give the Moon a purpose. A small caption links to the About passage on astrophysics, radar and acoustic sensing. Use an original illustration or a credited, rights-checked source. Omit crater labels unless verified. Never present generated art as an observation.
- Follow with four featured projects, experience, writing and the fireside conversation, then contact. Keep the first project title visible at 1440 × 900. At 390px, put identity and actions first, shorten the artwork and let project rows stack naturally.
- Use the existing Bricolage Grotesque, Plus Jakarta Sans and IBM Plex Mono. Keep warm paper and carbon, with cobalt reserved for actions and focus. Use a 12-column desktop grid split 7/5 at the opening, 4/8 for project rows and a single reading column on phones. Space elements in 4, 8, 16, 24, 40 and 64px steps. Keep prose near 54ch.
- Use fine rules, clear links and visible keyboard focus. Keep all information available without motion or hover. No parallax, orbital navigation, invented coordinates or loading sequence.

## How the theme continues

| Surface | Design and content |
| --- | --- |
| Projects | Preserve all 10 entries and category URLs. Show ownership, year and one finding per row. Illustrate featured work only where the figure explains a decision. |
| Case studies | Open with the engineering question and personal contribution. Pair one figure with its explanation, then show trade-offs, evaluation, limitations, next steps and original links. Keep team and fork credits visible. |
| Writing | Preserve all five notes, filtering, deep links and legacy blog redirects. Use a quiet reading column, readable code, linked projects and captions beside figures on wide screens. |
| About | Retain education, experience, leadership, skills, the Ullman conversation, hardware interests, karate and creative work. Connect the interest in signals to Sudarshan-Chakra and Project BAGH in the author’s own terms. |
| Site-wide | Preserve contact actions, résumé PDF, theme persistence, accessible navigation, metadata, social previews, sitemap and error pages. Keep profile data centralized. Do not newly expose private dossier fields. |

### Two illustrations to prototype first

**ChipCheck — When does adaptive search miss a fault?** Show the simulated comparison for cliff resets at 30 episodes, with the labels directly on the figure. TPE found the fault in 14% of runs and random search in 17%. Explain why the absence of a warning signal matters. Keep the precursor results separate and clearly identify simulations.

**VeloCell — What happens before a message reaches other clients?** Draw a compact sequence from incoming message to PostgreSQL commit to gRPC broadcast. Explain the retry trade-off. The generated concept board’s cell-analysis label is erroneous. The board is only a composition reference.

## Implementation handoff after selection

1. The orchestrator checks the current diff, inventories content and URLs against the live profile, flags conflicting claims, and updates the design brief for the chosen direction. Preserve existing edits. No reset to HEAD.
2. Luna implements the shared layout, tokens and homepage prototype using existing Base UI components. Terra handles the project figures and case-study prototype in separate files. Both read applicable instructions, local Next.js guides and relevant project skills first.
3. The orchestrator reviews rendered homepage and ChipCheck views at 390, 768, 1440 and 1920px in light and dark modes. Check name wrapping, first-project visibility, caption accuracy and evidence legibility before extending the design.
4. Luna carries the approved structure through About, Writing and shared navigation. Terra finishes the project archive, case studies and responsive figures. The orchestrator assigns fixes back to the agents and reviews the combined result.
5. Compare every route and profile section with the baseline. Exercise résumé, email copy, filters, back navigation, tabs, keyboard focus, theme persistence and reduced motion. Check contrast, image sizing, layout shifts and server-rendered content. Run the installed interface and anti-slop audits, TypeScript, lint and production build. Record failures and unverified checks separately.

No implementation, commit or publication is included in this planning round.
