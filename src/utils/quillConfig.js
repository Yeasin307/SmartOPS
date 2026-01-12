import { Quill } from "react-quill";
import * as Emoji from "quill-emoji";
import "quill-emoji/dist/quill-emoji.css";
import "quill-mention/dist/quill.mention.css";
import "quill-mention";

// Add https to link if https is not present
const Link = Quill.import("formats/link");
Link.sanitize = function (url) {
    // quill by default creates relative links if scheme is missing
    if (!url.startsWith("http://") && !url.startsWith("https://")) {
        return `http://${url}`;
    }
    return url;
};
Quill.register(Link, true);

// Emoji module
Quill.register("modules/emoji", Emoji);

// Add sizes to whitelist and register them
const Size = Quill.import("formats/size");
Size.whitelist = ["extra-small", "small", "medium", "large"];
Quill.register(Size, true);

// Add fonts to whitelist and register them
const Font = Quill.import("formats/font");
Font.whitelist = [
    "arial",
    "comic-sans",
    "courier-new",
    "georgia",
    "helvetica",
    "lucida",
];
Quill.register(Font, true);

// Nothing to export
export { };
