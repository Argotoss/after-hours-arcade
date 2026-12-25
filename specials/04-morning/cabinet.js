/* Every forecast and every archived result runs through this same ledger. */
(function () {
  'use strict';
  const districts = ['Crown', 'Quays', 'Fen', 'Ridge'];
  const start = { sales: 0, trust: 61, aid: 41, charter: 70, poll: [55, 48, 42, 54] };
  const clamp = n => Math.max(0, Math.min(100, n));
  const approval = s => Math.round(s.poll.reduce((sum, n) => sum + n, 0) / 4);
  const votes = s => s.poll.filter(n => n >= 50).length;
  const diff = (from, to) => to.poll.map((n, i) => n - from.poll[i]);
  const shift = (s, changes) => s.poll.map((n, i) => clamp(n + changes[i]));

  // The districts most directly implicated in each of the fifteen stories.
  const audience = [[0, 2, 1], [3, 1, 0], [1, 0, 3], [0, 2, 3], [0, 1, 2]];
  const tone = [[4, 1, -1, 3], [-2, 1, -3, 0], [-4, -4, -6, -2]];
  // Charter, relief, then policy effects independent of the day's coverage.
  const policy = [
    [[-13, 15, [3, -8, 10, 0]], [7, -5, [3, 5, -7, 1]], [-3, 6, [6, 1, -3, -1]]],
    [[-12, 14, [-5, 6, 7, -4]], [6, -4, [3, 6, -3, 0]], [-4, 7, [1, 3, 1, 7]]],
    [[-14, 10, [5, -7, 5, 3]], [8, -3, [-1, 8, 0, 3]], [-5, 5, [-4, 6, 2, -2]]],
    [[-16, 8, [5, -6, -4, 4]], [10, -5, [4, 4, 2, -2]], [-3, 2, [-4, 5, 2, -1]]],
    [[-35, 4, [-3, -7, -1, 2]], [8, 0, [2, 1, 2, 1]], [3, -2, [0, 3, 1, 3]]]
  ];

  function project(before, day, turn) {
    const { lead, second, decision } = turn;
    const stories = window.MorningCopy[day].stories;
    const front = stories[lead], below = stories[second];
    const mainRegion = audience[day][lead], subRegion = audience[day][second];
    const reach = 4 + Math.floor(before.trust / 20);
    const followUp = before.interest === lead ? 4 : 0;
    const copies = followUp + [23, 26, 38][lead] + [1, 3, 6][second] +
      Math.floor((before.trust - 50) / 10) + [1, 0, 1, 0, 3][day];
    const credibility = [1, 6, -10][lead] + [0, 2, -3][second];
    // Apply each step separately so a district reaching 0 or 100 still has
    // a record whose individual movements sum to the published result.
    const top = { poll: shift(before, tone[lead].map((n, i) =>
      n + (i === mainRegion ? [2, -2, -3][lead] : 0))) };
    const printed = {
      ...before, sales: before.sales + copies, trust: clamp(before.trust + credibility),
      poll: shift(top, tone[second].map((n, i) =>
        Math.round(n / 2) + (i === subRegion ? (second === 0 ? 1 : -1) : 0)))
    };
    const report = { before, printed, after: printed, day, lead, second, decision, mainRegion,
      subRegion, front, below, reach, copies, followUp, leadPoll: diff(before, top), subPoll: diff(top, printed) };
    if (decision == null) return report;

    const [law, aid, policyPoll] = policy[day][decision];
    const answer = decision === front.wants ? 'lead' : decision === below.wants ? 'second' : 'cut';
    const response = districts.map((_, i) => {
      const first = i === mainRegion ? reach : Math.ceil(reach / 3);
      const other = i === subRegion ? 3 : 1;
      return (answer === 'lead' ? first : -first) + (answer === 'second' ? other : 0);
    });
    // Decrees invite scrutiny, hearings put witnesses in demand and deals send
    // buyers looking for official terms in the next edition.
    const ordered = { poll: shift(printed, policyPoll) };
    const after = {
      ...printed, charter: clamp(printed.charter + law), aid: clamp(printed.aid + aid),
      interest: [2, 1, 0][decision],
      poll: shift(ordered, response)
    };
    return { ...report, after, policyPoll: diff(printed, ordered), response: diff(ordered, after),
      answer, order: window.MorningCopy[day].orders[decision] };
  }

  function ending(s, last) {
    const count = votes(s);
    let verdict;
    if (last.decision === 0) {
      verdict = count >= 3
        ? ['A popular exception', 'Three cheers drown out the chamber clock. The crowds like your government enough to let it outlive the law. No date is set for the next count.']
        : ['The long emergency', 'Soldiers shutter the counting room. From the far bank you can hear the other districts ringing their own bells. The sixth morning belongs to the decree.'];
    } else if (s.charter < 50) {
      verdict = ['A charter in name', 'The emergency seal goes back in its box. Too many doors have lost their locks. Ministers discover how easy it is to govern without asking.'];
    } else if (s.aid < 50) {
      verdict = ['The empty benches', 'The charter holds. The first public sitting is nearly empty. Whole streets are still out fetching bread and clean water.'];
    } else if (last.decision === 2) {
      verdict = count >= 3
        ? ['Four keys to the city', 'The districts ratify your orders. The caretaker council shares the keys to the chamber. No one can lock the others out again.']
        : ['A narrow truce', 'The districts refuse a common mandate. The council trades one veto for another until the food convoys start moving under a new seal.'];
    } else if (count < 3) {
      verdict = ['The people say no', 'Parliament strikes down your temporary orders. The rescue boats keep working under ordinary law. You leave by the same door as everyone else.'];
    } else {
      verdict = ['The sixth morning', 'The count ratifies your orders. Bread carts are running, the chamber is open, and your signature has lost its extraordinary power. The republic can argue again.'];
    }
    const paper = s.trust < 50
      ? ['A paper of rumors', 'The correction fills the top half of the next edition. Even the tide tables are being checked twice.']
      : s.sales < 160
        ? ['The last daily', 'The printers take their pay in shares. The Herald will come out once a week until it can afford more ink.']
        : ['An independent press', 'The presses are paid for. A small notice under the masthead asks for a full-time court reporter.'];
    return { verdict, paper, count };
  }

  window.Cabinet = { districts, start, approval, votes, diff, project, ending };
}());
