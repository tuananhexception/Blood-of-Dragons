// Survey grid A–I west to east, 0–8 north to south. The first road joins
// the two exits. The next two start at invasion gates. Further roads are loops.
const surveys=[
 // Bãi Sậy, Cầu Gỗ, Bến Lau
 [330,225,174,'E8 E7 D6 D4 F3 F1 F0','A4 B4 D4','I6 H6 F7 E7','D6 F6 G5 F3'],
 [300,275,127,'C8 C7 E6 E2 G1 G0','A2 B2 E2','I5 H5 G6 E6','B2 C4 E4'],
 [385,247,195,'F8 F7 H5 G3 E2 E0','A5 B5 C3 E2','I3 H3 G3','F7 C7 B5','C3 D5 F5 G3','D5 C7'],
 // Bamboo groves: fork, switchbacks, two intersecting circuits
 [318,310,132,'D8 D7 B5 D3 G2 G0','A3 B3 D3','I6 H6 G4 G2','D7 F6 G4','B5 B3'],
 [366,270,118,'G8 G7 C7 B5 F4 G2 C2 C0','A5 B5','I4 H4 F4','C7 D5 F4','B5 B2 C2'],
 [340,340,164,'E8 E7 C6 C3 E1 E0','A6 B6 C6','I2 H2 G3 E1','E7 G6 G3','C3 E5 G3','C6 E5 G6'],
 // Quarry rail, branching tunnels, terraced camp
 [425,249,125,'F8 F7 B6 B4 H4 H2 D1 D0','A4 B4','I2 H2','F7 F4','B4 B2 D1'],
 [310,385,101,'C8 C7 E7 E5 G5 G3 C3 C1 F1 F0','A2 B2 C3','I6 H6 G5','E5 B5 B7 C7','G3 H2 F1'],
 [410,300,150,'E8 E6 H6 H3 E3 E0','A3 B3 E3','I4 H4 H3','B3 B6 E6','H6 H4','B6 D4 E3','E6 G5 H4'],
 // Pools, stepping islands, lotus lake
 [367,289,155,'G8 G7 E6 B5 C3 F2 F0','A5 B5','I3 H3 F2','E6 H5 H3','E6 C3'],
 [357,315,119,'D8 D7 F6 D4 F2 D1 D0','A6 B6 D7','I2 H2 F2','B6 B3 D4','F6 H5 H2','B3 D1'],
 [400,349,138,'E8 E7 B5 B3 E1 E0','A4 B4 B3','I4 H4 H5','E7 H5 H3 E1','B5 B4','H3 H4','B4 E4 H4','E4 E1'],
 // Ravine, wind valley, maple canopy
 [321,394,115,'B8 B7 D6 F6 H4 E3 C1 C0','A2 B2 C1','I6 H6 F6','B2 B5 D6','E3 D6'],
 [436,242,152,'E8 E7 B7 C4 G3 H1 F1 F0','A4 B4 C4','I5 H5 G3','C4 B1 F1','E7 H5','E7 E4 G3'],
 [394,340,200,'F8 F7 D5 E3 H2 H0','A5 B5 D5','I6 H6 F7','B5 B2 E3','D5 C7 F7','E3 G5 H6','B2 D1 H2'],
 // Sandstone escarpment, western ramparts, temple courts
 [442,275,170,'C8 C7 F7 G4 D3 D0','A2 B2 D3','I4 H4 G4','C7 B5 D3','F7 H6 H4','B2 C1 D1 D3'],
 [419,301,135,'H8 H7 E7 E5 B5 B2 F2 F0','A3 B3 B2','I5 H5 E5','B5 B3','E5 F2','H5 H2 F2'],
 [385,379,180,'E8 E7 C7 C5 E5 E3 G3 G1 E1 E0','A5 B5 C5','I3 H3 G3','C5 C1 E1','G3 G7 E7','B5 B3 C3 E3','E5 H5 H3'],
 // Snow ridge, high pass, broken spiral
 [356,395,121,'F8 F7 C5 G4 B2 D1 D0','A5 B5 C5','I4 H4 G4','F7 H6 H4','C5 B2'],
 [460,298,103,'D8 D7 B6 D4 H5 G3 D2 G1 G0','A4 B4 D4','I5 H5','B6 B4','D4 D2','G3 G1'],
 [402,412,141,'E8 E7 H7 H2 C2 C5 F5 F0','A2 B2 C2','I4 H4 H2','H7 H4','C5 B7 E7','F5 H4','C2 E1 F1 F0'],
 // Charcoal pits, warehouse alleys, siege camp
 [414,305,164,'G8 G7 D7 B5 E3 G3 G0','A5 B5','I3 H3 G3','B5 B1 E3','G7 H5 G3','D7 E3','B1 G1 G3'],
 [465,318,125,'B8 B7 B4 E4 E2 H2 H0','A6 B6 B4','I6 H6 H2','B7 B6','B6 H6','B4 B2 E2','E4 H4 H6','E4 E6 H6'],
 [421,388,173,'F8 F7 H6 F4 C4 B2 E1 E0','A4 B4 C4','I2 H2 E1','F7 C6 C4','F4 H2','B2 B4 B7 C6','H2 H6','C4 E1'],
 // Fog forest, outpost, midnight gorge
 [372,423,133,'D8 D7 F5 C3 D1 D0','A6 B6 D7','I5 H5 F5','B6 C3','F5 H2 F1 D1','C3 H2'],
 [473,327,148,'G8 G7 C6 B3 E2 E0','A3 B3','I6 H6 G7','E2 H2 H6','B3 D4 G4 H2','C6 D4','G4 G7','C6 B7 D7 G7'],
 [420,434,108,'E8 E7 H6 G3 D4 B2 F1 F0','A5 B5 D4','I3 H3 G3','E7 B5','D4 F6 H6','B5 B2','G3 F1'],
 // East gate, forward camp, the inner citadel
 [480,316,160,'H8 H7 E7 E3 B3 B0','A6 B6 B3','I3 H3 E3','E7 B6','B3 B1 H1 H3','H7 H5 E5 E3','H5 H3'],
 [460,380,184,'C8 C7 C5 G5 G2 E2 E0','A5 B5 C5','I3 H3 G2','C7 F7 H6 H3','C5 B3 D2 E2','D2 D4 G5','F7 G5','B3 B5','C7 B6 B5'],
 [486,443,199,'E8 E7 C7 C5 G5 G3 E3 E0','A3 B3 E3','I5 H5 G5','E7 G7 G5','C5 C3 B3','C3 C1 E1 E3','G3 G1 E1','E7 E5 E3','B3 B6 C7','H5 H2 G1']
]
function survey(index){
 const [dx,dy,width,...lines]=surveys[index]
 function point(k){return {x:(k.charCodeAt(0)-69)*dx,y:(+k[1]-4)*dy}}
 const roads=lines.map((s,i)=>({points:s.split(' ').map(point),width:i?width*.77:width}))
 const main=roads[0].points
 return {roads,span:4*max(dx,dy)+228,exits:[main.at(-1),roads[1].points[0],roads[2].points[0],main[0]]}
}
