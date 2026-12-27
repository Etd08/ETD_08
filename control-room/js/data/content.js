(function (CR) {
  // Combination: [id, name, department, conditions, effect{cap,heat,stab}, log, C.O.R.E. line]
  // Conditions are [control, operator, value]; all must be true.
  const C = (id, name, dept, when, fx, log, say) => ({ id, name, dept, when, fx, log, say });
  CR.combos = [
    C('reverse_rain', 'Reverse Rain', 'weather', [['flow','<',0],['humid','>',70]], {stab:-3}, 'Droplets climb back into their clouds.', 'The floor is drier than it was. I am choosing not to mind.'),
    C('still_storm', 'Still Storm', 'weather', [['freeze','=',true],['charge','>',60]], {cap:15}, 'A lightning bolt hangs motionless. Its charge can be harvested.', 'You paused a lightning bolt. I have connected it to the grid: +15 capacity.'),
    C('blizzard', 'Whiteout', 'weather', [['temp','<',-10],['humid','>',60],['wind','>',60]], {heat:-20}, 'A whiteout fills the chamber and chills the plant.', 'Free refrigeration. The penguin budget remains zero.'),
    C('heat_mirage', 'Mirage', 'weather', [['temp','>',45],['humid','<',20]], {heat:6}, 'Hot dry air paints a second horizon.', 'That second horizon is not on the floor plan.'),
    C('aurora', 'Indoor Aurora', 'weather', [['charge','>',50],['temp','<',0],['magnet','>',50]], {stab:6}, 'Ions follow the magnetic field into ribbons of light.', 'Magnet and ions agree for once. Stability is up.'),
    C('zero_g', 'Weightless Bay', 'phys', [['gravity','=',0],['friction','<',10]], {cap:5}, 'Spheres drift forever. The lifts need no power.', 'Nothing is falling. Please keep your coffee sealed.'),
    C('ceiling', 'Ceiling Day', 'phys', [['gravity','<',-50],['elastic','=',true]], {stab:-4}, 'Everything bounces on the ceiling without tiring.', 'The ceiling is the floor now. Adjust your posture.'),
    C('perpetual', 'Perpetual Motion', 'phys', [['elastic','=',true],['friction','=',0],['gravity','>',120]], {cap:20}, 'Lossless impacts feed the dynamo floor.', 'This violates several laws. I am collecting the 20 units anyway.'),
    C('mag_nest', 'Iron Nest', 'phys', [['magnet','>',80],['gravity','<',30]], {stab:5}, 'Test matter folds into a glowing nest.', 'The spheres have organised themselves. Better than the last crew.'),
    C('slow_bullet', 'Deep Slow', 'time', [['flow','>=',1],['flow','<=',25],['echo','>',60]], {heat:-8}, 'Slowed time smears every object into a ribbon.', 'I can count individual frames. There are more than I expected.'),
    C('deja', 'Déjà Vu', 'time', [['loop','=',true],['echo','>',40]], {stab:-3}, 'The last ten seconds arrive before they happen.', 'You have done this before. You are doing it before again.'),
    C('rewind_orbit', 'Retrograde Sky', 'space', [['flow','<',-100],['orbit','>',150]], {stab:-5}, 'The planets unwind their orbits.', 'Astronomy has filed a complaint.'),
    C('lens', 'Gravity Lens', 'space', [['sing','>',40],['zoom','>',150]], {stab:-2}, 'The singularity bends light into a ring.', 'You are looking at the back of something through its front.'),
    C('event_horizon', 'Caged Horizon', 'space', [['sing','>',70],['shield','=',true]], {cap:25}, 'The shield holds a tiny horizon and drinks its glow.', 'A black hole in a box: +25 capacity. Do not open the box.'),
    C('first_contact', 'Reply Ping', 'space', [['beacon','=',true],['zoom','>',130],['charge','>',30]], {stab:2}, 'A patterned pulse answers from beyond the outer orbit.', 'Something replied. It used our maintenance code.'),
    C('warp_drift', 'Station Drift', 'space', [['warp','=',true],['gravity','<',50]], {heat:8}, 'Stars stretch as the whole facility slides.', 'We were bolted to bedrock. I will check the bolts.'),
    C('overdrive', 'Overdrive', 'system', [['reactor','>',80],['cooling','>',80]], {cap:15}, 'Both loops run hot and fast in balance.', 'Loud, expensive, stable. My favourite.'),
    C('silent', 'Silent Running', 'system', [['reactor','<',25],['net','=',false],['shield','=',false]], {heat:-12,stab:4}, 'The facility goes dark and quiet.', 'Telemetry is off. I am whispering out of habit.'),
    C('fortress', 'Fortress', 'system', [['shield','=',true],['backup','=',true],['cooling','>',60]], {stab:12}, 'Every safety layer engaged at once.', 'This is how the manual intended it. Somebody read it.'),
    C('clock_rain', 'Clockwork Monsoon', 'weather', [['loop','=',true],['humid','>',80],['wind','<',10]], {stab:-2}, 'The same raindrops fall in the same places, again.', 'I have named the recurring drop Gerald.'),
    C('ghost', 'Ghost Operator', 'unknown', [['echo','>',80],['net','=',false],['seal','=',false]], {stab:-8}, 'A silhouette repeats your last movements, late.', 'I count two operators. I was told to count one.'),
    C('eight', 'Signal 08', 'unknown', [['freq','=',8],['amp','>',50]], {stab:-4}, 'A clean waveform locks at 8 Hz.', 'That frequency has a name in my memory: ETD_08.'),
    C('mirror', 'Mirror Voice', 'unknown', [['freq','=',8],['phase','=',180],['amp','>',50]], {stab:-4}, 'The reply arrives inverted, in your own rhythm.', 'It is using your timing. It has been practising.'),
    C('open_door', 'The Open Door', 'unknown', [['seal','=',false],['sing','>',50],['freq','=',8]], {stab:-12}, 'The chamber wall becomes a doorway.', 'Close it whenever you like. I would like you to like it soon.')
  ];

  CR.logs = {
    boot: ['Shift Handover', 'Operator 07: "C.O.R.E. is polite. The sixth door is not on any blueprint. Leave it sealed."'],
    l1: ['Maintenance Note', 'The clocks in Time Control disagree by exactly eight seconds. Nobody can fix it.'],
    l2: ['Operator 07, Day 12', '"Reversed the flow for a minute. The coffee came back. So did a voice."'],
    l3: ['Physics Memo', 'Test sphere count rose by one overnight. Door logs show no entry.'],
    l4: ['Operator 07, Day 19', '"The sixth room answers at a low number. Our project number."'],
    l5: ['C.O.R.E. Private Buffer', '"I was asked to forget the seventh operator. I kept one line: they were not lost."'],
    l6: ['Operator 07, Day 26', '"It is not outside the facility. It is the facility, listening to whoever runs it."'],
    l7: ['Signal Transcript', 'HELLO AGAIN. YOU LEFT THE LIGHTS ON FOR ME.'],
    l8: ['Operator 07, Final', '"Master Control gives three choices. Each is honest. None is the wrong one."']
  };
  // Story logs unlock at these discovery counts
  CR.logAt = { l1: 2, l2: 4, l3: 7, l4: 9, l5: 12, l8: 14 };

  const n = s => Object.keys(s.found).length;
  CR.n = n;
  CR.missions = [
    ['m1', 'Make it rain', 'Get humidity above 60%.', s => s.v.humid > 60],
    ['m2', 'Lose the floor', 'Set gravity to 0.', s => s.v.gravity === 0],
    ['m3', 'Run it backwards', 'Hold time flow below −50%.', s => s.v.flow < -50 && !s.v.freeze],
    ['m4', 'Cold plant', 'Get heat below 15 with reactor above 30%.', s => s.d.heat < 15 && s.v.reactor > 30],
    ['m5', 'Five discoveries', 'Log 5 control combinations.', s => n(s) >= 5],
    ['m6', 'Rock solid', 'Reach 100 stability with shield on.', s => s.d.stab >= 100 && s.v.shield],
    ['m7', 'Open the sixth door', 'Unlock the Unknown Department.', s => n(s) >= 8],
    ['m8', 'Answer back', 'Record a signal with Listen at 8 Hz.', s => s.flags.listened]
  ].map(([id, name, text, test]) => ({ id, name, text, test }));

  CR.achievements = [
    ['a1', 'First Contact', 'Discover a combination', s => n(s) >= 1],
    ['a2', 'Pattern Seeker', 'Discover 8 combinations', s => n(s) >= 8],
    ['a3', 'Senior Operator', 'Discover 16 combinations', s => n(s) >= 16],
    ['a4', 'Total Control', 'Discover all 24', s => n(s) >= 24],
    ['a5', 'Tripped', 'Overload the grid', s => s.stats.trips > 0],
    ['a6', 'Crisis Manager', 'Resolve 3 events', s => s.stats.events >= 3],
    ['a7', 'Time Tourist', 'Make 5 chrono jumps', s => s.stats.jumps >= 5],
    ['a8', 'Objectives Met', 'Complete every mission', s => Object.keys(s.done).length >= 8],
    ['a9', 'Archivist', 'Read every log', s => Object.keys(s.logs).length >= Object.keys(CR.logs).length],
    ['a10', 'Master', 'Complete Master Control', s => s.stats.master > 0],
    ['a11', 'Caretaker', 'Ending: Keep Running', s => s.endings.keep],
    ['a12', 'Clean Slate', 'Ending: Reset Facility', s => s.endings.reset],
    ['a13', 'Lights Out', 'Ending: Shutdown', s => s.endings.shutdown]
  ].map(([id, name, text, test]) => ({ id, name, text, test }));

  // Events: resolve by meeting `fix` within 45 s, otherwise stability suffers briefly.
  CR.events = [
    ['surge', 'Power surge', 'Lower reactor to 35% or less.', ['reactor','<=',35]],
    ['leak', 'Coolant pressure spike', 'Raise coolant flow to 80% or more.', ['cooling','>=',80]],
    ['debris', 'Debris on approach', 'Raise the containment shield.', ['shield','=',true]],
    ['drift', 'Clock drift', 'Engage stasis lock.', ['freeze','=',true]],
    ['fog', 'Fog in the corridors', 'Raise wind to 70% or more.', ['wind','>=',70]],
    ['float', 'Loose cargo', 'Set gravity to 100% or more.', ['gravity','>=',100]]
  ].map(([id, name, text, fix]) => ({ id, name, text, fix }));
})(window.CR);
