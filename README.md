<div align="center">
  <img src="public/logo.svg" alt="plan-with-me logo" width="72" height="72" />
  <h1>plan-with-me</h1>
  <p>An AI event planner where three specialized agents collaborate in real time to build, audit, and refine a practical event schedule, budget split, and checklist.</p>
  <p><a href="https://plan-with-me-rho.vercel.app/">https://plan-with-me-rho.vercel.app/</a></p>
</div>

## What it does

Organising an event—whether a college fest, hackathon, workshop, or birthday party—requires coordinating a non-overlapping schedule, splitting a strict budget, and tracking dozens of preparation tasks. A single AI prompt can draft a plan quickly, but it frequently misses math errors, clashing timings, or forgotten logistics.

**plan-with-me** solves this with **The Agent Trio** plus deterministic code validators:
- **Mastermind** breaks the event into tailored tasks across schedule, budget, and checklist based on event type, calendar date, guest count, and budget.
- **Workhorse** executes those tasks into a complete, cross-linked plan.
- **Deterministic Validators** verify in pure code that budget categories sum to the exact budget, percentages total 100%, schedule slots are chronological without overlaps, and every slot and budget line is covered by the checklist.
- **Devil's Advocate** audits the draft using the validator evidence and sends issues back to Workhorse (or Mastermind) for up to 3 revision rounds before finalizing.

---

## How to use it

1. **Enter your event details**  
   Open the app and fill in the four required fields—**Event type**, **Event date** (past dates are blocked), **Guests**, and **Total budget** with your currency—then click **Assemble the Trio**.  
   ![Event input form filled with Hackathon details](docs/screenshots/01-form-filled.png)  
   *Next: the form compacts into a summary bar and the live agent stage opens.*

2. **Mastermind plans the strategy**  
   **Mastermind** analyzes your event type, date, guest count, and budget to assign concrete tasks for Workhorse.  
   ![Mastermind active in Round 1](docs/screenshots/02-mastermind-active.png)  
   *Next: Mastermind hands the task plan off to Workhorse.*

3. **Workhorse drafts the plan**  
   **Workhorse** builds the chronological schedule, budget allocation, and linked checklist items.  
   ![Workhorse active in Round 1](docs/screenshots/03-workhorse-active.png)  
   *Next: deterministic validators run automatically on the draft before Devil's Advocate reviews it.*

4. **Validators & Devil's Advocate audit the draft**  
   Code-based **Checks** verify Budget, Schedule, Checklist, and Cross-checks, and **Devil's Advocate** inspects for realistic costs, timing gaps, and missing logistics.  
   ![Devil's Advocate auditing Round 1 with validator checks](docs/screenshots/04-devils-advocate-active.png)  
   *Next: if any critical or major issues are found, work is sent back for revision.*

5. **Watch revisions resolve issues live**  
   During revision rounds, **Devil's Advocate** sends flagged **Audit Issues** back to **Workhorse**, and the live **Activity** log updates as issues are resolved across rounds.  
   ![Round 2 revision with Audit Issues and Activity log](docs/screenshots/05-revision-round.png)  
   *Next: once approved (or the 3-revision cap / time budget is reached), the stage transitions to the final plan.*

6. **Review your Schedule and Budget**  
   The first result screen displays your chronological **Schedule** alongside the interactive **Budget** donut chart and category breakdown.  
   ![Final Schedule and Budget breakdown](docs/screenshots/06-result-schedule-budget.png)  
   *Next: hover or click any schedule slot or budget category to inspect linked items.*

7. **Inspect cross-linked items**  
   Selecting a schedule slot highlights its linked budget categories and checklist tasks (and vice versa) so you can see how timings, costs, and tasks connect.  
   ![Cross-highlighted Schedule slot and linked Budget categories](docs/screenshots/07-result-schedule-budget-link.png)  
   *Next: scroll down or click the bottom chevron to move to your checklist.*

8. **Track preparation on the Checklist**  
   The second screen groups your **Checklist** by category and priority; ticking items updates the circular progress ring, the readiness summary, and linked schedule slot counters in real time.  
   ![Checklist page with progress ring and ticked items](docs/screenshots/08-result-checklist.png)  
   *Next: scroll down or click the bottom chevron to reach the audit summary and export actions.*

9. **Verify, copy, download, or start another plan**  
   The final screen shows the **Checked by Devil's Advocate** summary (rounds taken, issues fixed, and any unresolved notes) along with **Copy plan**, **Download .md**, and **Plan another event**.  
   ![Devil's Advocate summary and Copy/Download/Reset actions](docs/screenshots/09-result-audit-export.jpg)  
   *Next: copy the Markdown summary, download a `.md` file, or reset cleanly for a new event.*
