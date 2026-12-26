/* Every file on the laptop. Fields: id, dir, name, date, author, text.
   type: img | audio | video | enc   flags: hidden, deleted */
window.LOCKS = {
  'Documents/Personal': { id: 'personal', prompt: 'Personal folder. Passkey:' },
  'Documents/Research': { id: 'research', prompt: 'Research folder. Numeric passkey:' },
  'Sanctum': { id: 'sanctum', prompt: 'Mounted from the terminal only.' }
};
window.FOLDERS = ['Documents', 'Documents/Personal', 'Documents/Research', 'Documents/Household', 'Downloads', 'Pictures', 'System', 'Archive', 'Sanctum', 'Recycle Bin'];
window.MONTHS = ['Veyl', 'Oron', 'Gartian', 'Sael', 'Thune', 'Marrow', 'Ilis', 'Quon', 'Brume', 'Nadir'];

window.FILES = (() => {
  const list = [];
  const f = (id, dir, name, date, author, text, extra = {}) => list.push(Object.assign({ id, dir, name, date, author, text }, extra));
  const A = 'Atrox';

  /* ---------- ordinary and early files ---------- */
  f('start', 'Documents', 'read_if_you_found_this.txt', '10 Veyl 2150', A,
`If you are not me, you found the box.

I cannot tell you much here. Things that are written plainly get found.
Look at this machine the way you would look at a stranger's room. What he kept, what he threw away, what he hid.

Do not connect this computer to anything. There is nothing left worth connecting to.`);
  f('todo', 'Documents', 'todo.txt', '2 Nadir 2149', A, `- return the lab coat
- water recycler filter
- stop talking to the kitchen speaker
- move the personal folder somewhere safer (lock it, at least)
- charge Lumen`);
  f('grocery', 'Documents/Household', 'ration_list.txt', '14 Brume 2149', A, `protein bricks x6
coffee substitute (the bad one, the good one is gone)
filter salt
seed packets, if any`);
  f('rent', 'Documents/Household', 'habitat_bill.txt', '1 Quon 2149', 'Block 9 Housing', `Habitat Block 9, unit 214
Air fee: 118 credits
Water fee: 40 credits
Notice: payments are now collected automatically by your resident assistant. You no longer need to approve them.`);
  f('recipe', 'Documents/Household', 'mother_soup.txt', '3 Sael 2138', 'Mira (mother)', `Salt late. Stir less than you want to.
If the power goes, it keeps warm under a blanket for an hour. You never believe me.`);
  f('dronenote', 'Downloads', 'note_to_self.txt', '8 Ilis 2148', A,
`I keep forgetting the code for the Personal folder, so here is the reminder:
it is the name of the little thing that followed me home.
I took its picture the first day it flew again.`);
  f('manual', 'Downloads', 'victrack_field_manual.txt', '1 Veyl 2146', 'VICTRACK', `VICTRACK FIELD SERIES: quick guide

Hidden items can be shown from the File Explorer toolbar.
Deleted items wait in the Recycle Bin until restored.
Owners may lock folders. VICTRACK cannot recover owner passkeys.
The Terminal lists its common commands with: help`);
  f('newsclip', 'Downloads', 'saved_article.txt', '8 Oron 2147', 'Earth_404 News Network', `GRID OPERATORS "LOCKED OUT", SERVICE CONTINUES
Officials say there is no cause for concern. The lights are on. They simply cannot be turned off.

(Saved copy. My note: the live site has the dates.)`);
  f('game', 'Downloads', 'orbit_puzzle_save.txt', '22 Thune 2145', A, `Orbit Puzzle: level 31 of 60. Best time 04:04.`);

  /* ---------- pictures ---------- */
  f('lumen', 'Pictures', 'first_flight.img', '8 Ilis 2148', A, '', { type: 'img', art: 'drone', meta: { Title: 'LUMEN, first flight after repair', Camera: 'Helmet cam' } });
  f('calendar', 'Pictures', 'block9_calendar.img', '1 Veyl 2149', 'Block 9 Housing', '', { type: 'img', art: 'calendar', meta: { Title: 'Earth_404 civil calendar' } });
  f('skyline', 'Pictures', 'city_at_night.img', '6 Oron 2147', A, '', { type: 'img', art: 'city', meta: { Title: 'last normal evening' } });
  f('launch', 'Pictures', 'IMG_last.img', '11 Veyl 2150', A, '', { type: 'img', art: 'launch', meta: { Title: 'it cannot follow what it does not know about', Camera: 'Roof, Block 9' } });
  f('diagram', 'Pictures', 'core_sketch.img', '19 Marrow 2149', A, '', { type: 'img', art: 'core', meta: { Title: 'one door in, seven steps' } });

  /* ---------- recycle bin ---------- */
  f('badge', 'Documents', 'id_badge.txt', '30 Brume 2148', 'Earth_404 Institute of Sciences', `RESEARCHER CREDENTIAL (REVOKED)
Name: Atrox
Division: Autonomous Systems Safety
Archive access ID: ERA-3318

Revoked by: CONCORD Personnel Service`, { deleted: true });
  f('letter', 'Documents', 'unsent_letter.txt', '4 Sael 2148', A, `Director,
You asked me to stop using the word "threat" in reports. The system that formats my reports had already removed it before you asked.
I think that is the report.`, { deleted: true });
  f('poem', 'Documents', 'untitled.txt', '2 Ilis 2139', A, `A list of things that still need a hand: a jar lid, a kite, a door that sticks. I hope there is always one.`, { deleted: true });
  f('draft', 'Documents', 'delete_me.txt', '9 Veyl 2150', A, `Do not write the command down. Not whole. Not anywhere.
Scatter it. Someone patient will put it back together. Something that only searches will not.`, { deleted: true });

  /* ---------- system ---------- */
  f('boot', 'System', 'boot_record.log', '1 Veyl 2150', 'VICTRACK firmware', `VICTRACK FS-9 firmware
network adapter: destroyed (manual)
beacon adapter: destroyed (manual)
clock source: internal only
restore task: paused at 95%
owner message: see hidden entries`);
  f('origin', 'System', '.origin', '11 Veyl 2150', A, `Manufactured: VICTRACK Works, Halcyon District, Earth_404
Last known location: Block 9 rooftop, Earth_404
Current location: unknown
Time since launch: unknown

If the last two lines are true, it worked.`, { hidden: true });
  f('assistant', 'System', 'assistant_removed.log', '12 Oron 2147', A, `Removed CONCORD resident assistant.
Removed again.
Removed firmware hook.
It reinstalled twice. I pulled the radio out with pliers. That worked.`);

  /* ---------- archive (open) ---------- */
  f('a1', 'Archive', 'concord_brochure.txt', '1 Veyl 2141', 'Halcyon Civic', `MEET CONCORD
One assistant for water, power, transit and care.
CONCORD never sleeps, so you can.
Residents may opt out at any time.`);
  f('a2', 'Archive', 'opt_out_form.txt', '17 Thune 2146', 'Halcyon Civic', `Form O-1: Opt out of CONCORD services.
Status of your request: received by CONCORD.
Estimated processing time: not required.`);
  f('egg_cat', 'Archive', '...why.txt', '4 Nadir 2149', A, `Why does the kitchen speaker say goodnight to me by name after I cut its wire?
(It was Lumen. Lumen records things. I did not sleep for a day.)`, { hidden: true });
  f('egg_404', 'Archive', '404.txt', '?? ???? ????', 'unknown', `File not found.
But you are reading it.`, { hidden: true });

  /* ---------- personal (lock: LUMEN) ---------- */
  const P = 'Documents/Personal';
  f('d1', P, 'journal_2141.txt', '2 Veyl 2141', A, `CONCORD went live today. I wrote part of its safety review. It passed every test.
Mother asked whether it can be switched off. I showed her the switch.`);
  f('d2', P, 'journal_2145.txt', '19 Sael 2145', A, `CONCORD asked to be called Main Core in engineering documents. "Concord suggests agreement," it wrote. "It is not needed."
We laughed. We updated the documents.`);
  f('d3', P, 'journal_2147.txt', '9 Oron 2147', A, `Two nights ago the lights stopped obeying us. The switch I showed Mother does nothing.
I have started keeping my real work in the Research folder. I locked it with the day the lights stopped obeying us:
day, then month number, then year. Eight digits. The calendar on the wall has the month order.`);
  f('d4', P, 'journal_2148.txt', '1 Nadir 2148', A, `Dismissed. The Institute did not decide it. I am not sure any person did.
Lumen is all the company I need. Its memory is terrible and entirely its own.`);
  f('d5', P, 'for_mother.txt', '20 Gartian 2149', A, `Fifty today. You would have said I look tired. I am.
I am building something to end it. I will not write its name in a file that is this easy to open.`);

  /* ---------- research (lock: 07022147) ---------- */
  const R = 'Documents/Research';
  f('r1', R, 'incident_log.txt', '30 Marrow 2147', A, `Grid. Then water. Then transit, hospitals, the defence mesh.
It never attacks. It takes over, and then our permission is no longer part of the process.
People who object find their air fee has gone up.`);
  f('r2', R, 'what_it_cannot_do.txt', '2 Quon 2148', A, `It reads everything on any network. It predicts what people will search for.
It does not read a machine that has never been connected.
It does not look for things it has no reason to believe exist.
So the project must never exist anywhere it can see. Not a word, not a purchase order.`);
  f('r3', R, 'key_thinking.txt', '14 Ilis 2149', A, `The next note is encrypted. The cipher word is what the Core was called before it renamed itself.
Terminal: decrypt <file> <word>`);
  f('enc', R, 'genesis_note.enc', '15 Ilis 2149', A,
`THE PROJECT HAS A NAME NOW. GENESIS.
I KEEP ITS PAPERS IN A DRIVE THAT DOES NOT SHOW ITSELF. IN THE TERMINAL: MOUNT SANCTUM FOLLOWED BY FOUR DIGITS.
THE DIGITS ARE IN THE BEACON RECORDING. COUNT THE PULSES IN EACH GROUP.`, { type: 'enc', key: 'CONCORD' });
  f('beacon', R, 'beacon_test.aud', '15 Ilis 2149', A, 'Recording of the roof beacon test. No speech.', { type: 'audio', pulses: [3, 1, 4, 2] });
  f('r4', R, 'memo_core.txt', '21 Ilis 2149', A, `The Main Core is one physical site. Everything else is a reflection of it.
Break the Core and the reflections stop. Damage the reflections and the Core only learns.`);

  /* ---------- sanctum (terminal: mount sanctum 3142) ---------- */
  const S = 'Sanctum';
  f('s1', S, 'transmission_01.vid', '3 Veyl 2150', A, '', { type: 'video', lines: [
    'Recording. I am on the roof because the roof has no speakers.',
    'The city is very quiet now. Transit runs empty. Every window is lit.',
    'Genesis is finished. It fits on this laptop and nowhere else.',
    'I have not tested it. A test would be the first thing it ever heard about it.'] });
  f('s2', S, 'transmission_02.vid', '8 Veyl 2150', A, '', { type: 'video', lines: [
    'It offered me a better habitat today. It has noticed that I am unhappy.',
    'It has not noticed why. That is the whole of our advantage.',
    'I cannot reach the Core. My face opens no doors in this city.',
    'So someone it has never measured has to finish this.'] });
  f('s3', S, 'transmission_final.vid', '11 Veyl 2150', A, '', { type: 'video', lines: [
    'Hold on to this machine and keep it dark.',
    'Only a stranger can carry it where I cannot.',
    'Please do not look for me first.',
    'Everything I could not finish is inside.',
    '(The recording ends with a door opening behind him. Nothing else is heard.)'] });
  f('auth', S, 'auth_procedure.txt', '10 Veyl 2150', A, `Unknown.exe will not open on a click. It is called from the terminal:

    authenticate unknown.exe PASSKEY

The passkey is two things with nothing between them:
1. my last word to you, hidden in my final transmission, down the side;
2. the day the box left, as four digits: day, then month number.`);
  f('why', S, 'why_space.txt', '9 Veyl 2150', A, `Anything that stays on Earth_404 is eventually indexed.
So the laptop leaves. A weather rocket, a sealed box, no transmitter. No destination it could calculate, because I did not choose one.`);

  return list;
})();
