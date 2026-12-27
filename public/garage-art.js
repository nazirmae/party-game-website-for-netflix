// Drawings for Garage Wars: the auctioneer, the closed boxes, the gavel paddle and the menu card.
import { face } from "./court-art.js";
const I = "#14213a", G = `stroke="${I}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"`;
export const seller = (mood = "") => face("2 curly brown earrings #ff4f7a", mood);
export const carton = (tag = "", tint = 0) => `<div class="ga-carton t${tint % 3}"><svg viewBox="0 0 140 110" aria-hidden="true"><g ${G}><path d="M10 36h120v68H10z" fill="var(--b)"/><path d="M10 36L28 8h84l18 28z" fill="var(--d)"/><path d="M62 8l-4 28v22h24V36l-4-28z" fill="#ead9a8"/></g></svg><b>${tag}</b></div>`;
export const door = Array.from({ length: 7 }, () => "<i></i>").join("");
export const garageCard = () => `<svg viewBox="0 0 300 180" aria-hidden="true"><g ${G}><path d="M20 180V62L150 10l130 52v118z" fill="#ff8a5c"/><path d="M50 180V78h200v102z" fill="#3a2c4f"/><path d="M50 78h200v14H50zM50 92h200v14H50z" fill="#fff6e0"/><path d="M70 180v-44h52v44zM128 180v-30h44v30z" fill="#d9a066"/><path d="M90 136h12v14H90z" fill="#ead9a8"/></g><g font-size="46"><text x="176" y="172">🐐</text></g><g font-size="34"><text x="78" y="134">🎸</text><text x="131" y="148">👑</text></g></svg>`;
