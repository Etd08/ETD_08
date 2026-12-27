window.CR = window.CR || {};
(function (CR) {
  // Control types: range [min,max,default], toggle [default], button.
  const R = (id, label, min, max, def, unit, note) => ({ id, type: 'range', label, min, max, def, unit, note });
  const T = (id, label, def, note) => ({ id, type: 'toggle', label, def, note });
  const B = (id, label, note) => ({ id, type: 'button', label, note });

  CR.departments = [
    { id: 'time', name: 'Time Control', code: 'T-01', color: '#a78bfa', controls: [
      R('flow', 'Time flow', -200, 200, 100, '%', 'Speed and direction of every simulation'),
      T('freeze', 'Stasis lock', false, 'Stops facility time'),
      T('loop', 'Causal loop', false, 'Repeats the clock every 10 seconds'),
      R('echo', 'Temporal echo', 0, 100, 0, '%', 'Leaves trails on every monitor'),
      B('jump', 'Chrono jump', 'Skips facility clock forward 1 hour') ] },
    { id: 'phys', name: 'Physics Control', code: 'P-02', color: '#60a5fa', controls: [
      R('gravity', 'Gravity', -100, 200, 100, '%', 'Negative values fall upward'),
      R('friction', 'Friction', 0, 100, 50, '%', 'Slows test spheres'),
      R('magnet', 'Magnetic field', 0, 100, 0, '%', 'Pulls spheres to the core'),
      T('elastic', 'Perfect elasticity', false, 'No energy lost on bounce'),
      B('inject', 'Inject spheres', 'Adds a burst of test matter') ] },
    { id: 'weather', name: 'Weather Control', code: 'W-03', color: '#4fe3ff', controls: [
      R('temp', 'Temperature', -60, 60, 20, '°C', 'Chamber air temperature'),
      R('humid', 'Humidity', 0, 100, 40, '%', 'Above 60% forms precipitation'),
      R('wind', 'Wind', 0, 100, 15, '%', 'Pushes clouds and rain'),
      R('charge', 'Ion charge', 0, 100, 0, '%', 'Above 60% strikes lightning'),
      B('seed', 'Seed clouds', 'Forces a 12 second downpour') ] },
    { id: 'space', name: 'Space Control', code: 'S-04', color: '#818cf8', controls: [
      R('orbit', 'Orbital speed', 0, 300, 100, '%', 'Planet velocity'),
      R('zoom', 'Telescope zoom', 50, 200, 100, '%', 'Magnification'),
      R('sing', 'Singularity mass', 0, 100, 0, '%', 'Bends orbits, costs stability'),
      T('beacon', 'Deep beacon', false, 'Transmits into the dark'),
      T('warp', 'Warp field', false, 'Stretches the stars') ] },
    { id: 'system', name: 'System Control', code: 'Y-05', color: '#34d399', controls: [
      R('reactor', 'Reactor output', 0, 100, 50, '%', 'More power, more heat'),
      R('cooling', 'Coolant flow', 0, 100, 50, '%', 'Removes heat, uses power'),
      T('shield', 'Containment shield', false, 'Raises stability, uses power'),
      T('backup', 'Backup cells', false, 'Adds 20 units of capacity'),
      T('net', 'Internal network', true, 'C.O.R.E. telemetry link'),
      B('reboot', 'Safe reboot', 'Clears faults and returns every control to safe values') ] },
    { id: 'unknown', name: 'Unknown Department', code: '?-06', color: '#f472b6', controls: [
      R('freq', 'Carrier frequency', 0, 100, 0, 'Hz', 'Something is tuned to a small number'),
      R('amp', 'Amplitude', 0, 100, 0, '%', 'Signal strength'),
      R('phase', 'Phase', 0, 360, 0, '°', 'Alignment of the reply'),
      T('seal', 'Containment seal', true, 'Keeps the chamber closed'),
      B('listen', 'Listen', 'Records what answers at this setting') ] }
  ];
  CR.controls = {};
  CR.departments.forEach(d => d.controls.forEach(c => { c.dept = d.id; CR.controls[c.id] = c; }));
})(window.CR);
