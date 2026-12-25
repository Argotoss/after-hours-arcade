/* Each exhibit has a physical location and a specific provenance. */
window.MaydayCase = (() => {
  const sites = [
    {
      id: 'glass', title: 'Flight deck', part: 'Altimeter film', code: 'A1', x: 510, y: 585,
      tag: '04:17:12', source: 'Pressure capsule · cockpit',
      clue: 'A brass stylus has scratched a single deep hook through zero.',
      detail: 'The last minute of film slopes to sea level. The needle reaches zero at 04:17:12. The line then runs off the scale into increasing pressure. There is no climb.',
      item: 'One descent through zero'
    },
    {
      id: 'gear', title: 'Wheel well', part: 'Undercarriage', code: 'A2', x: 695, y: 710,
      tag: 'SEALED', source: 'Forward landing gear · mechanical',
      clue: 'The wheel is still inside. Both locking hooks hold.',
      detail: 'Intact paint bridges both door seams. The tire has no grit or rubber scuff. A fresh crease runs back along the belly, with salt crystals deep under the folded skin.',
      item: 'Gear stowed on impact'
    },
    {
      id: 'engine', title: 'Port engine', part: 'Fuel manifold', code: 'B1', x: 925, y: 740,
      tag: '04:16:42', source: 'Port nacelle · flow register',
      clue: 'A split in the shared fuel line has worn smooth against a bracket.',
      detail: 'The register trips thirty seconds before contact. Both feeds lose pressure together. The fracture sits under old chafe marks. The bent fan blades show no powered rotation at impact.',
      item: 'Fuel pressure lost upstream'
    },
    {
      id: 'cabin', title: 'Cabin break', part: 'Cabin wire', code: 'B2', x: 1150, y: 600,
      tag: '04:17:04', source: 'Cabin interphone · wire spool',
      clue: 'A voice comes through the static. “Leave the wheels up. Brace.”',
      detail: 'A second voice follows. “Two engines quiet. Put her down alongside the fishing boats.” The cabin clock and the cockpit clock were set to the same harbor signal.',
      item: 'Crew prepared for water'
    },
    {
      id: 'aerial', title: 'Dorsal aerial', part: 'Uplink cache', code: 'C1', x: 1420, y: 533,
      tag: 'TX 7C', source: 'Airframe · transmitter buffer',
      clue: 'There is a single outgoing LAND frame, serial 7C.',
      detail: 'The switch sends LAND at surface contact, even with the wheels up. Frame 7C contains the last eight seconds of motion. At 04:17:15 seawater shorts the transmitter. Its fuse is still open.',
      item: 'One frame sent from the aircraft'
    },
    {
      id: 'box', title: 'Tail cone', part: 'Flight recorder', code: 'C2', x: 1750, y: 505,
      tag: '04:17:12', source: 'Recorder · direct trace',
      clue: 'A three-part jolt cuts across the tape. Short, long, short.',
      detail: 'The recorder marks the contact as frame 7C. The peaks measure 1.8, 3.2 and 2.1 g. Both engines have been winding down since 04:16:42. The water sensor stays wet for the remainder of the tape.',
      item: 'Distinctive three-peak impact'
    },
    {
      id: 'relay', title: 'Relay mooring', part: 'Buoy receipt', code: 'D1', x: 2100, y: 665,
      tag: '04:23:12', source: 'K-6 buoy · carbon copy',
      clue: 'A paper strip curls out of the mooring’s oil-filled case.',
      detail: 'K-6 stores a nearby transmission until its next shore slot. At 04:23:12 it forwarded frame 7C with three peaks of 1.8, 3.2 and 2.1 g. The harbor printer dates entries by arrival.',
      item: 'Shore logged the time of receipt'
    }
  ];
  return { sites };
})();

window.MaydayCase.questions = [
  {
    label: 'The emergency', title: 'What forced Lark 72 down?',
    options: ['A jammed nose wheel', 'A failure in the common fuel feed', 'Loss of the radio link'],
    key: 1, proof: ['engine', 'box'],
    why: 'Old wear opened a hole in the common line. Pressure fell on both feeds thirty seconds before the impact.',
    hint: 'Compare the first lost reading with the order of the failures. Which one affects both engines?'
  },
  {
    label: 'The landing', title: 'Where did the first contact happen?',
    options: ['On the water, with the gear up', 'On a runway, followed by a climb', 'Only on the harbor printer'],
    key: 0, proof: ['gear', 'cabin', 'glass'],
    why: 'The locked gear and the cabin order agree. The aircraft settled on its belly and the altimeter never came back up.',
    hint: 'A green LAND message records contact with any surface. Compare the wheel doors to the order in the cabin.'
  },
  {
    label: 'The discrepancy', title: 'Why is there a second LAND entry?',
    options: ['A second aircraft shared the call sign', 'The pilot lifted off and landed again', 'A moored relay delivered the original frame late'],
    key: 2, proof: ['relay', 'aerial'],
    why: 'The buoy held frame 7C for a later shore slot. The printer gave the copy a fresh arrival time.',
    hint: 'Check the frame number on both receipts. Could the aircraft still transmit after the first impact?'
  }
];
