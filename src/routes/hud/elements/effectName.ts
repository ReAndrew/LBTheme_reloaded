import {legacyColors} from "../../../util/minecraftColors";

interface Style {
    color?: string;
    bold?: boolean;
    italic?: boolean;
    underline?: boolean;
    strike?: boolean;
}

export function formatEffectName(name: string, fallback: string) {
    const parts: (Style & {text: string})[] = [];
    let style: Style = {};

    // Icons prepends a private-use glyph. The HUD draws its own texture.
    const tokens = name.trim().split(/([§&](?:#[\da-f]{6}|x(?:[§&][\da-f]){6}|[\da-fk-or]))/gi);
    for (const [index, token] of tokens.entries()) {
        if (index % 2 === 0) {
            const text = parts.length ? token : token.replace(/^[\s\p{Co}]+/u, "");
            if (text) parts.push({...style, text});
            continue;
        }

        const code = token.slice(1).toLowerCase();
        switch (code[0]) {
            case "l": style.bold = true; break;
            case "m": style.strike = true; break;
            case "n": style.underline = true; break;
            case "o": style.italic = true; break;
            case "k": break; // Keep effect names readable.
            case "r": style = {}; break;
            case "#": style = {color: code}; break;
            case "x": style = {color: "#" + code.slice(1).replace(/[§&]/g, "")}; break;
            default: style = {color: legacyColors[parseInt(code, 16)]};
        }
    }
    if (!parts.length) parts.push({text: fallback});
    return parts;
}
