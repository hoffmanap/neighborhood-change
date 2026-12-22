# neighborhood-change

Interactive, scroll-driven explainer on neighborhood life cycles and zoning. It opens with a one-street illustration of occupants and housing changing together, then visits six places: El Paso, Austin, Over-the-Rhine (Cincinnati), Philadelphia, Minneapolis and Seattle.

- `index.html`: the explainer (self-contained, open in a browser; includes the El Paso tract map)
- `explainer_classic.html`: the earlier, text-and-bar-chart version
- `src/`: page source (`style.css`, `body.html`, `charts.js`, `app.js`) and `build.py`, which stitches them into `index.html`
- Data tables behind the charts: `el_paso_tracts_1970_2019.csv`, `el_paso_rent_value_by_path.csv`, `otr_tracts_1970_2019.csv`, `otr_cincinnati_1900_1940.csv`, `austin_new_units_by_zip_period.csv`, `seattle_house_zone_units_by_period.csv`, `cities_census.csv`, `philadelphia_tract_screen_1970_2019.csv` and others

Draft. Zoning-line and meter-record estimates are extrapolations; see "What we cannot say" in the page. The El Paso tract charts use the 45 tracts that were mostly owner-occupied houses in 1970 (renter share 40% or less, multifamily share 20% or less).
