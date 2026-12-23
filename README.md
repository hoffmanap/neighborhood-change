# neighborhood-change

Interactive, scroll-driven explainer on neighborhood life cycles and zoning. It opens with a one-street illustration of occupants and housing changing together, then visits six places: El Paso, Austin, Over-the-Rhine (Cincinnati), Philadelphia, Minneapolis and Seattle.

- `index.html`: the explainer (self-contained, open in a browser; includes the El Paso tract map)
- `explainer_classic.html`: the earlier, text-and-bar-chart version
- `src/`: page source (`style.css`, `body.html`, `charts.js`, `app.js`) and `build.py`, which stitches them into `index.html`
- Data tables behind the charts: `el_paso_tracts_1970_2019.csv`, `el_paso_rent_value_by_path.csv`, `otr_tracts_1970_2019.csv`, `otr_cincinnati_1900_1940.csv`, `austin_new_units_by_zip_period.csv`, `seattle_house_zone_units_by_period.csv`, `cities_census.csv`, `philadelphia_tract_screen_1970_2019.csv` and others

Draft. Zoning-line and meter-record estimates are extrapolations; see "What we cannot say" in the page. The El Paso tract charts use the 45 tracts that were mostly owner-occupied houses in 1970 (renter share 40% or less, multifamily share 20% or less).

## 1970 field survey data

- `el_paso_1970_field_survey_areas.csv`: Table I values for the four statistical areas and the control stratum, transcribed from the City's 1971 Community Renewal Program survey (2,565 interviews, July to November 1970).
- `el_paso_1970_survey_areas_then_now.csv`: the same four areas matched to 2010 census tracts (by eye from the report's Figure 2), with census change from 1970 to 2015-19, 2020s code-violation and crowding measures, and 2026 parcel land use and zoning.

Tract sets: A = 17, 18, 19, 20, 21; B = 28, 29, 30, 32; C = 36.01, 36.02; D = 39.01, 39.02, 39.03. The match is approximate and was checked against the survey's household counts and renter shares.

## 1970 block data

- `el_paso_1970_blocks.csv`: 3,612 El Paso County blocks from the 1970 census block statistics (NHGIS dataset 1970_Cnt3): units, tenure, vacancy, structure type, units at address, persons per room, toilet and plumbing facilities, value and rent bins, race by sex. A value of -1 or blank means the cell was not published. Column names are explained in `el_paso_1970_blocks_codebook.txt`.
- NHGIS has no 1970 block boundaries for El Paso (its 1970 release covers 38 metros, not El Paso), so these blocks can be summarized by tract but not yet mapped.

## Block tables, 1990 to 2020

`blocks/el_paso_blocks_YYYY.csv.gz` holds El Paso County block counts for 1990, 2000, 2010 and 2020 (NHGIS 1990_STF1, 2000_SF1b, 2010_SF1a, 2020_DHCa): housing units, occupancy, vacancy, tenure and household size (1990 also has persons per room, units in structure, median rent and value). Codebooks sit beside them. Boundaries are not included yet.

`arizona_rio_grande_blocks_2000_2010.csv`: the 99 (2000) and 100 (2010) census blocks inside an approximate outline of the Arizona-Rio Grande plan area (Missouri Ave on the south, Campbell St on the west, Cotton St on the east, institutions to the north; the outline is drawn by eye from street positions), with each block's majority zoning today. Zoning is as of 2026, not as of 2000 or 2010.

`arizona_rio_grande_blocks_1950.csv`: 112 blocks of the 1950 census block statistics inside the same approximate plan-area outline, from a block layer digitized by the project owner (2,278 El Paso blocks). Columns are the 1950 published counts (units, tenure, condition and plumbing, crowding, rent) plus the block's majority zoning today.

## 1930 zoning and 1950 blocks

`el_paso_1950_blocks_zoning_1930.csv`: 865 blocks from the 1950 block statistics (project-owner digitization) that have enough homes and parcels and a clear 1930 zone. Columns give the 1930 zone (the zone most parcels sat in on the City's 1930 zoning map, house or apartment), today's block zone, 1950 renter share, share of homes run-down, homes per acre, the 1930 census renter share of the tract the block sits in, and new multifamily parcels (appraisal use code B, built 1950 or later) per 100 parcels. Parcels, not units. Used for the 1930-zone steps in the El Paso stop. Inputs: City of El Paso 1930 zoning and 1930 census layers; 1948 Sanborn address points digitized by the project owner (not in this repo).

## 1930 and 1940 households

`el_paso_1930_households_by_block.csv`: 515 blocks of the 1950 block layer with at least 5 households in the 1930 census records, placed by street address. Columns: 1930 zone (house or apartment), zone today, households, share renting, share of household members of Mexican origin (from the Hispanic-origin field), median 1940 wage income of the households that could be matched to the block (3 or more), new multifamily parcels per 100 since 1950, and 1950 renter share. Aggregates only. The person-level records, names and addresses are not in this repo.

Inputs: 1930 and 1940 geocoded census files for El Paso from the Urban Transition Historical GIS Project at Brown University (J. Logan), joined by record ID to an IPUMS USA full-count extract (tenure, rent, value, birthplace, Hispanic origin, wage income). 79% of 1930 households have coordinates. The 1940 files have no coordinates, so 1940 households were placed only when their street address matched a geocoded 1930 address (about 27%). 1930 renting and rent use the 1930 rent variable, 1940 wages are median household wage income of earners. Block results compare apartment-zoned and house-zoned blocks; with 1930 renting, origin and 1940 wages held equal the gap in new multifamily parcels is about 1 per 100 (range roughly -0.5 to 2.7).
