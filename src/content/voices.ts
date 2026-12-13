import type { MemberVoice } from "./types";

/**
 * Testimonials, shown by <MemberVoices /> wherever a page places it. While
 * this list is empty, nothing is shown anywhere.
 *
 * To add one:
 * 1. Ask a member, a member's family or an adviser for their words and their
 *    written consent to publish them, with the name they want used.
 * 2. Record the date of that consent in `consentOn`, and keep the signed form.
 * 3. Say who is speaking (`relationship`) and disclose any payment, discount,
 *    employment or other connection to Cryspar (`connection`).
 *
 * Never write, combine or "improve" a testimonial. One that is invented, or
 * that comes from someone who has not used Cryspar, is a fake review under
 * the FTC's 2024 rule (16 CFR Part 465) and under UK and EU law.
 */
export const voices: MemberVoice[] = [];
