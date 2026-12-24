/** Where the browser keeps that someone paused the motion. */
export const STILL = "cryspar-still";

/** Runs in the page before anything is painted, so that a paused site does not start to move first. */
export const KEEP_STILL = `try{if(localStorage.getItem("${STILL}"))document.documentElement.setAttribute("data-still","")}catch{}`;
