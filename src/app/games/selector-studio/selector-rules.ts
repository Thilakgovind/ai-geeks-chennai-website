export const SELECTOR_STUDIO_KEY = "aigeeks.selector-studio.completed.v1";

// The rendered tree is detached, static and fictional; it never queries the host page.
export const SAMPLE_HTML = `<section class="workshop">
  <article id="a" class="card featured" data-track="web">
    <p id="b" class="note">Layout warm-up</p>
    <div class="details"><button id="c" class="join">Join</button></div>
  </article>
  <article id="d" class="card" data-track="ai">
    <p id="e" class="note">Prompt workshop</p>
    <button id="f" class="join" disabled>Full</button>
  </article>
  <article id="g" class="card" data-track="web">
    <p id="h" class="note urgent">CSS sprint</p>
    <button id="i" class="join">Join</button>
  </article>
</section>`;

const challenges = [
  { goal: "Select only the cards for the web track.", target:["a","g"], options:['.card[data-track="web"]','.card [data-track="web"]','.card.featured','.workshop > .card'], note:"No space means both conditions apply to the same element." },
  { goal: "Select buttons that are direct children of a card, even if disabled.", target:["f","i"], options:[".card > button",".card button","button:enabled","button:disabled"], note:"The > combinator matches only immediate children." },
  { goal: "Select the enabled Join buttons, wherever they sit in a card.", target:["c","i"], options:[".card button:enabled",".card > button:enabled","button.join",".card button:disabled"], note:"A space includes nested descendants; :enabled leaves the Full button out." },
  { goal: "Select the note in each web-track card, not the cards themselves.", target:["b","h"], options:['[data-track="web"] .note','.note[data-track="web"]','.card .note','.note.urgent'], note:"The space lets the attribute apply to the parent card and .note to its descendant." },
  { goal: "Select only notes marked urgent.", target:["h"], options:[".note.urgent",".note .urgent",".note",".card:has(.urgent)"], note:"Chained classes select elements that have both classes." },
  { goal: "Select every card except the featured one.", target:["d","g"], options:[".card:not(.featured)",".featured .card",".card.featured",".workshop > .card"], note:":not(.featured) excludes the card that also has the featured class." },
  { goal: "Select the note immediately before a disabled Join button.", target:["e"], options:[".note:has(+ button:disabled)",".note + button:disabled",".card:has(button:disabled)",".note"], note:":has(+ ...) checks the next sibling but returns the note itself." },
  { goal: "Select buttons immediately following a note as siblings.", target:["f","i"], options:[".note + button",".note button","button + .note",".card button"], note:"+ connects immediate siblings; it cannot cross the nested details container." },
] as const;

export function selectorFor(day:string) {
  const dailyIndex = Math.floor(Date.parse(day+"T00:00:00Z") / 86_400_000);
  const base = Number.isFinite(dailyIndex) ? dailyIndex : 0;
  const phase = ((base % 32) + 32) % 32;
  const puzzle = challenges[phase % challenges.length];
  const offset = Math.floor(phase / challenges.length);
  return { ...puzzle, options:[...puzzle.options.slice(offset),...puzzle.options.slice(0,offset)] };
}

export function checkSelector(day:string, choice:number, doc:Document) {
  const puzzle = selectorFor(day);
  const selector = puzzle.options[choice];
  if (!selector) return null;
  const table = doc.createElement("template");
  table.innerHTML = SAMPLE_HTML;
  const found = Array.from(table.content.querySelectorAll(selector),node=>node.id);
  const passed = found.length === puzzle.target.length && found.every((id,index)=>id === puzzle.target[index]);
  return {found,passed};
}
