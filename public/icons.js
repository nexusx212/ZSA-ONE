// Rounded two-tone symbols on a common 24-unit grid.
const symbols={
 loan:['M6 2.5h8l5 5V20a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 20V4a1.5 1.5 0 0 1 1-1.5Z','M14 3v5h5M9 12h6M9 16h4'],
 exit:['M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h5','M9 12h12m-5-5 5 5-5 5'],
 Home:['M3 10.5 10.6 4a2.2 2.2 0 0 1 2.8 0l7.6 6.5V19a2 2 0 0 1-2 2h-4v-6a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v6H5a2 2 0 0 1-2-2Z','M1.7 11.5 3 10.5M21 10.5l1.3 1'],
 Family:['M14 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M2 19c0-6.5 16-6.5 16 0v1H2Z','M17 5a3.3 3.3 0 0 1 0 6.4M19 14.5q3 1 3 5'],
 Explore:['M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0','M16.5 7.5 14 14l-6.5 2.5L10 10Z M12 12h.01'],
 bank:['M2 8 11 3a2 2 0 0 1 2 0l9 5v1H2ZM3 19h18l1 2H2Z','M5 12v4.5M9.7 12v4.5M14.3 12v4.5M19 12v4.5M12 6.5h.01'],
 Community:['M5 16H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-6l-5 4Z','M21.5 8v9a2 2 0 0 1-2 2H19v3l-5-3h-2M6 8h8M6 11.5h5'],
 tree:['M15 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M8 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0M22 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0','M12 8v3.5M5 15v-1.5q0-2 2-2h10q2 0 2 2V15'],
 events:['M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2Z','M3 10h18M7.5 2.5v5M16.5 2.5v5M9 15.5l2 2 4-4'],
 media:['M8 3h12q2 0 2 2v11q0 2-2 2H8q-2 0-2-2V5q0-2 2-2Z','M2 7v12q0 3 3 3h13M6 15l4-4 3 3 4-5 5 6M12 7.5a1 1 0 1 1-2 0 1 1 0 1 1 2 0'],
 globe:['M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0','M2.5 12h19M12 2.5c-5.5 4-5.5 15 0 19 5.5-4 5.5-15 0-19Z'],
 games:['M7 6h10q3 0 4 5l1 6q0 5-4 2l-3-3H9l-3 3q-4 3-4-2l1-6q1-5 4-5Z','M6 11h4M8 9v4M15 12h.2M18 10h.2'],
 id:['M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2Z','M10 10a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0M5.5 15q3-4 6 0M15 10h4M15 14h3'],
 bell:['M6 9a6 6 0 0 1 12 0q0 4 2 6 2 3-8 3T4 15q2-2 2-6Z','M10 21q2 1.5 4 0'],
 heart:['M12 21 4 13C-3 5 7 0 12 7C17 0 27 5 20 13Z','M9 11h6M12 8v6'],
 biz:['M4 7h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V9q0-2 2-2Z','M8 7V5q0-2 2-2h4q2 0 2 2v2M2 12q10 4 20 0M12 13v3'],
 study:['M2 9l10-5 10 5-10 5Z','M6 11v6q6 5 12 0v-6M22 9v7'],
 goal:['M19 12a8 8 0 1 1-7-7','M12 9a3 3 0 1 0 3 3M12 12l6-6M17 7V4l3-2v3h3l-3 3Z'],
 news:['M3 4h14v15q0 2 2 2H5q-2 0-2-2Z','M17 9h4v10q0 2-2 2M7 9h6M7 13h6M7 17h3'],
 register:['M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M2 20q0-6 7-6t7 6Z','M19 7v6M16 10h6'],
 book:['M12 6Q8 3 2 5V19Q8 17 12 20Q16 17 22 19V5Q16 3 12 6Z','M12 6v14'],
 shield:['M12 2 21 6q0 12-9 16Q3 18 3 6Z','M8 12l3 3 5-6'],
 pulse:['M12 21 4 13C-3 5 7 0 12 7C17 0 27 5 20 13Z','M6 12h3l2-3 2 6 2-3h3'],
 next:['','M9 6l6 6-6 6'],close:['','M6 6l12 12M18 6 6 18'],plus:['','M12 4v16M4 12h16']
}
function icon(key){
 const [fill,line]=symbols[key]||symbols.book
 return '<svg class="symbol" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path fill="currentColor" fill-opacity=".14" d="'+fill+'"/><path d="'+line+'"/></svg>'
}
