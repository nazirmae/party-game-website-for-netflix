// Drawings for 100 Latinos Said: the flying chancla, the host, five lucky cards and the menu card.
import { face } from "./court-art.js";
const I = "#14213a", G = `stroke="${I}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"`;
export const chancla = `<svg class="sv-chancla" viewBox="0 0 120 200" aria-hidden="true"><g ${G}><path d="M60 8c34 0 46 30 42 66-3 26-10 34-8 62 2 36-10 56-34 56s-36-20-34-56c2-28-5-36-8-62C14 38 26 8 60 8z" fill="#ff5fa2"/><path d="M60 22c22 0 32 22 29 50-3 24-10 36-8 62 2 28-6 44-21 44" fill="none" stroke="#ffffff88"/><path d="M60 46c-14 18-34 28-40 52M60 46c14 18 34 28 40 52" fill="none" stroke="#14213a" stroke-width="20"/><path d="M60 46c-14 18-34 28-40 52M60 46c14 18 34 28 40 52" fill="none" stroke="#ffd23f" stroke-width="10"/><circle cx="60" cy="45" r="9" fill="#ffd23f"/></g></svg>`;
export const HOST = "2 slick black mustache bowtie #ffb52e";
export const host = (mood = "") => face(HOST, mood);
const ART = {
  heart: `<path d="M60 128C20 96 12 74 16 56c5-20 32-24 44-2 12-22 39-18 44 2 4 18-4 40-44 72z" fill="#ff4b5c"/><path d="M34 54q4-10 14-8" fill="none" stroke="#fff"/>`,
  devil: `<path d="M32 50L20 18q22 4 28 22M88 50l12-32q-22 4-28 22" fill="#c81e3a"/><circle cx="60" cy="80" r="42" fill="#ff4b4b"/><path d="M38 66l14 6M82 66l-14 6M40 94q20 20 40 0" fill="none"/><circle cx="47" cy="80" r="4" fill="${I}"/><circle cx="73" cy="80" r="4" fill="${I}"/>`,
  star: `<path d="M60 14l15 34 37 4-28 25 8 37-32-19-32 19 8-37L8 52l37-4z" fill="#ffd23f"/><path d="M50 66v5M70 66v5M50 82q10 8 20 0" fill="none"/>`,
  moon: `<path d="M78 16C36 18 18 50 24 82c6 30 38 46 68 32-28-4-42-22-42-48 0-24 10-40 28-50z" fill="#dfe8ff"/><path d="M96 34l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="#ffd23f" stroke-width="4"/>`,
  sun: `${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M60 8l9 20H51z" fill="#ff9636" transform="rotate(${a} 60 74)"/>`).join("")}<circle cx="60" cy="74" r="34" fill="#ffc52e"/><path d="M48 68v5M72 68v5M46 84q14 12 28 0" fill="none"/>`,
};
export const luck = (k, name) => `<div class="sv-luck"><svg viewBox="0 0 120 140" aria-hidden="true"><g ${G}>${ART[k]}</g></svg><b>${name}</b></div>`;
const flags = ["#ff5fa2", "#ffd23f", "#35c78a", "#ff7a3d", "#8d6bff"];
export const papel = (n) => `<div class="sv-papel" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<svg viewBox="0 0 80 64" style="--i:${i}"><path d="M2 2h76v44l-9.5 14L59 48l-9.5 12L40 48l-9.5 12L21 48l-9.5 12L2 46z" fill="${flags[i % 5]}"/><g fill="#0b6f78"><circle cx="40" cy="24" r="9"/><path d="M12 14l7 7-7 7-7-7zM68 14l7 7-7 7-7-7zM22 36h36v4H22z"/></g></svg>`).join("")}</div>`;
export const saidCard = () => `<svg viewBox="0 0 300 180" aria-hidden="true"><g ${G}><path d="M14 180V44q0-22 22-22h228q22 0 22 22v136z" fill="#b5196b"/>${[0, 1, 2].map((i) => `<rect x="${32}" y="${40 + i * 44}" width="112" height="34" rx="7" fill="${i === 1 ? "#ffd23f" : "#fff6e0"}"/>`).join("")}</g><g font-family="Lilita,Impact,sans-serif" font-size="25" fill="${I}"><text x="44" y="66">34</text><text x="44" y="110">100</text><text x="44" y="154">22</text></g><svg x="150" y="42" width="128" height="140" viewBox="0 0 200 216">${host().replace("<svg", "<svg width='200' height='216'")}</svg><g transform="translate(104 78) rotate(-28) scale(.42)">${chancla.replace(/<\/?svg[^>]*>/g, "")}</g></svg>`;
