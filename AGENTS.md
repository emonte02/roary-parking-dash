# MMC exterior work

When changing a building or its surroundings, follow [the reconstruction procedure](docs/reconstruction.md). This also applies to a shared road, path or landscape change that affects a building.

* Work on the assigned building number and its approaches. Start with `npm run site -- start NUMBER`. Confirm the campus identifier, orientation and shared boundaries before editing. Each building thread owns its own files. Keep shared assembly and campus-wide data generation with the integration thread.
* The FIU drawings and reviews must stay on this Mac. Keep them under the ignored `plans/` tree. Use local processing only. Never upload, paste, attach, serve or commit drawings, crops, plan-derived overlays, raw traces, interiors or private notes. Only simplified public-facing game geometry, public references and tests belong in Git.
* Register all relevant levels. Compare the same cameras before and after each change, including a view reserved for independent checking. Measure real discrepancies and retest walking, driving, parking and mobile visibility. Do not claim fidelity from screenshots alone.
* Before handing off a building, run the site review, the ownership check and the game tests. Report unresolved evidence and shared dependencies. The integrator verifies paired edges, cross-building routes and cumulative mobile cost on the combined tree.
