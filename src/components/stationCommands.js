export const appNames = ["about", "projects", "research", "contact", "terminal"];

const duckArt = ["  Cc__", "c( o   )____", " ( ._>    / ", "   `----'  "].join("\n");
const duckArtHappy = ["  Cc__", "c( ^   )____", " ( ._>    / ", "   `----'  "].join("\n");

// Resolve commands locally. Actions are handled by the interface.
export function runStationCommand(value, state = {}) {
  const [name, target] = value.trim().toLowerCase().split(/\s+/);
  switch (name) {
    case "help":
      return { reply: 'help · list · open <app> · clear · reset\nTry scan, lore, coffee, git log, encounter, or save.' };
    case "list":
      return { reply: appNames.join(" / ") };
    case "open":
      return appNames.includes(target)
        ? { action: "open", target, reply: `Opened ${target}.` }
        : { reply: 'Usage: open <app>. Type "list" for names.' };
    case "clear":
    case "reset":
      return { action: name };
    case "git":
      return { reply: target === "log"
        ? "FIELDSTATION ARCHIVE / fictional log\n8c2a1f  fix: teach the duck to deploy\n4b7e09  feat: install a window for the moon\n19d0aa  init: open the station doors"
        : 'The station only has a story log. Try "git log".' };
    case "encounter":
      return { state: { ...state, mothSeen: true }, reply: "A wild Lantern Moth appears!\nIt seems more interested in the cursor than you." };
    case "inspirations":
      return { reply: "FIELD NOTES / game inspirations\nPokémon inspired the creature encounter. Classic arcade games inspired the save point.\nThe Lantern Moth and station artwork are original Fieldstation creations." };
    case "save":
      return { action: "save", state: { ...state, savePoint: true }, reply: "[SAVE POINT] The station lights blink twice. Your visit is marked for this session." };
    case "scan":
      return { reply: "SCAN COMPLETE\n5 applications online · 3 field studies\nAmbient duck activity: inconclusive." };
    case "lore":
      return { reply: "Fieldstation is a small observatory for ideas at the intersection of engineering and AI. The night shift runs on coffee." };
    case "coffee":
      return { state: { ...state, sharedCoffee: true }, reply: "[COFFEE] One imaginary coffee dispensed. The station duck is interested." };
    case "duck":
    case "quack":
      return {
        state: { ...state, duckSeen: true },
        reply: state.sharedCoffee
          ? `${duckArtHappy}\nQuack! The duck accepts your coffee.`
          : `${duckArt}\nQuack.`
      };
    case "secret":
      return { reply: state.sharedCoffee && state.duckSeen
        ? "NIGHT SHIFT ACCESS GRANTED\nThe duck is the station's chief engineer. Please do not tell management."
        : "Access pending. The night shift appreciates coffee and good company." };
    case "sudo":
      return { reply: "Permission denied. The duck has administrative privileges." };
    case "hello":
    case "hi":
      return { reply: "Hello, explorer. Welcome aboard Fieldstation." };
    case "ping":
      return { reply: "Station beacon received. Signal strength: excellent." };
    default:
      return { reply: 'Command not found. Type "help" for commands.' };
  }
}
