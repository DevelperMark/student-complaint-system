"use strict";
/* config.js: the settings you are most likely to change. */
const APP = {
  name: "FUK Complaints",
  sizeText: "Under 1 MB",
  // true  = people see a small "Continue in browser" link under the install button
  // false = strict: the site will not open until the app is installed
  gateContinueLink: true,
};
const MATRIC = {
  prefix: "FUKU/SCI/25/COM/", // every matric number starts like this
  example: "FUKU/SCI/25/COM/0074",
  pattern: /^FUKU\/SCI\/25\/COM\/\d{4}$/, // prefix + 4 digits
  endsWith: ["4", "5"], // the last digit must be 4 or 5
};
function checkMatric(raw) {
  let v = String(raw).trim().toUpperCase().replace(/\s+/g, "");
  if (/^\d{1,4}$/.test(v)) v = MATRIC.prefix + v.padStart(4, "0"); // typing just 0074 is fine
  if (!v || v === MATRIC.prefix)
    return { ok: false, value: v, msg: "Please enter your matric number." };
  if (!MATRIC.endsWith.includes(v.slice(-1)))
    return {
      ok: false,
      value: v,
      msg:
        "Your matric number must end with " +
        MATRIC.endsWith.join(" or ") +
        ".",
    };
  if (!MATRIC.pattern.test(v))
    return { ok: false, value: v, msg: "Use this format: " + MATRIC.example };
  return { ok: true, value: v, msg: "Looks good." };
}
