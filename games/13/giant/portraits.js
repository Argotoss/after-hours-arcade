// Hand-cut colour plates for the witness stand.
(() => {
  'use strict';

  // Every plate and clipping mask gets the impression's own prefix. A witness
  // can be on the stand, in the cast and in an open notebook at the same time.
  let impression = 0;
  const wash = (name, x, y, ...inks) =>
    `<linearGradient id="@${name}" x1="0" y1="0" x2="${x}" y2="${y}">${inks.map((ink, i) =>
      `<stop offset="${i / (inks.length - 1)}" stop-color="#${ink}"/>`).join('')}</linearGradient>`;

  const printing = `
    ${wash('gold', .28, 1, 'fff7be', 'ffda75', 'df9338', '9c4929', 'ffe894')}
    <radialGradient id="@rouge">
      <stop stop-color="#df4837" stop-opacity=".76"/>
      <stop offset="1" stop-color="#d83230" stop-opacity="0"/>
    </radialGradient>
    <pattern id="@tone" patternUnits="userSpaceOnUse" width="4.3" height="4.3" patternTransform="rotate(28)">
      <circle cx="2" cy="2" r="1" fill="#351524" stroke="none"/>
    </pattern>
    <pattern id="@hatch" patternUnits="userSpaceOnUse" width="4.5" height="8" patternTransform="rotate(34)">
      <path d="M1 0V8" fill="none" stroke="#251824" stroke-width="1.25"/>
    </pattern>
    <path id="@spark" d="M0 -15L2 -2L12 0L2 2L0 15L-2 2L-12 0L-2 -2Z" fill="#fff9cd" stroke="none"/>`;

  // Cut the iris to the actual lids so a sidelong or lowered gaze never
  // breaks the ink contour. Light always comes from the high left window.
  function eye(side, opening, x, y, radius) {
    return `
      <defs><clipPath id="@${side}"><path d="${opening}"/></clipPath></defs>
      <path d="${opening}" fill="#ffefcb" stroke-width="1.8"/>
      <g clip-path="url(#@${side})">
        <g transform="translate(${x} ${y}) scale(${radius / 10})">
          <circle r="10" fill="url(#@iris)" stroke-width="1.8"/>
          <circle r="5.9" fill="#101620" stroke="none"/>
          <path d="M2 7Q5 6 6 4" stroke="#ffe8aa" stroke-width="1.1" fill="none"/>
          <circle cx="-3.3" cy="-3.2" r="2.55" fill="#fffde1" stroke="none"/>
        </g>
      </g>`;
  }

  // A cut star with alternating long and short points, inlaid on the turban.
  function starPin() {
    const points = Array.from({length: 8}, (_, i) => {
      const tip = i % 2 ? 31 : 41;
      return `<g transform="rotate(${i * 45})">
        <path d="M-6 -12L0 -${tip}L6 -12L0 -5Z" fill="url(#@gold)" stroke-width="1.8"/>
        <path d="M0 -${tip - 4}L0 -9L-4.5 -13Z" fill="#fff4af" stroke="none"/>
        <path d="M0 -${tip - 6}L4.6 -13L0 -10Z" fill="#b5602b" stroke="none"/>
      </g>`;
    }).join('');
    return `<g transform="translate(222 104) rotate(-12)">
      <circle r="24" cy="3" fill="#11242a" stroke-width="2.5"/>
      <circle r="21.5" fill="#99512e" stroke="#f8c861" stroke-width="2.3"/>
      ${points}
      <circle r="13" fill="url(#@gold)" stroke-width="2"/>
      <path d="M-9 -4L-3 -10L6 -8L10 1L4 9L-5 9L-10 2Z" fill="#13504e" stroke-width="1.4"/>
      <path d="M-9 -4L-3 -9L5 -7L0 0L-6 3Z" fill="#6ce2c6" stroke="none"/>
      <path d="M-5 8L0 1L8 1L4 7Z" fill="#238f81" stroke="none"/>
      <use href="#@spark" transform="translate(-5 -6) scale(.8)"/>
      <use href="#@spark" transform="translate(21 -20) scale(.63)"/>
      <use href="#@spark" transform="translate(0 37) scale(.45)"/>
    </g>`;
  }

  function adaEyes(m) {
    // One eyebrow stays arched until the magician gives up the trick.
    const left = [
      'M237 185Q264 162 300 186Q269 198 247 190Z',
      'M237 185Q264 155 300 185Q269 201 247 191Z',
      'M237 185Q266 173 299 190Q271 199 248 192Z'
    ][m];
    const right = [
      'M345 183Q365 163 389 177L384 184Q367 193 345 183Z',
      'M345 183Q365 157 389 177L384 186Q364 195 345 183Z',
      'M345 186Q367 173 389 179L384 186Q365 194 345 186Z'
    ][m];
    const brows = [
      'M216 162Q237 144 255 144Q275 144 302 155L306 161Q294 162 274 154Q252 145 216 162ZM340 155Q370 132 394 152Q374 143 356 155L343 161Z',
      'M216 151Q238 135 257 141L303 157L309 166Q291 163 274 154Q248 141 216 151ZM338 162Q371 138 392 151L394 155Q373 147 355 162L341 168Z',
      'M216 170Q242 153 261 153L303 146L306 152Q293 158 271 159Q241 158 216 170ZM341 149Q365 147 393 161Q375 156 355 156L341 155Z'
    ][m];
    const lashes = [
      'M299 186Q267 152 234 179L219 174L229 183L222 181L239 190Q264 165 299 186ZM345 183Q362 159 386 172L397 166L391 176L384 182Q365 168 345 183Z',
      'M299 185Q268 145 235 178L220 172L229 181L222 180L239 189Q264 158 299 185ZM345 183Q365 150 386 172L398 165L390 179L385 182Q365 161 345 183Z',
      'M299 190Q271 165 236 181L219 176L228 185L222 183L242 190Q269 177 299 190ZM345 186Q366 167 386 175L398 170L389 183Q365 177 345 186Z'
    ][m];
    const dx = [0, -6, -3][m], dy = [0, -1, 8][m];
    return `
      <path fill="#833d34" stroke="none" d="M214 162Q261 140 304 174L307 195L278 184L242 185L221 177ZM338 169Q362 143 394 161L394 178L365 177L342 189Z"/>
      <path fill="#552833" stroke="none" d="M221 171Q257 146 293 176L240 186ZM344 176Q365 151 391 168L382 181Z"/>
      <path fill="none" stroke="#ffc179" stroke-width="2.1" d="M229 166Q251 152 273 164M354 163Q370 154 385 162"/>
      <path d="${brows}" fill="#251a24" stroke-width="1.7"/>
      ${m === 1 ? '<path d="M312 157L319 166M333 152L328 165M318 147L323 153" stroke="#793333" stroke-width="2.1" fill="none"/>' : ''}
      ${eye('near', left, 273 + dx, 182 + dy, 10.9)}
      ${eye('far', right, 369 + dx, 179 + dy, 9.5)}
      <path d="${lashes}" stroke-width="1.4"/>
      <path d="M246 192Q262 199 280 195M377 189L385 186" fill="none" stroke-width="1.8"/>
      <path d="M246 197Q265 207 285 198M350 191Q362 199 378 193M233 192L221 196M233 195L226 201" fill="none" stroke="#77312f" stroke-width="1.6"/>
      <path d="M258 204L276 203M358 198L371 197" fill="none" stroke="#ee9b56" stroke-width="1.7"/>`;
  }

  function adaMouth(m) {
    return [
      `<path d="M279 258Q291 263 309 254Q318 250 326 257Q333 249 344 255L359 262Q348 280 329 282Q311 283 298 273Z" fill="#842032"/>
       <path d="M282 260Q303 266 316 262L328 265L353 261Q337 272 310 269Z" fill="#351925" stroke-width="1.2"/>
       <path d="M304 270Q322 274 350 265Q331 289 304 270Z" fill="#e24f42" stroke="none"/>
       <path d="M315 274L329 274M312 256L318 256" stroke="#ff9e74" fill="none" stroke-width="2.3"/>
       <path d="M287 259Q281 261 278 255M358 263L364 258" fill="none" stroke="#682b2e" stroke-width="2"/>`,
      `<path d="M282 270L308 255Q319 251 326 258Q335 252 343 258L361 270Q347 279 330 279Q307 281 296 271Z" fill="#8a2031"/>
       <path d="M286 269Q309 262 326 265Q348 263 358 270L329 271L304 269Z" fill="#341721" stroke-width="1.3"/>
       <path d="M301 270L348 271Q326 285 301 270Z" fill="#d04139" stroke="none"/>
       <path d="M316 274L331 274" fill="none" stroke="#f68768" stroke-width="2"/>
       <path d="M286 267L280 274M355 267L361 273" fill="none" stroke="#682b2e" stroke-width="2.2"/>`,
      `<path d="M287 268Q304 252 317 254L326 258Q336 251 346 258L357 268Q346 287 329 288Q311 288 298 275Z" fill="#922638"/>
       <path d="M293 268Q313 259 325 264Q339 260 353 268Q343 280 328 279Q307 278 293 268Z" fill="#391c29" stroke-width="1.2"/>
       <path d="M304 266L325 266L344 265L340 269Q324 273 307 269Z" stroke="none" fill="#ffdbad"/>
       <path d="M303 276Q328 286 348 275Q329 296 303 276Z" stroke="none" fill="#db5143"/>
       <path d="M318 282L332 283" fill="none" stroke="#ff9c6e" stroke-width="2.4"/>`
    ][m];
  }

  function ada(m) {
    return `
    <title id="@caption">Ada Crane, magician in an ivory suit and a star-pinned silk turban</title>
    <defs>
      ${wash('skin', 1, .34, 'f6ad66', 'd78349', 'ae5638', '793133')}
      ${wash('silk', .94, .5, '7ad7b4', '15867e', '09555b', '142735')}
      ${wash('ivory', .92, .55, 'fff6cc', 'ffdfa0', 'e2ae74', '986143')}
      ${wash('linen', .86, .8, 'fffbe1', 'ffe9b6', 'edc18a', 'c18958')}
      ${wash('iris', .15, 1, '241e24', '623525', 'c07832')}
      ${printing}
    </defs>
    <!-- A squared dinner jacket. The left shoulder catches the full window. -->
    <path d="M-10 570L15 461Q24 425 55 416L183 368L224 329L355 315L418 355L538 407Q570 416 579 463L611 570Z" fill="url(#@ivory)" stroke-width="6"/>
    <path d="M0 558L21 458Q29 433 55 422L178 375L119 421L68 429L41 450ZM50 451L110 433L87 485L65 465L57 519L30 545Z" fill="#fff7d4" stroke="none"/>
    <path d="M74 565L78 471L106 528L106 447L176 565ZM309 565L454 399L525 428L489 445L524 448L497 470L534 529L558 459L611 568Z" fill="#a66c49" stroke="none"/>
    <path d="M-3 565L65 488L45 566ZM99 565L101 486L142 564ZM435 422L524 435L482 500L494 566H342ZM540 510L568 465L590 565H534Z" fill="url(#@tone)" stroke="none" opacity=".8"/>
    <path d="M36 473Q44 442 74 435M29 498L34 484M77 448L94 497M85 451L105 480M109 512L117 554M516 422Q559 430 566 466M522 439L544 465M507 457L528 530M496 484L507 507" fill="none" stroke-width="2.7"/>
    <path d="M196 364Q238 338 241 261L351 271Q340 339 396 361L320 476L236 433Z" fill="url(#@skin)" stroke-width="4"/>
    <path d="M241 282L352 286L351 318L322 361L294 384L292 354L237 307Z" stroke="none" fill="#6b2930"/>
    <path d="M241 285L322 314L351 289L351 322L324 349Q275 333 241 285Z" fill="#361c26" stroke="none"/>
    <path d="M215 363L236 325L239 353L268 407Z" fill="#f3a45b" stroke="none"/>
    <path d="M195 355Q261 409 315 406L381 349L408 386L363 570H244Z" fill="#10222c" stroke-width="4"/>
    <path d="M231 389L315 407L376 365L314 442L346 418L321 520L284 474L301 442Z" fill="url(#@silk)" stroke="none"/>
    <path d="M229 333Q281 376 360 337L365 348Q286 392 226 343Z" stroke-width="2" fill="#1d1b25"/>
    <path d="M232 338Q285 380 360 342" fill="none" stroke="url(#@gold)" stroke-width="3.1"/>
    <g transform="translate(306 369)" stroke-width="1.9">
      <path d="M0 -11L13 0L0 25L-13 0Z" fill="url(#@gold)"/>
      <path d="M0 -5L7 1L0 16L-7 1Z" fill="#177486"/>
      <path d="M-4 0L0 -3V9Z" stroke="none" fill="#92d6b3"/>
    </g>
    <!-- Long shawl lapels with a satin facing and a narrow welt. -->
    <path d="M235 310L194 337L110 395L170 423L122 449L252 573H325L248 412Q219 362 235 310Z" fill="url(#@linen)" stroke-width="4.6"/>
    <path d="M235 313Q196 373 245 440L322 569L250 414Q219 359 235 313Z" fill="#fffae0" stroke-width="1.8"/>
    <path d="M119 394L206 345L154 392L192 418L148 411ZM133 451L176 424L156 451L259 564Z" stroke="none" fill="#fff8d5"/>
    <path d="M168 425L205 417L169 450L261 563L138 449Z" fill="url(#@hatch)" opacity=".34" stroke="none"/>
    <path d="M352 313L390 334L483 390L435 417L491 446L360 571H291L378 396Q380 345 352 313Z" fill="url(#@ivory)" stroke-width="4.8"/>
    <path d="M352 314Q413 349 388 422L299 568L289 567L369 393Q378 344 352 314Z" fill="url(#@linen)" stroke-width="2.6"/>
    <path d="M396 349L474 390L426 416L449 387L411 369L399 402ZM431 421L480 448L358 563L453 447Z" fill="#ffdda0" stroke="none"/>
    <path d="M434 418L409 420L451 445L336 561L387 465Z" fill="url(#@hatch)" opacity=".45" stroke="none"/>
    <path d="M124 393L202 346M174 432L135 451L239 548M212 341Q187 381 233 444M357 551L478 447L438 426M396 344L472 389L436 408" stroke="#915334" stroke-width="1.7" fill="none"/>
    <path d="M434 495L509 473L515 483L437 507Z" fill="#f2bc86" stroke-width="2.4"/>
    <path d="M440 491L470 461L474 481L491 458L498 475Z" fill="#164b51" stroke-width="2.3"/>
    <g transform="translate(316 541)" stroke-width="2">
      <circle cy="3" r="13"/><circle r="12" fill="url(#@gold)"/>
      <path d="M0 -8L2 -2L8 0L2 2L0 8L-2 2L-8 0L-2 -2Z" fill="#16484b" stroke="none"/>
    </g>
    <g transform="translate(0 ${[0, 1, 7][m]}) rotate(${[-3, 1, 6][m]} 300 207)">
      <!-- Rolled hair, the distant earring, and the back of the silk wrap. -->
      <path d="M195 245Q158 230 166 188Q114 134 159 82Q180 42 233 37Q310 -6 385 40Q445 59 442 123Q457 168 398 219L366 114L223 162Z" fill="url(#@silk)" stroke-width="5"/>
      <path d="M179 210Q158 167 201 124L275 97L396 99Q432 136 400 202L379 151L299 126L216 198L206 232Z"/>
      <path d="M394 230L401 260M401 260Q380 279 404 298Q422 276 401 260Z" fill="url(#@gold)" stroke-width="2.6"/>
      <path d="M202 176Q200 111 268 78L348 71Q400 86 404 151L404 170L397 192L404 212Q405 229 393 255L373 298Q360 329 340 335Q325 341 305 334L274 319Q241 300 220 263L211 247Q181 254 174 217Q171 187 198 196Z" fill="url(#@skin)" stroke-width="4.7"/>
      <path d="M203 202L211 164L253 117L313 111L267 148L239 157L218 184L229 212L258 241L249 258L269 299L229 266L212 234L193 244L182 227L180 204L193 200Z" fill="#efa65d" stroke="none"/>
      <path d="M203 156L236 91L378 85L399 125L398 157L365 124Q301 110 236 152L219 185Z" fill="#773033" stroke="none"/>
      <path d="M217 162L254 119L327 102L387 118L363 125Q315 113 279 131Z" fill="url(#@tone)" stroke="none"/>
      <path d="M356 122L396 127L402 165L395 191L402 214L391 250L378 274L367 305L346 328L319 336Q351 315 354 287L366 266L359 245L378 223L371 206L381 193L388 158Z" fill="#712b31" stroke="none"/>
      <path d="M396 210L400 223L389 256L370 298L348 327L337 333L360 302L373 266L385 246Z" fill="#41212a" stroke="none"/>
      <path d="M217 214L246 240L271 257L279 292L313 326L330 336L306 332L269 313L236 280L222 257Z" fill="#a14834" stroke="none"/>
      <path d="M221 227L248 247L261 274L276 301L306 331L279 321L244 290L227 259ZM356 194L389 204L371 246L363 264L350 243L367 223Z" fill="url(#@tone)" stroke="none" opacity=".72"/>
      <path d="M216 226Q232 203 259 206L293 213L268 230L246 232Z" fill="#f6af65" stroke="none"/>
      <ellipse cx="260" cy="232" rx="46" ry="30" fill="url(#@rouge)" stroke="none"/>
      <ellipse cx="384" cy="220" rx="17" ry="26" fill="url(#@rouge)" stroke="none"/>
      <path d="M182 215Q182 190 201 209L211 229L198 238L195 226L188 219L196 213Z" fill="#9c4932" stroke="#783531" stroke-width="1.7"/>
      <path d="M189 211Q192 205 198 212L205 223L200 228L197 221L190 218Z" fill="#54212a" stroke="none"/>
      ${adaEyes(m)}
      <!-- Bridge, nostril wings, philtrum and the planes of the chin. -->
      <path d="M315 175L330 170L336 200L350 219L352 230L342 237L318 241L300 233L309 216Z" fill="#934032" stroke="none"/>
      <path d="M318 172L327 179L330 207L339 222L321 229L308 222L315 212Z" fill="#e18c4a" stroke="none"/>
      <path d="M322 187L325 208L331 219L317 222L316 214Z" fill="#ffbb6c" stroke="none"/>
      <path d="M339 204L350 220Q355 230 340 234M302 221Q295 228 302 233" stroke="#52212b" fill="none" stroke-width="2.2"/>
      <path d="M303 232Q309 225 319 234L327 237L318 237Q310 233 303 232ZM335 235Q339 229 346 231L341 235Z" fill="#3c2028" stroke-width="1.6"/>
      <path d="M315 239L319 249L329 251L332 241L327 244Z" fill="#8e3932" stroke="none"/>
      <path d="M295 234Q282 244 280 253M355 231Q365 239 366 252M274 273Q276 285 288 294" stroke="#873531" fill="none" stroke-width="1.9"/>
      <path d="M287 241L277 255M290 285L299 295" stroke="#e78d54" fill="none" stroke-width="1.5"/>
      <g stroke="#4a1f2c" stroke-width="2.1">${adaMouth(m)}</g>
      <path d="M305 289Q325 294 343 286L330 297L315 296Z" fill="#7e3030" stroke="none"/>
      <path d="M309 303Q322 298 334 305L319 311L305 308Z" fill="#e28c52" stroke="none"/>
      <circle cx="253" cy="224" r="2.6" fill="#48222a" stroke="none"/>
      <!-- Temple curl and sculpted turban folds. -->
      <path d="M194 194Q174 160 204 128L256 115Q211 136 217 169Q220 191 206 205Q211 181 203 170L202 202Z" stroke-width="2.5"/>
      <path d="M198 178Q184 159 212 142Q199 156 203 172L212 186L205 193Z" stroke="none" fill="#524139"/>
      <path d="M155 168Q129 135 157 84Q194 39 252 34Q325 -1 381 42Q437 49 443 108Q456 151 411 187L398 142Q361 111 306 113Q258 112 219 144L193 178L184 191Z" fill="url(#@silk)" stroke-width="5.3"/>
      <path d="M162 85Q201 42 255 39Q317 8 372 42Q288 21 222 94L190 134L156 152Q147 126 176 95L202 78L163 116Z" fill="#3bb29c" stroke="none"/>
      <path d="M156 90Q176 48 250 36Q307 7 367 34M152 113Q169 72 225 61M158 145Q160 120 186 102M198 74Q254 31 311 27" fill="none" stroke="#ffdb83" stroke-width="3.1"/>
      <path d="M159 164Q179 145 215 127L190 177L183 186ZM216 101Q257 35 338 36Q287 46 259 79L234 115ZM213 85Q217 59 272 38Q239 46 199 82Z" fill="#174c51" stroke="none"/>
      <path d="M202 105Q268 17 377 41Q419 44 435 83Q381 46 316 78L225 120Z" fill="url(#@silk)" stroke-width="3.6"/>
      <path d="M218 97Q266 37 353 42L322 52L367 50Q288 58 242 103Z" fill="#58c5a6" stroke="none"/>
      <path d="M229 91Q271 48 324 46M252 95Q316 43 401 58" stroke="#a2d9a8" fill="none" stroke-width="2.5"/>
      <path d="M199 127Q248 83 318 67Q395 39 432 85Q447 107 441 133Q428 163 412 172L399 139Q351 105 297 114Q250 119 213 149L191 174Z" fill="url(#@silk)" stroke-width="3.5"/>
      <path d="M231 106Q327 53 395 68Q333 65 270 106L299 102L245 124Z" fill="#57bda5" stroke="none"/>
      <path d="M247 116Q339 62 400 78Q425 88 428 117Q395 90 358 91L389 108Q319 87 247 116Z" fill="#09424c" stroke="none"/>
      <path d="M262 116Q358 73 408 125L406 104Q430 121 414 164L401 137Q349 101 262 116Z" fill="#122d39" stroke="none"/>
      <path d="M279 106Q360 79 403 119L407 131Q348 94 279 106ZM418 86Q448 113 423 149L411 162L421 121Z" fill="url(#@hatch)" stroke="none" opacity=".67"/>
      <path d="M239 103Q314 59 370 65M241 116Q303 81 347 80M179 165L206 137M392 71Q431 79 436 113" stroke="#78c9aa" fill="none" stroke-width="2.3"/>
      <path d="M204 149Q310 69 397 132M196 158L183 180M187 99L169 124M426 147L413 162" fill="none" stroke="url(#@gold)" stroke-width="3.3"/>
      ${starPin()}
      <g transform="translate(201 245) rotate(${[3, -1, -6][m]})">
        <circle r="10.8" fill="url(#@gold)" stroke-width="2.4"/>
        <circle r="5.4" fill="#104e51" stroke-width="1.4"/>
        <path d="M0 10V20" stroke="#412027" stroke-width="6"/>
        <path d="M0 9V21" stroke="#fed775" stroke-width="3"/>
        <path d="M0 15Q-38 49 0 62Q37 49 0 15Z" fill="url(#@gold)" stroke-width="2.5"/>
        <path d="M0 24Q-24 47 0 55Q24 47 0 24Z" fill="url(#@silk)" stroke-width="1.8"/>
        <path d="M-3 32Q-9 39 -8 44" stroke="#fff3ac" stroke-width="2.5" fill="none"/>
        <use href="#@spark" transform="translate(-6 -5) scale(.53)"/>
      </g>
    </g>`;
  }

  function flecks(ink, marks) {
    return `<g stroke="none" fill="${ink}">${marks.map(([x, y, r]) =>
      `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;
  }

  function fennEyes(m) {
    const far = [
      'M190 188Q204 164 233 184Q226 200 203 198L195 195Z',
      'M190 188Q207 157 234 181Q226 203 201 199L194 195Z',
      'M190 190Q207 175 232 189Q219 201 199 197Z'
    ][m];
    const near = [
      'M269 186Q295 159 330 184Q320 200 291 199L276 194Z',
      'M269 184Q297 151 331 182Q322 204 290 201L275 194Z',
      'M270 190Q299 175 330 190Q316 202 291 200L276 196Z'
    ][m];
    const brows = [
      'M182 167L192 156L213 151L231 141L238 143L234 151L208 160ZM262 151L269 139L293 150L319 150L347 167L322 160L295 161L278 156L282 160Z',
      'M182 162L194 149L215 143L232 132L237 141L227 149L207 152ZM262 143L270 130L291 141L321 145L348 159L322 154L297 153L278 148L282 153Z',
      'M181 175L191 166L214 159L233 146L236 156L226 164L209 166ZM262 157L268 144L290 157L319 162L345 179L316 171L291 169L277 163L280 167Z'
    ][m];
    const lids = [
      'M189 189Q204 160 233 184Q206 167 190 191ZM269 186Q294 151 335 184L327 187Q298 162 269 186Z',
      'M189 189Q206 151 234 181Q206 161 190 191ZM269 184Q297 144 335 181L329 185Q298 155 269 184Z',
      'M189 190Q206 168 232 189Q206 177 191 193ZM270 190Q296 168 334 190L327 193Q299 180 270 190Z'
    ][m];
    const dx = [-1, -6, 4][m], dy = [0, -2, 8][m];
    return `
      <path d="M183 169L200 160L229 156L244 164L232 192L210 180L189 193ZM262 165L277 155L326 163L343 186L312 177L272 195L259 179Z" fill="#bb6645" stroke="none"/>
      <path d="M191 179Q205 159 225 173M273 172Q296 154 324 174" fill="none" stroke="#753026" stroke-width="2.1"/>
      <path d="${brows}" fill="#903821" stroke="#442121" stroke-width="1.8"/>
      <path d="${['M195 156L217 151M274 146L294 153L315 153','M192 151L214 146M274 137L295 146L313 147','M192 168L213 162M274 152L293 162L316 165'][m]}" stroke="#f08b43" stroke-width="1.8" fill="none"/>
      <path d="M196 195Q212 202 233 190L218 210L194 203ZM269 191L288 198L333 187L323 206L290 212Z" fill="#cf714b" stroke="none"/>
      ${eye('far', far, 210 + dx, 186 + dy, 10.1)}
      ${eye('near', near, 296 + dx, 186 + dy, 11.6)}
      <path d="${lids}" fill="#251920" stroke-width="1.35"/>
      <path d="M197 201L212 205L225 202M282 201Q303 211 323 199M325 197L333 193" stroke="#8f442e" stroke-width="1.8" fill="none"/>
      <path d="M198 205L211 208M292 210L310 209" stroke="#ffda91" stroke-width="2" fill="none"/>
      ${m === 1 ? `<path d="M232 129Q248 134 268 124M239 140L246 147M259 135L252 143" stroke="#9e4b31" stroke-width="2" fill="none"/>
        <path d="M346 186Q340 203 341 207Q344 218 352 211Q357 207 350 196Z" fill="#ffc985" stroke="#88392c" stroke-width="1.6"/>
        <path d="M345 200L345 206" stroke="#fff4c2" stroke-width="3"/>` : ''}
      ${m === 2 ? '<path d="M238 153L242 161M263 148L255 158L255 166" stroke="#a9573b" fill="none" stroke-width="1.9"/>' : ''}`;
  }

  function fennMouth(m) {
    return [
      `<path d="M222 272L236 263L247 265Q263 257 278 264L295 274Q277 274 268 281L244 281L231 276Z" stroke="none" fill="#b9563c"/>
       <path d="M222 272Q237 266 247 270L262 267Q280 267 295 274L284 273L264 272L244 273L234 270Z" fill="#4a2424" stroke-width="1.5"/>
       <path d="M239 275L270 274L264 279L248 279Z" fill="#ec9061" stroke="none"/>
       <path d="M290 270L296 277M221 269L221 275M245 286L261 286L271 282" stroke="#7f392b" fill="none" stroke-width="1.8"/>`,
      `<path d="M222 273Q232 261 247 265L260 261L280 264L299 279L285 277Q264 290 237 281Z" stroke="none" fill="#b55036"/>
       <path d="M223 273Q233 266 244 269Q273 259 297 278Q270 272 248 278L234 276Z" fill="#462224" stroke-width="2"/>
       <path d="M230 272L244 270Q265 264 283 273L258 273L243 276L233 275Z" fill="#ffebbc" stroke="none"/>
       <path d="M244 280L270 278M220 271L220 278M287 268L299 279" stroke="#7f392b" fill="none" stroke-width="2"/>`,
      `<path d="M222 272Q233 260 246 264Q260 258 274 265L292 277Q262 301 235 285Z" fill="#b85b42" stroke="none"/>
       <path d="M225 273L237 268L247 269Q265 262 290 277L274 282Q253 290 236 279Z" fill="#4d2123" stroke-width="2"/>
       <path d="M230 273L244 270Q262 267 280 274L264 275L244 276L234 275Z" fill="#ffdfaa" stroke="none"/>
       <path d="M245 281L259 278L273 281L264 284L251 284Z" fill="#bc5846" stroke="none"/>
       <path d="M248 288L261 289" stroke="#ffb881" fill="none" stroke-width="2.2"/>`
    ][m];
  }

  function brushes() {
    // Two well-used brushes tucked through the welt. The ferrules are tin.
    return `
      <g transform="translate(417 495) rotate(-9)" stroke-width="2.4">
        <path d="M-5 4L-4 -65L5 -65L5 4Z" fill="#b4512d"/>
        <path d="M-6 -61Q-11 -82 -2 -102Q-3 -94 4 -84Q11 -75 6 -61Z" fill="#443030"/>
        <path d="M-7 -74L-4 -94L1 -85L4 -72L0 -80L-3 -69Z" fill="#d78347" stroke="none"/>
        <path d="M-7 -69L8 -69L6 -46L-6 -46Z" fill="url(#@tin)"/>
        <path d="M-6 -63H7M-6 -51H6" fill="none" stroke-width="1.6"/>
        <path d="M-3 -58V-53M-2 -41V-17" stroke="#ffe199" stroke-width="1.8"/>
      </g>
      <g transform="translate(442 491) rotate(14)" stroke-width="2.5">
        <path d="M-6 2L-5 -39L6 -39L6 2Z" fill="#c5863c"/>
        <path d="M-10 -58L-12 -89L-4 -87L-3 -92L3 -89L11 -90L9 -56Z" fill="#a66440"/>
        <path d="M-11 -82L-12 -89L-4 -87L-3 -92L3 -89L11 -90L9 -78L4 -81L3 -74L-2 -79L-7 -76Z" fill="#182639" stroke="none"/>
        <path d="M-7 -74L-6 -61M-2 -78V-68M5 -79L4 -68" stroke="#603129" stroke-width="1.7"/>
        <path d="M-11 -65H10L7 -38L-7 -38Z" fill="url(#@tin)"/>
        <path d="M-10 -59H10M-8 -44H8" stroke-width="1.7"/>
        <path d="M-6 -55L-5 -48M-3 -31V-7" stroke="#fff2b7" stroke-width="2.3"/>
      </g>
      <path d="M375 491L473 474L477 491L378 509Z" stroke-width="3.3" fill="url(#@wool)"/>
      <path d="M380 495L466 480" stroke="#aeba73" fill="none" stroke-width="2"/>
      <path d="M379 511L468 495L385 525Z" fill="#112429" stroke="none"/>`;
  }

  function fenn(m) {
    return `
    <title id="@caption">Fenn Moss, the young scene painter, with two brushes in a green waistcoat</title>
    <defs>
      ${wash('skin', .96, .44, 'ffe3a3', 'f6b476', 'da784e', '9c4435')}
      ${wash('iris', .15, 1, '1b3338', '326267', '89c1a8')}
      ${wash('linen', .95, .4, 'fff2c2', 'f1cc91', 'cb9763', '82503b')}
      ${wash('wool', .98, .51, '759662', '40643e', '234636', '14282a')}
      ${wash('copper', 1, .4, 'ffb442', 'e56825', '9d351b', '562029')}
      ${wash('tin', 1, .13, '546d62', 'ffedb9', '8b937b', '3b4a4b')}
      ${printing}
    </defs>
    <!-- A creased work shirt caught up at one shoulder. -->
    <path d="M-7 568L10 503L23 484L19 461Q24 437 53 425L134 394L212 350L344 309L402 334L469 376L533 399Q569 409 572 450L582 487L578 501L607 569Z" fill="url(#@linen)" stroke-width="5.6"/>
    <path d="M-1 561L16 505L41 491L28 476L28 454L48 434L93 417L75 436L42 449L47 478L66 452L83 450L64 512L27 555L44 515Z" fill="#fff3c9" stroke="none"/>
    <path d="M24 477L52 469L45 485L81 510L58 508L21 489ZM53 556L84 510L109 427L140 444L145 565ZM466 389L527 415L542 439L509 426L497 450L523 477L532 438L544 463L537 505L576 484L560 451L583 482L579 502L603 566H488Z" fill="#9e6745" stroke="none"/>
    <path d="M90 432L111 439L138 559H75L91 523ZM508 441L522 452L545 514L550 558L518 564ZM569 473L583 490L572 511L596 560H554L559 520L538 503Z" fill="url(#@tone)" stroke="none" opacity=".8"/>
    <path d="M29 453Q37 438 70 429M72 443L54 463M81 446L59 492L33 501M24 480L46 490M60 511L93 488L78 518M50 555L69 532M533 409Q553 421 559 436M522 420L535 435M527 442L521 470L544 499M561 470L554 492L577 488M542 515L574 501L559 523L568 550" stroke-width="2.6" fill="none"/>
    <!-- Prussian blue has dried on the sleeve, cuffs and open collar. -->
    <path d="M31 508L49 511L53 522L67 517L61 531L71 537L48 536L49 552L38 540L26 546L31 528L19 521L40 523ZM510 423L518 427L523 418L530 426L522 439L525 449L516 438L509 442Z" fill="#203044" stroke="none"/>
    ${flecks('#1b2b3c', [[30,499,2],[60,503,3],[56,512,1.8],[73,525,2.1],[26,541,3.8],[57,543,2.5],[35,556,1.8],[506,417,2.5],[532,433,3],[529,444,2],[522,455,1.9]])}
    <path d="M163 380L236 333L356 299L426 370L339 567H206Z" fill="url(#@linen)" stroke-width="3.7"/>
    <path d="M189 416L215 391L264 411L281 457L302 452L304 485L335 456L309 509L310 566H242L239 495L257 456L223 427Z" fill="#ffe5ae" stroke="none"/>
    <path d="M217 426L243 426L266 459L239 443ZM298 441L355 358L343 423L327 408ZM245 477L270 460L257 490L268 522ZM302 513L324 480L304 542Z" fill="#a26744" stroke="none"/>
    <path d="M266 467L280 489L275 525L285 568M292 474L298 491L293 529L303 568" fill="none" stroke="#64372d" stroke-width="2.2"/>
    <circle cx="286" cy="514" r="6.8" fill="url(#@tin)" stroke-width="2"/>
    <path d="M283 512L288 515" stroke-width="2"/>
    <!-- Moss green wool with a worn binding. -->
    <path d="M84 412L181 360L213 354Q219 425 257 486L301 567H115Q133 478 84 412Z" stroke-width="5" fill="url(#@wool)"/>
    <path d="M92 413L177 369L190 391L143 417L123 437L139 503L110 448Z" fill="#80a06a" stroke="none"/>
    <path d="M185 387L214 380L244 466L190 411L178 444L136 422ZM134 449L151 477L156 540L216 529L268 565H122L132 520ZM255 497L218 474L222 497L252 518Z" fill="#162e29" stroke="none"/>
    <path d="M357 311L407 331L505 390Q466 448 534 570H266L311 476L357 361Z" fill="url(#@wool)" stroke-width="5.2"/>
    <path d="M393 336L495 390L476 403L436 378L392 371L413 385L381 410L313 509L343 422Z" fill="#527e4e" stroke="none"/>
    <path d="M425 352L501 389L478 437L491 476L462 427L455 405ZM463 504L497 478L526 567H376L404 550L477 539ZM312 470L357 337L405 347L403 384L376 437L335 453L332 484L294 542L279 541Z" fill="#11262a" stroke="none"/>
    <path d="M166 374L207 359L215 413L177 434L133 436ZM144 470L163 501L158 539L216 534L263 564L145 562ZM473 436L486 460L514 557L399 562L458 512L405 493Z" fill="url(#@hatch)" stroke="none" opacity=".62"/>
    <path d="M99 415Q140 474 128 561M199 362Q207 426 244 484L286 560M374 331L339 433L280 562M492 389Q460 450 520 559" stroke="#8ea967" stroke-width="2.8" fill="none"/>
    <path d="M110 416Q137 464 135 492M204 359Q208 418 254 492L283 539M374 345L347 434L289 553M479 402Q460 457 502 546" stroke-width="2.1" fill="none"/>
    <path d="M195 387L152 423L198 465L209 440L244 474L220 405ZM390 346L419 384L350 468L329 433Z" fill="#162f2b" stroke-width="2.2"/>
    <!-- Long neck below a sharp jaw. -->
    <path d="M229 271L354 219L373 303L360 353L286 455L223 376L237 346Z" fill="url(#@skin)" stroke-width="4.3"/>
    <path d="M236 341L239 290L364 268L353 344L301 414L279 392L321 329L271 354Z" fill="#aa4a32" stroke="none"/>
    <path d="M232 300L370 248L357 302L329 317L291 351L264 361L238 347Z" fill="#55232a" stroke="none"/>
    <path d="M256 354L274 365L289 397L285 427L247 380Z" fill="#ffca7e" stroke="none"/>
    <path d="M301 406L339 340L327 381ZM238 350L255 366L262 399Z" fill="#843930" stroke="none"/>
    <path d="M234 327L203 344L166 392L212 451L231 412L267 436L286 458L245 377Z" fill="url(#@linen)" stroke-width="4"/>
    <path d="M237 338L208 351L177 392L194 399L225 368L203 410L211 435L227 405L253 421L231 383Z" fill="#fff1c8" stroke="none"/>
    <path d="M225 350L220 378L205 402M181 390L210 429M235 404L263 428M245 390L257 411" fill="none" stroke="#8c5136" stroke-width="2.1"/>
    <path d="M367 289L401 314L431 368L365 443L336 410L289 470L294 435L331 379Z" fill="url(#@linen)" stroke-width="4.2"/>
    <path d="M367 299L389 323L369 345L349 390L321 407L308 443L299 449L309 417L338 374ZM408 345L424 365L367 430L353 406Z" fill="#ffe6ad" stroke="none"/>
    <path d="M392 321L365 365L351 399L339 408L357 403L365 426L377 386L399 357Z" fill="#a26242" stroke="none"/>
    <path d="M386 324L363 361L350 392M399 339L379 383L393 365M348 411L366 432L417 373M297 454L332 405" fill="none" stroke="#6b382e" stroke-width="2.1"/>
    <path d="M192 384L194 370L203 374L208 367L206 380L214 389L203 386L201 399L197 390ZM362 389L370 381L375 390L384 386L377 400L364 403L366 397Z" fill="#213143" stroke="none"/>
    ${flecks('#152a3a', [[189,374,2],[211,378,2.4],[204,405,1.4],[198,395,1.6],[357,400,2],[372,408,2.7],[374,378,2],[383,382,1.5],[387,385,1.3]])}
    ${brushes()}
    ${flecks('#d6a253', [[156,481,4],[147,477,1.7],[166,496,2.2],[160,492,1.6],[148,492,2.5],[384,522,3.6],[392,525,1.6],[391,536,2.9],[402,528,1.8]])}
    <path d="M160 468L174 488L173 495L186 517M430 525L439 543L449 548" stroke="#dac288" stroke-width="3.5" fill="none"/>
    <g transform="translate(312 540)" stroke-width="2.3">
      <circle r="13" cy="3"/><circle r="12" fill="url(#@gold)"/>
      <circle r="7.5" fill="none" stroke="#784326" stroke-width="1.8"/>
      <path d="M-3 2L3 -2" stroke-width="3.4"/>
    </g>
    <g transform="translate(${[0, -4, -7][m]} ${[0, -2, 7][m]}) rotate(${[3, -2, -7][m]} 289 204)">
      <!-- Shorn nape behind an unruly copper forelock. -->
      <path d="M170 184Q139 152 156 112Q171 43 257 39L345 48Q424 66 422 143L428 204L413 222Q424 244 407 266L405 254L391 279L375 263L356 287L331 215L205 155L183 208Z" fill="#4e2023" stroke-width="4.8"/>
      <path d="M375 229L419 177L413 201L404 228L418 239L401 254L395 245L381 270L367 266Z" fill="#a53b1f" stroke="none"/>
      <path d="M183 131L231 79L341 72Q390 97 393 167L387 204Q407 184 420 202Q433 220 414 247Q405 261 383 259L364 283L315 321L287 341Q268 348 244 337L222 314L210 285L195 264L185 235L184 203L178 177Z" fill="url(#@skin)" stroke-width="4.8"/>
      <path d="M188 147L208 132L233 139L198 162L184 180L190 203L208 216L202 243L215 268L219 289L242 323L268 340L247 334L225 312L212 283L197 262L187 234L186 199L181 177Z" fill="#ffe098" stroke="none"/>
      <path d="M181 133L238 91L327 89L371 140L377 212L344 191L349 172L329 135L288 140L311 112Q283 145 242 148L249 137L212 149L196 151L184 170Z" stroke="none" fill="#c06a40"/>
      <path d="M326 119L364 165L380 211L354 231L360 247L338 286L298 313L270 342L288 338L360 283L384 256L405 255L422 227L414 202L393 207L390 161Z" stroke="none" fill="#9e4936"/>
      <path d="M353 183L374 207L360 236L371 261L346 291L306 319L350 283L358 264L328 275L350 240L338 222L351 203Z" stroke="none" fill="#79302e"/>
      <path d="M373 233Q391 187 411 202Q421 208 419 221Q413 248 397 252L380 254L377 244Z" stroke="none" fill="#e5945d"/>
      <path d="M388 231Q401 195 413 215L407 228L401 225L397 235L403 236L387 246L383 240Z" fill="#a34731" stroke="#732e29" stroke-width="2.1"/>
      <path d="M388 221Q396 208 401 208L407 211M387 251L397 249" stroke="#ffc075" fill="none" stroke-width="2.2"/>
      <path d="M336 199L355 224L333 265L307 285L296 314L277 340L322 315L359 281L370 244L360 224Z" fill="url(#@tone)" stroke="none" opacity=".81"/>
      <path d="M260 216L283 208L319 212L338 225L306 228L279 241Z" fill="#ffbf7e" stroke="none"/>
      <ellipse cx="294" cy="229" rx="49" ry="31" stroke="none" fill="url(#@rouge)" opacity=".74"/>
      <ellipse cx="205" cy="227" rx="19" ry="28" stroke="none" fill="url(#@rouge)" opacity=".83"/>
      ${fennEyes(m)}
      <!-- The planes of the nose turn abruptly into the lit cheek. -->
      <path d="M243 174L256 184L257 218L272 230L266 243L244 248L225 246L211 238L223 221L235 204Z" fill="#cc6945" stroke="none"/>
      <path d="M244 178L246 202L241 224L250 232L229 238L213 234L232 211L237 190Z" fill="#ffcf83" stroke="none"/>
      <path d="M244 182L237 203L231 217L213 234L227 238L242 230L232 229L238 215Z" fill="#ffe299" stroke="none"/>
      <path d="M240 185L234 207Q224 221 211 233Q208 240 226 244M234 246L244 245Q255 236 261 241M262 226Q273 230 265 241" fill="none" stroke-width="2.5"/>
      <path d="M242 246Q250 237 260 241L254 243ZM229 246L234 248L228 259L223 260Z" fill="#873930" stroke="none"/>
      ${flecks('#944129', [[192,218,1.2],[202,221,2.1],[197,230,1.8],[212,215,1.3],[218,223,1.2],[206,234,1.5],[214,229,1.1],[227,217,1.5],[236,218,1.35],[244,212,1.3],[260,218,1.2],[271,214,1.6],[274,223,2.2],[282,217,1.2],[288,227,1.8],[279,233,1.2],[298,218,2.1],[306,227,1.5],[315,216,1.1],[319,227,1.7],[300,235,1.1],[310,241,1.8],[291,241,1.3]])}
      <!-- An absent-minded wipe of the back of a hand. -->
      <path d="M307 249L333 232L327 233L345 222L350 224L345 231L353 229L344 239L338 239L328 247L331 241L318 249L324 243Z" fill="#263341" stroke="none"/>
      <path d="M321 254L337 244M336 236L346 229" stroke="#27343f" stroke-width="2.3" fill="none"/>
      ${flecks('#263341', [[353,219,1.8],[338,227,1.3],[314,246,1.2],[345,246,2],[318,252,1.5]])}
      <path d="M264 246L283 257L278 249ZM216 250L220 263L214 272ZM299 273L317 251L305 278L298 283Z" fill="#c9744a" stroke="none"/>
      ${fennMouth(m)}
      <path d="M235 296L262 293L278 288L264 300L244 303Z" fill="#c77048" stroke="none"/>
      <path d="M239 310L248 305L265 305L279 314L253 322Z" fill="#ffcb82" stroke="none"/>
      <path d="M227 296L234 311L246 321M285 318L307 301M352 276L326 296" fill="none" stroke="#ac5537" stroke-width="1.8"/>
      <!-- Copper hair, with a loose cowlick and broad dry-brush highlights. -->
      <path d="M180 190Q153 175 160 145Q126 127 136 89L155 100Q145 63 210 54Q195 44 189 24Q214 39 246 27Q297 8 332 31L366 22L352 38Q404 37 410 91Q448 111 425 151L433 168L416 174L422 198Q400 184 384 211L375 235L358 227L355 194L344 175L351 154L330 118L321 100Q285 143 242 139L258 121Q219 149 198 142L186 162Z" fill="url(#@copper)" stroke-width="5.1"/>
      <path d="M142 102L155 109L168 94Q159 73 213 62L245 62L219 72L264 56Q227 93 183 94L201 86L171 106L166 134Q147 126 142 102ZM203 38Q222 46 251 33Q285 20 307 32Q280 28 271 41L293 38L262 54L229 50L242 47Z" fill="#ffab46" stroke="none"/>
      <path d="M159 144Q193 110 236 101Q295 74 308 40Q306 86 256 106L278 91Q229 127 191 125Q173 149 178 172L166 158Z" fill="#f57b27" stroke="none"/>
      <path d="M163 141Q181 103 232 102Q273 82 278 70Q265 89 236 111L210 118L220 109L186 123L169 146ZM219 71Q238 68 257 49Q246 73 202 82L214 74Z" fill="#ffbd56" stroke="none"/>
      <path d="M171 158Q172 128 211 127L197 138Q256 114 295 78Q265 118 209 141L197 139L185 163L181 183ZM243 139L292 96L288 110L328 67L317 103Q287 141 243 139Z" fill="#88301d" stroke="none"/>
      <path d="M325 86Q344 48 376 63Q402 77 400 112Q384 80 372 85L392 115L364 91Q378 118 362 137L359 110L343 86L328 104Z" fill="#d75621" stroke="none"/>
      <path d="M330 97L343 87Q337 109 367 136L354 131Q376 163 369 179L384 155L392 131L398 158L418 126L415 163L422 167L402 173L412 189L391 198L373 227L365 218L363 189L351 168L354 152Z" fill="#642322" stroke="none"/>
      <path d="M360 167L376 186L402 167L393 184L408 181L383 201L375 221L363 215Z" fill="url(#@hatch)" stroke="none"/>
      <path d="M168 150Q166 128 204 117M142 104Q145 127 164 130M155 100Q153 67 216 59M199 34Q219 49 252 34Q291 16 324 35M179 92Q209 73 230 75M222 101Q281 87 298 48M271 116Q300 97 315 59M340 62Q383 36 400 88" stroke="#ffd277" stroke-width="3.1" fill="none"/>
      <path d="M160 105Q173 62 224 80M161 145Q164 108 208 97L189 105M179 163Q183 142 205 136M214 54Q241 59 274 37M249 33Q292 12 321 52M232 113Q275 95 290 70M253 134Q296 118 322 72M332 97Q328 73 355 65M351 76Q374 75 391 108M349 100L361 125M398 109Q420 128 396 154M381 130Q388 144 379 163M362 158L365 180M373 194L385 182" stroke="#59221f" fill="none" stroke-width="2.6"/>
      <path d="M345 60Q367 53 380 67M357 82Q372 83 383 99M407 99Q430 113 418 135M363 143L371 155" fill="none" stroke="#f58430" stroke-width="2.8"/>
      <path d="M314 64Q315 25 348 14Q331 25 330 46M293 84Q288 122 267 132L289 108Q284 127 267 139Q297 130 311 87" fill="#ad3b1e" stroke="#582121" stroke-width="2.1"/>
      <path d="M162 150Q133 139 139 122M176 88Q154 60 181 51M337 32L355 18M416 149Q435 145 439 127" fill="none" stroke-width="2.5"/>
    </g>`;
  }

  function rueEyes(m) {
    const far = [
      'M202 181Q224 170 259 187Q237 198 215 191Z',
      'M202 181Q225 176 259 190Q233 197 213 190Z',
      'M202 185Q224 176 259 190Q233 201 213 192Z'
    ][m];
    const near = [
      'M294 185Q324 165 363 177L350 187Q322 196 294 185Z',
      'M294 188Q325 173 363 178L351 188Q320 195 294 188Z',
      'M294 189Q327 177 363 183L350 192Q319 199 294 189Z'
    ][m];
    const brows = [
      'M193 152L218 143L255 158L260 165L245 162L218 149ZM289 159Q311 146 338 138L375 150L343 145L322 152L302 163L292 165Z',
      'M192 145L220 140L257 163L262 170L244 164L218 146ZM286 166L310 155L341 151L375 160L342 158L320 163L291 173Z',
      'M192 167L217 157L256 150L260 157L240 159L217 162ZM289 151L308 151L345 154L374 166L343 160L319 160L293 158Z'
    ][m];
    const lashes = [
      'M192 174L201 183Q225 172 259 187Q237 169 206 177ZM294 185Q323 161 361 174L375 165L364 181L356 183Q331 171 294 185Z',
      'M192 172L201 184Q220 179 259 190Q233 171 207 178ZM294 188Q324 168 359 175L375 167L363 182L356 183Q326 177 294 188Z',
      'M192 176L204 188Q225 181 259 190Q232 173 206 182ZM294 189Q325 171 360 180L375 173L363 187L349 187Q327 181 294 189Z'
    ][m];
    const dx = [-3, 3, -6][m], dy = [0, 1, 7][m];
    return `
      <path d="M197 157L218 149L252 163L268 164L265 185L239 181L215 182L199 191ZM286 162L313 153L348 150L380 165L359 184L323 177L288 189Z" fill="#ac604d" stroke="none"/>
      <path d="M199 170Q220 152 254 178L244 181L204 184ZM295 181Q323 155 366 164L377 159L358 181Z" fill="#783b41" stroke="none"/>
      <path d="M205 167Q222 158 243 172M307 171Q332 156 355 163" fill="none" stroke="#e69f71" stroke-width="2.1"/>
      <path d="${brows}" fill="#472937" stroke="#2b1d2b" stroke-width="1.8"/>
      <path d="M201 183L214 199L237 207L254 195L234 197ZM294 187L314 206L344 203L364 183L330 193Z" stroke="none" fill="#c47a57"/>
      ${eye('far', far, 232 + dx, 184 + dy, 9.4)}
      ${eye('near', near, 328 + dx, 181 + dy, 10.1)}
      <path d="${lashes}" stroke-width="1.55"/>
      <path d="M207 191L217 196L238 199M246 197L255 193M301 193Q327 205 351 192M358 190L373 188M357 193L371 197M209 197L201 201" fill="none" stroke="#6b3336" stroke-width="1.95"/>
      <path d="M214 201L232 205L245 203M308 201Q326 211 347 199M354 197L363 203M366 186L379 181" fill="none" stroke="#9e5341" stroke-width="1.45"/>
      <path d="M221 208L238 208M317 208L335 208" stroke="#ffe0a6" fill="none" stroke-width="1.7"/>
      ${[
        '<path d="M263 154L268 163M284 149L278 159" fill="none" stroke="#ad6048" stroke-width="1.6"/>',
        '<path d="M258 149L267 161L266 178M287 146L278 159L278 172M260 144L270 149L283 141" fill="none" stroke="#90413a" stroke-width="2.15"/>',
        '<path d="M259 146L265 154M284 144L280 157M263 139L275 141L288 135" fill="none" stroke="#a05546" stroke-width="1.85"/>'
      ][m]}`;
  }

  function rueMouth(m) {
    return [
      `<path d="M237 269L255 257Q263 253 272 259L281 254L310 263L318 263L297 276Q283 286 259 278Z" fill="#742133"/>
       <path d="M238 269Q249 263 267 265L274 267L306 264L316 263L300 268L271 271L254 268Z" stroke-width="1.1"/>
       <path d="M253 270L272 272L301 268Q282 284 268 278Z" fill="#ca4140" stroke="none"/>
       <path d="M267 274L279 275" stroke="#f1916e" stroke-width="2" fill="none"/>`,
      `<path d="M237 271L254 260L266 258L273 262L282 258L297 263L315 273L289 277L264 277Z" fill="#762136"/>
       <path d="M237 271L256 265L272 267L287 265L315 273L289 270L264 270L255 268Z" stroke-width="1.5"/>
       <path d="M256 270L297 271L284 276L265 275Z" fill="#b63639" stroke="none"/>
       <path d="M230 274L240 269M318 276L310 270" stroke="#702a30" stroke-width="2.3" fill="none"/>`,
      `<path d="M240 269L258 257L271 260L281 256Q293 257 314 273L301 275Q279 291 258 280Z" fill="#782637"/>
       <path d="M244 269L259 264L274 266Q284 262 308 272L284 278L265 276Z" stroke-width="1.5"/>
       <path d="M252 268L263 266L274 268L286 266L301 271L282 271L261 271Z" fill="#ffdeb4" stroke="none"/>
       <path d="M260 277L280 280L296 276L284 283L271 282Z" fill="#c64c49" stroke="none"/>
       <path d="M269 280L278 281" fill="none" stroke="#f9a27e" stroke-width="2"/>`
    ][m];
  }

  function collarWing(right) {
    // Stepped flutes echo the pipe organ and the fanlights in the gallery.
    const edge = right ? '#ae7057' : '#ffe59b';
    const silk = right ? '#442646' : '#76416d';
    const purple = right ? '#6d3c63' : '#b47082';
    return `<g transform="${right ? 'translate(600 0) scale(-1 1)' : 'translate(0 0)'}">
      <path d="M303 475Q253 438 207 359L169 342L150 309L114 296L74 264Q77 349 114 390Q180 461 300 501Z" fill="#191c2b" stroke-width="5.2"/>
      <path d="M79 276L115 302L147 315L168 349L203 365Q238 423 287 469Q186 422 137 360L114 336L97 330Z" fill="${silk}" stroke="none"/>
      <path d="M91 292L111 307L146 322L164 352L199 369L233 420L191 385L156 369L136 337L101 319Z" fill="${purple}" stroke="none"/>
      <path d="M105 318L123 327L153 370L184 385L223 421L191 407L158 388L136 372Z" fill="#321e36" stroke="none"/>
      <path d="M79 271L114 299L148 312L169 345L205 362Q250 437 291 468M92 303L106 320L138 334L158 366L190 383L237 426Q260 448 292 462" stroke="url(#@gold)" stroke-width="3.5" fill="none"/>
      <path d="M81 294L96 341L122 382L161 418Q224 460 291 483" stroke="${edge}" stroke-width="2.5" fill="none"/>
      <path d="M90 323L114 359L135 366L163 396L200 411L236 442L264 455L283 474Q185 445 118 380Z" fill="url(#@gold)" stroke-width="2.2"/>
      <path d="M126 377L159 405L201 425L238 450L184 426L149 405Z" fill="#552c47" stroke="none"/>
      <path d="M76 276L98 344L125 389L186 436L147 421L112 388L91 350Z" fill="url(#@hatch)" opacity=".75" stroke="none"/>
      <path d="M126 350L136 353L144 367L133 362ZM174 390L189 394L199 406L182 399ZM216 419L230 426L242 439L225 429Z" fill="${edge}" stroke="none"/>
      <path d="M150 428L201 458L269 484L300 514L209 480Z" fill="url(#@velvet)" stroke-width="2.6"/>
      <path d="M161 436L205 464L268 488L286 505" stroke="${edge}" fill="none" stroke-width="2.1"/>
    </g>`;
  }

  function rue(m) {
    const tilt = [1, -3, -6][m];
    return `
    <title id="@caption">Rue Voss, the silver-haired impresario in purple velvet and a fluted gold collar</title>
    <defs>
      ${wash('skin', 1, .3, 'ffebba', 'f9c688', 'e39667', 'a65349')}
      ${wash('iris', .23, 1, '1b2933', '465e70', '99b9bf')}
      ${wash('silver', .95, .48, 'fff7d1', 'e7dcbd', '8ea09c', '465360')}
      ${wash('velvet', .98, .36, '925079', '602957', '3d1c42', '1d192c')}
      ${wash('stone', .3, 1, 'e2adc0', '8f568a', '482251', '241c34')}
      ${printing}
      <g id="@clip" stroke-width="2.4">
        <path d="M-9 -9L9 -13L15 0L13 11L4 18L-7 12L-14 0Z" fill="url(#@gold)"/>
        <path d="M-7 -4L4 -9L10 0L3 10L-7 6Z" fill="url(#@stone)" stroke-width="1.7"/>
        <path d="M-1 14L-1 23L-9 30L-5 44L4 54L14 36L12 25L6 21L6 13Z" fill="url(#@gold)"/>
        <path d="M3 23L9 32L4 45L-4 32Z" fill="#4a2149" stroke-width="1.4"/>
        <use href="#@spark" transform="translate(-6 -5) scale(.58)"/>
      </g>
    </defs>
    <!-- A fan of deep violet velvet, caught at the sternum. -->
    <path d="M-11 571L12 460Q21 414 64 397L143 360L223 338L375 327L461 361L537 396Q573 409 584 468L611 571Z" fill="url(#@velvet)" stroke-width="6.4"/>
    <path d="M0 553L20 457Q25 422 73 400L140 371L162 399L102 407L118 418L74 416L45 438L32 479L57 453Z" fill="#a45b7e" stroke="none"/>
    <path d="M13 561L29 511L61 456L45 512L68 471L91 557ZM93 432L144 416L203 445L163 445L207 479L133 452L258 564H123ZM329 560L418 442L454 437L432 465L488 419L511 414L484 455L546 424L496 496L538 465L565 541L565 464L597 565Z" fill="#22192e" stroke="none"/>
    <path d="M94 563L78 515L93 471L104 532L122 563ZM114 452L166 481L204 544L165 512L193 565L156 547ZM189 474L264 512L286 563L239 525ZM312 563L386 500L420 470L370 527ZM437 474L501 428L453 495L448 531L399 566Z" fill="#723562" stroke="none"/>
    <path d="M149 524L198 551L226 563H151ZM50 545L75 472L80 548L105 565H32ZM370 557L451 437L513 414L482 492L421 565ZM511 475L549 438L532 473L564 551L594 564H496Z" fill="url(#@hatch)" stroke="none" opacity=".69"/>
    <path d="M30 447Q47 408 107 396M41 443Q61 417 83 417M109 459Q114 501 140 550M126 471L174 534M208 476L262 532M420 508L470 449M484 472L466 543M504 454L493 510M530 416Q552 424 563 452" fill="none" stroke-width="2.5"/>
    <path d="M20 458Q27 413 112 383M29 453Q37 431 63 419M97 444L102 490M178 474L240 530M358 543L399 502M536 405L557 427" fill="none" stroke="#d88b89" stroke-width="2.4"/>
    <path d="M109 340L108 289L227 270L369 257L489 291L476 368L303 484Z" fill="#20192c" stroke-width="4.8"/>
    <path d="M230 244L360 239L368 302Q376 342 440 359L394 402L302 484L179 393L156 355Q233 337 232 300Z" fill="url(#@skin)" stroke-width="4.4"/>
    <path d="M232 270L300 308L360 270L367 308L353 344L311 397L328 323L279 366L230 310Z" fill="#97483f" stroke="none"/>
    <path d="M230 274L345 258L365 286L352 312L291 344L264 346L233 319Z" fill="#562835" stroke="none"/>
    <path d="M239 321L267 352L278 376L305 404L263 386L246 352L195 367L221 391L270 403L254 409L217 399L177 362Z" fill="#ffe2a6" stroke="none"/>
    <path d="M361 317L380 349L418 361L387 401L339 414L368 385L310 402L343 373ZM244 404L274 413L309 404L288 423L307 442L338 409L322 452L302 470Z" fill="#bd6451" stroke="none"/>
    <path d="M362 337L383 348L404 375L374 398L343 402L365 367ZM278 345L317 335L288 359L301 380L264 359Z" fill="url(#@tone)" stroke="none" opacity=".66"/>
    <path d="M243 337L253 357L269 375M352 345L336 368M218 379L258 392L277 402M311 400L338 389L365 387M288 412L298 408" stroke="#9e5043" fill="none" stroke-width="1.8"/>
    <path d="M219 327Q283 388 377 332L386 347Q293 410 211 341Z" stroke-width="3" fill="#271c32"/>
    <path d="M217 338Q285 398 381 343M221 331Q283 389 374 335" fill="none" stroke="url(#@gold)" stroke-width="2.6"/>
    <g transform="translate(294 370)" stroke-width="2">
      <path d="M-26 -8L-11 -7L0 -16L11 -7L26 -9L21 5L0 27L-20 6Z" fill="url(#@gold)"/>
      <path d="M-12 -1L0 -11L13 0L0 19Z" fill="url(#@stone)"/>
      <path d="M-9 -1L0 -8L-2 2L8 0L0 13Z" fill="#ca8caa" stroke="none"/>
    </g>
    ${collarWing(false)}
    ${collarWing(true)}
    <g transform="translate(300 473)" stroke-width="2.9">
      <path d="M-46 -28L-20 -19L0 -33L20 -19L46 -28L40 1L21 14L21 30L0 61L-21 30L-21 14L-40 1Z" fill="url(#@gold)"/>
      <path d="M-39 -18L-21 -10L0 -26L21 -10L39 -18L33 -1L14 12L14 27L0 49L-14 27L-14 12L-33 -1Z" fill="#281931" stroke-width="1.8"/>
      <path d="M-29 -6L-14 2L0 33L14 2L29 -6M0 28V43" fill="none" stroke="#dc9850" stroke-width="2.6"/>
      <path d="M0 -24L20 -6L0 26L-20 -6Z" fill="url(#@stone)" stroke="url(#@gold)" stroke-width="3.3"/>
      <path d="M0 -20L-15 -6L-2 -3L13 -6L0 20L3 1L-6 4Z" fill="#b977a4" stroke="none"/>
      <path d="M-12 -6L-3 -14L-7 -4Z" fill="#ffe8be" stroke="none"/>
      <use href="#@spark" transform="translate(-10 -10) scale(.5)"/>
    </g>
    <g transform="translate(${[0, 0, -3][m]} ${[0, 1, 7][m]}) rotate(${tilt} 296 209)">
      <!-- A precise silver pageboy. Cold reflected light under the cut. -->
      <path d="M131 274Q144 228 145 159Q149 88 199 54Q232 27 293 26Q365 20 409 66Q447 101 451 177Q454 239 471 278L456 287L394 307L353 281L232 290L180 297Z" fill="url(#@silver)" stroke-width="5.6"/>
      <path d="M145 274L169 174L206 125L390 129L428 189L459 280L402 297L367 282L241 284L182 294Z" fill="#243039" stroke-width="3.7"/>
      <path d="M149 258L172 190L189 164L182 290L158 282ZM416 185L424 245L451 285L424 293L397 279Z" fill="#505b61" stroke="none"/>
      <path d="M144 263L153 218L153 249L179 168L152 279L139 273Z" fill="#fff1ba" stroke="none"/>
      <path d="M140 267Q157 192 155 139M145 273L169 278M410 292L453 277" fill="none" stroke="#ffdb88" stroke-width="3"/>
      <path d="M186 211Q171 228 182 254L208 272L217 249L201 214Z" fill="url(#@skin)" stroke-width="3.1"/>
      <use href="#@clip" transform="translate(195 246) rotate(${-tilt}) scale(.78 .88)"/>
      <!-- High cheekbones and a long, lit forehead. -->
      <path d="M188 148Q189 77 259 67L342 79Q400 100 398 166L394 209Q415 190 424 216Q429 244 409 257L388 258L375 270L362 294L318 322L297 336Q286 342 262 337L243 329L219 301L207 274L198 260L189 237L185 211L190 195L185 176Z" fill="url(#@skin)" stroke-width="4.6"/>
      <path d="M201 135L252 88L295 99L327 141L288 132L251 127L222 142L197 159L192 182L202 198L192 213L208 238L212 271L229 301L253 329L238 318L219 295L208 269L200 257L190 233L187 210L192 194L187 175L190 154Z" fill="#ffebae" stroke="none"/>
      <path d="M193 128L250 75L346 96L389 112L391 174L368 151L340 143L320 137L283 116L288 131L251 113L230 136L193 158Z" fill="#c47152" stroke="none"/>
      <path d="M353 139L395 148L393 212L411 202L422 218L412 250L389 254L372 267L358 293L318 320L288 337L299 318L316 305L326 281L324 259L356 238L372 215L356 201L376 170Z" fill="#ae5749" stroke="none"/>
      <path d="M383 159L397 154L393 210L387 234L399 248L384 255L366 279L364 247L338 266L350 244L384 216L371 196Z" fill="#77343a" stroke="none"/>
      <path d="M388 226Q402 197 416 216Q422 233 405 250L391 250Z" fill="#da8258" stroke="none"/>
      <path d="M394 227Q404 207 411 221L405 222L408 234L397 242L400 229Z" fill="#8b3834" stroke-width="1.7"/>
      <path d="M300 216L344 207L369 217L341 229L332 240L315 236Z" fill="#ffd58d" stroke="none"/>
      <path d="M345 237L366 229L355 244L337 259L333 274L324 286L324 256ZM209 230L217 240L226 264L222 271L211 256Z" fill="#b9614b" stroke="none"/>
      <path d="M354 203L371 214L349 241L334 251L325 296L288 333L317 321L355 296L380 250L372 223ZM197 219L204 225L211 252L204 246Z" fill="url(#@tone)" stroke="none" opacity=".77"/>
      <ellipse cx="339" cy="228" rx="38" ry="23" fill="url(#@rouge)" stroke="none" opacity=".66"/>
      <ellipse cx="209" cy="224" rx="21" ry="20" fill="url(#@rouge)" stroke="none" opacity=".63"/>
      <path d="M222 137L248 132L268 134L282 131L309 133M236 144L256 141L271 144L299 139" stroke="#ae644e" fill="none" stroke-width="1.45"/>
      <path d="M248 135L267 137L284 134" stroke="#ffe0a2" fill="none" stroke-width="1.6"/>
      ${rueEyes(m)}
      <path d="M267 171L282 180L285 216L300 234L294 241L269 247L247 239L245 232L260 211Z" fill="#be694d" stroke="none"/>
      <path d="M269 174L275 195L271 211L276 226L258 232L247 231L261 211Z" fill="#ffdda1" stroke="none"/>
      <path d="M268 184L266 204L258 219L246 232L257 233L265 219Z" fill="#fff1bb" stroke="none"/>
      <path d="M264 183L260 206L244 231Q242 237 257 241M264 243L274 243L285 237L291 240M292 224Q303 230 297 238" fill="none" stroke-width="2.15"/>
      <path d="M269 243Q284 233 291 239L284 240L277 244ZM263 246L270 249L267 255L261 253Z" fill="#773733" stroke="none"/>
      <path d="M239 239L232 249L227 266L229 277M301 237L311 246L321 265M326 271L320 285L319 301M234 276L236 288L243 297" stroke="#8f433c" fill="none" stroke-width="1.85"/>
      <path d="M235 248L230 262M307 247L315 262M317 278L312 290" stroke="#fdd48e" stroke-width="1.9" fill="none"/>
      <path d="M219 243L224 246L219 267L224 282L217 273ZM309 238L320 246L323 260L315 249L305 244Z" fill="#bc644c" stroke="none"/>
      <g stroke="#45202b" stroke-width="2">${rueMouth(m)}</g>
      <path d="M250 287L272 289L295 285L287 293L267 296Z" fill="#b95d4d" stroke="none"/>
      <path d="M252 295L262 294L282 297L296 292M246 302L253 314L264 321M306 307L293 322" fill="none" stroke="#b8694d" stroke-width="1.8"/>
      <path d="M255 303L272 299L288 303L279 313L260 310Z" fill="#ffda94" stroke="none"/>
      <circle cx="344" cy="253" r="2" fill="#74342e" stroke="none"/>
      <!-- The whole fringe turns out of a side part, then ends on a ruler line. -->
      <path d="M136 272Q145 223 146 150Q151 82 206 50Q254 19 316 28Q407 33 436 108Q450 143 451 189Q455 244 470 277L397 301L379 298Q393 257 389 207L379 139Q306 129 262 95L272 118Q249 106 238 92Q218 129 191 146L184 208L187 256L194 293L155 284Z" fill="url(#@silver)" stroke-width="5"/>
      <path d="M142 270L157 150Q158 103 196 70L222 54L196 83Q216 62 250 50L230 69L238 79Q222 119 189 146L180 195L176 160L160 244L171 189L157 282Z" fill="#f3e5b9" stroke="none"/>
      <path d="M152 269Q163 216 163 154Q168 112 201 78L178 122L188 111L177 146L162 255L181 200L185 252L191 291L163 283Z" fill="#94a698" stroke="none"/>
      <path d="M164 281L182 221L182 267L189 289ZM181 212L180 149L216 110L189 146Z" fill="#45535a" stroke="none"/>
      <path d="M226 67Q248 31 293 31Q352 27 397 72L366 57Q401 82 413 119Q367 72 319 75L346 91Q297 74 260 48Z" fill="#d2d7bd" stroke="none"/>
      <path d="M229 65Q250 37 301 32L270 43Q298 37 336 50L320 51Q368 61 391 87Q344 62 309 63L330 74Q293 68 267 51L253 59L256 49Z" fill="#fff6c9" stroke="none"/>
      <path d="M241 74Q278 38 335 92Q376 127 413 122L394 113Q423 115 437 141L444 185L428 159L403 143Q328 129 262 89L265 105L248 94Z" fill="#677a7c" stroke="none"/>
      <path d="M249 73Q273 54 305 84Q353 124 400 131L362 131Q312 124 255 83L266 105L247 89Z" fill="#aab5a5" stroke="none"/>
      <path d="M250 71Q270 62 292 79L282 77Q326 107 350 114Q306 104 266 79L268 87Z" fill="#f4e9bf" stroke="none"/>
      <path d="M378 139L402 142L421 158L418 181L431 161L440 214L445 191L462 273L414 292L386 294Q398 256 394 216Z" fill="#394957" stroke="none"/>
      <path d="M385 137L405 148L411 194L405 250L401 216L398 268L391 291L417 282L429 209L432 253L439 217L440 269L452 276L422 287L386 295L393 251L394 208Z" fill="#869591" stroke="none"/>
      <path d="M394 156L402 170L406 209L401 241L396 228ZM415 213L421 161L423 207L417 245L410 264Z" fill="#c9ceba" stroke="none"/>
      <path d="M155 279L172 218L173 262L183 240L188 288ZM386 296L409 247L418 259L431 224L443 248L461 274L401 297Z" fill="url(#@hatch)" opacity=".55" stroke="none"/>
      <path d="M142 268Q157 225 154 158Q159 92 206 60M164 185Q168 115 212 77M195 119Q217 94 231 63M214 56Q255 23 317 32M255 62Q307 26 367 65" fill="none" stroke="#ffe9a7" stroke-width="3.2"/>
      <path d="M151 273L168 209M162 259L175 171L180 148M176 280L179 233M161 145Q173 106 192 95M195 136Q224 104 234 76M232 70Q238 45 268 38M242 85Q266 56 303 88Q353 129 397 134M257 65Q287 46 332 68M271 83Q307 116 345 125M308 52Q385 53 425 126M381 122Q414 126 435 157M416 149L416 194M399 262L395 287M427 265L434 218M441 240L451 271" fill="none" stroke="#38404b" stroke-width="2.3"/>
      <path d="M137 270L190 290M384 296L456 275M370 65Q412 91 427 130M437 150L447 217L456 248" fill="none" stroke="#d7bb86" stroke-width="2.5"/>
      <use href="#@clip" transform="translate(390 246) rotate(${-tilt})"/>
    </g>`;
  }

  const portraits = {ada, fenn, rue};
  window.giantPortrait = (id, mood = 'steady') => {
    if (!Object.prototype.hasOwnProperty.call(portraits, id)) return '';
    const m = mood === 'pressed' ? 1 : mood === 'admit' ? 2 : 0;
    return `<svg viewBox="0 0 600 560" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="@caption" focusable="false" overflow="hidden" stroke="#171920" fill="#151a22" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      ${portraits[id](m)}
    </svg>`.replace(/@/g, `giant-portrait-${++impression}-`);
  };
})();
