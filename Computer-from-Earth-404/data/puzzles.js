/* One place for every answer, so clues and unlock conditions stay consistent. */
window.PUZZLES = {
  login: { user: 'Atrox', pass: 'Atrox2099' },
  personal: 'lumen',
  research: '07022147',
  archive: 'era-3318',
  sanctum: '3142',
  unknown: 'HOPE1101',
  command: 'destroy_main_core',
  /* Current step = first entry whose "done" id is not yet solved. */
  hints: [
    { done: 'personal', list: ['Something on this laptop is locked and personal. Look in Downloads for a reminder.', 'A picture holds the name. Check Properties.', 'Pictures/first_flight.img, Properties.'] },
    { done: 'research', list: ['The journals say how the next lock was chosen.', 'You need the date the grid was lost and the month order.', 'The news site gives the day. The calendar picture gives the month number. Eight digits, DDMMYYYY.'] },
    { done: 'cipher', list: ['Research has an encrypted note.', 'What was the Main Core called at first?', 'decrypt genesis_note.enc followed by that name.'] },
    { done: 'sanctum', list: ['There is a recording next to the encrypted note.', 'Play it, or watch the pulses. Count each group.', 'mount sanctum followed by the four counts.'] },
    { done: 'unknown', list: ['Read the procedure in Sanctum.', 'Read the first letter of each spoken line in the final transmission. Then find the launch date in Pictures.', 'authenticate unknown.exe WORD then DDMM, joined together.'] },
    { done: 'finale', list: ['Explore every section of Unknown.exe.', 'Atrox never wrote the command whole. Look at how the protocol steps begin.', 'What to do, then what to do it to. Three words joined with underscores, in the Terminal.'] }
  ],
  /* Optional side path, not needed to finish. */
  optional: 'The Research Archive website wants an access ID. Something in the Recycle Bin has one.'
};
