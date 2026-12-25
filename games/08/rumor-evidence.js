(() => {
  'use strict';

  function element(tag, name, text) {
    const node = document.createElement(tag);
    node.className = 're-' + name;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function button(name, text, click) {
    const node = element('button', name, text);
    node.type = 'button';
    node.addEventListener('click', click);
    return node;
  }

  // Segment words in scripts without spaces, and keep emoji sequences intact.
  const segmenter = typeof Intl.Segmenter === 'function' && new Intl.Segmenter(undefined, { granularity: 'word' });
  function* segments(text) {
    if (segmenter) {
      yield* segmenter.segment(text);
    } else {
      for (const match of text.matchAll(/[\p{L}\p{M}\p{N}]+(?:['’][\p{L}\p{M}\p{N}]+)*|[^\s\p{L}\p{N}]+/gu)) {
        yield { segment: match[0], index: match.index };
      }
    }
  }

  // Keep the original offsets for highlighting. Match whole words, ignoring
  // case and spacing but keeping changes to punctuation such as a missing '?'.
  function excerpts(text) {
    const tokens = [];
    for (const { segment, index } of segments(text)) {
      if (!segment.trim() || /^\p{Cf}+$/u.test(segment)) continue;
      tokens.push({ key: segment.normalize().toLowerCase(), start: index, end: index + segment.length,
        word: /[\p{L}\p{N}]/u.test(segment) });
    }
    const spans = new Map();
    for (let i = 0; i < tokens.length; i++) {
      let key = '';
      for (let j = i; j < Math.min(i + 5, tokens.length); j++) {
        key += (i === j ? '' : ' ') + tokens[j].key;
        if (!spans.has(key)) {
          spans.set(key, { key, start: tokens[i].start, end: tokens[j].end, tokens: tokens.slice(i, j + 1) });
        }
      }
    }
    return spans;
  }

  function pick(index, other, shared, hints) {
    let best, high = -Infinity;
    for (const span of index.values()) {
      if (other.has(span.key) !== shared) continue;
      const words = span.tokens.filter(token => token.word);
      const novel = words.filter(token => !other.has(token.key)).length;
      // Prefer a short distinctive phrase. Keep question marks and words
      // quoted by the clue attached to the part that makes them meaningful.
      const last = span.tokens.at(-1).key;
      const ending = /[.?!。！？]$/u.test(last);
      const score = Math.min(novel, 3) * 5 - Math.abs(words.length - 3) * 2
        + (words.some(token => hints.has(token.key)) ? 8 : 0)
        + (ending ? 1 : 0) + (/[?？]/u.test(last) && !other.has(last) ? 8 : 0)
        - Math.max(0, span.end - span.start - 32) / 8 - (span.tokens.length - words.length) * 0.3;
      if (score > high) {
        best = span;
        high = score;
      }
    }
    return best;
  }

  function trace({ seed, claim, clue, circle }) {
    const original = excerpts(seed), rumor = excerpts(claim);
    const hints = new Set(Array.from(clue.matchAll(/["“]([^"“”]+)["”]/gu), match => match[1].normalize().toLowerCase()));
    const first = pick(original, rumor, false, hints), second = pick(rumor, original, false, hints);
    const common = pick(original, rumor, true, hints);
    const rounds = [];
    if (first) rounds.push({ answer: 0, spans: [first, null] });
    if (second) rounds.push({ answer: 2, spans: [null, second] });
    if (common) {
      // When a phrase survives the edit, occasionally trace that link too.
      const words = common.tokens.filter(token => token.word).length;
      if (words > 1 && rounds.length === 2 && (seed.length + circle) % 3 === 0) rounds.shift();
      if (!rounds.length || (rounds.length === 1 && words)) {
        rounds.push({ answer: 1, spans: [common, rumor.get(common.key)] });
      }
    }
    if (!rounds.length) rounds.push({ answer: 1, spans: [null, null] });
    if ((seed.length + claim.length + circle) % 2) rounds.reverse();
    return rounds;
  }

  function mount(container, caseData, onVerified) {
    const { seed, claim, source, truth, clue, altered } = caseData;
    const texts = [seed, claim], rounds = trace(caseData);
    const root = element('div', 'workbench');
    // Holding Enter on the last answer must not activate the newly focused button.
    root.addEventListener('keydown', event => {
      if (event.repeat && event.key === 'Enter') event.preventDefault();
    });
    const chain = element('div', 'chain');
    const posts = texts.map((text, i) => {
      const post = element('article', i ? 'rumor' : 'original');
      const label = element('div', 'label', i ? 'Rumor' : 'Original');
      if (!i && source) label.append(element('bdi', 'author', source.startsWith('@') ? source : '@' + source));
      const copy = element('div', 'copy', /[^\s\p{Cf}]/u.test(text) ? text : 'No text');
      copy.dir = 'auto';
      post.append(label, copy);
      chain.append(post);
      return copy;
    });

    const note = element('div', 'note');
    if (clue) note.append(element('strong', 'key', 'Clue'), element('bdi', 'clue', clue));
    const panel = element('div', 'panel');
    const prompt = element('div', 'prompt', 'Where does this fragment appear?');
    const count = element('span', 'count');
    prompt.append(count);
    const strip = element('div', 'strip');
    const sample = element('bdi', 'sample');
    strip.append(sample);
    const choices = element('div', 'choices');
    choices.setAttribute('role', 'group');
    const feedback = element('div', 'feedback');
    feedback.setAttribute('role', 'status');
    feedback.setAttribute('aria-atomic', 'true');
    const labels = ['Original only', 'Both posts', 'Rumor only'];
    const keys = labels.map((label, answer) => button('choice', label, () => check(answer)));
    choices.append(...keys);
    panel.append(prompt, strip, choices);
    root.append(chain, note, panel, feedback);
    container.replaceChildren(root);
    let step = 0, finished = false;

    function showRound() {
      const { spans } = rounds[step];
      const span = spans[0] || spans[1];
      const text = spans[0] ? seed : claim;
      count.textContent = (step + 1) + ' / ' + rounds.length;
      sample.textContent = span ? text.slice(span.start, span.end) : 'No text';
      choices.setAttribute('aria-label', 'Fragment ' + (step + 1) + ' of ' + rounds.length +
        '. Where does “' + sample.textContent + '” appear?');
      for (const key of keys) key.classList.remove('re-miss');
    }

    function highlight() {
      posts.forEach((post, index) => {
        const text = texts[index];
        const matches = rounds.slice(0, step).map(round => round.spans[index]).filter(Boolean);
        if (!matches.length) return;
        post.parentElement.classList.add('re-matched');
        post.replaceChildren();
        let cursor = 0;
        for (const { start, end } of matches.sort((a, b) => a.start - b.start)) {
          if (end <= cursor) continue;
          if (start > cursor) post.append(text.slice(cursor, start));
          post.append(element('mark', 'mark', text.slice(Math.max(start, cursor), end)));
          cursor = end;
        }
        post.append(text.slice(cursor));
      });
    }

    function check(answer) {
      if (finished || step >= rounds.length) return;
      const current = rounds[step];
      if (answer !== current.answer) {
        keys[answer].classList.add('re-miss');
        feedback.textContent = answer === 1 ? 'Only one post matches. Check the words and punctuation.'
          : current.answer === 1 ? 'Look again in the other post, too.'
          : answer === 0 ? 'The original is missing that fragment. Try again.' : 'The rumor is missing that fragment. Try again.';
        return;
      }
      step++;
      highlight();
      if (step < rounds.length) {
        showRound();
        const pinned = ['Matched in the original.', 'Matched in both posts.', 'Matched in the rumor.'];
        feedback.replaceChildren(pinned[answer], element('span', 'sr', ' Next fragment “' + sample.textContent + '”'));
        return;
      }

      const result = element('div', 'result');
      result.append(element('strong', 'verified', 'Source verified'));
      if (altered) result.append(element('bdi', 'finding', altered));
      if (truth) result.append(element('bdi', 'truth', truth));
      const use = button('use', 'Use verified source', () => {
        if (finished || root.parentNode !== container) return;
        finished = true;
        use.disabled = true;
        onVerified();
      });
      result.append(use);
      panel.replaceWith(result);
      feedback.textContent = ['Source verified', altered, truth].filter(Boolean).join('. ');
      feedback.classList.add('re-sr');
      use.focus();
    }

    showRound();
    return () => {
      finished = true;
      root.remove();
    };
  }

  globalThis.RumorEvidence = { mount };
})();
